# CargoCredit

Open marketplace for on-chain commodity trade finance on **Ethereum mainnet**.
Institutions join as issuers (KYB), accredited investors and institutions join as
LPs, and each cargo gets its own advance controller plus senior/junior
**USDT-denominated** notes. Advances are priced from EIP-712 document
attestations signed by the parties that issued them (inspector, terminal,
carrier, bank) — never by the trader — with a zero-knowledge path that proves a
valid attestation set without revealing cargo details.

## Layout

```
contracts/          Foundry protocol: registries, CargoFactory, AdvanceController,
                    CargoNote, NoteTransferHook, ZK verifier wiring (see contracts/README.md)
  script/           Deploy.s.sol — full marketplace stack deployment
  test/             48 forge tests, all passing
  verifier/         Generated Honk verifier (separate Foundry project: via_ir=false)
circuits/advance    Noir 1.0 circuit: attestations → advance rate (9 nargo tests passing)
shared/             exchange-spec.mjs — commodity futures contract specs, shared by server and web app
server/exchange/    CargoCredit Exchange: matching engine, risk, clearing, delivery,
                    REST + WebSocket + MCP, paper-market simulator (zero new deps)
src/                Web app (Vite + React): landing, protocol, marketplace,
                    issuer/LP waitlists, issuance desk, docs
research/           RWA code archaeology (Centrifuge/Ondo/Maple/Goldfinch patterns)
                    and the waitlist → KYB/KYC → on-chain registration spec
server.mjs          Zero-dependency static server for the built site
```

## Protocol in one paragraph

A registered issuer calls `CargoFactory.createCargo()` — first-loss cover
(min 200 bps, Maple-style) is pulled atomically, so skin in the game is not
optional. Approved LPs subscribe in USDT and receive senior/junior notes. The
operator draws USDT to the trader against the advance (assay + LC required;
80% on title via eBL/bonded receipt, 40% on rail consignment note; capped at
90% LTV and at paid-out), only while a live lien exists in the blind-commitment
registry. On redemption the coded waterfall pays senior principal + coupon,
then junior principal, then un-consumed cover back to the issuer, then the
residual 85/15 to junior holders and the manager. Transfer restrictions
(Centrifuge-style hook, checked on every transfer including secondary) keep
notes inside the approved-LP set. Full docs in `contracts/README.md`.

## Run

```sh
# Protocol
cd contracts && forge test

# Circuit
cd circuits/advance && nargo test

# Web app
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build → dist/
npm run preview
```

No environment variables for the web app. Mainnet reads on the Frankencoin
page go to `https://ethereum-rpc.publicnode.com`.

## Exchange (physical commodity futures)

`/exchange` is a futures exchange for physical commodities — feature parity with
modern CLOB derivatives venues (small contracts, sub-basis-point fees, free L1/L2/L3
data, REST + WebSocket + MCP for agents, block trading, OTC clearing), plus what
those venues don't do: **physical delivery** against attested documents.

- **Products** (`shared/exchange-spec.mjs`): 18 mini contracts — copper, aluminium,
  nickel, zinc, gold, silver, lithium carbonate, iron ore, thermal coal, WTI crude,
  gasoil, LNG, wheat, soybeans, arabica, cocoa, raw sugar, urea. Three monthly
  contracts listed per product (54 instruments). Each spec carries size, tick,
  IM/MM, daily band, fees, block minimum, delivery lot, locations, required documents.
- **Engine** (`server/exchange/engine.mjs`): price-time priority book per contract;
  limit / market / stop-market / stop-limit; GTC, DAY, GTD, IOC, FOK; post-only,
  reduce-only, self-trade prevention; cancel/replace keeps priority on size-down.
  Pre-trade margin on worst-case exposure incl. open orders; mark = median(bid, ask,
  last) clamped to band; band rejects; market orders sweep only to the band;
  liquidation below maintenance. Write-through journal to SQLite (`EXCHANGE_DB`),
  full restore on boot (books, positions, blocks, deliveries, candles).
- **Expiry & delivery**: 17:00 UTC on expiry day → final settlement (30-min VWAP) →
  positions close at FSP → whole delivery lots pair short↔long (excess lots on the
  heavier side and odd lots cash-settle) → buyer locks invoice, seller locks 10% bond
  → seller tenders document hashes + location (+ optional attestor EIP-191 signature,
  checked against `ATTESTORS`) → buyer accepts/disputes within 72 h (silence =
  accept) → payment; missed tender = 5% penalty to buyer.
- **Blocks & OTC**: principal-submitted blocks (≥ product minimum) and
  broker-submitted OTC trades; both principals affirm within 15 min; ±10% of mark.
- **APIs**: REST `/api/exchange/v1/*`, WebSocket `/api/exchange/v1/ws` (hand-rolled
  RFC 6455: book/book3/trades/ticker/candles + private orders/fills/positions/account/
  blocks/deliveries + order entry), MCP Streamable HTTP `/api/exchange/mcp` (18 tools).
  Bearer `<key_id>.<secret>` keys, SHA-256 stored, `trade` or `read` perms.
- **Web app**: `/exchange` (overview), `/exchange/trade/:symbol` (terminal: chart,
  L2 book, tape, ticket, positions/orders/fills/deliveries), `/exchange/products[/:root]`,
  `/exchange/delivery`, `/exchange/blocks`, `/exchange/fees`, `/exchange/api`,
  `/exchange/account`, `/exchange/faq`.

| Var | Purpose |
|---|---|
| `EXCHANGE_MODE` | `paper` (default: open signup, $1M paper balance, simulator) or `live` (wallet-signed signup restricted to approved waitlist wallets, reviewer-credited balances, no simulator) |
| `EXCHANGE_DB` | SQLite path (default `data/exchange.sqlite`; required in production live mode) |
| `EXCHANGE_SIM` | `0` disables the paper-market simulator |
| `ATTESTORS` | comma-separated attestor addresses allowed to sign delivery tenders |
| `VITE_EXCHANGE_URL` | build-time: API origin when the static site is hosted apart from `server.mjs` (e.g. Vercel → Railway) |

Admin routes (`/api/exchange/v1/admin/*`: credit accounts, resolve delivery
disputes, force-expire) use the same reviewer EIP-191 signature auth as `/review`.
`npm run dev` proxies `/api` (incl. WebSocket) to `node server.mjs dist` on :8080.

CargoCredit Exchange is not a registered exchange, DCO or broker anywhere; only
paper trading is open.

## Deploy

The site is a static Vite build served by `server.mjs` (brotli/gzip
precompression, immutable hashed assets, SPA fallback, `/healthz`).
`railway.json` builds with `npm run build` and serves `dist/`; `vercel.json`
and `public/_redirects` carry the SPA rewrite for Vercel/Netlify/Cloudflare.

Protocol deployment: `contracts/script/Deploy.s.sol` (see `contracts/README.md`
for the verifier and post-deploy role handoff).

## Onboarding (Sumsub)

Issuer KYB and LP KYC run through Sumsub; admission stays a **manual human
review** (decision 2026-10-16) — Sumsub verifies identity, a reviewer decides
jurisdiction, sanctions, and tier. The flow:

1. `/waitlist` or `/waitlist/lp` → `POST /api/waitlist` stores the application
   in SQLite (`data/waitlist.sqlite` via `node:sqlite`, zero new deps).
2. If Sumsub is configured, the server creates the applicant and mints a
   short-lived WebSDK token; the page launches the verification widget
   (official CDN snippet `static.sumsub.com/idensic/static/sns-websdk-builder.js` —
   the `/websdk/v2/sns_websdk_init.js` path in older examples 404s).
   Without credentials the application is still stored and the page says so.
   Country prefill: the form takes free-text jurisdiction, which is not a valid
   Sumsub Alpha-3 country code, so the server only prefills company name/email —
   the widget collects the country.
3. Sumsub posts `applicantReviewed` to `POST /api/sumsub/webhook`
   (HMAC-verified over the raw body, 401 on bad signature). The review is
   recorded — it never auto-approves admission.
4. A reviewer approves/declines at the internal `/review` dashboard
   (not in the main nav; no keys in the browser).
5. `scripts/relay-approvals.mjs` — **run locally, never on the server** —
   picks up approved cases, builds the exact EIP-712 typed data the
   registries expect, and submits `approveIssuerViaSignature` /
   `approveLPViaSignature`, marking rows relayed with the tx hash.

Env vars:

| Var | Purpose |
|---|---|
| `SUMSUB_APP_TOKEN`, `SUMSUB_SECRET_KEY` | Sumsub API credentials (request signing) |
| `SUMSUB_WEBHOOK_SECRET` | Webhook HMAC secret (optional; defaults to `SUMSUB_SECRET_KEY`) |
| `SUMSUB_BASE_URL` | API root (default `https://api.sumsub.com`) |
| `SUMSUB_LEVEL_ISSUER` / `SUMSUB_LEVEL_LP_INDIVIDUAL` / `SUMSUB_LEVEL_LP_INSTITUTION` | Verification level names from the Sumsub dashboard |
| `WAITLIST_DB` | SQLite path (default `data/waitlist.sqlite`) |
| `RPC_URL`, `ISSUER_REGISTRY`, `LP_REGISTRY` | Relayer: chain + registry addresses |
| `APPROVER_KEY` | Relayer direct-signing key — dev/testnet only, **run locally only** |
| `SUBMITTER_KEY` | Relayer gas key for `--signatures` mode (any funded EOA) |

Key custody (decision 2026-10-16): the approver is the founder's hardware-wallet
EOA. The registries recover signers with `ECDSA.recover`, so the approver must
be an EOA (a multisig would need an EIP-1271 change). For hardware-wallet
signing, run `node scripts/relay-approvals.mjs --external-sign`, sign the
printed typed data on the device, then re-run with `--signatures <file>`.
Liveness is recoverable — `DEFAULT_ADMIN` can grant `APPROVER_ROLE` to a new
key — and revoking a compromised approver kills its un-submitted signatures
(nonce is per-signer, role checked at submission).

## Status and open decisions

- Contracts: 48/48 forge tests, 9/9 nargo tests, web build green. **Not audited.**
- Onboarding: Sumsub flow built end-to-end (forms → verification → manual
  review → on-chain relay). Needs a real Sumsub account (credentials above)
  before it does anything live; no Sumsub account exists yet.
- ZK mode costs ~3.9M gas per proof (~$200/week of validity at 20 gwei) vs ~30k
  gas per direct attestation: gate per cargo on whether attestation privacy is
  worth it (founder decision).
- Counsel reads on §1960 (managed wallets) and EU CASP come before real funds.
