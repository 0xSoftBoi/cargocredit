# Unit economics (assumptions, not quotes)

All figures come from the deal model in `src/lib/note.ts` (run `npm run check:note` to reproduce them) and follow the structure in [19-deal-structure](/docs/19-deal-structure): interest on drawn balances for the days they are out, ACT/360, a 30-day minimum interest period per drawing, one arrangement fee per cargo, costs for the borrower's account from series one, and a note that redeems when the LC pays.

## One cargo, series scale

| item | value | note |
|---|---|---|
| LC contract value | US$2.0m | 2,000 t of feedstock at US$1,000/t, or any cargo the same size |
| Landed cost | US$1.816m | 90.8% of sale, same cost structure as CN-001 |
| Facility limit | US$1.6m | the lower of 80% of contract value and 90% of landed cost |
| Drawings | US$800k day 2 · US$800k day 11 | consignment note, then receipt and assay |
| LC pays | day 33 | five banking days after presentation on day 26 |
| Interest 14% p.a. ACT/360 | US$18,978 | 800k × 31 d + 799k × 30 d (minimum) |
| Arrangement fee 0.75% | US$15,000 | once |
| Gross revenue to the note | US$33,978 | |
| Attestation cost | US$2,500 | inspector's assay, terminal, carrier and bank signing fees |
| Legal / registry / filing | US$1,500 | HK charge filing, docs, MonetaGo check |
| Servicing + monitoring | US$1,000 | |
| Cost per cargo | US$5,000 | for the borrower's account; the edge condition |
| Net before losses | US$28,978 | 1.8% of the peak loan, 31 days out |
| All-in to the borrower | 28% p.a. equivalent | interest + fee + costs on US$1.6m for 31 days |
| Note | US$1.6m | senior US$1.28m + junior US$320k, in USDT or USDC |
| Senior due, day 40 | US$1,295,104 | SOFR 3.62% + 7.00% = 10.62% × 40/360 |
| Senior coverage | 126% | |
| Junior | +5.0% in 40 days | about 46% p.a., before carry |

## The first cargo (CN-001)

Same structure at US$100,000: a US$80,000 note funds an US$80,000 facility, interest US$949, fee US$750, gross US$1,699. The issuer bears the US$5,000 of costs, so the note nets about −US$3,300 and the junior (the founder) gets back US$11,944 of US$16,000. The first cargo buys a published repayment record, not a return, and the page says so. The trade underneath, 100 t of rendered animal fat at US$1,000/t, clears with a 9.2% gross margin on the public container rail quote and an assumed purchase price; the market check is in [21-market-data](/docs/21-market-data).

## Series one (4 cargoes, 90-day series, 2 at a time)

- Notes US$3.2m: senior US$2.56m, junior US$0.64m (20%), subscribed in USDT or USDC. Funds two US$1.6m facilities at a time; four US$2m cargoes over two turns.
- Revenue to the notes US$135,900; servicing US$4,000; expected-loss provision 2% p.a. on average outstanding ≈ US$9,400.
- Senior coupon 10.62% p.a. × 90/360 on US$2.56m ≈ US$68,000.
- To the junior before carry ≈ US$54,500; manager carry 15% ≈ US$8,200; junior net ≈ US$46,300 = 7.2% for 90 days, about 29% p.a.
- Capital utilisation 59%: each loan is out 31 days of a 45-day cycle while the notes pay for 90. Series two revolves: repaid cargoes are replaced inside the note, targeting about 85% utilisation, which is what pays for the Manager's 0.5% origination fee (doc 22).

## Sensitivities that matter

- Cost per cargo above US$5k → the borrower's all-in rises past 30% p.a. and the edge over a bank line disappears. Attestation cost must fall with reuse of the same four attestors.
- Days to LC payment: every week of delay is a week of interest to the borrower and a week of coupon to the note; past day 90 the extension clause is live.
- Utilisation: the senior earns for 90 days whether or not a cargo is out. Two cargoes at a time is the minimum that makes the junior work.
- Loss severity: with the LC paying the SPV and the eBL to its order, loss is a quality claim or a short delivery, not a disappearing cargo. The junior absorbs up to 30% of the LC going unpaid on CN-001 before the senior loses a dollar.

## What we still don't know

Real border-dwell distributions at Zamyn-Üüd, the inspector's actual lot fee at Tianjin, the trader's purchase and payment terms with the producer, and how many days the offtaker's bank took to pay its last three LCs. These come from the design-partner trader; section 9 of the deal-structure note lists them in the order they change the answer.
