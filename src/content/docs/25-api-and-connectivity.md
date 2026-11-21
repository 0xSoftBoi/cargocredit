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
| `settle()` | anyone, once triggered and funded |
| `claim()` | each holder, once |
| `ERC20.transfer(to, amount)` | approved LP to approved LP; the hook enforces tranche profile |

### Transfer restrictions

`NoteTransferHook.onTransfer` runs on every transfer, including secondary. It reverts unless both parties are registered LPs and the receiver fits the tranche profile: `0` any approved LP, `1` Reg S (non-US only), `2` 506(c) accredited individuals, `3` institutions only. Query with `profileOf(note)`.

## 2. REST API

Same origin as the site, under `/api`. JSON in and out. Write endpoints are rate-limited per IP (10 per hour).

| Method | Path | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/healthz` | liveness | none |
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

## 3. Order entry (specified, not live)

Secondary trading will run through a licensed venue partner. The order-entry interface specified for that partner mirrors the terminal on `/trade`:

- **Order types:** limit, market, post-only, immediate-or-cancel; time in force GTC, DAY, IOC.
- **Pre-trade checks:** approved-LP status and tranche profile (the same rules as the hook), position limits, ±5% price collar from last.
- **Settlement:** delivery-versus-payment in one Ethereum transaction (note to buyer, USDT to seller).
- **Drop copy and reports:** orders, fills and an audit report per account, as CSV and JSON.
- **Session protocols:** FIX 4.4 over TLS and a WebSocket/REST equivalent are both in the specification; which the partner exposes is their decision.

Nothing in this section is operating. The `/trade` terminal is a browser simulation.
