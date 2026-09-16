# Deal structure: how a cargo loan is built, and how Cargo Note 001 follows it

Research notes, September 2026. This is the structure behind `src/lib/note.ts`, the calculator, the cash-flow chart and the note facts. It replaces the earlier note maths, which had six errors listed at the end. Every number is an assumption until the trader's contract prices replace it; the sources are at the bottom.

## 1. The shape professional traders use: transactional, self-liquidating

Commodity trade finance at Vitol, Trafigura, Glencore and the banks that fund them is done cargo by cargo, not against the trader's balance sheet. The bank finances one identified purchase, takes the goods and the sale receivable as security, and is repaid by the buyer paying the bank directly. The loan is *self-liquidating*: the cargo's own sale pays it off, and the lender never depends on the trader having cash. Federated Hermes describes the asset class as "short-term, self-liquidating loans, secured by the underlying goods and priced at a spread over short-duration benchmarks such as SOFR"; the ICC Trade Register puts exposure-weighted default rates on export letters of credit at 0.02% and on short-term import/export loans at 0.06%.

Cargo Note 001 follows this exactly:

| element | CN-001 |
|---|---|
| Purchase | 100 t of rendered animal fat (tallow), a biofuel feedstock, at the renderer's gate in Mongolia, US$730/t (assumed) |
| Movement | 5 × 20′ ISO tank containers by rail Ulaanbaatar → Zamyn-Üüd → Tianjin (US$150/t: the public container quote over a 21 t tank), bonded heated tank storage and handling (US$15/t, assumed), short-sea Tianjin → Busan (US$10/t), insurance 0.3% |
| Landed cost | US$90,800 |
| Sale | fixed price US$1,000/t CFR Busan to a Korean offtaker, sight LC for US$100,000 issued by the offtaker's bank to the SPV; 7% below the Chinese UCO marker of about US$1,080/t and well below Northeast Asian biodiesel at US$1,280/t (August 2026) |
| Trader's gross margin | US$9,200 (9.2%) before finance; 15.9% at the marker price ([21-market-data](/docs/21-market-data)) |
| Lender | the issuer SPV, Singapore |
| Repayment | the LC pays the SPV; the SPV keeps what it is owed and releases the remainder to the trader |

The unit value matters. The sponsor's number is US$1,000/t, which puts the cargo in the biofuel-feedstock class (used cooking oil, tallow, other animal fats) that Korean refiners buy for biodiesel, renewable diesel and sustainable aviation fuel, and not in the wood-pellet class the earlier drafts assumed from the assay. At US$1,000/t a US$100,000 LC is 100 t, five ISO tanks, and the only public rail quote on the lane (US$3,162 per box) is 15% of the cargo's value rather than 90%. Mongolia's herds make it a plausible origin: grass-fed animal fat from Mongolian herder networks is already marketed as a traceable feedstock, and a major Korean refiner is procuring tallow and UCO.

## 2. The borrowing base: advance by stage, never more than the need

A bank does not lend 80% of a cargo's value on day one. It lends against a *borrowing base*: an advance rate per class of collateral, applied to eligible value, re-marked as the cargo moves. Typical ranges in structured commodity finance: 60–85% of eligible value after reserves, with receivables under confirmed LCs at the top and goods in transit under non-title documents at the bottom.

CN-001's stages, each unlocked by a registered attestor's signature:

| stage | evidence | advance | why |
|---|---|---|---|
| Renderer's gate, Mongolia | none the lender can rely on | 0% | Mongolian enforcement is judicial-only, 18–36 months |
| On rail | SMGS consignment note (carrier) + HK charge | 40% | proves carriage, not title |
| Tianjin bonded zone | tank-farm receipt to the SPV's order (terminal) + assay (inspector: FFA, MIU, titre, sulphur) | 80% | goods identified, graded, in a customs-controlled zone, held to the lender's order |
| At sea | eBL to the SPV's order (carrier, MLETR platform) | 80% | a document of title under UK ETDA 2023 / SG ETA 2021 |
| Documents presented, LC paid | bank payment | repayment | the receivable has become cash |

Two further rules, both standard:

- **Never more than the trader has paid out.** The advance funds real disbursements (supplier at loading, rail and handling at Tianjin, ocean freight and insurance at the eBL). The model draws up to the stage cap or the cumulative funding need, whichever is lower.
- **Nothing before a sighting.** The protocol's rule is that an independent assay and a payment instrument are required before any advance. An earlier version of this model ignored it and drew US$40,000 on day 2 against the rail consignment note, nine days before anyone had seen the cargo: 51% of the loan on the weakest evidence in the file, against a document the table above says proves carriage and not title. An adversarial review found it ([25-credit-committee](/docs/25-credit-committee)). The model now advances nothing until a sighting has happened, so on CN-001 the whole US$78,499 is drawn on day 11 against the assay and the tank receipt, and **the trader funds the US$73,000 purchase from its own cash for eleven days**. Whether it can is the first question to ask it. Buying a load-port inspection at the renderer's gate moves the first drawing back to day 2 and is modelled as an option.
- **Trader equity.** The facility is capped at 80% of contract value and at 90% of landed cost, so the trader funds at least 10% of the cargo from its own cash (US$12,300, 13.5% of landed cost, in the base case). A trader with no money in the cargo has no reason to deliver it.
- **The note is the fixed quantity.** CHF 64,000 is what is issued; what it buys in dollars depends on the spot rate at close (US$78,499 at the 11 September 2026 reference rate of 0.8153). The facility limit is the lowest of that, the advance cap and the equity cap. Anything the limit does not need stays in escrow and comes back at redemption.

Metrics that come out of this, in the register lenders use:

| metric | CN-001 base case |
|---|---|
| Loan-to-value (loan / LC contract value) | 78.5% |
| Collateral coverage (LC / everything owed to the SPV) | 1.25× |
| Trader equity (landed cost − loan) / landed cost | 13.5% |

## 3. Cost of carry: interest on what is drawn, for the days it is out

Interest accrues on the drawn balance from the day of each drawing to the day the LC pays, on an ACT/360 basis (the USD money-market convention). A minimum interest period per drawing (30 days here) is standard for short transactional loans; it stops a lender doing all the work of a cargo for a week's interest. An arrangement fee is charged once per transaction, as a percentage of contract value.

| line | CN-001 |
|---|---|
| Drawing 1: US$40,000, day 11 → day 33 | 22 days, charged as 30 (the minimum) = US$467 |
| Drawing 2: US$38,499, day 20 → day 33 | 13 days, charged as 30 (the minimum) = US$449 |
| Arrangement fee 0.75% × US$100,000 | US$750 |
| All-in to the borrower | US$1,666 = 2.1% of the loan, about 43% p.a. money-weighted over the days it is out |

Two things about that annualised figure. It is now computed on average outstanding rather than on the peak loan, which is the money-weighted convention and gives a higher number. And it rose when the drawings moved later, because the same 30-day minimum interest period is spread over fewer days. Both are artefacts of quoting a one-month loan in annual terms; the flat 2.1% is the honest headline, and the term sheet should quote it that way.

The all-in rate is high because the fee dominates on a one-month loan; that is the reality of short-tenor trade finance and the reason turnover matters more than margin to a trade-finance book. Private-credit trade-finance funds in Asia target 7–9% net to their investors on secured, self-liquidating loans; unbanked mid-tier traders pay well above that. The 14% + 0.75% pricing is a decision, not a market fact, and the calculator lets you move both.

The earlier draft charged the trader 14% for 90 days on money it used for 31, and charged the 0.75% fee twice ("× 2 turns") for one cargo. Both are gone.

## 4. Two maturities: expected and legal final

A trade-finance note redeems when the cargo pays, not on a calendar date. Term sheets carry an *expected maturity* (here day 40: the LC pays on day 33, five banking days after a compliant presentation on day 26, plus a week to convert and settle) and a *legal final maturity* (day 90) with a defined extension in enforcement (30 days). The senior coupon accrues from closing to the day of redemption, ACT/365 (the Frankencoin savings convention), so noteholders are paid for exactly the days their francs were out and no cash sits idle for 50 days at 10.5%.

| | |
|---|---|
| Senior | CHF 51,200 |
| Coupon | lead rate 1.00% + 9.50% = 10.50% p.a. |
| Expected redemption | day 40 → coupon CHF 589, senior due CHF 51,789 |
| Legal final | day 90 (+30 in enforcement) |

If the LC pays late, the borrower keeps paying interest to the day it repays and the coupon keeps accruing; the calculator's "day the LC pays" slider shows both.

## 5. The currency leg: hedged with a forward, priced off the rates

The loan is dollars, the note is francs. The professional answer is not a "buffer" but a forward: at close the SPV sells the expected USD repayment (principal + interest + fee) forward for CHF. The forward rate is the spot rate adjusted by the interest differential:

    forward = spot × (1 + r_CHF × T) / (1 + r_USD × T)

With SOFR at 3.62%, SARON at −0.06% and a −45 bp basis (September 2026, see below), a 40-day forward on USD/CHF 0.8153 is 0.8116: the hedge costs about CHF 299 (0.46%) on CN-001, and that cost is a line in the cash flows. Unhedged, a 14.5% fall in the dollar would impair the senior; hedged, the note sits on the forward and the dollar can do what it likes. The junior carries any residue (for example if the LC pays less than the hedged notional and the forward is closed out at spot).

One correction from the literature: covered interest parity has not held since 2008, so the market forward sits off the rate-differential forward by the *cross-currency basis*, which for CHF against the dollar is usually negative and widens sharply over quarter-ends (see [20-academic-evidence](/docs/20-academic-evidence), section 5). The model carries the basis as an input, calibrated at −45 bp to the market forward points of 11 September 2026 ([21-market-data](/docs/21-market-data)), and the rule is: book the forward at close, on a date that does not straddle a quarter-end.

## 6. The waterfall

At redemption the SPV has converted what it received. It pays, in order: (1) expenses, (2) senior coupon, (3) senior principal, (4) junior principal, (5) the residual 85% to the junior and 15% to the manager as carry. Interest before principal is the securitisation convention; for a single bullet note the order within the senior does not change who gets paid, but it is the order counsel will draft.

CN-001 base case, in CHF:

| | |
|---|---|
| Received (US$80,180 at the forward 0.8116) | 65,072 |
| Transaction costs, borne by the issuer for the first cargo | −4,077 |
| Senior coupon | −589 |
| Senior principal | −51,200 |
| Junior principal (CHF 12,800 subscribed) | −9,206 |
| Residual / carry | 0 |

Senior coverage is 118%. The junior loses 28% and the founder, who is the junior, pays about CHF 3,600 for a published repayment record. That is on purpose and it is said on the page. From series one the transaction costs are for the borrower's account and deducted from the advance, as they are in every bank facility; at the US$2m series size the same structure returns about 3.4% to the junior in 40 days.

## 7. Series one, aggregated honestly

The earlier unit-economics note counted seven US$1.4m loans against US$3.2m of capital in 90 days, which does not fit. The model's version: CHF 2.61m of notes (senior 2.086m, junior 0.522m) fund two US$1.6m facilities at a time; four US$2m cargoes over a 90-day series, two turns. Figures from `npm run check:note`, September 2026 market inputs.

| | |
|---|---|
| Revenue to the notes (interest + fees, 4 cargoes) | US$135,900 |
| Senior coupon, 10.5% × 90/365 on CHF 2.086m | CHF 54,000 |
| Servicing kept by the note, 4 × US$1,000 | US$4,000 |
| Expected loss provision, 2% p.a. on average outstanding | US$9,400 |
| Hedge cost, 4 forwards | CHF 24,300 |
| To the junior before carry | CHF 26,400 |
| Manager carry 15% | CHF 6,900 |
| Junior net | CHF 22,400 = 4.3% for 90 days, about 17% p.a. |
| Capital utilisation (average loan / capital) | 59% |

Utilisation is the number to watch: the notes pay 10.5% for 90 days while each loan is out for 31. A revolving series, or notes that close as cargoes are attested, is how a real programme fixes that, and it is the design question for series two.

## 8. What was wrong before

1. **The wrong commodity behind the number.** Two drafts read the assay (calorific value, moisture, ash) as a wood pellet and priced 74.48 t at US$100,000, which no pellet market supports; a third repriced it as 625 t of pellets and found the freight killed the trade. The sponsor's unit value is US$1,000/t: a biofuel feedstock, 100 t, in tanks. The assay now reads like one (FFA, MIU, titre, sulphur) and the freight is 15% of value.
2. **Interest for 90 days on a 31-day loan.** Interest now accrues per drawing, ACT/360, to the day the LC pays.
3. **The arrangement fee charged twice** ("0.75% × 2 turns") on one cargo. Once.
4. **Collections equal to the loan.** The model treated repayment as the whole collection; the LC is US$100,000, the SPV keeps US$81,699 and the trader's margin is real money that goes back to the trader.
5. **No trade behind the loan.** There was no purchase price, freight or margin, so nothing checked whether the trader could afford the finance or had any money in the cargo. Now the landed cost, the trader's equity and its net margin are computed and shown.
6. **The dollar leg left to a "buffer".** Now a forward priced off SOFR and SARON, with its cost stated; and the break-even move shown for the unhedged case.
7. **Three different fee schedules** on three pages (1% issuer fee, 0.5% + 10%, 1% + 15%). Now one: no management fee, 15% carry on the junior residual, transaction costs borne by the issuer for CN-001 and by the borrower thereafter.
8. **Capital and deployments that did not fit** in series one. Now four cargoes, two at a time, with utilisation shown.
9. **The series aggregation converted revenue at spot and never charged the hedge.** Found by an adversarial review in September 2026 ([25-credit-committee](/docs/25-credit-committee)). The per-cargo model has always booked the forward's cost; `seriesOne()` and `seriesRevolving()` did not, which overstated the junior by CHF 24,346 across four cargoes. Series one's junior net falls from CHF 39,000 (7.5%, about 30% p.a.) to CHF 18,300 (3.5%, about 14% p.a.). Every page quoting the old figure has been corrected.

## 9. What the trader needs to give us

The model's inputs, in the order they change the answer: the sale contract and LC terms (sight or usance, confirmed or not, and the specification the price is tied to: FFA, MIU, sulphur, and any sustainability certification such as ISCC the Korean buyer needs for biofuel credits); the purchase price and payment terms with the Mongolian renderer (how much is paid at loading); the ISO-tank rail rate and transloading cost and dwell at Zamyn-Üüd; Tianjin bonded tank-farm charges (heated storage) and the terminal's willingness to issue receipts to the SPV's order; ocean freight Tianjin → Busan for tanks; the SGS lot fee; and the days between discharge at Busan and the offtaker's bank's payment on its last three LCs.

## 10. What the credit does: four outcomes, and the fall-back value

Added after the trade-finance canon was read ([22-trade-finance-canon](/docs/22-trade-finance-canon), 4.1, 4.5, 4.18). A documentary credit pays only against a complying presentation; banks deal in documents, not goods. The model now carries the credit's outcome as an input, and the calculator has a selector for it. Figures from `npm run check:note`.

| outcome | what happens | CN-001 base case |
|---|---|---|
| Paid | complying presentation on day 26, paid day 33 | senior cover 118%, junior −28% (the first cargo's published cost) |
| Cured | first presentation discrepant, cured and re-presented; paid 10 days late | paid day 43; borrower interest rises to US$1,117; senior cover 117.6% |
| Collection | documents refused under the credit and sent on collection (URC 522, documents against payment); the buyer pays against the documents 15 days late, without a bank undertaking | paid day 48; same coverage, but the bank's undertaking is gone and the buyer's price regret is live again |
| Failed | nobody pays against the documents; after the cure period and 30 days to sell, the SPV disposes of 100 t at the marker (US$1,080/t) less a 25% haircut and US$6,000 of selling costs | US$75,000 on day 73; lender short US$6,281; senior cover 108%; junior −68%; the senior is impaired past a 29.6% haircut |

Two rules follow. The disbursements go to the payee, never the trader: each drawing is paid to the renderer, the railway, the terminal or the carrier against its own document, for the trader's account, because a commodity is hard to divert and cash is not (Pirrong p.16). And the credit's required documents are the attestation set, so that a compliant presentation and a fully attested cargo are one event; the desk now shows how many of the credit's documents are signed.

The credit itself is held in the DealSpec as the fields banks use (form, rules, confirmation, expiry, latest shipment, presentation period, documents required, sanctions wording). For CN-001 the rules, the confirmation and the sanctions wording are unknown until the draft credit is seen, and the note facts say so rather than assuming.

The trader's economics against the industry: gross margin 9.2% at the assumed purchase price against an industry norm of 3% or less (Trafigura); finance takes 18% of the margin at these prices and would take 56% of a 3% margin; the break-even purchase price, at which the trader's net after finance is zero, is US$805/t against the assumed US$730/t. The single input that decides whether this trade carries its finance is the one marked "assumption".

## Sources

- Federated Hermes, "Why invest in trade finance?" (trade finance strategy page): short-term, self-liquidating, secured, priced over SOFR.
- ICC Trade Register 2024 (2023 data) via Trade Finance Global and GTR: default rates by product.
- ICC Academy, "A comprehensive introduction to commodity trade finance"; Erste Group, "Structured trade finance"; Reed Smith, "Unlocking capital in transit": borrowing-base mechanics and advance-rate ranges (60–85% of eligible value, receivables under LC at the top, goods in transit under non-title documents at the bottom).
- Biofuel feedstock markers: Chinese UCO about US$1,080/t (Q4 2025 to Q1 2026, market reports; Argus publishes UCO RED bulk China fob assessments); Northeast Asia biodiesel US$1.28/kg (August 2026, procurementresource.com); US tallow US$1,467/t (March 2026, IMARC). RBC Capital Markets, "Fuel without the fossils: monetising yak fat from Mongolia" (2020); Greengrass Land, Mongolian grass-fed animal-fat feedstock; a major Korean refiner's tallow and UCO procurement (2026 market commentary).
- For the record, the pellet reading the earlier drafts used: Bioenergy Insight, "Wood pellet import prices rise 7% in South Korea in June" (2025), US$122/t CIF; Argus, cfr Gwangyang US$140.45/t (June 2026).
- FRED / New York Fed, SOFR 3.62% (10 September 2026); SNB, policy rate 0.00% and SARON −0.04% (September 2026).
- Frankencoin savings module, `currentRatePPM()` read from mainnet: 1.00% p.a. (13 September 2026); ZCHF supply 31.1m.
- Horizon Capital, Asian Trade Finance fund: 7–9% p.a. target on secured, self-liquidating commodity loans (the investor-side benchmark for the senior).
- Mongolia rail: Logistics Cluster Mongolia railway assessment; forwarder quotes for Tianjin ↔ Ulaanbaatar containers (US$3,000 / 20′ northbound; southbound bulk assumed at US$35/t including transloading). Ocean: Drewry WCI April 2026 US$2,309/FEU global; intra-Asia short lanes well below that.

Prices and freight above are reference points, not quotes; the trade table in section 1 is the assumption set the model runs on. The peer-reviewed literature behind each element is in [20-academic-evidence](/docs/20-academic-evidence). How the structure maps onto the bank and large-trader canon (Deutsche Bank's trade-finance guide, Pirrong, Trafigura's *Commodities Demystified*), and the six things that canon says this note still lacks, is in [22-trade-finance-canon](/docs/22-trade-finance-canon); the work that follows is in [23-execution-plan](/docs/23-execution-plan).
