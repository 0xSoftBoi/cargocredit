# Cargo Credit — MVP website

A protocol for traders to issue Swiss-franc notes, subscribed in ZCHF, against a single identified cargo. The advance rate is a function of EIP-712 attestations signed by the parties that issued each document (inspector, terminal, carrier, bank), never by the trader. First cargo: 100 t of biofuel feedstock (rendered animal fat) at US$1,000/t under a US$100,000 LC, Mongolia → Tianjin → Korea, a Hong Kong trader (name withheld until signing). Pure software. Hong Kong, Swiss and Singapore law.

The deal maths in `src/lib/note.ts` is structured as transactional commodity trade finance: a self-liquidating facility drawn per attestation against a borrowing base, each drawing paid to the payee for the trader's account, interest ACT/360 on drawn balances with a minimum interest period, one arrangement fee, a note with expected and legal final maturities, a USD/CHF forward priced off SOFR and SARON, and a waterfall. The offtaker's documentary credit is held as the fields banks use (MT700: form, rules, confirmation, expiry, documents required, sanctions clause) and its outcome is an input: paid, cured after a discrepancy, on collection under URC 522, or failed with the goods sold at the marker less a haircut. The model also benchmarks the trader's margin against the industry norm, prices a revolving series two and a transferable-credit variant of the same cargo. `npm run check:note` prints the base case, every scenario and the series figures, and checks the accounting identities. The structure is written up in `src/content/docs/19-deal-structure.md`; how it maps onto the trade-finance canon (Deutsche Bank's guide, Pirrong, Trafigura's *Commodities Demystified*) and what remains to decide is in `22-trade-finance-canon.md` and `23-execution-plan.md`.

## What is here

| Route | What it does |
|---|---|
| `/` | Landing page: the gap, why on-chain credit failed, thesis, the protocol pipeline, interactive five-attestation advance gauge, three-jurisdiction legal spine, corridor map, money flow, unit economics, competition, roadmap. |
| `/desk` | Issuance desk. Register a cargo, have simulated attestors (SGS, terminal, carrier, bank) sign each document as EIP-712 typed data with viem, verify signatures and roles against a registry, watch the advance rate move, see how many of the credit's required documents are signed, size the note, check the one-cargo-one-lien registry, export the issuance package. Three fraud checks: forged document, double pledge, self-attestation. |
| `/frankencoin` | Live reads from Frankencoin on Ethereum mainnet (ZCHF supply, equity, minter reserve, FPS price, savings lead rate) over a public RPC; injected-wallet connect; money flow; cargo note calculator (trade, borrowing base, borrower rate and fee, LC timing, hedge, what the credit does and the haircut on a forced sale, shortfall → LTV, collateral coverage, all-in cost, trader margin against the industry norm, senior coverage, junior result, break-evens, eligibility); why the franc; open questions. |
| `/investors` | First issuance: Cargo Note 001 terms, tranche stack, eligibility, abridged risk register, path to series one and the open protocol. |
| `/docs/:slug` | The research-phase document set rendered from markdown in `src/content/docs`, with a banner noting which sections predate the current plan. |

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build → dist/
npm run preview
```

No environment variables. Mainnet reads go to `https://ethereum-rpc.publicnode.com`; change `RPC` in `src/lib/frankencoin.ts` to use your own node.

## Deploy

Static single-page app. `vercel.json` and `public/_redirects` route every path to `index.html` for Vercel, Cloudflare Pages and Netlify.

## Protocol rules encoded on the desk

1. Attestations are EIP-712 signatures over `keccak256(document)` with a domain of `CargoCredit / 1`. Any wallet can verify them.
2. A signature counts only if the signer is registered for the document's role. The trader is never an attestor.
3. Advance: assay and payment instrument are required; eBL or bonded warehouse receipt → 80%; consignment note only → 40%; otherwise 0. Never more than the trader has paid out, never more than 90% of landed cost.
4. One cargo, one lien: a salted commitment registry rejects a second live lien with "already pledged" and nothing else.
5. Closed-end notes that redeem when the LC pays; legal final at day 90. There is no redemption path before that.

## Layout

```
src/
  lib/        issuance.ts (EIP-712 attestations, advance) · note.ts (deal model) · lien.ts (blind lien book) · frankencoin.ts (viem reads, wallet) · docs.ts
  graphics/   HeroChain · Pipeline · AttestationGauge · Jurisdictions · CorridorMap · Waterfall · TrancheStack · FrankencoinFlow · Roadmap
  pages/      Home · Desk · Frankencoin · Investors · Docs
  content/    docs/*.md
```

## Deployment

The site is a static Vite build served by `server.mjs`, a zero-dependency Node server that precompresses text assets (brotli and gzip), marks hashed `/assets` and fonts immutable for a year, never caches `index.html`, falls back to `index.html` for client-side routes, returns a real 404 for missing assets, and exposes `/healthz`.

- **Railway** reads `railway.json`: build `npm run build`, start `node server.mjs dist`, healthcheck `/healthz`. The `site` service deploys the `claude/frankencoin-mvp-website-jt1wfr` branch on every push.
- **Vercel / Netlify** can also host `dist/` directly: `vercel.json` and `public/_redirects` carry the SPA rewrite.
- Fonts are self-hosted from `public/fonts` (latin subsets, OFL). No third-party requests are made except the Ethereum RPC on the Frankencoin page.

Local production check: `npm run build && PORT=8080 node server.mjs dist`.
