# Market data: what the model assumes against what the market says

Every priced input in the deal model, the market observation it was checked against, the date and the source. Read 11–13 September 2026. The FX, rate and basis inputs *are* the market data now (the model reads them from `MARKET` in `src/lib/note.ts`). The trade inputs start from the sponsor's stated unit value, US$1,000/t, and section 3 says what the market data does to them.

## 1. Rates and the franc: live, sourced, in the model

| input | model | market | as of | source |
|---|---|---|---|---|
| USD/CHF spot | 0.8153 | 0.8153 | 11 Sep 2026 | ECB reference rate, via Frankfurter |
| USD/KRW | 1,342.79 | 1,342.79 | 11 Sep 2026 | ECB reference rate |
| SOFR | 3.62% | 3.62% | 10 Sep 2026 | Federal Reserve Bank of New York |
| SARON | −0.06% | −0.06% (Aug avg) | Aug 2026 | SNB data portal, series `zimoma` |
| USD/CHF 1-month forward points | −28.0 pips (model) | −27.74 pips | 11 Sep 2026 | FXEmpire / Investing.com, spot 0.8162 |
| USD/CHF 3-month forward points | −83.5 pips (model) | −85.28 pips | 11 Sep 2026 | same |
| Cross-currency basis, CHF leg | −45 bp | calibrated | 11 Sep 2026 | the basis that makes the SOFR/SARON forward reproduce the market points above |
| Frankencoin lead rate | 1.00% | 1.00% | 13 Sep 2026 | `Savings.currentRatePPM()` on mainnet |
| ZCHF supply | 31.1m | 31.10m | 13 Sep 2026 | `Frankencoin.totalSupply()` on mainnet |

Two things follow. The forward the SPV can actually book is not the interest-differential forward; the market charges about 45 bp a year over it, and the model now prices the hedge that way (CHF 299 on CN-001 for 40 days, about 0.46%). And at 0.8153, CHF 64,000 buys US$78,499, not US$80,000; the note is the fixed quantity, so the facility limit, LTV (78.5%) and the trader's equity all follow. `npm run check:note` asserts the calibration.

## 2. The cargo: a biofuel feedstock at US$1,000/t

The sponsor's unit value is US$1,000/t. That is not a solid biofuel (industrial wood pellets land in Korea at US$120–140/t); it is the price band of liquid biofuel feedstocks: used cooking oil, tallow and other animal fats that Korean refiners buy for biodiesel, renewable diesel and sustainable aviation fuel. Mongolia's herds make animal fat the natural candidate, and grass-fed Mongolian fat is already marketed as a traceable feedstock. The model treats the cargo as rendered animal fat (tallow), 100 t, in five 20′ ISO tank containers.

| input | model | market | as of | source |
|---|---|---|---|---|
| Sale price CFR Busan | US$1,000/t (sponsor) | UCO, China fob, about US$1,080/t | Q4 2025 – Q1 2026 | market reports; Argus publishes UCO RED bulk China fob |
| | | UCO, 2026 trading range US$1,000–1,400/t | 2026 | Argus Asian UCO commentary |
| | | Biodiesel, Northeast Asia, US$1,280/t (US$1.28/kg) | Aug 2026 | procurementresource.com |
| | | Tallow, USA, US$1,467/t | Mar 2026 | IMARC |
| Purchase price at the renderer | US$730/t (assumed) | not published for Mongolia; US tallow at the top of the range says the raw fat is worth well over US$700/t at a rendering plant | | |
| Korean demand | | a major Korean refiner intensifying tallow and UCO procurement; 17% of EU SAF feedstock is animal fat | 2026 | market commentary, EASA |

The sponsor's US$1,000/t is 7% below the Chinese UCO marker and 22% below Northeast Asian biodiesel. For a feedstock of unspecified grade from a new origin that is a credible price, not an optimistic one. The eligibility gate (trader gross margin at least 5% at documented prices) passes at the sponsor's price (9.2%) and at the marker (15.9%). The LC still has to evidence the price and the specification it is tied to: FFA, MIU, sulphur and, for Korean biofuel credits, the sustainability certification (ISCC or equivalent) the buyer needs.

For the record: the two earlier drafts read the assay on the desk (calorific value, moisture, ash) as a wood pellet and priced the cargo accordingly. At pellet prices the trade did not clear. The assay now carries the feedstock parameters a refiner actually tests.

## 3. Freight: from the number that broke the pellet trade to a line item

| leg | model | market | as of | source |
|---|---|---|---|---|
| Rail Ulaanbaatar ↔ Tianjin, container | US$150/t (US$3,162 over a 21 t ISO tank) | US$3,162 per 40HQ northbound | 2026 | forwarder quote |
| Rail, bulk wagon | not used | not published | | UBTZ and CR do not publish tariffs |
| Tianjin bonded tank farm, heated storage and handling | US$15/t (assumed) | not published per tonne; bonded storage quoted at US$20–40 per m³ a month | 2025 | China freight guides |
| Ocean Tianjin → Busan, ISO tank | US$10/t | US$210 per FEU Qingdao → Incheon | Apr 2026 | forwarder rate sheet |
| Insurance | 0.3% of value | | | assumption |
| inspector's assay, one lot | US$2,500 in transaction costs | not published; quoted per lot | | inspection firms |
| LC issuance and confirmation | for the buyer's account | issuance 0.1–0.5% of value; confirmation 0.1–0.25% a quarter | 2025 | bank tariff guides |

The same rail quote that made a pellet cargo impossible (US$126/t on a US$140/t product) is 15% of a US$1,000/t cargo: material, but a line item. Landed cost is US$90,800 against a US$100,000 sale on the assumptions above. The purchase price is the assumption that matters: every US$10/t at the renderer's gate is 1% of margin.

## 4. Cost of money to the borrower

| input | model | market | as of | source |
|---|---|---|---|---|
| Borrower rate | 14% p.a. ACT/360 | private-credit trade-finance funds target 7–9% net to investors on secured, self-liquidating loans; bank facilities price at SOFR plus a margin | 2026 | Horizon Capital; fund 10-Qs |
| Arrangement fee | 0.75% flat | 0.5–1.0% flat is the range quoted in structured trade finance | 2026 | ICC Academy, bank pages |
| All-in to the borrower, CN-001 | 24.9% p.a. equivalent, 31 days | | | model |
| Trade-finance rejection rate, CAREC region | | 57% of applications rejected | 2018 | ADB survey |

The all-in is high because the fee dominates a one-month loan. For a trader that a bank would reject, the comparison is not with a bank line but with no line; the ADB numbers say that is the usual case in Mongolia's region. On a 9.2% gross margin the finance takes 1.7 points and leaves 7.5%, which is a trade a trader does.

### 4a. The trader's margin against the industry

| input | model | market | as of | source |
|---|---|---|---|---|
| Trader gross margin, CN-001 | 9.2% at US$730/t purchase (assumed) | "trading firms typically earn 3 percent or less on a given transaction" | 2019 | Trafigura, *Commodities Demystified*, p.56 |
| Worked example, crude Ghana → China | | gross US$1.50/bbl, delivery US$1.00, finance, insurance and trade credit US$0.35, net US$0.15/bbl (about 0.2% of value) | 2019 | same, p.68–69 |
| Finance as a share of gross margin | 18% at the sponsor's prices; 56% at a 3% margin | | | model, `financeShareOfMargin` |
| Break-even purchase price | US$805/t (trader's net after finance is zero) | | | model, `breakEvenPurchasePerT` |
| Eligibility gate | gross margin ≥ 5% and finance under half of the margin | | | calculator |

The 9.2% margin is a bottleneck premium if it is real (Pirrong, p.6: the tighter the constraint on a transformation, the dearer it is), and a red flag if it is not (an origin or a route that is not what the documents say pays the same premium; [22-trade-finance-canon](/docs/22-trade-finance-canon), 4.19). Either way the purchase price at the renderer's gate is the input that decides whether this finance can be carried, and the trader's last three realised margins on the lane are the first thing to ask for.

## 5. What to ask the trader for, with the data in hand

1. The sale contract and the last three LCs from the Korean buyer: price, the specification it is tied to (FFA, MIU, sulphur), certification requirements (ISCC or equivalent), and days from presentation to payment.
2. The purchase contract with the renderer: price at the gate, specification, and when it is paid.
3. A rail quote for ISO tank containers Ulaanbaatar → Zamyn-Üüd → Tianjin, with transloading at the gauge break, and whether tanks need heating in transit.
4. The Tianjin bonded tank terminal's tariff for heated storage and whether it will issue a receipt to the SPV's order.
5. the inspector's lot fee at Tianjin for an animal-fat assay.

With those five documents the assumed rows in the tables above become market rows, and the gate in the calculator gives a yes or a no on the numbers rather than on assumptions.

## Sources

ECB reference rates via api.frankfurter.dev (11 Sep 2026). Federal Reserve Bank of New York, SOFR (10 Sep 2026). SNB data portal, cube `zimoma` (Aug 2026). FXEmpire and Investing.com, USD/CHF forward rates (11–12 Sep 2026). Frankencoin contracts on Ethereum mainnet, read 13 Sep 2026. Argus Media, Asian UCO price assessments (methodology page) and market commentary on 2026 UCO ranges; price-watch.ai and energy-solutions.co on Chinese UCO around US$1,080/t; procurementresource.com, biodiesel Northeast Asia (Aug 2026); IMARC, tallow oil USA (Mar 2026); S&P Global on Platts discontinuing the FOB Southeast Asia biodiesel assessment (Feb 2026). RBC Capital Markets on Mongolian yak fat as fuel feedstock (2020); Greengrass Land; a major Korean refiner procurement commentary. Tianjin ↔ Ulaanbaatar 40HQ rail quote, SDI Logistics (2026). Qingdao → Incheon container rate sheet (Apr 2026). Warehouse-in-China cost guides (2025). Letter-of-credit fee guides (2025). ADB Trade Finance Gaps, Growth and Jobs Survey; Kim, Lee and Tan (2021). Pellet references retained in 19-deal-structure for the record.
