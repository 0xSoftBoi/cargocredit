# Deal structure: how a cargo loan is built, and how Cargo Note 001 follows it

Research notes, September 2026. This is the structure behind `src/lib/note.ts`, the calculator, the cash-flow chart and the note facts. It replaces the earlier note maths, whose errors are listed at the end. Every number is an assumption until the trader's contract prices replace it; the sources are at the bottom.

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

- **Never more than the trader has paid out.** The advance funds real disbursements (supplier at loading, rail and handling at Tianjin, ocean freight and insurance at the eBL). The model draws up to the stage cap or the cumulative funding need, whichever is lower. On CN-001: US$40,000 on day 2 against the consignment note, US$40,000 on day 11 against the receipt and assay. Nothing is drawn at the eBL because the cap is already reached.
- **Trader equity.** The facility is capped at 80% of contract value and at 90% of landed cost, so the trader funds at least 10% of the cargo from its own cash (US$10,800, 11.9% of landed cost, in the base case). A trader with no money in the cargo has no reason to deliver it.
- **The note is the fixed quantity.** US$80,000 is what is issued. The facility limit is the lowest of the note, the advance cap (80% of the US$100,000 LC) and the equity cap (90% of landed cost, US$81,720); on CN-001 all US$80,000 is lent. Anything the limit does not need stays in escrow and comes back at redemption.

Metrics that come out of this, in the register lenders use:

| metric | CN-001 base case |
|---|---|
| Loan-to-value (loan / LC contract value) | 80.0% |
| Collateral coverage (LC / everything owed to the SPV) | 1.22× |
| Trader equity (landed cost − loan) / landed cost | 11.9% |

## 3. Cost of carry: interest on what is drawn, for the days it is out

Interest accrues on the drawn balance from the day of each drawing to the day the LC pays, on an ACT/360 basis (the USD money-market convention). A minimum interest period per drawing (30 days here) is standard for short transactional loans; it stops a lender doing all the work of a cargo for a week's interest. An arrangement fee is charged once per transaction, as a percentage of contract value.

| line | CN-001 |
|---|---|
| Drawing 1: US$40,000, day 2 → day 33 | 31 days × 14% / 360 = US$482 |
| Drawing 2: US$40,000, day 11 → day 33 | 22 days, charged as 30 (minimum) = US$467 |
| Arrangement fee 0.75% × US$100,000 | US$750 |
| All-in to the borrower | US$1,699 = 2.1% of the peak loan, about 25% p.a. equivalent over 31 days |

The all-in rate is high because the fee dominates on a one-month loan; that is the reality of short-tenor trade finance and the reason turnover matters more than margin to a trade-finance book. Private-credit trade-finance funds in Asia target 7–9% net to their investors on secured, self-liquidating loans; unbanked mid-tier traders pay well above that. The 14% + 0.75% pricing is a decision, not a market fact, and the calculator lets you move both.

The earlier draft charged the trader 14% for 90 days on money it used for 31, and charged the 0.75% fee twice ("× 2 turns") for one cargo. Both are gone.

## 4. Two maturities: expected and legal final

A trade-finance note redeems when the cargo pays, not on a calendar date. Term sheets carry an *expected maturity* (here day 40: the LC pays on day 33, five banking days after a compliant presentation on day 26, plus a week to convert and settle) and a *legal final maturity* (day 90) with a defined extension in enforcement (30 days). The senior coupon is SOFR plus a fixed spread, set at closing, and accrues from closing to the day of redemption on ACT/360, the same convention as the loan, so noteholders are paid for exactly the days their dollars were out and no cash sits idle for 50 days at 10.62%.

| | |
|---|---|
| Senior | US$64,000 |
| Coupon | SOFR 3.62% (10 September 2026) + 7.00% = 10.62% p.a., ACT/360 |
| Expected redemption | day 40 → coupon US$755, senior due US$64,755 |
| Legal final | day 90 (+30 in enforcement) |

If the LC pays late, the borrower keeps paying interest to the day it repays and the coupon keeps accruing; the calculator's "day the LC pays" slider shows both.

## 5. Currency and settlement: dollars throughout

The LC pays dollars, the loan is in dollars and the note is in dollars, so there is no currency leg to hedge and no forward, rate differential or basis in the cash flows.

- **Subscription.** Notes are subscribed and repaid in USDT or USDC. US persons subscribe in USDC only: USDT is not a permitted payment stablecoin under the GENIUS Act, and it is not MiCA-authorised, so it is offered offshore only ([22-regulation-volumes-raise](/docs/22-regulation-volumes-raise)).
- **Off-ramp.** The SPV converts subscriptions to dollars before the first drawing (redemption with the issuer or a regulated OTC desk), funds the drawings by wire, and at redemption converts the LC proceeds back into the coin each holder subscribed in. Conversion costs are not yet in the model; they are a series expense and will be quoted by the off-ramp before series one.
- **Depeg or freeze.** The note is a US-dollar claim on the SPV, not a claim to a quantity of coin. If the coin trades below par at redemption, or the issuer freezes an address, the SPV still owes the dollar amount, and the holder may elect the other coin or a bank wire to a verified account. The SPV holds coin only on the day of subscription and the day of payout, which is as short as the exposure can be made.

The notes were first designed in Swiss francs and subscribed in ZCHF (Frankencoin). That was dropped on 27 September 2026: ZCHF had about 31m on Ethereum, so series one would have been about 9% of the supply, and the franc put a forward and a −45 bp cross-currency basis cost on a trade that is paid in dollars ([21-market-data](/docs/21-market-data)).

## 6. The waterfall

At redemption the SPV holds the LC proceeds in dollars. It pays, in order: (1) expenses, (2) senior coupon, (3) senior principal, (4) junior principal, (5) the residual 85% to the junior and 15% to the manager as carry. Interest before principal is the securitisation convention; for a single bullet note the order within the senior does not change who gets paid, but it is the order counsel will draft.

CN-001 base case, in US$:

| | |
|---|---|
| Received (loan repaid from the LC: principal, interest and fee) | 81,699 |
| Transaction costs, borne by the issuer for the first cargo | −5,000 |
| Senior coupon | −755 |
| Senior principal | −64,000 |
| Junior principal (US$16,000 subscribed) | −11,944 |
| Residual / carry | 0 |

Senior coverage is 118%. The junior loses 25% and the founder, who is the junior, pays about US$4,100 for a published repayment record. The LC would have to fall 30% short before the senior loses a dollar. That is on purpose and it is said on the page. From series one the transaction costs are for the borrower's account and deducted from the advance, as they are in every bank facility; at the US$2m series size the same structure returns about 5.0% to the junior in 40 days (about 46% p.a.).

## 7. Series one, aggregated honestly

The earlier unit-economics note counted seven US$1.4m loans against US$3.2m of capital in 90 days, which does not fit. The model's version: US$3.2m of notes (senior US$2.56m, junior US$0.64m) fund two US$1.6m facilities at a time; four US$2m cargoes over a 90-day series, two turns. Figures from `npm run check:note`, September 2026 market inputs.

| | |
|---|---|
| Revenue to the notes (interest + fees, 4 cargoes) | US$135,900 |
| Senior coupon, 10.62% × 90/360 on US$2.56m | US$68,000 |
| Servicing kept by the note, 4 × US$1,000 | US$4,000 |
| Expected loss provision, 2% p.a. on average outstanding | US$9,400 |
| To the junior before carry | US$54,500 |
| Manager carry 15% | US$8,200 |
| Junior net | US$46,300 = 7.2% for 90 days, about 29% p.a. |
| Capital utilisation (average loan / capital) | 59% |

Utilisation is the number to watch: the notes pay 10.62% for 90 days while each loan is out for 31. A revolving series fixes that, and series two revolves: repaid cargoes are replaced inside the note until a reinvestment end date, targeting about 85% utilisation (11-series-one-term-sheet, 22-regulation-volumes-raise).

## 8. What was wrong before

1. **The wrong commodity behind the number.** Two drafts read the assay (calorific value, moisture, ash) as a wood pellet and priced 74.48 t at US$100,000, which no pellet market supports; a third repriced it as 625 t of pellets and found the freight killed the trade. The sponsor's unit value is US$1,000/t: a biofuel feedstock, 100 t, in tanks. The assay now reads like one (FFA, MIU, titre, sulphur) and the freight is 15% of value.
2. **Interest for 90 days on a 31-day loan.** Interest now accrues per drawing, ACT/360, to the day the LC pays.
3. **The arrangement fee charged twice** ("0.75% × 2 turns") on one cargo. Once.
4. **Collections equal to the loan.** The model treated repayment as the whole collection; the LC is US$100,000, the SPV keeps US$81,699 and the trader's margin is real money that goes back to the trader.
5. **No trade behind the loan.** There was no purchase price, freight or margin, so nothing checked whether the trader could afford the finance or had any money in the cargo. Now the landed cost, the trader's equity and its net margin are computed and shown.
6. **A currency mismatch left to a "buffer".** The loan was in dollars and the note in francs, with nothing but a buffer between them; a later draft hedged it with a forward. Now the note is in dollars like the LC and the loan, and there is no mismatch to hedge.
7. **Three different fee schedules** on three pages (1% issuer fee, 0.5% + 10%, 1% + 15%). Now one: no management fee; a 0.5% origination fee to the Manager from series two, paid after senior principal; 15% carry on the junior residual; transaction costs borne by the issuer for CN-001 and by the borrower thereafter.
8. **Capital and deployments that did not fit** in series one. Now four cargoes, two at a time, with utilisation shown.

## 9. What the trader needs to give us

The model's inputs, in the order they change the answer: the sale contract and LC terms (sight or usance, confirmed or not, and the specification the price is tied to: FFA, MIU, sulphur, and any sustainability certification such as ISCC the Korean buyer needs for biofuel credits); the purchase price and payment terms with the Mongolian renderer (how much is paid at loading); the ISO-tank rail rate and transloading cost and dwell at Zamyn-Üüd; Tianjin bonded tank-farm charges (heated storage) and the terminal's willingness to issue receipts to the SPV's order; ocean freight Tianjin → Busan for tanks; the SGS lot fee; and the days between discharge at Busan and the offtaker's bank's payment on its last three LCs.

## Sources

- Federated Hermes, "Why invest in trade finance?" (trade finance strategy page): short-term, self-liquidating, secured, priced over SOFR.
- ICC Trade Register 2024 (2023 data) via Trade Finance Global and GTR: default rates by product.
- ICC Academy, "A comprehensive introduction to commodity trade finance"; Erste Group, "Structured trade finance"; Reed Smith, "Unlocking capital in transit": borrowing-base mechanics and advance-rate ranges (60–85% of eligible value, receivables under LC at the top, goods in transit under non-title documents at the bottom).
- Biofuel feedstock markers: Chinese UCO about US$1,080/t (Q4 2025 to Q1 2026, market reports; Argus publishes UCO RED bulk China fob assessments); Northeast Asia biodiesel US$1.28/kg (August 2026, procurementresource.com); US tallow US$1,467/t (March 2026, IMARC). RBC Capital Markets, "Fuel without the fossils: monetising yak fat from Mongolia" (2020); Greengrass Land, Mongolian grass-fed animal-fat feedstock; a major Korean refiner's tallow and UCO procurement (2026 market commentary).
- For the record, the pellet reading the earlier drafts used: Bioenergy Insight, "Wood pellet import prices rise 7% in South Korea in June" (2025), US$122/t CIF; Argus, cfr Gwangyang US$140.45/t (June 2026).
- FRED / New York Fed, SOFR 3.62% (10 September 2026), the senior coupon's benchmark.
- DefiLlama stablecoins API (27 September 2026): USDT US$183.7bn, USDC US$76.5bn in circulation. For the record, ZCHF supply when the franc design was dropped: 30.94m on Ethereum (block 26,067,519).
- Horizon Capital, Asian Trade Finance fund: 7–9% p.a. target on secured, self-liquidating commodity loans (the investor-side benchmark for the senior).
- Mongolia rail: Logistics Cluster Mongolia railway assessment; forwarder quotes for Tianjin ↔ Ulaanbaatar containers (US$3,000 / 20′ northbound; southbound bulk assumed at US$35/t including transloading). Ocean: Drewry WCI April 2026 US$2,309/FEU global; intra-Asia short lanes well below that.

Prices and freight above are reference points, not quotes; the trade table in section 1 is the assumption set the model runs on. The peer-reviewed literature behind each element is in [20-academic-evidence](/docs/20-academic-evidence).
