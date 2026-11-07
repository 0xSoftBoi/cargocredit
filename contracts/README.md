# CargoCredit contracts

On-chain commodity trade finance for Ethereum mainnet: USDT-denominated advances
and notes against EIP-712 document attestations, with a zero-knowledge path that
proves a valid attestation set without revealing cargo details.

- Solidity 0.8.27, OpenZeppelin v5 (AccessControl, ERC20, SafeERC20)
- Foundry toolchain (forge 1.8.5); `contracts/verifier/` is a separate Foundry
  project because the generated Honk verifier requires `via_ir = false`
- Noir 1.0 circuit in `../circuits/advance` (bb Honk proving)

## Architecture

```
IssuerRegistry ──┐
LPRegistry ──────┼──► CargoFactory.createCargo() ──► AdvanceController (per cargo)
LienRegistry ────┘         │                              ├─► CargoNote (senior)
AttestationRegistry ───────┘                              └─► CargoNote (junior)
                                                                  ▲
                                                     NoteTransferHook (per cargo)
```

**Registries** (deployed once):

| Contract | Role |
|---|---|
| `LienRegistry` | Blind commitments: one live lien per cargo. `requestLien(commitment, until)` rejects a second live lien with `AlreadyPledged` and nothing else. |
| `AttestationRegistry` | On-chain EIP-712 attestations. `registerAttestor(addr, role)` (registrar-only); `attest(cargo, docType, docHash, role, issuedAt, sig)` verifies the signature and that the signer's registered role matches the document's required role — the trader can never attest its own cargo. `hasAttestation(cargo, docType)` drives the advance function. |
| `IssuerRegistry` | KYB'd institutions. Deployer holds `APPROVER_ROLE`; `approveIssuer` / `approveIssuerViaSignature` (nonce'd EIP-712, gasless) admit issuers; `deactivateIssuer` / `reactivateIssuer` manage them. |
| `LPRegistry` | Accredited investors and institutions, two tiers (`ACCREDITED`, `INSTITUTION`). Same approver/signature/deactivation pattern as issuers. `setUSPerson` flags US persons for Reg S tranche enforcement (approver-only; defaults false). |

**Per-cargo stack** (deployed by `CargoFactory.createCargo`, issuer-sovereign):

| Contract | Role |
|---|---|
| `AdvanceController` | Borrowing base, USDT drawdowns, subscriptions, first-loss cover, ZK advance rate, coded redemption waterfall. |
| `CargoNote` × 2 | Senior and junior tranche tokens (ERC-20, 6 decimals to match USDT). Controller is the sole minter/burner. |
| `NoteTransferHook` | Centrifuge-style transfer restriction, called on every `_update` (including secondary transfers). `FULLY_RESTRICTED` (every holder must be an approved LP) or `FREE_TRANSFER_WITH_FREEZE`. Per-token freeze list. Per-tranche eligibility profiles: `DEFAULT` (any approved LP — pre-profile behavior), `NON_US_ONLY` (Reg S), `ACCREDITED_ONLY` (506(c) individuals), `INSTITUTION_ONLY` — set by the issuer at cargo creation, enforced on top of the mode check. |

**ZK path** (`../circuits/advance` + `verifier/`):

The Noir circuit proves, for a fixed attestation set: every signature is a valid
ECDSA signature over the full EIP-712 digest, each signer is in the anchored
attestor Merkle tree (directional proofs), the registry root / domain / cargo
match public inputs, attestations are fresh (`issuedAt <= now <= expiry`) and
deduplicated — and outputs the advance rate. `AdvanceController.submitZKProof`
binds cargo, root, domain and freshness on-chain, then records the rate with
7-day validity. While a ZK rate is fresh it takes precedence; otherwise the
controller falls back to live on-chain attestations.

## Money flow

1. **Create** — a registered issuer calls `CargoFactory.createCargo(...)`,
   choosing a transfer eligibility profile per tranche (e.g. senior =
   `NON_US_ONLY` for Reg S, junior = `ACCREDITED_ONLY` for 506(c)).
   The factory pulls first-loss cover (min 200 bps of landed cost, Maple-style)
   atomically from the issuer, deploys the controller + notes + hook, wires the
   LP registry, grants the issuer admin/operator roles, and renounces its own.
2. **Subscribe** — approved LPs send USDT, receive senior/junior notes at face
   value. Blocked after redemption is triggered.
3. **Draw** — the operator draws USDT to the trader against the advance
   (`advanceRate()` × landed cost, capped at 90% LTV and at what the trader
   paid out), only while a live lien exists.
4. **Redeem** — the operator calls `triggerRedemption()` (or anyone can call
   `triggerRedemptionAfterLegalFinal()` once the notes' legal final passes —
   the liveness backstop). `settle()` runs the coded waterfall once: senior
   principal + coupon first, then junior principal, then un-consumed cover back
   to the issuer, then the residual 85% to junior holders / 15% to the fee
   recipient. Holders `claim()` (burns notes, pays USDT pro-rata); issuer
   `claimCover()`; manager `claimFee()`.

Loss absorption order, most junior first: **issuer cover → junior → senior**.

## Advance function

| Attestations present | Advance |
|---|---|
| assay + LC + (eBL or bonded receipt) | 80% of landed cost |
| assay + LC + consignment note only | 40% |
| otherwise (assay or LC missing) | 0% |

Always capped at 90% of landed cost and at the amount the trader paid out.

## Dashboard views (LP portfolio / cargo detail / redemption UX)

Read-only helpers on `AdvanceController` for the frontend (competitor parity):

- `lpPosition(lp)` → senior/junior note balances, post-settle claimable
  amounts (replicating `claim()`'s pro-rata math exactly), and `canClaim`.
- `redemptionStatus()` → lifecycle stage (`NONE` / `TRIGGERED` / `SETTLED`)
  plus `triggeredAt`, `settledAt`, coupon-accrual start and `legalFinal`.
- `previewWaterfall(usdtIn)` → exactly what `settle()` would record for a
  hypothetical USDT recovery amount — the pre-subscribe "what do I get if the
  cargo pays X" simulator. Before redemption is triggered the senior coupon is
  accrued to the current block ("as if triggered now"). Shares one internal
  `_waterfall()` with `settle()`, and a fuzz test proves preview == settle on
  every input (surplus and shortfall branches).

`settle()` also records `settledAt` now; its payout math and `Settled` event
are unchanged.

## Build, test, deploy

```sh
cd contracts
forge build
forge test            # 72 tests, all passing (2026-10-16)
```

```sh
cd circuits/advance && nargo test   # 9 tests, all passing
```

Deploy the marketplace stack (dry-run first without `--broadcast`):

```sh
cd contracts
forge script script/Deploy.s.sol --rpc-url $RPC_URL --private-key $KEY --broadcast
# mainnet USDT default: 0xdAC17F958D2ee523a2206206994597C13D831ec7
# override with USDT=0x... for testnets
```

Deploy the ZK verifier separately (different compiler profile):

```sh
cd contracts/verifier
forge create src/HonkAdvanceVerifier.sol:HonkAdvanceVerifier \
  --rpc-url $RPC_URL --private-key $KEY
# then, per cargo: controller.setZKVerifier(verifierAddr)
# and anchor the attestor root: controller.setAttestorRegistryRoot(root)
```

After deployment, move the registries' admin/approver/registrar roles to the ops
multisig and revoke them from the deployer key.

## Gas (measured)

- `submitZKProof` (real Honk proof against the on-chain verifier): **~3.9M gas**
  — measured 2026-10-05, re-confirmed 2026-10-16 (`test_zk_proof_verifies_end_to_end`
  reports 3,946,219 gas including test setup).

At 20 gwei, a ZK proof submission costs roughly $200/week of rate validity
(one proof covers 7 days of unlimited drawdowns). Direct on-chain attestation
mode costs ~30k gas per attestation but leaves every attestation on-chain
permanently — gate per cargo on whether attestation privacy is worth it.

## Trust assumptions and known limitations

- **USDT quirks**: the real USDT contract is non-standard (no revert/return on
  `transfer`) — all USDT movement goes through OpenZeppelin `SafeERC20`.
  USDT's owner can freeze/blacklist addresses; a blacklisted controller would
  freeze funds. Sanctions screening at onboarding is part of the design, not an
  afterthought.
- **paidOut is issuer-declared**: the "never more than the trader has paid out"
  cap relies on the issuer's figure; the rate itself comes from third-party
  attestations, and the issuer's first-loss cover is the economic bond.
- **No on-chain subscription cap**: total subscriptions are not capped against
  landed cost; oversubscription dilutes waterfall claims pro-rata.
- **Deactivated LPs**: `FULLY_RESTRICTED` hooks block transfers (and therefore
  `claim` burns) for deactivated wallets. Sanctioned-holder handling needs a
  legal-approved escape hatch before mainnet — currently funds would lock.
- **No reentrancy guards**: ordering follows checks-effects-interactions
  throughout (state is updated before every external call); consider
  `ReentrancyGuard` as defense-in-depth before mainnet.
- **Unaudited**: this code has not had an independent security audit. Counsel
  reads on §1960 (managed wallets) and EU CASP precede any real funds.
