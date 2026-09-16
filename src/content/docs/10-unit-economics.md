# Unit economics (assumptions, not quotes)

All figures come from the deal model in `src/lib/note.ts` (run `npm run check:note` to reproduce them) and follow the structure in [19-deal-structure](/docs/19-deal-structure): interest on drawn balances for the days they are out, ACT/360, a 30-day minimum interest period per drawing, one arrangement fee per cargo, costs for the borrower's account from series one, and a note that redeems when the LC pays.

## One cargo, series scale

| item | value | note |
|---|---|---|
| LC contract value | US$2.0m | 2,000 t of feedstock at US$1,000/t, or any cargo the same size |
| Landed cost | US$1.816m | 90.8% of sale, same cost structure as CN-001 |
| Facility limit | US$1.6m | the lower of 80% of contract value and 90% of landed cost |
| Drawings | US$800k day 11 · US$799k day 20 | nothing advances before an independent sighting; and with no collateral management agreement executed, the bonded stage is capped at the in-transit rate, so the balance waits for the bill of lading |
| Trader's own working capital | US$1.46m to day 11, US$990k to day 20 | it funds the purchase itself until someone has seen the cargo, and most of the freight until there is a document of title |
| LC pays | day 33 | five banking days after presentation on day 26 |
| Interest 14% p.a. ACT/360 | US$18,660 | both drawings charged at the 30-day minimum |
| Arrangement fee 0.75% | US$15,000 | once |
| Gross revenue to the note | US$33,660 | |
| Attestation cost | US$2,500 | inspector's assay, terminal, carrier and bank signing fees |
| Legal / registry / filing | US$1,500 | HK charge filing, docs, MonetaGo check |
| Servicing + monitoring | US$1,000 | |
| Cost per cargo | US$5,000 | for the borrower's account; the edge condition |
| Net before losses | US$28,660 | 1.8% of the loan, 22 days out |
| All-in to the borrower | 50% p.a. equivalent | 2.4% flat, annualised money-weighted on average outstanding rather than on the peak loan |
| Note | CHF 1.304m | senior CHF 1.043m + junior CHF 261k, at USD/CHF 0.8153 |
| Senior due, day 40 | CHF 1,055,204 | 10.5% × 40/365 |
| Senior coverage | 126% | |
| Junior | +3.1% in 40 days | about 28% p.a., before carry |

## The first cargo (CN-001)

Same structure at US$100,000: CHF 64,000 buys US$78,499 at the 11 September 2026 rate, interest US$931, fee US$750, gross US$1,681. The issuer bears the US$5,000 of costs, so the note nets about −US$3,300 and the junior (the founder) gets back CHF 9,206 of CHF 12,800. The first cargo buys a published repayment record, not a return, and the page says so. The trade underneath, 100 t of rendered animal fat at US$1,000/t, clears with a 9.2% gross margin on the public container rail quote and an assumed purchase price; the market check is in [21-market-data](/docs/21-market-data).

## Series one (4 cargoes, 90-day series, 2 at a time)

- Notes CHF 2.61m: senior CHF 2.086m, junior CHF 0.522m (20%). Funds two US$1.6m facilities at a time; four US$2m cargoes over two turns.
- Revenue to the notes US$135,900; servicing US$4,000; expected-loss provision 2% p.a. on average outstanding ≈ US$9,400.
- Senior coupon 10.5% p.a. × 90/365 on CHF 2.086m ≈ CHF 54,000.
- Revenue to the notes US$134,600; hedge cost, four forwards ≈ CHF 24,300; expected-loss provision 2% p.a. on average outstanding ≈ US$6,100.
- To the junior before carry ≈ CHF 26,400; manager carry 15% ≈ CHF 4,000; junior net ≈ CHF 22,400 = 4.3% for 90 days, about 17% p.a.
- Capital utilisation **39%**, not the 59% published before September 2026. The drawing now waits for a sighting and, absent a collateral management agreement, for a document of title, so the money is out for fewer days.
- Each loan is out 22 days of a 45-day cycle while the notes pay for 90.

## Series two, revolving (modelled, not promised)

The canon's answer to utilisation is a revolving note: proceeds of a repaid cargo fund the next eligible cargo on receipt, through a replenishment period, then a run-off in which no new cargo starts and the note amortises as the last ones pay ([22-trade-finance-canon](/docs/22-trade-finance-canon), 4.10). Same capital, same cargo, same two slots, five-day gap between cargoes, from `seriesRevolving()` in the model:

| | closed-end series one | revolving, 180-day replenishment | revolving, 365-day replenishment |
|---|---|---|---|
| Note life | 90 days | 209 days (180 + 29 run-off) | 394 days |
| Cargoes | 4 | 12 | 26 |
| Revenue to the notes | US$134,600 | US$403,900 | US$875,200 |
| Senior coupon | CHF 54,000 | CHF 125,400 | CHF 236,500 |
| Utilisation | 39% | 50% | 58% |
| Junior net | CHF 22,400 = 4.3% (17% p.a.) | CHF 98,500 = 18.9% (33% p.a.) | CHF 243,400 = 46.7% (43% p.a.) |

Utilisation has a ceiling of 65% with this drawing profile. All three columns are after the hedge cost, and none of them carries a manager's operating costs: no counsel, no audit, no fund administration, no engineering, no salary. The carry on series one is CHF 3,961. A business is not visible in these numbers at this size, which is the first thing a credit committee said about it ([25-credit-committee](/docs/25-credit-committee)).

Revolving helps less than the word suggests. Utilisation has a ceiling of 74% with this cargo's drawing profile, whatever the note's life: the first drawing is only 40% of contract value (the in-transit cap on a consignment note), the second comes nine days later, and the loan is out 31 days of every 36-day cycle. The lever on utilisation is the drawing profile and the gap, not the structure: an earlier or larger first drawing (which means a title document or a bonded receipt earlier in the corridor), a shorter LC settlement, and cargoes queued so that no slot waits. The revolving structure buys the junior about four points of annualised return and, more importantly, twenty cargoes of loss data instead of four.

## The transferable-credit shape, priced

If the offtaker's bank issues the credit transferable and the renderer accepts payment out of it as second beneficiary ([22-trade-finance-canon](/docs/22-trade-finance-canon), 4.14, shape iii), the note funds logistics only. The model carries this as a variant deal (`CN-001-T`), same cargo:

| | plain loan | transferable credit |
|---|---|---|
| First cargo: bank pays the renderer out of the credit | – | US$73,000 |
| First cargo: loan | US$78,500 | US$17,800 |
| First cargo: note | CHF 64,000 | CHF 15,000 |
| First cargo: revenue to the note | US$1,681 | US$958 |
| First cargo: senior | covered 118% | impaired: a CHF 15,000 note cannot carry CHF 4,077 of issuer-borne costs |
| Series cargo (US$2m): loan | US$1.6m | US$356,000 |
| Series cargo: revenue to the note | US$34,000 | US$19,150 |
| Series cargo: junior | 3.1% (29% p.a.) | 16.9% (154% p.a.) on a CHF 290,000 note |
| Series cargo: borrower's all-in on the loan | 28% p.a. | 111% p.a., because the 0.75% fee is charged on contract value against a loan a fifth the size |

The trader's margin after finance is the same to the dollar in both shapes. What changes is who is exposed to the purchase leg (the buyer's bank, not the note), how much capital the series needs (a quarter), and the fee, which must be re-based on the facility rather than the contract for the shape to be sellable to a borrower. At first-cargo scale the shape only works with transaction costs for the trader's account.

## Sensitivities that matter

- Cost per cargo above US$5k → the borrower's all-in rises past 30% p.a. and the edge over a bank line disappears. Attestation cost must fall with reuse of the same four attestors.
- Days to LC payment: every week of delay is a week of interest to the borrower and a week of coupon to the note; past day 90 the extension clause is live.
- Utilisation: the senior earns for 90 days whether or not a cargo is out. Two cargoes at a time is the minimum that makes the junior work.
- Loss severity: with the LC paying the SPV and the eBL to its order, loss is a quality claim or a short delivery, not a disappearing cargo. The junior absorbs up to 30% of the LC going unpaid on CN-001 before the senior loses a franc.

## What we still don't know

Real border-dwell distributions at Zamyn-Üüd, the inspector's actual lot fee at Tianjin, the trader's purchase and payment terms with the producer, and how many days the offtaker's bank took to pay its last three LCs. These come from the design-partner trader; section 9 of the deal-structure note lists them in the order they change the answer.
