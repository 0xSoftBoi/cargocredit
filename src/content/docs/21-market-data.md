# Market data: what the model assumes against what the market says

Every priced input in the deal model, the market observation it was checked against, the date and the source. Read 11–13 September 2026. The FX, rate and basis inputs *are* the market data now (the model reads them from `MARKET` in `src/lib/note.ts`). The trade inputs are still the sponsor's stated deal, and section 3 says what the market data does to it.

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

Two things follow. The forward the SPV can actually book is not the interest-differential forward; the market charges about 45 bp a year over it, and the model now prices the hedge that way (CHF 299 on CN-001 for 40 days, about 0.46%). And at 0.8153 rather than the earlier 0.80 assumption, CHF 64,000 buys US$78,499, not US$80,000; the note is the fixed quantity, so the facility limit, LTV (78.5%) and the trader's equity (10.6% of landed cost) all moved. `npm run check:note` asserts the calibration.

## 2. The cargo: industrial pellets into Korea

| input | model | market | as of | source |
|---|---|---|---|---|
| Sale price CFR Busan | US$160/t | US$140.45/t cfr Gwangyang | 4 Jun 2026 | Argus Biomass Markets |
| | | US$131.17/t cfr Gwangyang | 8 Apr 2026 | Argus |
| | | US$122/t CIF, 312,000 t imported in the month | Jun 2025 | Korea Customs via Bioenergy Insight |
| Supply-side benchmark | | US$150.89/t fob Vietnam, Japanese FIT spec | Apr 2026 | Argus fob Vietnam index |
| Pellet production cost | US$90/t plant gate assumed | US$80–120/t for well-run plants | 2026 | industry estimate |
| Korean import mix | | Vietnam ~49% by value, Russia ~15%, Indonesia third | 2025 | Korea Customs |
| Korean import volume | | about 5–6 Mt a year; 1.7 Mt in H1 2025 | 2025 | Bioenergy Insight |

The sponsor's US$160/t is 14% above the June 2026 industrial marker. It is possible (a winter delivery, a smaller lot, a premium spec, a buyer without a long-term Vietnamese contract) but it is not the market, and the LC has to evidence it. The model carries the marker: the calculator shows the premium next to the sale-price slider, and a cargo is not eligible unless the trader's gross margin at documented prices is at least 5%.

Note also the specification. The assay on the desk reads ash 1.4%, NCV 17.2 MJ/kg, moisture 8.1%. That is an industrial pellet (ENplus I2-equivalent), not the A1 residential grade the earlier copy named; A1 caps ash at 0.7%. The labels now say industrial.

## 3. Freight: the number that breaks the trade

| leg | model | market | as of | source |
|---|---|---|---|---|
| Rail Ulaanbaatar ↔ Tianjin, container | US$35/t assumed for bulk wagons | US$3,162 per 40HQ northbound, about US$126/t at 25 t a box | 2026 | forwarder quote |
| Rail, bulk wagon | | not published | | UBTZ and CR do not publish tariffs; UBTZ prices are set by government |
| Tianjin bonded handling | US$5/t | not published per tonne; bonded storage quoted at US$20–40 per m³ a month | 2025 | China freight guides |
| Ocean Tianjin → Busan, container | US$10/t | US$210 per FEU Qingdao → Incheon, about US$8/t | Apr 2026 | forwarder rate sheet |
| Insurance | 0.3% of value | | | assumption |
| SGS assay, one lot | US$2,500 in transaction costs | not published; quoted per lot | | SGS |
| LC issuance and confirmation | for the buyer's account | issuance 0.1–0.5% of value; confirmation 0.1–0.25% a quarter | 2025 | bank tariff guides |

At the only documented rail rate, the trade does not exist: US$126/t of rail on a cargo that sells for US$140/t. The model's US$35/t is an assumption about bulk wagons that no public tariff supports. Even at that assumption, run at the marker price the trade lands at US$99,980 against a US$100,000 sale, a gross margin of zero, and fails the eligibility gate; the check script prints this case every run. At the sponsor's US$160/t it clears with a 12.2% gross margin, 10.5% after finance.

So the honest statement of the first cargo is: the note structure works at any price; the trade underneath it works only if Interasia can show (a) a bulk-wagon rail rate from Ulaanbaatar to Tianjin well under US$50/t, or (b) a sale price well above the industrial marker, evidenced by the LC. Neither is in the public domain. Both are questions for the design-partner call, and they come before anything else on the list in the structure note.

## 4. Cost of money to the borrower

| input | model | market | as of | source |
|---|---|---|---|---|
| Borrower rate | 14% p.a. ACT/360 | private-credit trade-finance funds target 7–9% net to investors on secured, self-liquidating loans; bank facilities price at SOFR plus a margin | 2026 | Horizon Capital; fund 10-Qs |
| Arrangement fee | 0.75% flat | 0.5–1.0% flat is the range quoted in structured trade finance | 2026 | ICC Academy, bank pages |
| All-in to the borrower, CN-001 | 24.9% p.a. equivalent, 31 days | | | model |
| Trade-finance rejection rate, CAREC region | | 57% of applications rejected | 2018 | ADB survey |

The all-in is high because the fee dominates a one-month loan. For a trader that a bank would reject, the comparison is not with a bank line but with no line; the ADB numbers say that is the usual case in Mongolia's region. The rate is a pricing decision, and the calculator moves it.

## 5. What to ask Interasia for, with the data in hand

1. The last three sale contracts to the Korean buyer: price, basis, spec, LC terms, and how many days from presentation to payment.
2. The purchase contract with the producer: price at the plant gate and when it is paid.
3. A rail quote for bulk wagons Ulaanbaatar → Zamyn-Üüd → Tianjin, with transloading at the gauge break.
4. The Tianjin terminal's bonded tariff and whether it will issue a receipt to the SPV's order.
5. SGS's lot fee at Tianjin.

With those five documents the assumed rows in the tables above become market rows, and the gate in the calculator gives a yes or a no.

## Sources

ECB reference rates via api.frankfurter.dev (11 Sep 2026). Federal Reserve Bank of New York, SOFR (10 Sep 2026). SNB data portal, cube `zimoma` (Aug 2026). FXEmpire and Investing.com, USD/CHF forward rates (11–12 Sep 2026). Frankencoin contracts on Ethereum mainnet, read 13 Sep 2026. Argus Media, "S Korean utilities seek wood pellets for summer" (cfr Gwangyang US$140.45/t, 4 Jun 2026; US$131.17/t, 8 Apr 2026) and the Argus fob Vietnam index (US$150.89/t, Apr 2026). Bioenergy Insight, "Wood pellet import prices rise 7% in South Korea in June" (17 Jul 2025). Tianjin ↔ Ulaanbaatar 40HQ rail quote, SDI Logistics (2026). Qingdao → Incheon container rate sheet (Apr 2026). Warehouse-in-China cost guides (2025). Letter-of-credit fee guides (2025). ADB Trade Finance Gaps, Growth and Jobs Survey; Kim, Lee and Tan (2021).
