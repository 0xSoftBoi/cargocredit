# API and connectivity

How institutions connect to Cargo Credit without using the web interface. Three surfaces: the chain (the source of truth), a REST API for onboarding and compliance state, and an order-entry interface specified for the secondary venue.

## 1. On-chain (Ethereum mainnet)

Every note is a standard ERC-20 with **6 decimals** (matching USDT) and a transfer hook. Any custody stack that signs Ethereum transactions — MPC, HSM-backed signers, Safe multisigs — can hold, subscribe and transfer.

### Discovery

| Call | Returns |
|---|---|
| `CargoFactory.dealCount()` | number of cargoes created |
| `CargoFactory.listDeals(offset, limit)` | `(controller, issuer, cargo, createdAt)[]` |

### Per cargo (`AdvanceController`)

| Call | Returns |
|---|---|
| `seniorNote()`, `juniorNote()` | note addresses |
| `landedCost()`, `paidOut()`, `drawn()` | facility, trader outlay, USDT advanced |
| `firstLossCover()`, `couponRateBps()` | issuer cover, senior coupon |
| `redemptionStatus()` | `(stage, triggeredAt, settledAt, couponAccrualStart, legalFinal)` |
| `lpPosition(address)` | balances and claimable amounts for one holder |
| `previewWaterfall(usdtIn)` | the exact split `settle()` would record for a given recovery |
| `lienRegistry()`, `cargo()` | lien registry and the cargo commitment |

### Writes

| Call | Who |
|---|---|
| `subscribe(senior, junior, usdtIn)` | approved LP; requires USDT allowance |
| `triggerRedemptionAfterLegalFinal()` | anyone, after legal final |
| `settle()` | the operator once triggered; anyone else 7 days after the trigger |
| `claim()` | each holder, once |
| `ERC20.transfer(to, amount)` | approved LP to approved LP; the hook enforces tranche profile |

### Transfer restrictions

`NoteTransferHook.onTransfer` runs on every transfer, including secondary. It reverts unless both parties are registered LPs and the receiver fits the tranche profile: `0` any approved LP, `1` Reg S (non-US only), `2` 506(c) accredited individuals, `3` institutions only. Query with `profileOf(note)`.

## 2. REST API

Same origin as the site, under `/api`. JSON in and out. Write endpoints are rate-limited per IP (10 per hour).

| Method | Path | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/healthz` | liveness | none |
| `GET` | `/api/reserves` | public proof-of-reserves feed (see below); any origin, cached 60 s | none |
| `POST` | `/api/waitlist` | issuer or LP application; returns `id` and a one-time `status_token` | none |
| `POST` | `/api/waitlist/:id/token` | refresh the KYC widget token | none |
| `GET` | `/api/status/:status_token` | where an application stands | bearer of token |
| `GET` | `/api/lp/:wallet` | compliance profile of a registered LP | none |
| `POST` | `/api/contact` | “Get in touch” message | none |
| `GET` | `/api/notifications/:wallet` | lifecycle notifications | EIP-191 signature |
| `POST` | `/api/notifications/:wallet/read` | mark read | EIP-191 signature |

Signed requests carry `x-sig-address`, `x-sig-timestamp` and `x-sig`: an EIP-191 `personal_sign` over `METHOD\npath\nsha256hex(body)\ntimestamp`, valid for five minutes, from a wallet on the reviewer allowlist.

### Example

```sh
curl -s https://<host>/api/lp/0xYourWallet
# {"wallet":"0x…","status":"approved","tier":"institution","tranche":"regs","accredited_basis":null,"us_person":0}
```

### Proof-of-reserves feed

`GET /api/reserves` returns one JSON document, read from Ethereum at most once a minute:

```json
{
  "kind": "cargocredit.reserves", "version": 1, "as_of": "2026-11-21T08:00:00Z",
  "configured": true, "chain_id": 1, "block": 23456789, "factory": "0x…",
  "totals": { "cargoes": 1, "usdt_held": "20000.00", "usdt_advanced": "80000.00", "first_loss_cover": "2000.00",
              "notes_outstanding": "100000.00", "coverage_pct": 100, "liens_live": 1 },
  "cargoes": [{ "controller": "0x…", "issuer": "0x…", "cargo": "0x…", "created_at": "…",
                "usdt_held": "20000.00", "usdt_advanced": "80000.00", "first_loss_cover": "2000.00",
                "senior_outstanding": "85000.00", "junior_outstanding": "15000.00", "notes_outstanding": "100000.00",
                "coverage_pct": 100, "senior_coupon_bps": 900, "lien_live": true, "settled": false }]
}
```

`configured: false` means no factory is set and no notes exist. If the chain read fails after a success, the last snapshot is served with `"stale": true`. Amounts are decimal strings in USDT. Coverage counts advanced USDT, which is backed by attested cargo rather than cash.

### Block transfers

Until the venue opens, approved LPs can settle a trade by a direct `transfer()`. The desk on `/trade` reads the hook's mode, tranche profile and freeze list and both wallets' `LPRegistry.getLP()`, then simulates the transfer from the sender with `eth_call` before asking for a signature. The same check from a script:

```sh
cast call $NOTE "transfer(address,uint256)(bool)" $TO $AMOUNT --from $FROM   # reverts with TransferBlocked() if ineligible
```

## 3. Order entry (specified, not live)

Secondary trading will run through a licensed venue partner. The order-entry interface specified for that partner mirrors the terminal on `/trade`:

- **Order types:** limit, market, post-only, immediate-or-cancel; time in force GTC, DAY, IOC.
- **Pre-trade checks:** approved-LP status and tranche profile (the same rules as the hook), position limits, ±5% price collar from last.
- **Settlement:** delivery-versus-payment in one Ethereum transaction (note to buyer, USDT to seller).
- **Drop copy and reports:** orders, fills and an audit report per account, as CSV and JSON.
- **Session protocols:** FIX 4.4 over TLS and a WebSocket/REST equivalent are both in the specification; which the partner exposes is their decision.

Nothing in this section is operating. The `/trade` terminal is a browser simulation.
