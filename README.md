# Cargo Credit — MVP website

A protocol for traders to issue Swiss-franc notes, subscribed in ZCHF, against a single identified cargo. The advance rate is a function of EIP-712 attestations signed by the parties that issued each document (inspector, terminal, carrier, bank), never by the trader. First cargo: 100 t of biofuel feedstock (rendered animal fat) at US$1,000/t under a US$100,000 LC, Mongolia → Tianjin → Korea, a Hong Kong trader (name withheld until signing). Pure software. Hong Kong, Swiss and Singapore law.

The deal maths in `src/lib/note.ts` is structured as transactional commodity trade finance: a self-liquidating facility drawn per attestation against a borrowing base, interest ACT/360 on drawn balances with a minimum interest period, one arrangement fee, a note with expected and legal final maturities, a USD/CHF forward priced off SOFR and SARON, and a waterfall. `npm run check:note` prints the base case and checks the accounting identities. The structure is written up in `src/content/docs/19-deal-structure.md`.

## What is here

| Route | What it does |
|---|---|
| `/` | Landing page: the gap, why on-chain credit failed, thesis, the protocol pipeline, interactive five-attestation advance gauge, three-jurisdiction legal spine, corridor map, money flow, unit economics, competition, roadmap. |
| `/desk` | Issuance desk. Register a cargo, have simulated attestors (SGS, terminal, carrier, bank) sign each document as EIP-712 typed data with viem, verify signatures and roles against a registry, watch the advance rate move, size the note, check the one-cargo-one-lien registry, export the issuance package. Three fraud checks: forged document, double pledge, self-attestation. |
| `/frankencoin` | Live reads from Frankencoin on Ethereum mainnet (ZCHF supply, equity, minter reserve, FPS price, savings lead rate) over a public RPC; injected-wallet connect; money flow; cargo note calculator (trade, borrowing base, borrower rate and fee, LC timing, hedge, shortfall → LTV, collateral coverage, all-in cost, trader margin, senior coverage, junior result, break-evens); why the franc; open questions. |
| `/investors` | First issuance: Cargo Note 001 terms, tranche stack, eligibility, abridged risk register, path to series one and the open protocol. |
| `/docs/:slug` | The research-phase document set rendered from markdown in `src/content/docs`, with a banner noting which sections predate the current plan. |
| `/brand` | House style: mark and wordmark, the seven colours in both copies, type, the form system, the drawing, language and standing instructions. The original/carbon selection made there is retained in the browser. |

## Brand

The site is set in the register of the instruments it finances: ruled fields under numbered references, entries in a monospace, capitalised labels, and a navy seal where an instrument has been executed. Navy ink on ivory, one gilt hairline, wide margins, nothing set heavier than medium. One typeface (Bricolage Grotesque, self-hosted) and one monospace (JetBrains Mono). Seven colours in `src/theme/themes.css`, in two copies of the same document: **original** (ivory, default) and **carbon** (midnight navy), selected by `data-theme` on `<html>`, persisted by `ThemeProvider` and applied before first paint by an inline script in `index.html`. Charts read `--viz-*` from the same file; nothing hardcodes a colour. The form system (`.box`, `.chop`, the ruled buttons and tables) is in `src/index.css`. Every graphic is engraved and drawn parametrically — guilloché rosettes as `r(θ) = R + a·sin(kθ + φ)`, copperplate hatching at four tone steps, a seal ring, three plates and an Admiralty sheet of the corridor — in `src/graphics/engraved/`, with no bitmaps and no drawing library. The identity is recorded in `src/content/docs/23-brand-identity.md`; the market review it answers is `22-design-benchmark.md`, and the study of elite private-bank, family-office and commodity-house front-ends that produced the engraving is `24-elite-frontends.md`.

The only illustration is the corridor drawing in `src/graphics/journey/`: `CargoJourney` (a 1600 × 440 SVG scene in ink, train → border → bonded terminal → gantry crane → ship → Busan, with the five documents sealed where they are executed; drives `loop | scroll | still`; transform-and-opacity only, reduced-motion safe), `JourneyStrip` (the same journey as a one-line scroll-progress strip under the nav) and `JourneyDivider`.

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
  graphics/   art (line-art heroes) · Pipeline · AttestationGauge · Jurisdictions · CorridorMap · Waterfall · TrancheStack · FrankencoinFlow · Roadmap
              journey/ CargoJourney · JourneyStrip · JourneyDivider
  theme/      themes.css (brand tokens, original and carbon) · ThemeContext · ThemeSwitcher
  pages/      Home · Protocol · Desk · Frankencoin · Investors · Legal · Docs · Brand
  content/    docs/*.md
```

## Deployment

The site is a static Vite build served by `server.mjs`, a zero-dependency Node server that precompresses text assets (brotli and gzip), marks hashed `/assets` and fonts immutable for a year, never caches `index.html`, falls back to `index.html` for client-side routes, returns a real 404 for missing assets, and exposes `/healthz`.

- **Railway** reads `railway.json`: build `npm run build`, start `node server.mjs dist`, healthcheck `/healthz`. The `site` service deploys the `claude/frankencoin-mvp-website-jt1wfr` branch on every push.
- **Vercel / Netlify** can also host `dist/` directly: `vercel.json` and `public/_redirects` carry the SPA rewrite.
- Fonts are self-hosted from `public/fonts` (latin subsets, OFL). No third-party requests are made except the Ethereum RPC on the Frankencoin page.

Local production check: `npm run build && PORT=8080 node server.mjs dist`.
