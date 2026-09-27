# Regulation, on-chain volumes and a US$5m raise (September 2026)

Read 27 September 2026. Figures are dated and sourced. Where a number comes from a secondary source or is our estimate, the text says so.

## 1. Answer first

**Raise US$5m. Not less. It only works if two terms change first.** This comes from the company model (`src/lib/company.ts`, `npm run check:company`), which runs the deal model forward quarter by quarter for the company that manages the notes.

**Why the earlier advice to raise US$1.5–2.5m was wrong.** The company has to fund the 20% first-loss tranche under its own notes. After that and about US$0.5m of counsel, US$2m runs out of cash in Q3, before series one has repaid. Every US$2m scenario in the model runs out.

**Why the terms have to change first.** As designed today, all borrower interest and fees go to the notes, and the company earns 15% of the junior residual: about US$4k per slot per quarter. With closed-end 90-day series, capital is lent out only 59% of the time while the senior coupon runs 100% of it. On those terms even US$5m runs out in Q9. Two changes fix it:

1. **Series two onward revolve.** New cargoes refill the facility as old ones repay, so the same capital is lent about 85% of the time.
2. **The Manager keeps 0.5% of each cargo's LC value as an origination fee.** The market range for this fee is 0.5–1.0% (21-market-data). The junior still earns about 30% a year after it.

**Use of the US$5m:**

| use | amount | why |
|---|---|---|
| Company-owned first-loss | US$1.28m | the junior under the first four US$1.6m slots; it earns the junior's return (34% p.a. gross at 59% utilisation) |
| Counsel and setup | US$0.5m | sanctions, securities, Singapore facility and pledge documents (06-raise-structure: "mid-six figures") |
| Operating | US$3.22m | four people for a year, then seven, plus audit and infrastructure: US$310–540k a quarter |

**What the plan does, per the model:**

| scenario | cash low point | profitable from | revenue run-rate at month 36 |
|---|---|---|---|
| Plan | US$829k | Q10 | US$3.2m on US$32m of notes |
| Plan, one cargo 30% short in Q7 | US$777k | Q11 | US$3.1m |
| Growth two quarters late | runs out in Q10, after month 27 | Q12 | US$2.2m |
| Half the planned volume | runs out in Q10, after month 27 | not within 36 months | US$1.7m |
| Same US$5m on today's closed-end terms | runs out in Q9 | not within 36 months | US$1.1m |

**Series A milestones at month 18 (end of Q6) on plan:**
- US$6.4m of notes outstanding
- 26 cargoes repaid
- about US$23m of cargo financed that quarter
- US$0.87m revenue run-rate

Each one grows every quarter after that. By month 36 the plan has US$32m of notes and about 240 cargoes repaid. The weak scenarios reach month 18 with cash lasting to month 27, which gives nine months to close a Series A. That margin is what the US$5m buys.

**Structure and price of the round.** Raise it as equity, and soft-circle US$2.5–3m of series one senior notes next to it, so investors see lending capital as well as a cap table. US$5m is a normal size for this round, not a stretch:

- The median crypto venture check in 2025 was US$5m, and the median crypto seed valuation was US$34m (PitchBook, via SVB).
- The all-sector median seed in Q2 2026 was US$4.1m at a US$24m post-money, about 18% dilution (Carta).

Aim for a US$25–30m post-money, which is 17–20% dilution. Before CN-001 repays, expect to be priced toward the all-sector median rather than the crypto one.

## 2. What the SEC and CFTC actually changed

Nothing in 2025–26 created a new route for tokenized trade-finance notes. They are debt securities and are sold under Reg S (offshore) and Reg D 506(c) (US accredited). What changed is that those routes got easier to run on-chain, and the tone got friendlier.

| date | action | effect on us |
|---|---|---|
| 28 Jan 2026 | SEC staff statement on tokenized securities: a tokenized security is still a security | Our note is a security; Reg S / Reg D as before |
| 11 Mar 2026 | New SEC–CFTC MOU and joint harmonization initiative | Indirect; the channel for future collateral rules |
| 17 Mar 2026 | SEC token taxonomy (coordinated with the CFTC); "digital securities" is one category | We are a digital security; no new relief |
| 21 Jul 2026 | **SEC CDI 260.40**: 506(c) tokenized offerings may verify accreditation by on-chain attestation, under the conditions of the Latham & Watkins no-action letter (Mar 2025) | Directly useful for US holders. The minimums carry over: US$200k for individuals, US$1m for entities |
| 18 Aug 2026 | Proposed Regulation Crypto Assets, including a US$5m startup exemption | **Excludes tokenized securities.** Not a route for the notes. Our equity round is ordinary Reg D |
| 17 Sep 2026 | SEC Innovation Exemption for trading tokenized NMS stock | Only covers listed US shares, not our notes; a sign of the SEC's posture |
| 15 Sep 2026 | CLARITY Act fails Senate cloture 49–50 (60 needed); a motion to reconsider is filed | Policy keeps coming as agency exemptions that can be reversed; do not pitch on legislation |
| Dec 2025 – Sep 2026 | CFTC Staff Letter 25-39 (tokenized collateral), No-Action Letter 26-05 (Feb 2026: payment stablecoins as futures margin), FAQs updated 24 Sep | Only matters if we hedge cargo price with futures |
| Feb – Jun 2026 | GENIUS Act rules proposed (OCC, Treasury, FinCEN/OFAC, FDIC); none final | USDT is not a permitted payment stablecoin in the US, so US holders use USDC only |
| May 2026 | Hong Kong grants its first stablecoin licences, both to HKD issuers | Neither USDT nor USDC is HK-licensed; the notes are for professional investors only in HK |
| Oct 2025 | MAS BLOOM names trade finance as a first use case for settlement in tokenized deposits and stablecoins | A regulator that wants this use case; worth a conversation |

**Why the notes moved to USDT and USDC.** ZCHF had 30.94m on Ethereum at block 26,067,519 (34.2m across all chains, CHF). Series one at US$3.2m would have been about 9% of the Ethereum float, and the franc added a forward and a −45 bp basis cost to a trade that is paid in dollars. USDT (US$183.7bn) and USDC (US$76.5bn) take both problems away. The price is regulatory: USDT is not MiCA-authorised and not GENIUS-permitted, so it is offered offshore only.

## 3. On-chain volumes

| measure | value | as of | source |
|---|---|---|---|
| Tokenized RWAs, "distributed" (transferable between investor wallets, ex-stablecoins) | US$38.6bn | 27 Sep 2026 | rwa.xyz |
| of which US Treasuries | US$14.7bn (38%) | same | rwa.xyz |
| of which credit (asset-backed, specialty, corporate, diversified) | about US$7.9bn | same | rwa.xyz |
| "Represented" (the chain only records the asset; 88% of it is Broadridge DLR repo) | US$358bn | same | rwa.xyz; do not add to headline totals |
| Growth of the distributed figure | about +25% since May 2026; about 3× in 12 months | | secondary sources; rwa.xyz changed method in Nov 2025, so this is unverified |
| Stablecoins, all pegs | US$313bn, +6% in 12 months, +80% in 24 | 27 Sep 2026 | DefiLlama |
| Tokenized trade finance specifically | no tracker reports it; our estimate is well under US$1bn | | estimate |
| Huma, cumulative payment-financing volume | more than US$14bn | end June 2026 | Huma, Messari |
| Maple TVL | US$3.0bn | 27 Sep 2026 | DefiLlama |
| Global trade-finance gap | US$2.5tn; 41% of SME applications rejected | ADB survey, Dec 2025 | ADB |

**What to say in the deck.** On-chain credit is real (about US$8bn transferable, Maple US$3bn, Huma past US$14bn of volume). On-chain *trade finance against physical cargo* is close to zero. Contour shut down in Nov 2023 and Marco Polo went insolvent in Feb 2023. Goldfinch and Centrifuge's trade pools lent against a borrower's word, and the market punished that. The gap is US$2.5tn. Pitch the empty category and the reason it is empty (nobody could prove the cargo), not the RWA total.

## 4. The venture market for this round

- **Money in.** Crypto VC was US$20.3bn in 2025 (Galaxy). H1 2026 was US$10.0bn across 744 deals, on pace for about US$20bn.
- **Where it went.** In Q2 2026, 78% of capital went to later stages, and the median deal was a record US$4.9m.
- **Fund supply.** Only five new crypto funds closed in Q2 2026, the fewest since 2019.
- **Funds that name this category.** Dragonfly's US$650m Fund IV (Feb 2026) names private credit. ParaFi raised US$125m (Mar 2026) for tokenization.

**Comparable 2025–26 rounds:**

| company | date | amount | lead | at the time |
|---|---|---|---|---|
| Tare | Sep 2026 | US$13.25m seed | Blockchain Capital (Apollo, Janus Henderson in) | private-credit exchange; US lending licences |
| Dow Protocol | Aug 2026 | US$10.5m seed | MH Ventures, Animoca and others | receivables advances for merchants |
| OpenTrade | May 2026 | US$17m | Mercury, Notion (a16z crypto in) | US$200m TVL |
| Jia | May 2026 | US$3m seed | Coinbase Ventures | live SME lending in Kenya and the Philippines |
| Midas | Mar 2026 | US$50m Series A | RRE, Creandum | US$1.7bn issued |
| Credix | Nov 2025 | R$500m (R$30m equity + R$470m FIDC debt) | Patria | R$275m originated in 12 months |
| Accountable | Oct 2025 | US$7.5m | Pantera | pre-mainnet |

**What a US$5m seed in this space has behind it:** live originations with repayment data, committed lending capital next to the equity, a licence or counsel-backed perimeter, and a team with credit or trade-finance underwriting experience. See section 1 for the price.

## 5. What to have before the first meeting

1. **Term changes written down.** A one-page change to the term sheet: series two revolves, the Manager keeps a 0.5% origination fee, and the company funds first-loss from its balance sheet. The company model already assumes all three.
2. **Sanctions counsel engaged** on the Mongolia → Tianjin → Busan origin standard (the gating item in 15-ninety-day-plan). "Engaged with a scope letter" is enough for a first meeting. "Signed off" is needed before close.
3. **Letters from the Inspector and the terminal**: they will sign per document, and total attestation cost per cargo stays at US$5k or less (the edge condition in 10-unit-economics).
4. **Soft-circled senior note capital.** US$2.5–3m of series one senior notes in USDT/USDC, subject to CN-001 repaying.
5. **CN-001 funded from the founder junior**, with every attestation published. If it repays before the round closes, lead with that line.
6. **A second trader or corridor in the pipeline**, so the story does not depend on one borrower.

**Who to approach first** (they appear in the comparable rounds above): Dragonfly, ParaFi, Blockchain Capital, Coinbase Ventures, Framework, Hack VC, Pantera, Hashed Emergent, Animoca, Brevan Howard Digital. For the notes: family offices and trade-finance funds in Geneva, Zug and Singapore.

## Sources

- SEC: [tokenized securities statement, 28 Jan 2026](https://www.sec.gov/newsroom/speeches-statements/corp-fin-statement-tokenized-securities-012826-statement-tokenized-securities) · [SEC–CFTC MOU](https://www.sec.gov/newsroom/press-releases/2026-26-sec-cftc-announce-historic-memorandum-understanding-between-agencies) · [Regulation Crypto Assets proposal](https://www.sec.gov/newsroom/press-releases/2026-76-sec-proposes-new-regulation-crypto-assets) · [Innovation Exemption](https://www.sec.gov/newsroom/press-releases/2026-90-sec-issues-innovation-exemption-facilitate-trading-tokenized-nms-stock-request-comment) · [CDI 260.40 summary (Mondaq)](https://www.mondaq.com/unitedstates/finance/1821502/sec-staff-says-rule-506c-tokenized-offerings-may-use-on-chain-accredited-investor-attestations) · [token taxonomy (Sidley)](https://datamatters.sidley.com/2026/03/24/sec-releases-landmark-interpretation-on-application-of-u-s-securities-laws-to-crypto-assets-in-coordination-with-cftc/)
- CFTC: [Staff Letter 25-39](https://www.cftc.gov/csl/25-39/download) · [No-Action Letter 26-05](https://www.cftc.gov/csl/26-05/download) · [CoinDesk on the rule sent to White House review](https://www.coindesk.com/policy/2026/09/18/cftc-sends-crypto-rules-to-white-house-to-review-as-congress-stalls-on-clarity-act)
- CLARITY cloture: [FinTech Weekly](https://www.fintechweekly.com/news/clarity-act-cloture-vote-fails-49-50-september-2026) · GENIUS: [OCC](https://www.occ.treas.gov/news-issuances/news-releases/2026/nr-occ-2026-9.html), [Treasury](https://home.treasury.gov/news/press-releases/sb0435)
- Asia: [HK stablecoin licences](https://www.crowdfundinsider.com/2026/05/282568-hong-kong-regulated-stablecoin-rollout/) · [MAS BLOOM](https://www.mas.gov.sg/news/media-releases/2025/mas-launches-bloom-initiative-to-extend-settlement-capabilities)
- Volumes: [rwa.xyz](https://app.rwa.xyz/) · [rwa.xyz distributed vs represented](https://rwa.xyz/blog/a-new-framework-for-tokenized-assets-distributed-and-represented) · [DefiLlama stablecoins](https://stablecoins.llama.fi/stablecoins) · [Frankencoin API](https://api.frankencoin.com/ecosystem/frankencoin/info) · [Messari on Huma](https://messari.io/report/state-of-huma-finance-q4-2025) · [ADB trade-finance gap survey](https://www.adb.org/publications/adb-global-trade-finance-gap-survey) · [Contour shutdown](https://www.ledgerinsights.com/contour-blockchain-trade-finance-network-shutter/)
- Valuation: [SVB 2026 crypto outlook (PitchBook data)](https://www.svb.com/industry-insights/fintech/2026-crypto-outlook/) · [Carta, State of Pre-Seed Q2 2026](https://carta.com/data/state-of-pre-seed-q2-2026/) · [Flowjam on Carta seed data](https://www.flowjam.com/blog/seed-round-valuation-2025-complete-founders-guide)
- Venture: [Q2 2026 crypto VC](https://news.bitcoin.com/finance/crypto-vc-funding-jumps-31-to-5-7-billion-in-q2-2026/) · [Tare](https://fortune.com/2026/09/16/exclusive-tare-13-million-blockchain-capital-private-credit-transactions-blockchain/) · [Jia](https://www.citybiz.co/article/850325/jia-nabs-3m-led-by-coinbase-ventures-to-shrink-southeast-asias-221b-sme-credit-gap/) · [Credix](https://www.bloomberg.com/news/articles/2025-11-06/btg-patria-among-investors-in-93-million-credix-funding-round) · [Accountable](https://thedefiant.io/news/press-releases/accountable-raises-7-5m-led-by-pantera-capital-to-set-new-standard-for-real-time-financial-verification) · [OpenTrade](https://www.coindesk.com/business/2026/05/06/opentrade-raises-usd17-million-to-expand-stablecoin-yield-infrastructure) · [Midas](https://www.coindesk.com/business/2026/03/30/midas-raises-usd50-million-to-tackle-pain-point-for-tokenized-asset-investors) · [Dragonfly Fund IV](https://cointelegraph.com/news/amid-crypto-vc-shakeout-dragonfly-closes-650m-fund-with-focus-on-real-world-assets) · [ParaFi](https://www.coindesk.com/business/2026/03/24/parafi-defies-crypto-market-downturn-with-usd125-million-raise-for-new-fund-bloomberg)
