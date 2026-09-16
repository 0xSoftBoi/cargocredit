# Execution plan: from the canon to Cargo Note 001 and series one

September 2026. This plan turns the findings in [22-trade-finance-canon](/docs/22-trade-finance-canon) into work. It has three workstreams: the model and the site (this repository, cheap, done first because every later conversation quotes its numbers); the documents and terms (counsel); and the counterparties (trader, offtaker's bank, terminal, servicer, insurer). It slots into [15-ninety-day-plan](/docs/15-ninety-day-plan) rather than replacing it: weeks 1–2 of that plan gain the questions in workstream C, weeks 5–8 gain the documents in workstream B.

The order is chosen by one rule: **do first whatever changes the answer the trader, the bank or an investor will hear.** The LC-failure scenario and the margin benchmark change the number on the Investors page; they come before anything else.

## 0. The six findings this plan executes

| # | finding (canon section) | consequence for CN-001 | fix |
|---|---|---|---|
| 1 | Documentary risk is the LC's main risk; the SPV must present; the eBL may not be accepted (4.1) | Repayment day and repayment itself depend on a compliant presentation nobody is currently responsible for | LC documents = attestation set; presentation checklist on the desk; cure period and failure scenario in the model; document-checking bank |
| 2 | Unconfirmed LC = unsecured exposure to one bank (4.2) | The senior is lending to a Korean bank we have not named | `lcConfirmed` term; approved-bank rule; credit insurance from series one |
| 3 | Terminal is custodian, attestor and hold-up risk (4.4) | The 80% bonded stage is only as good as the terminal's contract with us | Collateral management agreement with release mechanics and fixed fees |
| 4 | No fall-back value, no cure period, no re-determination (4.5) | The model cannot say what the senior gets if the LC does not pay | Liquidation scenario, marker check, remedy period |
| 5 | The trader's margin decides everything and is an assumption (4.8) | A 3% industry margin cannot carry a 1.7% finance cost | Margin benchmark, break-even purchase price, ask for realised margins |
| 6 | Closed-end series wastes 41% of the senior's time (4.10) | Junior return is capped by utilisation, not by risk | Model a revolving series two now |

## D1. The decision before the workstreams: what the SPV is

Section 4.14 of the canon note shows the design is two things at once: a lender with a pledge, and the seller of record under the offtaker's credit. Counsel cannot draft either document set until this is chosen, and the model's cash flows, the desk's protocol rules and the Investors copy all depend on it.

| option | pick it if | first consequence |
|---|---|---|
| (i) Loan, assignment of LC proceeds (UCP 600 art. 39), pledge over goods and receivable; trader is beneficiary and presents | The offtaker's bank will not issue to an SPV, or the SPV cannot be importer of record in the bonded zone | Mongolian leg stays at 0% advance (pledge unenforceable in time); trader's presentation becomes the credit event; SPV needs assignment acknowledged by the issuing bank |
| (ii) Purchase and resale: SPV buys at the gate, owns through the corridor, sells under the credit; trader paid a deferred price or fee | Title is worth more than a pledge in the corridor's jurisdictions (it is, in Mongolia); Gulf or Shariah-sensitive capital matters | SPV takes owner's liabilities (quality, environmental, sanctions, customs); operations desk is mandatory (A6); protocol rule 3 rewrites "advance" as "purchase price paid by stage" |
| (iii) Transferable credit from the offtaker, transferred in part to the renderer; note funds logistics only | The offtaker's bank will issue transferable and the renderer will accept payment at presentation, or a red clause bridges loading | Capital per cargo falls from about US$78,000 to about US$18,000; the note becomes a logistics facility; the purchase leg is the buyer's bank's risk |

Recommendation from the texts: (ii) as the base, with (iii) tested on the offtaker's bank because of what it does to capital. Decide with Singapore counsel in week 2, before B1. Until then the site keeps saying "lender of record, LC beneficiary" and this plan says that phrase is under review.

## Workstream A: model and site (this repository)

### A0. Pay the payee, never the trader (done in this push)

- `src/lib/note.ts` `cashFlows()`: each drawdown is labelled to the party it pays (renderer, rail carrier, terminal, ocean carrier, insurer) for the trader's account, derived from the milestone's `pays` list, not "to the Trader".
- Term sheet (B1): disbursements are made to the payee against the payee's document; no drawing is paid to the borrower's account.
- Source: Demystified p.73 and p.76; Pirrong p.16 on divertibility (canon note 4.13).

Each item names the files, the change, and the check that proves it. All figures the site quotes must keep coming from `npm run check:note`.

### A1. The credit's terms on the note facts (done)

- `DealSpec.credit` holds the credit as the fields banks use (form, rules, confirmed, available with, expiry, latest shipment, presentation period, partial shipments, sanctions clause, documents required, additional conditions). For CN-001 the rules, the confirmation and the sanctions clause are `unknown` until the draft credit is seen.
- Note facts, the Investors long-form terms and the calculator's eligibility list show "unconfirmed" and "unknown" as such. Two eligibility rows fail on the site today, on purpose.

### A2. Credit outcome: paid, cured, on collection, failed (done)

- `DealInputs.lcOutcome` with `cureDays`, `collectionDays`, `liquidationHaircut`, `liquidationCostUsd` and `liquidationDays` on the terms. The calculator has the selector and, on the failed branch, the haircut slider. `failureCase()` returns the case the pages quote.
- Results on CN-001: cured pays day 43, collection day 48, failure sells the goods on day 73 for US$75,000, senior cover 108%, impaired past a 29.6% haircut. Checks: cure costs the borrower more interest and the note more coupon; failure at the base haircut covers the senior; the break-even haircut puts coverage at 100%.

### A3. Trader margin against the industry (done)

- `terms.industryMarginPct` (3, Demystified p.56); outputs `financeShareOfMargin`, `breakEvenPurchasePerT`, `netAtIndustryMargin`. On CN-001: finance takes 18% of the 9.2% margin, would take 56% of a 3% margin; break-even purchase price US$805/t. Calculator card and eligibility row; [21-market-data](/docs/21-market-data) carries the benchmark.

### A4. The credit as MT700 fields, and the presentation checklist it generates (fields and desk panel done; dates pending the draft credit)

- Done: `DealSpec.credit` in the MT700 fields; six documents in 46A for CN-001, two of them attestation-sourced (the inspection certificate and the bill of lading); the desk shows "n of 2 attested documents the credit calls for are signed" and lists the rest by who supplies them. The note check prints the credit's terms and runs the expiry check only once an expiry is known.
- Pending: `expiryDay`, `latestShipmentDay`, `rules` and `sanctionsClause` from the draft credit (C1, C2); marking non-attested documents received on the desk; the presentation checklist in the exported issuance package.
- Source: DB p.83 on MT798 and the MT7xx standards (canon note 4.20).

### A5. Borrowing-base re-determination

- `note.ts`: at each milestone with `advance > 0` and before `present`, compare `marker` to `salePerT`; if the marker is below `salePerT × (1 − terms.markerTolerance)`, cap the stage at `advance × tonnes × marker`; expose `shortfall` and `remedyDays` (default 3 business days, DB p.53).
- Lower priority than A1–A4 because the LC is fixed-price; it matters for series cargoes sold on index-linked terms, which the term sheet currently excludes.

### A6. Servicing re-costed

- `src/deals/cn001.ts` `costs.servicing`: relabel "Servicing, document checking and monitoring"; replace US$1,000 with the negotiating bank's quote when C3 returns. Until then keep the number and flag it "to be quoted" in the provenance.

### A7. Series two as a revolving note (done, with a finding)

- `seriesRevolving()` alongside `seriesOne()`; the table is in [10-unit-economics](/docs/10-unit-economics). Revolving lifts utilisation from 59% to 61% (218 days) and 66% (403 days) against a 74% ceiling fixed by the drawing profile: the 40% first drawing on a consignment note, the nine days to the second drawing, the five-day gap. The structure was never the constraint. What the revolving note buys is cargo count and loss data. The roadmap copy should say that, not "fixes utilisation".

### A9. The transferable-credit variant (done)

- `cn001Transferable` in `src/deals`: same cargo, the renderer paid out of the master credit as second beneficiary, note sized to the logistics need. `Trade.paidFromCredit` makes the model general. Priced in [10-unit-economics](/docs/10-unit-economics): capital a quarter, revenue about half at series scale, the fee must be re-based on the facility, and at first-cargo scale the shape only works with costs for the trader's account.

### A8. Copy that uses the canon's words

- Home and Investors: "a green-clause advance funded by a note"; "the LC turns contract-performance risk into documentary risk"; "Trafigura's receivables securitisation, one cargo at a time", each with its page citation. Term-sheet defined terms per B1.
- [12-risk-register](/docs/12-risk-register): rows added in this push.

## Workstream B: documents and terms (counsel)

### B1. Term sheet redraft ([11-series-one-term-sheet](/docs/11-series-one-term-sheet))

Add, in the canon's vocabulary:

1. Defined terms: *documentary credit* (UCP 600; eUCP 2.0 where electronic), *loan or advance against inventory*, *loan or advance against receivables*, *borrowing base*, *collateral management agreement*.
2. Conditions precedent to the first drawing on a cargo: documentary credit issued and advised to the SPV; credit text reviewed, no open-ended sanctions clause; required documents under the credit match the attestation set; collateral management agreement executed with the terminal; MonetaGo check clear; marker check passed.
3. Issuing-bank rule: confirmed by an approved bank, or issuing bank on the approved list published with the series; unconfirmed credits from unlisted banks are ineligible.
4. Documentary risk: the SPV presents; a document-checking bank is appointed; a discrepancy triggers the cure period; a failed presentation triggers the liquidation mechanics (goods sold at or above a floor set off the marker, proceeds to the collection account).
5. Borrowing-base mechanics: re-determination at each milestone, remedy period of three business days, top-up with cash or eligible assets or repay.
6. Liquidity test per commodity: a published marker and a named second buyer at the discharge port.
7. Dispute path: DOCDEX for the credit; SIAC for the notes and facility; local law for the pledge.

### B2. Risk register

Ten rows added to [12-risk-register](/docs/12-risk-register): documentary discrepancy, issuing-bank credit on an unconfirmed credit, sanctions clause in the credit, terminal hold-up or collusion, trader margin compression, no hedge for the fall-back, release against a letter of indemnity, drawdown diversion, the lender-or-seller ambiguity, and an abnormal margin as an origin signal.

### B3. Red-flag matrix

Extend [14-sanctions-counsel-brief](/docs/14-sanctions-counsel-brief) with a table: each DB and FATF trade-based money-laundering indicator, the attestation that evidences it, the party that signs, and what the desk does when it fires. Present it to any bank consuming the feed as the anti-TBML control set.

### B4. Collateral management agreement, and the accreditation standard it is written to

Singapore counsel to produce a tripartite (SPV, trader, terminal) in the bank-market form: receipts to the SPV's order; acknowledgement of security or of the SPV's title (per D1); release on the SPV's instruction only; fees fixed for the storage period and the release; inspector access at intake and release; liability for shortfall; governing law and forum. The same document, with the terminal swapped, is the template for every corridor.

Alongside it, a **terminal accreditation standard** for the attestor registry, modelled on the way exchange-accredited warehouses make a warrant bankable (Demystified p.66, canon note 4.16): criteria to be registered for the `terminal` role, audit rights, insurance, a published list, and removal. The registry on the desk then means something a bank recognises.

### B6. Release against letter of indemnity

A clause for the booking note or charter and for the sale contract: no discharge against a letter of indemnity except one given by the SPV; the discharge terminal notified of the SPV's interest before arrival; presentation under the credit timed so that payment and release coincide (canon note 4.15). Register row added in this push.

### B7. Guarantees in the security package

Per D1 and the trader's bank relationships: a URDG 758 performance guarantee from the trader's bank for 5–10% of contract value in place of, or alongside, cash equity; an advance payment guarantee from the renderer's bank if any payment ever precedes loading (ADB Trade Finance Program status of that bank, C6); acceptance of an ISP98 commercial standby or URDG 758 demand guarantee payable to the SPV as an eligible payment instrument, with the statement-of-breach requirement noted (canon note 4.17).

### B5. Presentation checklist and document-examination procedure

A one-page procedure the servicer follows: the credit's document list, the attestor for each, the eUCP or paper route, the five-banking-day clock, who signs off before presentation, and what happens on a refusal notice.

## Workstream C: counterparties

Questions to put now, ahead of the conversations in [13-outreach-kit](/docs/13-outreach-kit). Each answer changes a model input.

### C1. The trader

- The draft or a previous credit from this offtaker: issuing bank, confirmation, rules, required documents, sanctions wording, presentation period.
- Realised gross margins on the last three cargoes on this lane, and the purchase terms with the renderer (how much at loading).
- Days from presentation to payment on the offtaker's last three credits.
- Whether the terminal has issued receipts to a lender's order before.

### C2. The offtaker's bank

- Will it issue subject to eUCP 2.0 and accept an electronic bill of lading from the chosen platform? If not, the eBL milestone becomes a paper original and courier days are added to the timeline.
- Will it accept an inspection certificate from the named inspector, and a terminal receipt as a shipping document for the pre-shipment stage if ever needed?
- Will it issue the credit **transferable** (D1 option iii), and would it consider a red clause on the transferred portion so the renderer can be paid at loading?
- For series one with one offtaker: will it issue a **revolving** credit reinstating per cargo, the form "popular with commodity trading houses" (DB p.23)?
- Will it issue in favour of the SPV as beneficiary (D1 option ii), or acknowledge an assignment of proceeds to the SPV (option i)?

### C3. The SPV's Singapore bank

- Act as advising and negotiating bank; fee per presentation and per discrepancy cycle.
- Appetite and fee to confirm a credit from the offtaker's bank.
- Collection account pledged to the SPV's security, as in the PXF and BBF forms.

### C4. The terminal

- Receipts to the SPV's order; acknowledgement of security; release mechanics; fees for heated storage and handling fixed for the dwell; willingness to sign the collateral management agreement and to attest.

### C5. Credit insurance broker

- Indicative premium for a specific-bank or specific-buyer short-term policy on a US$2m series cargo, and whether the policy can be assigned to the issuer.

### C6. Corridor banks

- ADB Trade Finance Program status of the renderer's bank, in case the purchase leg ever moves to a Mongolian bank's credit.

## Sequence

| when | model and site | documents | counterparties |
|---|---|---|---|
| Week 1 (this branch) | A0, A1, A2, A3, A4 fields and panel, A7, A9, A8 risk rows: done | B1 redraft (done, draft), B2 (done), B6 clause drafted | C1 questions sent; C2 questions on transferable, revolving and beneficiary sent |
| Week 2 | A4 dates once the draft credit is seen, A6 flag | **D1 decided with Singapore counsel**; B1 to counsel; B5 | C3 |
| Weeks 3–4 | A7 revolving series two | B3, B4 and the accreditation standard, B7 to counsel | C4, C5 |
| Weeks 5–8 (with 15's lender pilot) | A5 re-determination | B4 executed for the first terminal | C6; servicer appointed |

## Decision rules the research adds

- **Shape.** If the offtaker's bank will issue transferable and the renderer will take payment at presentation or under a red clause, the note funds logistics only and the capital need is a quarter of the current model; rebuild the DealSpec around that before raising a franc more than needed. If neither, choose between title (ii) and pledge (i) on the corridor's enforcement, which in Mongolia means title.
- **Margin.** If the trader's documented gross margin on this lane is under twice the modelled finance cost, reprice the facility or walk. A 3% margin cannot carry 1.7%. If the documented margin is far above the industry norm, that is a diligence trigger on origin and route before it is good news (canon note 4.19).
- **Presentation.** If the offtaker's bank will not take eUCP and the eBL platform, the corridor runs on paper: add courier days, drop the "eBL to the SPV's order" claim from the pitch until it is true, and keep the advance at the bonded-receipt stage until the paper original is in the SPV's hands.
- **Confirmation.** If no acceptable bank will confirm at a fee the trade can bear, the senior is pricing one bank's credit; say so on the note facts and in the register, and do not call the payment stage "bank-guaranteed".
- **Terminal.** If the terminal will not sign the collateral management agreement, the bonded stage is a 40% stage. Change the milestone, not the story.
- **Fall-back.** If the failure scenario at a 25% haircut impairs the senior, either the advance cap comes down or the junior goes up; the calculator will show which.

## What this plan does not do

It does not change the protocol rules on the desk, the Frankencoin leg, the Canton design or the securities path. It does not decide the borrower rate or the arrangement fee; A3 gives the founder the number to decide them against. And it does not promise a revolving note in series one: the first series is the repayment record, and the record is worth more than the utilisation.
