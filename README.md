# Cargo Credit — MVP website

A protocol for traders to issue US-dollar notes, subscribed in USDT or USDC, against a single identified cargo. The advance rate is a function of EIP-712 attestations signed by the parties that issued each document (inspector, terminal, carrier, bank), never by the trader. First cargo: 100 t of biofuel feedstock (rendered animal fat) at US$1,000/t under a US$100,000 LC, Mongolia → Tianjin → Korea, a Hong Kong trader (name withheld until signing). Pure software. Hong Kong, Swiss and Singapore law.

The deal maths in `src/lib/note.ts` is structured as transactional commodity trade finance: a self-liquidating facility drawn per attestation against a borrowing base, interest ACT/360 on drawn balances with a minimum interest period, one arrangement fee, a note with expected and legal final maturities and a senior coupon at SOFR plus a spread, and a waterfall. The LC, the loan and the note are all USD, so there is no FX leg. `npm run check:note` prints the base case and checks the accounting identities. The structure is written up in `src/content/docs/19-deal-structure.md`.

## Company model and the raise

`src/lib/company.ts` runs the notes forward quarter by quarter for the company that manages them: how many notes are running, how much first-loss the company funds from its own balance sheet, the origination fee, operating costs and cash. It prices each raise size against growth ramps sized to UN Comtrade corridor data. `npm run check:company` prints the plans and checks them.

`src/lib/montecarlo.ts` runs 10,000 seeded paths through that model. Each path draws a volume, a launch delay, utilisation, cost overruns and an outcome for every cargo, with losses calibrated to the ICC Trade Register and to the history of commodity fraud. `npm run sim:company` prints the odds: running out of cash, a loss to senior holders, and being ready for a Series A. The case for the raise is written up in `src/content/docs/22-regulation-volumes-raise.md`. CI runs both check scripts.

## What is here

| Route | What it does |
|---|---|
| `/` | Landing page: the gap, why on-chain credit failed, thesis, the protocol pipeline, interactive five-attestation advance gauge, three-jurisdiction legal spine, corridor map, money flow, unit economics, competition, roadmap. |
| `/desk` | Issuance desk. Register a cargo, have simulated attestors (SGS, terminal, carrier, bank) sign each document as EIP-712 typed data with viem, verify signatures and roles against a registry, watch the advance rate move, size the note, check the one-cargo-one-lien registry, export the issuance package. Three fraud checks: forged document, double pledge, self-attestation. |
| `/stablecoins` | Live USDT and USDC supply read from the token contracts on Ethereum mainnet over a public RPC, plus twelve months of history from an archive endpoint; injected-wallet connect (USDT and USDC balances); money flow; cargo note calculator (trade, borrowing base, borrower rate and fee, LC timing, shortfall → LTV, collateral coverage, all-in cost, trader margin, senior coverage, junior result, loss break-even); why these two coins; open questions. `/frankencoin` redirects here. |
| `/investors` | First issuance: Cargo Note 001 terms, tranche stack, eligibility, abridged risk register, path to series one and the open protocol. |
| `/docs/:slug` | The research-phase document set rendered from markdown in `src/content/docs`, with a banner noting which sections predate the current plan. |

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build → dist/
npm run preview
npm run check:note     # deal model and its identities
npm run check:company  # company model, plans and odds
npm run sim:company    # Monte Carlo report
```

No environment variables. Mainnet reads go to `https://ethereum-rpc.publicnode.com`; change `RPC` in `src/lib/chain.ts` to use your own node.

## Deploy

Static single-page app. `vercel.json` and `public/_redirects` route every path to `index.html` for Vercel, Cloudflare Pages and Netlify.

## Protocol rules encoded on the desk

1. Attestations are EIP-712 signatures over `keccak256(document)` with a domain of `CargoCredit / 1`. Any wallet can verify them.
2. A signature counts only if the signer is registered for the document's role. The trader is never an attestor.
3. Advance: assay and payment instrument are required; eBL or bonded warehouse receipt → 80%; consignment note only → 40%; otherwise 0. Never more than the trader has paid out, never more than 90% of landed cost.
4. One cargo, one lien: a salted commitment registry rejects a second live lien with "already pledged" and nothing else.
5. No redemption window. Cargo Note 001 and series one are closed-end and redeem when the LC pays, with legal final at day 90. From series two the series revolve and pay principal at legal final.

## Layout

```
src/
  lib/        issuance.ts (EIP-712 attestations, advance) · note.ts (deal model) · company.ts (company model) · montecarlo.ts (odds) · lien.ts (blind lien book) · chain.ts (USDT/USDC viem reads, wallet) · docs.ts
  graphics/   HeroChain · Pipeline · AttestationGauge · Jurisdictions · CorridorMap · Waterfall · TrancheStack · StablecoinFlow · Roadmap
  pages/      Home · Desk · Stablecoins · Investors · Protocol · Legal · Docs
  content/    docs/*.md
```

## Deployment

The site is a static Vite build served by `server.mjs`, a zero-dependency Node server that precompresses text assets (brotli and gzip), marks hashed `/assets` and fonts immutable for a year, never caches `index.html`, falls back to `index.html` for client-side routes, returns a real 404 for missing assets, and exposes `/healthz`.

- **Railway** reads `railway.json`: build `npm run build`, start `node server.mjs dist`, healthcheck `/healthz`. The `site` service deploys the `claude/frankencoin-mvp-website-jt1wfr` branch on every push.
- **Vercel / Netlify** can also host `dist/` directly: `vercel.json` and `public/_redirects` carry the SPA rewrite.
- Fonts are self-hosted from `public/fonts` (latin subsets, OFL). No third-party requests are made except the Ethereum RPC on the stablecoins page.

Local production check: `npm run build && PORT=8080 node server.mjs dist`.
