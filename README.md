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
  test/             111 forge tests in 15 files, all passing
  verifier/         Generated Honk verifier (separate Foundry project: via_ir=false)
circuits/advance    Noir 1.0 circuit: attestations → advance rate (10 nargo tests passing)
src/                Web app (Vite + React): landing, protocol, marketplace, trade
                    terminal (simulated book), issuance and settlement, proof of
                    reserves (live on-chain reconciliation), about, Learn library,
                    contact, auditor reports, issuer/LP waitlists, issuance desk, docs;
                    exchange pages: Cargo Note product page (specs, market data,
                    hours, fees), notices, document library, draft rulebook,
                    compliance and security statements (src/content/exchange.ts)
research/           RWA code archaeology (Centrifuge/Ondo/Maple/Goldfinch patterns)
                    and the waitlist → KYB/KYC → on-chain registration spec
  raise/            Raise analysis: contract-waterfall port, per-cargo economics,
                    36-month Monte Carlo (npm run check:raise / report:raise;
                    write-up in research/raise-2026-11.md)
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

## Design

The site is set in the register of the paperwork it finances: navy ink on ivory with one gilt hairline and a midnight
panel, text and headings in Inter over a monospace for every figure and reference (JetBrains Mono), Bricolage Grotesque
for the wordmark and the seal's initials only, ruled fields under numbered references. Two copies of one document —
**original** (paper, default) and **carbon** (dark) — are selected by `data-theme` on `<html>`, applied before first
paint and remembered in the browser; `src/theme/themes.css` aliases the older token names (`--lime`, `--amber`,
`--panel`…) so every page follows.

Every graphic is engraved and drawn in code, with no bitmaps and no drawing library: guilloché, copperplate hatching
that crosses for the darks, shaded cylinders and cast shadows, three plates, an Admiralty sheet of the corridor and the
animated corridor scene (`src/graphics/engraved/`, `src/graphics/journey/`). The overview follows the grammar of a
regulated venue's front page (modelled on architect.co), and the footer states the entity, the regulatory position and
the risk disclosure using only statements the Legal page makes. The house style is at `/brand` and in
`src/content/docs/23-brand-identity.md`; the research behind it is in docs 22 and 24.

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

No environment variables are required for the web app. Mainnet reads (`src/lib/chain.ts`) go to a public
endpoint unless `VITE_RPC_URL` overrides it.

## Deploy

The site is a static Vite build on Vercel (`cargocredit-web` project), and the
waitlist API runs as a Vercel serverless function (`api/[...all].js`) on the
same origin — no CORS configuration needed. The API's database is Turso
(`TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` env vars); without them the server
falls back to a local SQLite file, which is fine for dev but never for
production (`NODE_ENV=production` refuses to boot without Turso — the
applications table is the 506(c)/Reg S verification paper trail and must not
live on an ephemeral filesystem). `server.mjs` also still runs standalone
(`node server.mjs dist`) for local dev and tests.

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

- Contracts: 111/111 forge tests, 10/10 nargo tests (both in CI), web build green. **Not audited.**
- Onboarding: Sumsub flow built end-to-end (forms → verification → manual
  review → on-chain relay). Needs a real Sumsub account (credentials above)
  before it does anything live; no Sumsub account exists yet.
- ZK mode costs ~3.9M gas per proof (~$200/week of validity at 20 gwei) vs ~30k
  gas per direct attestation: gate per cargo on whether attestation privacy is
  worth it (founder decision).
- Counsel reads on §1960 (managed wallets) and EU CASP come before real funds.
