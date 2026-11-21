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
| `LienRegistry` | Blind commitments: one live lien per cargo. `requestLien(commitment, until)` rejects a second live lien with `AlreadyPledged` and nothing else. Each cargo's controller takes the lien in its own name (`AdvanceController.requestLien`), and `drawdown` requires the controller itself to hold it, so one cargo is financed once even across markets that share the registry. `requestLien` is permissioned: only a controller registered for that exact commitment by a factory holding `FACTORY_ROLE` (each `CargoFactory` calls `registerController(controller, cargo)` in `createCargo`), or an approved outside lender holding `LENDER_ROLE`, may take a lien. `releaseLien` is holder-only; no role can strip a live lien. The admin (ops multisig) manages both roles. |
| `AttestationRegistry` | On-chain EIP-712 attestations. `registerAttestor(addr, role)` (registrar-only); `attest(cargo, docType, docHash, role, issuedAt, sig)` verifies the signature and that the signer's registered role matches the document's required role — the trader can never attest its own cargo. `hasAttestation(cargo, docType)` drives the advance function. |
| `IssuerRegistry` | KYB'd institutions. Deployer holds `APPROVER_ROLE`; `approveIssuer` / `approveIssuerViaSignature` (nonce'd EIP-712, gasless) admit issuers; `deactivateIssuer` / `reactivateIssuer` manage them. |
| `LPRegistry` | Accredited investors and institutions, two tiers (`ACCREDITED`, `INSTITUTION`). Same approver/signature/deactivation pattern as issuers. `setUSPerson` flags US persons for Reg S tranche enforcement (approver-only; defaults false). |

**Per-cargo stack** (deployed by `CargoFactory.createCargo`, issuer-sovereign). The factory creates controllers and hooks through `ControllerDeployer` and `HookDeployer`, which it creates in its own constructor. Embedding `new AdvanceController` directly made the factory about 32.5 KB, over the EIP-170 limit of 24,576 bytes, so it could not be deployed to mainnet. Each deployer can be called only by its factory and keeps no roles. `test/DeploySize.t.sol` and `forge build --sizes` in CI keep every contract under the limit. `ControllerDeployer` has about 1 KB of headroom (23.6 KB), so growing `AdvanceController` will need code moved out of it first:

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
   atomically from the issuer, deploys the controller + notes + hook, registers
   the controller for its cargo in the `LienRegistry` (so only it, or an approved
   lender, can take that cargo's lien), wires the LP registry, grants the issuer
   admin/operator roles, and renounces its own. The factory must hold
   `LienRegistry.FACTORY_ROLE`, or `createCargo` reverts.
2. **Subscribe** — approved LPs send USDT, receive senior/junior notes at face
   value. Blocked after redemption is triggered.
3. **Draw** — the operator draws USDT to the trader against the advance
   (`advanceRate()` × landed cost, capped at 90% LTV and at what the trader
   paid out), only while the controller holds the cargo's lien (the operator
   takes it with `requestLien(until)` and can `releaseLien()` after redemption).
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
forge build --sizes   # fails if any contract exceeds 24,576 bytes
forge test            # 105 tests (2026-11-21)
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

Registry roles and the lien book:

- Every `CargoFactory` needs `LienRegistry.FACTORY_ROLE` before it can create a
  cargo. `Deploy.s.sol` grants it when it deploys the `LienRegistry` (or the
  deployer still administers a reused one); for a second market reusing a
  registry the multisig administers, the script prints the
  `grantRole(FACTORY_ROLE, factory)` call the multisig must make.
- Set `OPS_MULTISIG=0x…` and the script hands every freshly deployed registry's
  `DEFAULT_ADMIN_ROLE` plus its operational role (`REGISTRAR_ROLE` on
  `AttestationRegistry`, `APPROVER_ROLE` on the issuer and LP registries) and
  the factory's admin role to the multisig, then renounces them from the
  deployer key. Reused registries are left alone. Without `OPS_MULTISIG` the
  deployer keeps everything and the script warns; hand the roles over and
  renounce them by hand before any real use. `test/DeployScript.t.sol` checks
  both paths.
- The multisig then manages `LienRegistry.LENDER_ROLE`: lenders outside the
  marketplace (banks, other platforms) that record their own liens in the shared
  one-cargo-one-lien book. Granting it is a trust decision: a lender can take a
  lien on any commitment and so block a cargo until the lien expires or it
  releases it. Revoking a lender or a factory stops new liens; it never removes
  a live one (removing a drawn controller's lien would let the cargo be financed
  twice).

## Gas (measured)

- `submitZKProof` (real Honk proof against the on-chain verifier): **~3.9M gas**
  — measured 2026-10-05, re-confirmed 2026-10-16 (`test_zk_proof_verifies_end_to_end`
  reports 3,946,219 gas including test setup).

At 20 gwei, a ZK proof submission costs roughly $200/week of rate validity
(one proof covers 7 days of unlimited drawdowns). Direct on-chain attestation
mode costs ~30k gas per attestation but leaves every attestation on-chain
permanently — gate per cargo on whether attestation privacy is worth it.

## Trust assumptions and known limitations

- **Stablecoin**: the contracts take the stablecoin as a constructor argument and
  move it only through OpenZeppelin `SafeERC20`. Mainnet USDT is non-standard (no
  return value on `transfer`/`transferFrom`/`approve`); USDC has an issuer
  blocklist. `test/Stablecoins.t.sol` runs the full cargo lifecycle against both
  behaviours. Deploy a USDC market alongside USDT with `STABLECOIN=` and the
  existing registry addresses (see `script/Deploy.s.sol`). Under ESMA's opinion
  of 8 Oct 2026, EU-licensed platforms stop services in non-MiCA stablecoins
  (USDT) by 8 Jan 2027. Both issuers can freeze addresses: a blocklisted LP is
  isolated (claims are pulled per holder), but a blocklisted controller freezes
  every claim. Sanctions screening at onboarding is part of the design, not an
  afterthought.
- **Operator deposits**: `settle()` runs the waterfall on the controller's whole
  stablecoin balance. The operator should deposit what the trader owes the
  facility and no more; a surplus is split 85/15 to junior holders and the fee
  recipient as residual. Use `previewWaterfall(amount)` before depositing.
- **Lien squatting (closed)**: a cargo's commitment is public once `createCargo`
  emits it (and in the mempool before that). `requestLien` used to be open, so a
  third party could take the lien first with a long expiry and block financing.
  It now accepts only factory-registered controllers (for their own commitment)
  and `LENDER_ROLE` holders; `test/LienBinding.t.sol` and
  `test/LienRegistry.t.sol` cover the attack. What remains is trusted parties:
  an approved lender can still block a cargo with a lien of its own (that is the
  shared book working, and the multisig can revoke it for new liens), and an
  approved issuer who sees another issuer's commitment in the mempool could
  create the same commitment on a second market and race for the lien. Issuers
  are KYB'd and the first-loss cover is at stake, but binding a commitment to
  its issuer (or to its attestations) would close that too.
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
