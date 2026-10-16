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

## Deploy

The site is a static Vite build served by `server.mjs` (brotli/gzip
precompression, immutable hashed assets, SPA fallback, `/healthz`).
`railway.json` builds with `npm run build` and serves `dist/`; `vercel.json`
and `public/_redirects` carry the SPA rewrite for Vercel/Netlify/Cloudflare.

Protocol deployment: `contracts/script/Deploy.s.sol` (see `contracts/README.md`
for the verifier and post-deploy role handoff).

## Status and open decisions

- Contracts: 48/48 forge tests, 9/9 nargo tests, web build green. **Not audited.**
- The `/waitlist` and `/waitlist/lp` pages are front-end only — applications go
  nowhere yet. `research/waitlist-kyb-spec.md` maps the full KYB/KYC → EIP-712
  approval flow; the provider pick, approver-key custody, and manual-vs-auto
  review are founder decisions.
- ZK mode costs ~3.9M gas per proof (~$200/week of validity at 20 gwei) vs ~30k
  gas per direct attestation: gate per cargo on whether attestation privacy is
  worth it (founder decision).
- Counsel reads on §1960 (managed wallets) and EU CASP come before real funds.
