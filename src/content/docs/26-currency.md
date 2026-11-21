# The currency mismatch, measured and fixed

November 2026. The credit committee's first finding was arithmetic: the note is a Swiss-franc liability and the asset is a dollar loan, so the senior's cost of funds in dollars is higher than the rate the borrower pays ([25-credit-committee](/docs/25-credit-committee)). This note measures that gap exactly, says what it is made of, and records what the model now does about it.

## 1. Where the mismatch comes from

Every economic leg of Cargo Note 001 is in dollars. The renderer is paid in dollars, the rail and the terminal invoice in dollars, the sale contract is in dollars, and the letter of credit pays dollars. Only the liability is in francs, because the note is subscribed in ZCHF.

So the SPV has to swap, twice: francs into dollars at drawdown, dollars back into francs at redemption. It hedges the second leg with a forward at close, which is the right thing to do. But a forward is not free. By covered interest parity, selling dollars forward against francs costs the interest differential, and since 2008 it has also cost the cross-currency basis.

## 2. What it costs, exactly

From `npm run check:note`, at the September 2026 market data the model carries:

| | franc note | dollar note |
|---|---|---|
| Benchmark the coupon is quoted over | Frankencoin savings lead rate 1.00% | USD money-market rate 3.62% |
| Senior spread | 9.50% | 9.50% |
| Coupon | 10.50% | 13.12% |
| Cost of swapping it into dollars | 4.11% | nothing |
| **Senior's cost of funds, in dollars** | **14.61%** | **13.12%** |
| Borrower rate | 14.00% | 14.00% |

**The franc costs 1.49% a year more.** That number is not a market view and it is not noise. It is two things added together:

- **The Frankencoin savings premium over SARON: 1.06%.** The lead rate is 1.00% while SARON is −0.06%. Quoting the coupon over the savings rate rather than over the risk-free franc rate means paying 106 basis points for the distribution channel.
- **The cross-currency basis: 0.45%.** Covered interest parity has not held since 2008; the franc leg trades through it, and the model calibrates the basis to the market forward points ([21-market-data](/docs/21-market-data)).

The model asserts this identity, so it cannot drift: `the franc premium is the savings premium over SARON plus the basis`.

The first line of the table is the finding. **At 14.61%, the franc note is priced below its own cost of funds.** The borrower pays 14%. The dollar note, at 13.12%, is not.

## 3. What the fix is, and what it is not

The fix is to denominate the note in the currency of the asset. The model now treats currency as a property of the deal rather than a constant: `terms.noteCcy` is `'CHF'` or `'USD'`, and everything downstream follows from it.

- A dollar note buys no forward, so there is no hedge cost, no basis and no FX break-even.
- Its coupon is quoted over the USD money-market rate, because that is the benchmark a dollar investor's alternative pays.
- Francs never lent, the share of ZCHF supply and the whole FX section fall away.
- `CN-001-USD` is a deal variant alongside the franc original, sized to buy the same facility so every line is comparable.

What the fix is **not**: lending in francs. That would move the mismatch onto the trader, who buys and sells in dollars and is less able to hedge than the SPV. Matching the liability to the asset means a dollar note, not a franc loan.

## 4. The uncomfortable part: it is necessary and not sufficient

Fixing the currency recovers 149 basis points. It does not make the structure pay for itself. Across series one, four cargoes:

| | franc note | dollar note |
|---|---|---|
| Interest earned, net of the hedge | CHF 36,512 | US$74,667 |
| Senior coupon owed | CHF 54,018 | US$82,818 |
| **Shortfall on the interest leg** | **CHF 17,506** | **US$8,151** |
| Junior net | CHF 22,448 (4.3%, 17% p.a.) | US$38,855 (6.1%, 25% p.a.) |

The dollar note more than halves the shortfall and lifts the junior by about 70%. **But interest alone still does not cover the senior coupon in either shape**, and the model asserts that too.

The reason is not currency. It is time. The notes pay a coupon for every day they are outstanding; the money is only earning for the days it is actually lent. On CN-001 the note lives 40 days and the loan is out 22. Across series one, utilisation is 39%. The borrower rate that would cover the senior from interest alone is 26.2% with a franc note and 23.5% with a dollar one, against the 14% charged.

What closes that gap today is the arrangement fee: a flat 0.75% of contract value, US$60,000 across the series, 45% of all revenue. The structure is a fee business. That is a legitimate way to run short-dated trade finance, and it is how the fee survived the earlier review's scrutiny. But it should be an intentional choice, stated in the term sheet, rather than an accident of a mispriced interest leg.

The real repair for utilisation is to stop paying a coupon on money that is not lent: a delayed-draw note where the coupon accrues from drawdown rather than from closing, or a revolving structure that keeps the slot full. [10-unit-economics](/docs/10-unit-economics) models the revolving case and finds a ceiling of 65% with this cargo's drawing profile. That is the next piece of work, and it is worth more than the currency fix by an order of magnitude.

## 5. What was changed, and what was not

Changed, in the model and on the site:

1. `terms.noteCcy` on every deal spec; the model derives the exchange rate, the coupon benchmark, the forward, the hedge cost and the waterfall's currency from it.
2. New outputs: the swap drag as an annual rate, the senior's cost of funds in the trade's currency, and the borrower rate that would cover the senior from interest alone.
3. `currencyShapes()` prices the same deal both ways and returns the premium, decomposed into the savings premium and the basis.
4. `CN-001-USD`, a dollar-note variant of the first cargo.
5. The calculator has a note-currency selector; switching it rebases the note, removes the forward and re-benchmarks the coupon.
6. A new eligibility row, which **fails today**: *the borrower rate covers the senior's cost of funds in the trade's currency*. At 14% against 14.61% it does not. It passes on the dollar shape.
7. The note facts state the denomination's cost rather than presenting the franc as free.

**Not changed: the headline product is still the franc note.** Cargo Note 001 remains CHF 64,000 subscribed in ZCHF. That is a product and positioning decision, not an arithmetic one, and three things weigh on it that this model cannot settle:

- The franc and ZCHF are the distribution channel. If the investors who will actually subscribe are franc investors, 149 basis points may be a fair price for reaching them, and the honest response is to price it into the borrower rate rather than to pretend it is not there.
- The cheapest version of this structure finances a trade that is itself denominated in francs or euros. For a dollar corridor the dollar note wins; the franc note earns its keep on a franc-denominated cargo.
- A dollar note subscribed on-chain needs a dollar settlement asset, which raises its own questions the committee already flagged about stablecoin credit and liquidity.

The decision the numbers now force is explicit: **either move the note to dollars, or raise the borrower rate above 14.61% and say in the term sheet that 149 basis points of it buys franc distribution.** What the model no longer permits is charging 14% against a 14.61% cost of funds and calling the difference a margin.

## Sources

- The model: `src/lib/note.ts` (`currencyShapes`, `fxDragPa`, `swappedSeniorCostPa`, `rateToCoverSenior`) and `npm run check:note`, which asserts every figure quoted above.
- Market data and the basis calibration: [21-market-data](/docs/21-market-data).
- The finding this answers: [25-credit-committee](/docs/25-credit-committee), the chief financial officer's first point.
- Covered interest parity and the post-2008 basis: [20-academic-evidence](/docs/20-academic-evidence), section 5.
