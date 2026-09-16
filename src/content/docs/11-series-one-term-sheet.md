# Series one — indicative term sheet (for counsel, not for distribution)

Redrafted September 2026 in the vocabulary of the ICC rules and the GSCFF standard definitions, after [22-trade-finance-canon](/docs/22-trade-finance-canon). Items marked **D1** depend on the decision in [23-execution-plan](/docs/23-execution-plan) on the SPV's legal shape and are drafted for the loan shape until that decision is made.

## Parties and vehicle

Issuer: [Series 1 of Delaware Series LLC / Cayman SPC sub-fund / Singapore VCC sub-fund], wholly owned by the manager (Singapore).
Lender of record (**D1**): the issuer SPV (Singapore). Loans to borrowers under Singapore-law facility agreements; security under local law (KZ/UZ/HK), English or Singapore law on sale contracts. If D1 resolves to purchase and resale, the SPV is buyer of the cargo and seller of record under the documentary credit, and "loan" below reads "purchase price paid by stage".
Servicer: a Singapore bank acting as advising and negotiating bank for the documentary credits (document examination and presentation), plus a named operations contact per corridor.

## Instrument

Senior Secured Notes, Series 1 (CIP-56 on Canton; ERC-3643 wrapper optional later).
Size: US$2.0–3.0m senior. Junior (first-loss) US$0.5–0.75m subscribed by founder entity; minimum 20% of total.
Tenor: expected maturity on collection of the last cargo's documentary credit plus seven days; legal final maturity 90 days from closing. Extension: one 30-day extension by issuer if a cargo is in enforcement; disclosed on-chain. Series one is closed-end; a revolving structure with a replenishment period and a run-off period is modelled for series two and is not offered here.
Coupon: Frankencoin lead rate + 9.5% p.a. (10–11% indicatively), ACT/365, accruing from closing to the redemption date and paid at redemption from collections. No interim redemptions. No secondary liquidity promised.

## Defined terms (GSCFF standard definitions; ICC rules)

- *Documentary credit*: an irrevocable credit subject to UCP 600 (and eUCP 2.0 where any document is presented electronically), issued by the offtaker's bank in favour of the SPV (**D1**: or in favour of the borrower with proceeds assigned to the SPV under UCP 600 art. 39). Revocable credits are ineligible.
- *Demand guarantee* or *standby*: an instrument subject to URDG 758 or ISP98 payable to the SPV; eligible as a payment instrument in place of a documentary credit where the buyer trades on open account, with the statement of breach required under URDG 758 noted in the facility.
- *Loan or advance against inventory*: the bonded-zone stage (terminal receipt to the SPV's order plus assay).
- *Loan or advance against receivables*: the at-sea and presentation stages (bill of lading to the SPV's order; documents presented under the credit).
- *Borrowing base*: the aggregate of eligible collateral values multiplied by the stage advance rates, re-determined at each milestone.
- *Collateral management agreement*: the tripartite agreement between the SPV, the borrower and each terminal, in the bank-market form.
- *Payee disbursement*: every drawing is paid to the party being paid (producer, railway, terminal, carrier, insurer) against that party's document, for the borrower's account. No drawing is paid to the borrower.

## Use of proceeds and the facility

Self-liquidating cargo loans meeting the Eligibility Criteria only. Each loan: USD, drawn per attestation up to the stage advance rate and never beyond the borrower's documented disbursements; payee disbursement only; interest at the borrower rate ACT/360 on drawn balances with a 30-day minimum interest period per drawing; arrangement fee 0.75% of contract value once (re-based on the facility amount if D1 resolves to the transferable-credit shape); transaction costs for the borrower's account, deducted from the advance; repaid by the offtaker's documentary credit paid to the SPV's collection account.
Currency: the SPV sells each loan's expected USD repayment forward for CHF at drawdown; forward cost, including the cross-currency basis, disclosed per cargo. Forwards are booked on dates that do not straddle a quarter-end.

## Conditions precedent to the first drawing on a cargo

1. Documentary credit (or eligible guarantee) issued and advised to the SPV before any payee is paid; irrevocable; amount, price basis and specification matching the sale contract; presentation period and expiry consistent with the corridor schedule.
2. Credit text reviewed by the servicer: no open-ended sanctions clause (ICC 2014 guidance form or none); no soft clauses requiring the applicant's co-operation to present.
3. Required documents under the credit equal the attestation set: inspection certificate (inspector), bill of lading or terminal receipt (carrier or terminal), plus invoice, packing list, certificate of origin and any sustainability declaration; each with a named producer.
4. Where a bill of lading is to be presented electronically, the credit is subject to eUCP 2.0 and the issuing bank has accepted the eBL platform in writing; otherwise the paper route and its courier days are in the schedule.
5. Collateral management agreement executed with the terminal named in the milestone schedule.
6. Booking note or charter and sale contract prohibit release of the cargo against a letter of indemnity other than the SPV's; discharge terminal notified of the SPV's interest.
7. MonetaGo duplicate-financing check clear; marker check passed; sanctions screening on all counterparties including the issuing bank.
8. Borrower's documented gross margin on the cargo at least 5% of contract value and at least twice the modelled all-in finance cost; realised margins on the lane for the last three cargoes supplied.

## Eligibility criteria (per cargo)

1. Registered security in a Tier-1 jurisdiction (KZ, UZ, SG, HK, English-law bill of lading); Tier-2 (MN) attestation-only, 0% advance. (**D1**: under purchase and resale, title in the SPV replaces the pledge on the Mongolian leg.)
2. Transport document hash bound to the commitment (bill of lading or eCIM/SMGS).
3. Independent assay (SGS/Intertek class) within 14 days.
4. Device attestation where deployed: sealed, in-geofence, mass within tolerance; no open BREACH/SUBSTITUTION; GAP caps advance at 40%.
5. Payment instrument: documentary credit or eligible guarantee payable to the SPV; **confirmed by a bank acceptable to the SPV, or issued by a bank on the approved-issuing-bank list published with the series**; unconfirmed credits from unlisted banks are ineligible.
6. Commodity liquidity: a published marker for the commodity and a named second buyer at the discharge port, so that a failed presentation has a fall-back sale.
7. Terminal on the accredited-terminal register (criteria: receipts to order, release mechanics, audit access, insurance, published listing, removal process).

Advance: ≤ 80% of the lower of contract value and assay-adjusted value in a bonded zone or at sea under a title document to the SPV's order; ≤ 40% in transit under a non-title transport document; 0% otherwise. Never more than 90% of landed cost: the borrower funds at least 10% of each cargo, or posts a URDG 758 performance guarantee from an acceptable bank for 5–10% of contract value in lieu of part of it. The credit must cover ≥ 1.15× everything owed to the SPV on the cargo.
Borrowing-base mechanics: re-determined at each milestone against the marker; if the base falls below the drawn amount the borrower delivers additional eligible collateral, pledges cash or repays within a remedy period of three business days.
Concentration: no single cargo > 40% of series; single borrower permitted in Series 1 (disclosed).

## What the credit does, and what the notes do about it

- Complying presentation: paid on the credit's terms; the SPV retains what it is owed and releases the remainder to the borrower.
- Discrepant presentation: the servicer cures and re-presents within the presentation period; interest and coupon run on; modelled at ten days.
- Refusal: documents are sent on collection under URC 522 (documents against payment); modelled at fifteen days, without a bank undertaking.
- No payment against the documents: the SPV disposes of the goods at or above a floor set off the marker, proceeds to the collection account; modelled at the marker less 25% and selling costs, after 30 days. On Cargo Note 001 this leaves the senior covered 108% and impairs it past a 29.6% haircut; the figure is published per cargo.
- Disputes under the credit: ICC DOCDEX. Disputes under the notes and the facility: SIAC.

## Waterfall, control and reporting

Waterfall at redemption: (1) expenses, (2) senior coupon, (3) senior principal, (4) junior principal, (5) residual: 85% junior / 15% manager.
Junior control: the junior holder controls enforcement and any restructuring decision on a cargo in default. Retention is published as a metric per note; where the junior is posted by the trader or a sponsor rather than the founder, the retention rule follows the informed party (a 10% risk participation is the market's convention in prepayment structures).
Reporting: per-attestation digest and event relayed to noteholders; monthly written report; full loss and delay dataset published at series close as probability of default, loss given default and days late per note, including the outcome of every presentation under a credit.

## Investors, sanctions, law

Investor eligibility: US accredited (Reg D 506(c), on-chain attestation permitted under SEC CDI 260.40) or non-US (Reg S). KYC/AML on every holder and on every attestor; transfer restricted to verified holders.
Sanctions: no cargo of Russian, Iranian or DPRK origin or transit; origin attestation reviewed by sanctions counsel; OFAC/EU/UK/KR screening on all counterparties; a documented margin far above the industry norm triggers enhanced origin and route diligence.
Governing law: Singapore (notes and facility), with issuer-domicile law for the vehicle; HK or local law for security. Disputes: SIAC; DOCDEX for the credits.
Key risks (summary): documentary discrepancy, issuing-bank credit on an unconfirmed credit, sanctions clauses in the credit, release against a letter of indemnity, terminal hold-up, enforcement delay, border dwell and late payment, offtaker non-payment, attestor collusion, FX (hedged per cargo), single-borrower concentration, trader margin compression, capital utilisation between cargoes.
