# Credit committee: four adversarial reviews of Cargo Note 001

September 2026. Four reviewers were given this repository, the model's printed output, the [ABS Code of Best Practices for Commodity Financing](/docs/24-bank-standards) and HFW's note on collateral management, and told to sit as the credit committee of a mid-sized Singapore bank that lost money in commodity finance in 2020. They were asked to assume the proposal was wrong until the material proved otherwise, and to answer a specific question: would the bank act as the SPV's advising and negotiating bank, confirm the Korean credit, and anchor the senior notes of series one?

**All four declined.** The findings below are theirs; the adjudication, the fixes and the disagreements are mine. Nothing here is a real bank's opinion, and no bank has seen this deal. The point of the exercise is that the objections are predictable, so they can be answered before they are asked.

## Verdicts

| seat | verdict | the sentence that carries it |
|---|---|---|
| Chief Executive | **Decline**, all three roles | "We are being asked to confirm a credit, check its documents and anchor its notes for a counterparty chain in which the borrower is unnamed, the SPV's legal identity is an open question the sponsor itself calls decision D1, and the physical-evidence layer that is the entire investment thesis is absent from the first cargo." |
| Chief Financial Officer | **Decline** the notes; hold confirmation and the negotiating mandate open on conditions | "The structure fails on arithmetic before it fails on credit. The senior's swapped cost of funds exceeds the borrower rate before a single basis point of credit loss." |
| Chief Operating Officer | **Decline** as presented | "Operationally there is no operation: every party on the critical path is a role, not a signed counterparty, and four of them are assumed to adopt a foreign SPV's signing scheme with no contract and no fee." |
| Chief Legal Officer | **Decline** as presented, on all three mandates | "Nothing in the package is yet enforceable." |

Three of the four independently put the same item first: the SPV is a secured lender and the beneficiary of the sale credit at the same time, and the sponsor has not decided which. That is decision D1 in [23-execution-plan](/docs/23-execution-plan), and it was raised by our own research in [22-trade-finance-canon](/docs/22-trade-finance-canon) before any reviewer saw it. Finding your own fatal flaw and then bringing the deal anyway is, in the CEO's words, the actual failure.

## The finding that reframes the business

The CFO's first point is arithmetic and checks out. The senior is a Swiss-franc liability; the asset is a dollar loan. At the market forward the model itself computes (spot 0.8153, forty-day forward 0.8116) the hedge costs about 4.1% a year. A senior coupon of 10.5% in francs is therefore about 14.6% a year in dollars, against a borrower rate of 14%.

Run it over series one, from `npm run check:note`:

| | series one, four cargoes |
|---|---|
| Interest earned | US$74,639 → CHF 60,853 |
| Hedge cost, four forwards | −CHF 24,341 |
| **Interest net of the hedge** | **CHF 36,512** |
| Senior coupon owed | CHF 54,018 |

**The interest leg does not pay the senior coupon.** What pays it is the arrangement fee: US$60,000, 45% of all revenue, a flat charge on contract value that has nothing to do with how long the money is out. Every franc the junior earns, and most of what the senior earns, comes from that fee.

Three consequences. The franc denomination is not free marketing, it costs about 4.1% a year and the borrower pays it. A lending business whose margin is a flat fee is a fee business, and should be priced, sold and regulated as one. And the pressure to keep the fee on contract value rather than on the facility is now visible as what it is: the thing holding the structure up.

The reviewers' answer is to denominate the note and the loan in the same currency. If Swiss-franc investors are the point, lend francs. That is a bigger decision than D1 and it belongs beside it.

## Findings, adjudicated

Severity is mine after checking each claim against the code. "Fixed" means fixed in this push, with the number that changed.

### Fatal, and fixed

1. **The model advanced 51% of the loan before anyone had seen the cargo.** It drew US$40,000 on day 2 against the rail consignment note, nine days before the assay, against a document [19-deal-structure](/docs/19-deal-structure) itself says proves carriage and not title. It also contradicted the protocol's own rule, encoded in the desk's `advance()`, that an assay and a payment instrument are required before anything is advanced. Raised independently by the CEO and the COO. **Fixed**: milestones carry a `sighting` flag, nothing is drawn before one, and a check asserts the two rules agree. The first drawing moves to day 11 and the trader now visibly funds the US$73,000 purchase from its own cash for eleven days.

2. **A tank receipt was treated as custody.** The 80% bonded advance rested on a receipt "to the SPV's order" with no collateral management agreement, no attornment, no release mechanics, no insurance. All four reviewers raised it; HFW's note and *Scipion v Vallis* are the authority. **Fixed**: custody is recognised only where an agreement is executed and contains attornment and release on the lender's instruction. Nothing is signed, so the model now runs the bonded stage at the in-transit rate and the base case draws US$40,000 on day 11 and US$38,499 on day 20 against the bill of lading.

3. **The model recognised custody it had just reported as absent.** My own first attempt at the fix above keyed off the *required* control rather than the executed one, and the check output read "executed NO … custody recognised by the model: yes". Caught by the CFO within the hour. **Fixed**, and the sequence is the argument for adversarial review.

4. **The series aggregation never charged the hedge.** `seriesOne()` and `seriesRevolving()` converted revenue at spot while the per-cargo model booked the forward's cost. CHF 6,087 a cargo, CHF 24,346 across series one. **Fixed.**

5. **The credit's own document list defeated the collateral.** It called for bills of lading to the order of the beneficiary's bank while the beneficiary is the SPV, so the SPV's own eBL would have been discrepant on presentation. Found by the COO and the CLO. **Fixed** to the order of the SPV or blank endorsed, which is the ABS Code's form.

### Fatal, and open: the sponsor's to decide

6. **D1: lender or seller.** Under UCP 600 the beneficiary issues the invoice, so an SPV named as beneficiary is the seller of record, with title, quality, customs and sanctions liabilities to match. An assignment of proceeds under article 39 gives money if the credit is honoured and no right to present, cure or object. A transferable credit is not in the SPV's gift: only the issuing bank can make a credit transferable, and the transferring bank need not transfer. The CLO would insist on the assignment shape with the bank as nominated bank; the plan's own recommendation was purchase and resale. Undecided, and nothing can be drafted until it is.

7. **Negative carry between a franc note and a dollar loan**, above.

8. **The borrower is a role.** Identity withheld until signing, which defeats ABS Code Principles 1 to 3 and Appendix 3 before any transactional control is reached. This is not a diligence gap to close later; it is a bar to onboarding.

### High

9. **Expected loss is an assumption with no evidence.** The model provisions 2% a year on average outstanding. The CFO reprices it at a 4% per-cargo probability of default and 50% loss given default, roughly US$128,000 across a series against US$134,600 of revenue, and requires the junior at 37.5% with single-cargo exposure capped at 15% of the series. As drafted, one cargo is 50% of series capital, which breaches the term sheet's own 40% concentration cap. I have not changed the provision, because 2% and 23% are both guesses; what is true is that nobody has loss data for this corridor, which is the stated reason for series one. The honest fix is to say the number is unknown, size the junior for the CFO's case, and publish the outcome.

10. **The stablecoin is a cost, not a feature.** A series is 8.4% of the ZCHF float and redemption means buying that back in a window the SPV's own bid dominates. For a bank the note is very likely a Group 2 crypto exposure at a punitive risk weight, which is what makes anchoring impossible rather than merely unattractive. No sizing work exists.

11. **No transaction friction anywhere in the model**: no bid/offer, no on-ramp or off-ramp fee, no slippage, no margin under a credit support annex. The CFO puts realistic round-trip friction at 60 to 150 basis points, which is 28% to 70% of the first cargo's revenue. Open.

12. **The forward is not obtainable as modelled.** A newly formed SPV with no balance sheet does not get a clean forward line; it gets an ISDA with initial margin it cannot fund, or a payments-FX rate 50 to 150 basis points over mid. Open.

13. **Regulatory statements on the site that cannot stand.** Regulation S is a US safe harbour, not a basis on which to offer anywhere else; the FinSA article 36 statement conflates a prospectus exemption with investor eligibility; the Singapore and Hong Kong licensing note covers the issuer but not the manager, which markets another entity's notes for a fee; the Swiss ledger-based security claim needs a registration agreement that does not exist. Open, and the fastest way to lose a licensed counterparty.

14. **Sanitary and certification regimes are absent.** Rendered animal fat is an animal by-product: Chinese customs registration of the Mongolian establishment, veterinary health certification, Korean quarantine admissibility, and ISCC chain of custody if the Korean buyer sells into a market that requires it. None appears in the corridor, the documents or the risk register. A refusal at Busan is a credit event nobody has modelled.

15. **Two of the six required documents are the borrower's own**: the certificate of origin and the sustainability declaration, which are exactly the documents that establish the sanctions answer and the price. The CEO graded this fatal; I grade it high, because an invoice and a packing list are the beneficiary's in every credit ever written. The substance stands: origin and certification must be independently attested or the evidence layer has a hole where it matters most.

16. **The operating model does not exist.** No servicer, no document checker, no collateral manager, no importer of record, no discharge agent, no insurer, no named second buyer. The COO prices the real control set at US$9,500 to US$16,000 a cargo against a US$9,200 trader margin and a US$5,000 cost line, and sets a minimum viable cargo of US$1m to US$2m. This is the single most expensive finding and the least disputable.

### Medium

17. **The letter of indemnity hole**, already identified in [22-trade-finance-canon](/docs/22-trade-finance-canon) 4.15, now with the ABS Code's clause to fill it: any indemnity used in lieu of title documents must be in the lender's form and favour, carry a copy of the document it replaces, and be redeemable on demand with a payment right against the supplier.

18. **Quantity never reconciles**: 100.0 t on the consignment note, 99.6 t on the assay, receipt and bill of lading, 100 t on the credit. Nothing in the desk compares the six documents, and an unexplained 400 kg at a gauge break is the substitution signal.

19. **Are the goods ever in a tank?** The cargo is five ISO tank containers from gate to discharge, so the "bonded tank farm" may be a heated container yard and the terminal may be bailee of boxes rather than of fat. The COO asked it; the spec does not answer it.

20. **The rail rate is a northbound dry-box quote applied to a southbound tank.** Already marked an assumption, but the direction and equipment mismatch is sharper than "assumption" suggests, and a 50% error takes the trader's margin from 9.2% to 1.7%, below the eligibility gate.

## The model errors, and what happened to each

The CFO tested the model line by line. Verdicts are mine, after re-deriving each.

| # | claim | true? | status |
|---|---|---|---|
| 1 | `custodyOk` ignored whether the agreement was executed | yes | fixed |
| 2 | Series functions deducted servicing that the borrower already reimburses | yes, a double count | fixed: costs are charged only where the issuer bears them |
| 3 | All-in annualised on the peak loan, not average outstanding | yes | fixed: money-weighted, which is why the headline rose to about 43% |
| 4 | Arrangement fee charged on contract value made the transferable variant absurd | yes: 0.75% of US$100,000 on an US$18,000 facility | fixed: a `feeBasis` term; the transferable variant charges on the facility |
| 5 | Trader equity of zero in the transferable variant, because the equity rule bound on a cost the credit pays | yes | fixed: the rule binds on the portion the facility could fund |
| 6 | The forward is priced at the realised redemption day, so delay costs nothing | yes | **open**: pricing it at the expected date with a roll cost is a real change and is queued |
| 7 | The 25% haircut is off the marker, so only about 19% off the contract price | yes | partly: the discount to contract is now an output; whether 25% is the right haircut is a credit judgement for the sponsor, and two firm distressed bids would settle it |
| 8 | Expected loss used a 360-day count for an annual rate; a one-off junior loss was annualised to −256% | yes, both minor | fixed |
| — | Drawing caps, borrowing-base logic, ACT/360 with the minimum period, the waterfall, fee-once, forward calibration, break-evens, the revolving cycle and the break-even purchase price | tested and correct | unchanged |

## What the base case looks like now

| | before the review | after |
|---|---|---|
| First drawing | US$40,000 on day 2, against a consignment note | US$40,000 on day 11, against an assay and a receipt |
| Second drawing | US$38,499 on day 11 | US$38,499 on day 20, against a bill of lading |
| Trader's own working capital, peak | not computed | US$73,000, for eleven days |
| All-in to the borrower | 2.1% flat, "about 25% p.a." | 2.1% flat, about 43% p.a. money-weighted |
| Series one junior | CHF 39,000, 7.5%, "about 30% p.a." | CHF 22,400, 4.3%, about 17% p.a. |
| Series one utilisation | 59% | 39%, against a ceiling of 65% |
| Manager's carry, series one | CHF 6,874 | CHF 3,961 |

The last line is the CEO's point in one number: the manager earns CHF 3,961 on a ninety-day series, before counsel in four jurisdictions, an audit, an administrator, an engineer or a salary.

## Conditions, merged and ordered

Deduplicated across the four reviewers, in the order they must be met.

1. **Decide D1** in writing, with Singapore counsel, and draft the document set to it. Nothing else can start.
2. **Name the borrower** and run ABS Code Principles 1 to 3 and Appendix 3 in full: ownership, accounts, related-party transactions, other borrowings, receivables already sold, existing security, set-off arrangements, and three realised margins on this lane.
3. **Resolve the currency.** Note and loan in the same currency, or the 4.1% carry priced into the borrower rate and disclosed as the first line of the investor material.
4. **Get the draft credit**: issuing bank named and acceptable, irrevocable, rules stated, eUCP incorporated if anything is electronic with the platform accepted in writing, no open-ended sanctions clause, and a document list that matches the attestation set and the consignment of the bill of lading.
5. **Execute a collateral management agreement** with attornment, release on the lender's instruction, fixed fees the lender may pay, professional indemnity including infidelity cover, segregation or identification, access rights, and the lender as loss payee. Until then the bonded stage is 40% and the model says so.
6. **Buy a sighting at origin** or accept that the trader funds the purchase alone for eleven days, and confirm it can.
7. **Clear the corridor**: Chinese establishment registration and veterinary certification for an animal by-product, Korean quarantine admissibility, ISCC chain of custody if the price depends on it, and a named second buyer who can actually import.
8. **Resize the junior** to the CFO's case, or publish the reason for keeping 20% and cap single-cargo exposure at 15% of the series.
9. **Re-cost the operation** with real quotes for negotiation, confirmation, collateral management, insurance and servicing, and set the minimum cargo at US$1m to US$2m.
10. **Correct the regulatory statements** on the site before showing it to a licensed counterparty.
11. **Put the full friction stack into the model**: bid/offer, ramps, slippage, forward spread, margin.
12. **Unwind the founder's triple role** as manager, junior holder and enforcement controller, or give the senior control rights.

## Questions that only a counterparty can answer

Merged from four lists; each is answerable with one document or one number.

1. Who is the trader, and will it make the Appendix 3 disclosure now rather than at signing?
2. The draft credit, with the issuing bank named: rules, expiry, latest shipment, required documents, sanctions wording, and whether it will be transferable or accept an assignment.
3. The trader's last three realised margins on this lane, with contracts, and how many of its last three presentations were discrepant.
4. The renderer's purchase contract: price at the gate, and how much is due at loading.
5. Will a named Tianjin terminal attorn to a foreign SPV and release only on its instruction, and has it ever issued a receipt to a lender's order?
6. Which carrier will issue a bill of lading on this leg for five tank containers, under which law and on which platform, and will the issuing bank accept electronic presentation?
7. The import permissions: Chinese registration and veterinary certification for Mongolian rendered animal fat, Korean quarantine, and any ISCC certificate the price assumes.
8. Written quotes for collateral management, document examination, confirmation and credit insurance.
9. What does CHF 2.61m of ZCHF cost to buy and to sell back, and from whom?
10. A written forward quote for a Singapore SPV with no balance sheet, with the margin terms.
11. Two firm distressed bids for 100 t of uncertified Mongolian tallow ex-Tianjin bonded, to test the haircut.
12. Are the goods ever decanted, or do they stay in the same five tanks?

## Where I think the reviewers overreached

Adversarial review earns its keep by being wrong in a useful direction, but the record should say where.

- The CEO graded the borrower-issued invoice and packing list as fatal. Those documents are the beneficiary's in every documentary credit ever written. The certificate of origin and the sustainability declaration are the real exposure.
- The COO's 85% first-presentation discrepancy rate for a first-time exporter is plausible but not evidenced; published rates for first presentations generally are commonly cited around half to two thirds. The direction is right and the number should be treated as a planning assumption, not a fact.
- The CFO's 4% per-cargo probability of default is an anchor, not a measurement. So is the 2% in the model. The correct statement is that there is no loss data for this corridor at all.
- Several reviewers treated the absence of the device layer as concealment. It is disclosed: the term sheet says device attestation "where deployed" and the first cargo is a document-only transaction. The fair criticism is that the executive summary leads with device-signed evidence while the first deal has none, which is a marketing problem, not a credit one.

## What survived

Every reviewer, unprompted, said some version of the same thing: the instrument is correctly chosen and correctly cited. A self-liquidating facility drawn by stage against real disbursements, paid to the payees rather than the borrower, repaid by the buyer's bank to the lender, with the trader's own cash in the cargo, is the structure the textbooks describe. The model publishes its own checks, marks unknowns as unknown, and prints the failure case and the haircut at which the senior breaks instead of hiding them. Interoperating with the existing duplicate-financing registries rather than rebuilding them is both right and the ABS Code's fifth principle.

What the review changed is not the instrument. It is the honesty of the numbers attached to it, the size at which it can work, and the list of documents that must exist before anyone should be asked for a franc.
