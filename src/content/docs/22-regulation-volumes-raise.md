# Regulation, on-chain volumes and a US$5m raise (September 2026)

Read 27 September 2026. Figures are dated and sourced. Where a number comes from a secondary source or is our estimate, the text says so.

## 1. Answer first

**Raise at least US$5m and aim for US$6m. Run a lean team. Pool the junior per series. Plan the Series A for months 21–24.** Treat tallow as the pilot, and plan for volume from Mongolian minerals and Central Asian flows. This comes from the company model (`src/lib/company.ts`, `npm run check:company`) and a 10,000-path Monte Carlo over it (`npm run sim:company`, §7). The growth ramps are sized to UN Comtrade trade data and the losses to the ICC Trade Register and commodity-fraud history.

### What the trade data says (§4)

Korea imported US$2.0m of Mongolian tallow in 2025, about one cargo a year. Korea's entire waste-fat import pool from every origin was about US$282m. The first corridor proves the protocol; it cannot carry the business.

The volume has to come from mid-tier flows:

| corridor | mid-tier pool | realistic share by year 3 |
|---|---|---|
| Mongolia → China: private coal, iron ore, fluorspar, zinc (China imported US$13.5bn from Mongolia in 2025) | US$1.5–2.3bn | US$50–180m a year |
| Kazakhstan and Uzbekistan → China: agriculture, iron ore, smaller copper sellers | US$1.0–2.0bn | US$50–200m a year |

That is **US$100–380m a year of financeable cargo by year 3**. The model's evidence ramps are about US$115m (low), US$210m (mid) and US$370m (high). The original plan assumed US$460m, above even the high case, and is kept only for comparison.

### Two term changes it depends on (both now in the deal model)

1. **Series two onward revolves**, so capital is lent about 85% of the time instead of 59%.
2. **The Manager takes an origination fee of 0.5% of LC value from series two**, paid after senior principal. On closed-end series one the fee would leave an outside junior about 8% a year, so series one carries none.

On today's closed-end terms US$5m is never profitable.

### Use of the US$5m

| use | amount |
|---|---|
| Company-owned first-loss: the junior under four US$1.6m slots, earning the junior's return | US$1.28m |
| Counsel and setup: sanctions, securities, Singapore facility and pledge documents | US$0.5m |
| Operating: four people in year one, five after (US$310–400k a quarter) | US$3.22m |
| With US$6m: a further US$1m of runway, which keeps out-of-cash odds under 2% to month 36 if the Series A slips (§7) | +US$1m |

### What the model shows

| scenario | cash low point | revenue run-rate, month 36 | vs costs of US$1.6m a year |
|---|---|---|---|
| **Recommended, mid volume (about US$210m a year)** | **US$981k** | **US$1.59m** | **break-even** |
| Recommended, low volume (about US$115m) | US$231k | US$1.02m | short by US$0.6m a year |
| Recommended, high volume (about US$370m) | US$1.46m | US$2.60m | profitable from Q10 |
| Recommended, one cargo 30% short in Q7 | US$890k | US$1.52m | about break-even |
| Same US$5m, seven-person team, mid volume | runs out in Q12 | US$1.59m | costs of US$2.16m |
| US$2m, lean, mid volume | runs out in Q3 | | |

**Hiring rule:** stay at four or five people until the high-volume ramp is visible. Hire with the Series A, not with the seed.

### Series A proof, mid volume (reached at month 18 if the first cargo is on time; plan the raise for months 21–24)

- US$4.8m of notes outstanding
- 20 cargoes repaid, with a published loss and delay record
- US$0.65m revenue run-rate
- a second corridor live in Mongolian minerals or Kazakh flows

What the Series A buys is the second and third corridors. The seed proves that the attestation model works on real cargo and that the unit economics hold.

### Price

US$5m is a normal size for this round:

- The median crypto venture check in 2025 was US$5m, and the median crypto seed valuation was US$34m (PitchBook, via SVB).
- The all-sector median seed in Q2 2026 was US$4.1m at US$24m post-money (Carta).

Aim for US$25–30m post-money, which is 17–20% dilution, and soft-circle US$2.5–3m of series one senior notes alongside the round. Before CN-001 repays, expect to be priced toward the all-sector median.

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

## 4. How big the corridors are

UN Comtrade, reporter-side figures. 2025 figures may still be revised.

| flow | value | year |
|---|---|---|
| Korea imports of tallow (HS 1502) from Mongolia | 2,349 t, US$2.0m | 2025 |
| Korea tallow imports, all origins | 7,816 t, US$9.2m (Australia US$6.8m) | 2025 |
| Korea UCO and modified oils (HS 1518), all origins | 191,858 t, US$214.8m (China US$117m) | 2025 |
| Mongolia tallow exports, all destinations | 2,700 t, US$1.2m | 2023 |
| China imports from Mongolia, total | US$13.5bn: copper concentrate 5.86bn, coal 5.39bn (83 Mt), iron ore 571m, fluorspar 240m | 2025 |
| China imports from Kazakhstan, total | US$18.9bn: copper concentrate 3.24bn, cathode 2.16bn, ferroalloys 1.33bn, iron ore 550m, sunflower oil 149m | 2025 |
| China imports from Uzbekistan, total | US$1.87bn: gas 770m, copper cathode 493m, pulses 130m | 2025 |
| China UCO exports | 2.76 Mt, US$2.98bn; the 13% export tax rebate was removed from 1 Dec 2024 | 2025 |
| Korea SAF mandate | 1% from 2027, 3–5% by 2030 | policy |

**How the addressable range is built.** Large producers and state firms sell under offtake contracts with their own bank lines, so their volumes are excluded: Oyu Tolgoi and Erdenet copper concentrate, most coal, KAZ Minerals and ERG cathode and ferroalloys. What is left is the mid-tier pool:

- Mongolia: private coal (15–25% of coal), iron ore, fluorspar and zinc, about US$1.5–2.3bn.
- Kazakhstan and Uzbekistan: agriculture, iron ore and smaller copper sellers, about US$1.0–2.0bn.

Much of this trade is paid in advance or on open account in yuan, and moves as continuous rail and truck flow rather than as discrete cargoes under an LC. So the realistic share by year 3 is 3–10%, not 20–30%. Those shares, the exclusions and the Mongolian rendering capacity are our estimates; the flows are sourced.

**What this means for the product.** Minerals and grain cargoes on these lanes are bigger than US$2m, often sold on a bank payment undertaking rather than a documentary LC, and move as rail consignments with no document of title. The attestation layer is worth most there (03-first-corridor). The deal model's rules (advance by stage, one lien per cargo, a self-liquidating note) carry over unchanged. The eligibility list and the offtaker payment instrument need a version per commodity.

### Can the product work in these corridors?

**It can, but not as the tallow deal is built.** The note, the attestation layer and the waterfall carry over. Three parts of the structure do not.

**How the flows are paid today:**
- **Mongolian coal is sold at auction on the Mongolian Stock Exchange** (since Jan 2023). Bidders post a 10% deposit, settlement runs through Mongolian banks in MNT and USD, and ETT stopped new long-term border contracts in Oct 2023.
- **Buyers can now use a bank guarantee.** Rules revised in Mar 2025 replaced 100% prepayment with partial prepayment plus a bank guarantee. That guarantee runs to the seller.
- **Kazakh grain is sold to COFCO, SOHO and CITIC under China's wheat quota** (9.6 Mt, 90% of it reserved for state trading). No public source says whether it is paid by LC or in advance, or in CNY or USD.

**What a lender can hold:**
- None of these routes has a document of title. Rail runs on SMGS consignment notes; coal crosses by truck, 40.8 Mt through Gashuunsukhait–Ganqimaodu in 2025.
- The only goods a lender can control are those in a bonded or third-party yard at the border.

**Who gets paid:**
- China's FX regulator, SAFE, requires banks to check that a trade payment is genuine, and Chinese banks delayed many Central Asian CNY payments in 2023–24.
- A payment from a Chinese buyer to a Singapore SPV that is not the named seller will likely be queried. That last point is our inference.

**Product changes for the volume corridors:**
1. **Make the seller or LC beneficiary a corridor entity:** the SPV itself, a Mongolian subsidiary, or an Astana International Financial Centre (AIFC) special-purpose company. AIFC has had an investment-token framework since Oct 2024, and AIFC Court judgments are enforced directly in Kazakhstan.
2. **Payment instrument:** a CNY or USD LC or bank payment undertaking from a first-tier Chinese bank, confirmed or assigned. In Kazakhstan, use Halyk or Bank CenterCredit LCs; IFC's trade finance programme added Bank CenterCredit in Aug 2026. In Mongolia, use the exchange's buyer bank guarantee, assigned to the lender.
3. **Advance only against goods in a bonded or third-party yard** at the border (Ganqimaodu, Ceke, Dostyk, Altynkol), under a collateral-manager agreement. On rail, name the lender's agent as SMGS consignee.
4. **CNY settlement at the SPV**, with USDT and USDC used only at note level. The EU's 21st sanctions package (Jul 2026) targets A7A5 and Central Asian banks, including Mongolia's Chinggis Khaan Bank, so screen every bank in the chain.
5. **Uzbekistan through state or trade-house exporters only.** Its FX repatriation window is moving from 180 to 365 days.

**The pricing gap is real:**
- Bank of Mongolia's policy rate is 12.5% and banks lend at about 17%.
- Kazakhstan's base rate is 16.25%, and tenge business loans cost about 23%.
- DFI trade limits per bank are small: ADB's is about US$9m at Khan Bank.

So a 14% USD facility is competitive. The loans you win are ones banks turned down, which is why the attestation layer and the pooled junior (§7) matter.

**Two diligence items settled (27 Sep 2026):**
- **Mongolian coal is open to private traders.** No law or resolution puts all coal exports under state control.
  - The 2023 exchange law obliges state-owned companies to sell through the MSE.
  - Private miners sell to Chinese buyers both on the exchange and off it. Energy Resources cut its exchange volumes by 3.3 Mt in 2025.
  - An amendment bill was withdrawn in April 2025 and may come back. The Minerals Law amendments tabled in May 2026 say nothing on export control.
  - In the week of 7–11 Sep 2026, coal was about 80% of MSE turnover (MNT 699bn).
  - A facility should fit the exchange mechanics: a 10% margin deposit, partial prepayment backed by a bank guarantee, and index-linked prices. Mongolian counsel confirms before signing.
- **Kazakh grain is paid by a yuan LC from a Chinese bank, or on payment after delivery in China.**
  - Bank of China and ICBC issue LCs in Almaty.
  - A China–Kazakhstan grain platform with yuan settlement and accredited inspectors launched on 5–7 Sep 2026, with 35 Kazakh companies registered.
  - The lender's instrument is a confirmed LC from a Chinese bank. The risk is market access: in 2026 China suspended import permits for Kazakh wheat over Russian-grain concerns (USDA FAS, Apr 2026), and the Dostyk–Alashankou crossing backs up repeatedly.

**Still open:** Mongolian bank trade-finance pricing, which inspectors are posted at which crossings, and whether a Chinese bank will pay an SPV that is the named seller.

## 5. The venture market for this round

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

## 6. What to have before the first meeting

1. **Term changes written down.** A one-page change to the term sheet: series two revolves, the Manager keeps a 0.5% origination fee, and the company funds first-loss from its balance sheet. The company model already assumes all three.
2. **Sanctions counsel engaged** on the Mongolia → Tianjin → Busan origin standard (the gating item in 15-ninety-day-plan). "Engaged with a scope letter" is enough for a first meeting. "Signed off" is needed before close.
3. **Letters from the Inspector and the terminal**: they will sign per document, and total attestation cost per cargo stays at US$5k or less (the edge condition in 10-unit-economics).
4. **Soft-circled senior note capital.** US$2.5–3m of series one senior notes in USDT/USDC, subject to CN-001 repaying.
5. **CN-001 funded from the founder junior**, with every attestation published. If it repays before the round closes, lead with that line.
6. **A letter of intent from a volume corridor.** One mid-tier Mongolian coal, iron ore or fluorspar trader, or a Kazakh grain or oilseed exporter, that wants a facility. The tallow corridor proves the protocol; this letter is what shows the business can reach the evidence-mid volume (§4). Investors will ask about it first.

**Who to approach first** (they appear in the comparable rounds above): Dragonfly, ParaFi, Blockchain Capital, Coinbase Ventures, Framework, Hack VC, Pantera, Hashed Emergent, Animoca, Brevan Howard Digital. For the notes: family offices and trade-finance funds in Geneva, Zug and Singapore.

## 7. The odds: Monte Carlo over the company model

`src/lib/montecarlo.ts` runs 10,000 seeded paths through the same `runPlan()` as the tables in §1. Each path draws:

- **Volume by year 3:** triangular between US$115m, 210m and 370m a year, the evidence ramps in §4.
- **Launch delay:** 0 to 3 quarters, with probabilities 40 / 30 / 20 / 10%.
- **Revolving utilisation:** 70–92%, mode 85%.
- **Overruns:** opex at 0.95–1.3× the plan; counsel and setup at US$0.4–0.8m.
- **An outcome for every cargo:** repaid, an ordinary default, or a fraud. The losses are calibrated below.

A loss is what the LC falls short of what the cargo owes the SPV. The junior takes it first; anything beyond the junior is a senior loss.

**Loss calibration:**

| | base | stress | evidence |
|---|---|---|---|
| Ordinary default, per cargo | 0.33% (about 3% a year) | 0.9% | ICC Trade Register: long-run obligor defaults on trade loans 0.76%, import LCs 0.37%, scaled up for mid-tier non-bank lending |
| Loss when it defaults | about 20% of the loan | about 35% | ICC drawn LGD 17–23% for LCs and trade loans (2000–2020) |
| Fraud, per cargo | 0.13% | 0.5% | no public frequency; "up to 1% of deals" is cited second-hand |
| Loss on a fraud | about 85% of the loan | 100% | Agritrade about 80%, Hin Leong about 93% unrecovered, Trafigura nickel about 98% |

The base case works out to about 1.8% a year of expected loss on the average book, close to the 2% the deterministic plan deducts. The stress case is about 7%.

**Results for US$5m on a lean team** (10,000 paths):

| | junior per cargo (as the note is built) | **junior pooled per series** |
|---|---|---|
| Senior holders lose money within 36 months, base losses | 29% | **4.4%** |
| Same, stress losses | 77% | 23% |
| Out of cash by month 24 | 1.4% | 1.4% |
| Out of cash by month 36 | 30% | 31% |
| Series A-ready at month 18 | 30% | 43% |
| Series A-ready at month 24 | | 77% |

"Series A-ready" means all of: at least 16 cargoes repaid, no senior loss, a revenue run-rate of US$0.4m or more, and cash left six months later.

**What the numbers say:**

1. **Pool the junior.** A junior per cargo is about 16% of that cargo's LC. One fraud, or one default that leaves more than about 34% of the LC unpaid, goes straight through it to the senior. That is how Goldfinch and Centrifuge's trade pools lost senior money. One junior per series absorbs the same event. The series one term sheet now says so.
2. **Fraud is the risk that matters, and credit insurance does not cover it.** Insuring 90% of ordinary defaults at 0.35% of LC value hardly moves senior-loss odds (4.4% to 3.9%) and costs cash (out of cash by month 36 rises from 31% to 38%). What lowers fraud odds is the product itself: independent signed attestations, one lien per cargo checked against MonetaGo, and advances only against goods in controlled yards.
3. **Timing is the Series A risk.** With the first cargo on time, 88% of paths are Series A-ready at month 18. One quarter late, 27%. Two quarters late, none. So plan the Series A for months 21–24, and treat counsel and the first cargo as the critical path.
4. **Size of the raise:**

| raise | out of cash by month 24 | by month 36 | cash low point, 5th percentile |
|---|---|---|---|
| US$4.5m | 24% | 61% | −US$1.21m |
| **US$5m** | **1.4%** | 31% | −US$0.71m |
| **US$6m** | 0% | **1.5%** | +US$0.29m |
| US$7m | 0% | 0% | +US$1.29m |

US$4.5m falls off a cliff; US$5m is the floor. US$6m covers a Series A that slips past month 24.

5. **A seven-person team runs out by month 36 in 90% of paths.** US$2m runs out in every path.

`npm run check:company` asserts these results on 4,000 seeded paths, so a change to the model that moves them fails CI.

## Sources

- SEC: [tokenized securities statement, 28 Jan 2026](https://www.sec.gov/newsroom/speeches-statements/corp-fin-statement-tokenized-securities-012826-statement-tokenized-securities) · [SEC–CFTC MOU](https://www.sec.gov/newsroom/press-releases/2026-26-sec-cftc-announce-historic-memorandum-understanding-between-agencies) · [Regulation Crypto Assets proposal](https://www.sec.gov/newsroom/press-releases/2026-76-sec-proposes-new-regulation-crypto-assets) · [Innovation Exemption](https://www.sec.gov/newsroom/press-releases/2026-90-sec-issues-innovation-exemption-facilitate-trading-tokenized-nms-stock-request-comment) · [CDI 260.40 summary (Mondaq)](https://www.mondaq.com/unitedstates/finance/1821502/sec-staff-says-rule-506c-tokenized-offerings-may-use-on-chain-accredited-investor-attestations) · [token taxonomy (Sidley)](https://datamatters.sidley.com/2026/03/24/sec-releases-landmark-interpretation-on-application-of-u-s-securities-laws-to-crypto-assets-in-coordination-with-cftc/)
- CFTC: [Staff Letter 25-39](https://www.cftc.gov/csl/25-39/download) · [No-Action Letter 26-05](https://www.cftc.gov/csl/26-05/download) · [CoinDesk on the rule sent to White House review](https://www.coindesk.com/policy/2026/09/18/cftc-sends-crypto-rules-to-white-house-to-review-as-congress-stalls-on-clarity-act)
- CLARITY cloture: [FinTech Weekly](https://www.fintechweekly.com/news/clarity-act-cloture-vote-fails-49-50-september-2026) · GENIUS: [OCC](https://www.occ.treas.gov/news-issuances/news-releases/2026/nr-occ-2026-9.html), [Treasury](https://home.treasury.gov/news/press-releases/sb0435)
- Asia: [HK stablecoin licences](https://www.crowdfundinsider.com/2026/05/282568-hong-kong-regulated-stablecoin-rollout/) · [MAS BLOOM](https://www.mas.gov.sg/news/media-releases/2025/mas-launches-bloom-initiative-to-extend-settlement-capabilities)
- Volumes: [rwa.xyz](https://app.rwa.xyz/) · [rwa.xyz distributed vs represented](https://rwa.xyz/blog/a-new-framework-for-tokenized-assets-distributed-and-represented) · [DefiLlama stablecoins](https://stablecoins.llama.fi/stablecoins) · [Frankencoin API](https://api.frankencoin.com/ecosystem/frankencoin/info) · [Messari on Huma](https://messari.io/report/state-of-huma-finance-q4-2025) · [ADB trade-finance gap survey](https://www.adb.org/publications/adb-global-trade-finance-gap-survey) · [Contour shutdown](https://www.ledgerinsights.com/contour-blockchain-trade-finance-network-shutter/)
- Valuation: [SVB 2026 crypto outlook (PitchBook data)](https://www.svb.com/industry-insights/fintech/2026-crypto-outlook/) · [Carta, State of Pre-Seed Q2 2026](https://carta.com/data/state-of-pre-seed-q2-2026/) · [Flowjam on Carta seed data](https://www.flowjam.com/blog/seed-round-valuation-2025-complete-founders-guide)
- Trade flows: [UN Comtrade API](https://comtradeapi.un.org/public/v1/preview/C/A/HS) (reporters Mongolia 496, Korea 410, China 156) · [USDA GAIN on the UCO export rebate](https://www.fas.usda.gov/data/china-uco-export-tax-rebate-terminated) · [Korea SAF mandate (GreenAir)](https://www.greenairnews.com/?p=8125) · [Astana Times on Kazakh copper](https://astanatimes.com/2026/02/global-demand-reshapes-kazakhstans-copper-exports/) · [GTR on the ADB gap survey](https://www.gtreview.com/news/global/trade-finance-gap-stabilises-at-us2-5tn/)
- Corridors: [MSE coal auctions (Mongolian Mining Journal)](https://www.mongolianminingjournal.com/a/73448) · [ETT ends term contracts (Mysteel)](https://www.mysteel.net/news/5043499-mongolias-ett-ends-term-contracts-for-border-coal-with-china-buyers) · [SAFE notice, Dec 2023](https://www.safe.gov.cn/en/2023/1208/2262.html) · [Gashuunsukhait–Ganqimaodu volumes (Sxcoal)](https://www.sxcoal.com/en/news/detail/2070054699569188865) · [Kazakh grain wagons at the border (Orda)](https://en.orda.kz/china-or-ktz-who-is-to-blame-for-kazakh-grain-wagons-stuck-at-the-border-9412/) · [Bank of Mongolia rate (Xinhua)](https://english.news.cn/asiapacific/20260917/ce8a17805f9c46adb2326e7b6678810b/c.html) · [NBK base rate (BIS)](https://www.bis.org/speeches/20260922-statement-base-rate-national-bank-kazakhstan) · [IFC and Bank CenterCredit](https://www.ifc.org/en/pressroom/2026/ifc-and-bank-centercredit-partner-to-boost-trade-finance-in-kazakhstan) · [ADB TSCFP banks](https://www.adb.org/what-we-do/trade-supply-chain-finance-program/participating-banks) · [EU 21st package](https://www.globaltradeandsanctionslaw.com/eu-21st-sanctions-package-russia/) · [AIFC investment tokens](https://afsa.aifc.kz/afsa-enacts-aifc-investment-token-framework/) · [AIFC Court enforcement](https://court.aifc.kz/en/enforcement) · [Uzbekistan FX rules (Kun.uz)](https://kun.uz/en/news/2026/08/18/uzbekistan-to-ease-currency-rules-and-launch-export-support-system-for-businesses)
- Losses: [ICC Trade Register 2022 summary](https://library.iccwbo.org/content/tfb/pdf/ICC_Trade_Register_Report_2022_Summary_vFii.pdf) · [ICC 2019](https://iccwbo.org/news-publications/news/icc-trade-register-affirms-trade-finances-decade-long-low-risk-profile/) · [GTR on the 2025 Register](https://www.gtreview.com/news/global/distribution-a-necessity-as-capital-charges-creep-up-icc-trade-register/) · [Agritrade (GTR)](https://www.gtreview.com/news/asia/analysis-little-hope-for-banks-caught-up-in-agritrade-collapse/) · [Trafigura nickel (GTR)](https://www.gtreview.com/news/global/in-depth-trafigura-wins-blockbuster-us500mn-nickel-fraud-claim-against-prateek-gupta/) · [Hin Leong](https://uk.finance.yahoo.com/news/singapore-oil-trader-hin-leong-071311932.html) · [Stenn](https://www.financialinstitutionsnews.com/2025/02/14/stenn-fintech-collapse-whats-happened-so-far/) · [Radiant World (GTR)](https://www.gtreview.com/news/global/radiant-world-the-allegations-creditors-and-what-happens-next/) · [Goldfinch defaults (Protos)](https://protos.com/goldfinch-africa-lending-dream-ends-in-defaults-and-99-8-token-crash/) · [Maple 2022](https://finance.yahoo.com/news/maple-finances-54m-sour-debt-035326041.html)
- Diligence: [Mongolia exchange law (GMK Center)](https://gmk.center/en/news/mongolia-is-promoting-the-sale-of-coal-through-the-stock-exchange/) · [MSE rules revised Mar 2025 (Montsame)](https://montsame.mn/en/read/365328) · [Amendment withdrawn (Mining Insight)](https://en.mininginsight.mn/index.php?newsid=436) · [Minerals Law amendments 2026](https://www.mongoliaweekly.org/post/mongolia-minerals-law-amendments-2026) · [MSE coal trading, Sep 2026 (Montsame)](https://montsame.mn/en/read/409748) · [China–Kazakhstan grain platform (FCC)](https://fcc.kz/ru/novosti-korporaczii/prodkorporacziya-otkryla-kazahstanskim-eksporteram-dostup-k-kitajsko-kazahstanskoj-zernovoj-platforme/) · [USDA FAS Kazakhstan grain annual 2026](https://www.fas.usda.gov/data/gain/2026/04/kazakhstan-grain-and-feed-annual) · [Kazakhstan–China rail H1 2026](https://astanatimes.com/2026/07/kazakhstan-china-rail-freight-rises-9-to-18-7-million-tons-in-first-half-of-2026/)
- Venture: [Q2 2026 crypto VC](https://news.bitcoin.com/finance/crypto-vc-funding-jumps-31-to-5-7-billion-in-q2-2026/) · [Tare](https://fortune.com/2026/09/16/exclusive-tare-13-million-blockchain-capital-private-credit-transactions-blockchain/) · [Jia](https://www.citybiz.co/article/850325/jia-nabs-3m-led-by-coinbase-ventures-to-shrink-southeast-asias-221b-sme-credit-gap/) · [Credix](https://www.bloomberg.com/news/articles/2025-11-06/btg-patria-among-investors-in-93-million-credix-funding-round) · [Accountable](https://thedefiant.io/news/press-releases/accountable-raises-7-5m-led-by-pantera-capital-to-set-new-standard-for-real-time-financial-verification) · [OpenTrade](https://www.coindesk.com/business/2026/05/06/opentrade-raises-usd17-million-to-expand-stablecoin-yield-infrastructure) · [Midas](https://www.coindesk.com/business/2026/03/30/midas-raises-usd50-million-to-tackle-pain-point-for-tokenized-asset-investors) · [Dragonfly Fund IV](https://cointelegraph.com/news/amid-crypto-vc-shakeout-dragonfly-closes-650m-fund-with-focus-on-real-world-assets) · [ParaFi](https://www.coindesk.com/business/2026/03/24/parafi-defies-crypto-market-downturn-with-usd125-million-raise-for-new-fund-bloomberg)
