# The standards a bank will judge this against

Research notes, September 2026. [22-trade-finance-canon](/docs/22-trade-finance-canon) read the textbooks: what the instrument *is*. This note reads the rulebooks: what a regulated lender is *required to do* before it touches a deal like Cargo Note 001. The difference matters, because the first professional counterparty this protocol meets will not be an investor. It will be a bank's credit, operations and compliance functions applying these documents, and a deal that does not survive them never reaches a term sheet.

Five sources, all primary, all read in full or in the operative part:

| source | what it is | why it binds us |
|---|---|---|
| **ABS Code of Best Practices — Commodity Financing** (November 2020) | Written by a working group of 28 banks ("the vast majority of commodity finance lenders in Singapore") convened in May 2020 after Hin Leong and Agritrade, supported by MAS, Enterprise Singapore and ACRA | It applies to "any financial institution regulated by MAS … offering any loan, advance, credit or other financial accommodation to a Trader", and "MAS may refer to the Code in its supervisory oversight". Our issuer is a Singapore SPV lending to a trader. Any Singapore bank that lends to us, services us, or buys our notes will apply it to us |
| **HFW, "Collateral Management and Stock Monitoring Agreements — the cast iron solution for lenders?"** (December 2020) | A commodity-finance law firm's note on CMAs and SMAs after the 2020 frauds, including *Scipion Active Trading Fund v Vallis Group* | It is the answer to canon note 4.4: what the Tianjin agreement must actually say to be worth anything |
| **Wolfsberg Group, ICC and BAFT, Trade Finance Principles** (2019 amendments) and **ICC, Financial crime risk controls: dual-use goods and proliferation financing** (2019, updated 2023) | The global standard for financial-crime control in trade finance | It is the framework a compliance officer will grade our attestation set against |
| **Basel III trade-finance treatment** | Credit conversion factors for trade instruments | It sets what a bank counterparty's capital costs, which sets what it can charge us and whether it bothers |
| **LMA Borrowing Base Facility Agreement** (with the LMA's Commodities Finance Working Party, first published 2021, since updated) | The market's precedent for exactly our facility type | It is the form our facility agreement should not deviate from without a reason |

## 1. The ABS Code, applied to Cargo Note 001

The Code has two themes, in its own words: "at a macro level, lenders' understanding of the traders' corporate governance, risk management practices, business and transactions"; and "at a transactional level, lenders obtaining sufficient transparency and control over the financed transactions, goods and receivables." Five principles, of which three are about the borrower and two about the transaction.

### Principles 1 to 3: know the trader, not just the cargo

This is where the protocol's thesis is most exposed. The whole pitch is that the advance is a function of attestations "and the borrower's credit does not" matter ([00-executive-summary](/docs/00-executive-summary)). The Code says a MAS-regulated lender must *still* do all of this:

| Code requirement | what it asks | CN-001 today |
|---|---|---|
| 1.1 Corporate governance | Ascertain the trader has governance policies appropriate to its size: segregation of board roles with documented accountability, and "sufficient independence in the decision-making" | Nothing. The trader is a role label, unnamed until signing ([cn001.ts](/docs/19-deal-structure)) |
| 1.3 | Procure periodic updates on governance, including "non-compliance, amendments, waivers or exceptional handling" | Not in the term sheet |
| 2.1 Risk management | Ascertain segregation of trading, risk and back-office functions; systems to identify and measure risk; trading and position limits monitored independently; information-security controls; measures to mitigate price and trade risk | Not asked for. Appendix 2 adds an independent risk controller reporting to the board at least annually |
| 3.1 Business due diligence | Regular, holistic, with "independent verification of information provided by each Trader … where determined by Lenders to be necessary" | The outreach kit asks discovery questions; there is no due-diligence pack |
| 3.3 | Regular management reporting at a lender-set frequency | Not in the term sheet |

Appendix 3 lists ten information areas for that due diligence. Four of them are the direct descendants of Hin Leong and belong verbatim in our facility agreement's information covenants:

- **Related-party transactions**, explicitly including "the use of assets and/or services of a related party to store, transport or deal with goods that are subject to finance". Our structure has a trader, a renderer, a terminal, a forwarder and an offtaker. If any two of them are related, the corridor is a circle and the attestations are signed by the borrower's friends. Nothing in the deal spec tests this.
- **Turnover "including … transactions relating to sale and/or purchase of goods which do not involve any physical transfer or movement of such goods"**: circular trades, the Hin Leong pattern.
- **Turnover sold or discounted … on a non-recourse or limited recourse basis, including buy-back or repurchase arrangements**: whether this cargo's receivable has already been monetised somewhere else.
- **Existing security interests over assets**, and **inventory on the balance sheet and ownership of such inventory**.

**What this changes.** The eligibility criteria in [11-series-one-term-sheet](/docs/11-series-one-term-sheet) test the *cargo*. They must also test the *trader*, or the structure fails the first standard a Singapore bank applies to it. That is a new condition precedent and a new information covenant, not a philosophical concession: an attestation layer tells you the goods exist; it cannot tell you the borrower is running a book.

### Principle 4: transparency and control, clause by clause

Principle 4 is short; Appendix 4 is the operative part, and it reads as a checklist of what our documents must contain. Mapped:

| Appendix 4 | what it requires | CN-001 today | gap |
|---|---|---|---|
| 1 | Trader warrants **not to obtain any other financing or create any security** over the financed transaction or goods without the lender's prior written consent | The lien registry is a technical control; the covenant is not in the term sheet | Add as a negative covenant, not just a registry check |
| 2 | Trader **declares the transaction is a genuine sale of goods** in consideration of payment | Absent | Add. It is the representation that makes a circular trade a misrepresentation |
| 3 | Trader provides **end-to-end trade cycle information** | Partly: the corridor milestones | Formalise as an information condition |
| 4 | **No set-off, deduction, withholding, counterclaim or pay-when-paid** on the financed transaction, and payments received free of the same | Absent | Add. This is what stops the offtaker netting an unrelated dispute against our cargo |
| 5 | Lender (or its inspector) has the **right to inspect and verify the goods** | Implied by the inspector's role; not a right reserved to the lender | Add as an express right, exercisable without notice |
| 6 | Title and transport documents **consigned or endorsed to the order of the lender, or blank endorsed** | Yes, this is the design (eBL and tank receipt to the SPV's order) | Already aligned |
| 7 | **Letters of indemnity**: accompanied by a copy of the title document referenced; redeemed on demand within a prescribed period; failing which the lender may "demand for immediate payment equivalent to the value of the transaction … from the relevant supplier"; and that right expressly written in | Canon note 4.15 identified the LOI hole; the Code gives the clause that fills it | Adopt the Code's wording, including the demand right |
| 8 | **Assignment of receivables**: acknowledgment of the notice of assignment from the debtor; unrestricted right to deal directly with the debtor to verify; original invoices delivered to the lender, who forwards them; a payment undertaking from the debtor; signature verification on every debtor document | Only relevant if decision D1 resolves to the assignment shape, but then it is mandatory | Draft both shapes' document sets |
| 9 | Where the trader hedges, **tripartite arrangements with the broker** | Our trader does not hedge; the sale is fixed-price | Note as not applicable, and say why |

Principle 4.3 also requires that an assignment of receivables "is notified to the debtor" and that "the fact of such assignment is recorded in all relevant invoices issued to such debtor". Silent assignment is not a control.

### Principle 5: industry collaboration

The Code expects participation in industry initiatives, and names the direction: "leveraging on technology to authenticate underlying trade transactions financed by Lenders". That is, in the regulator-supported industry's own words, the product this protocol claims to be. The Trade Finance Registry run for the Association of Banks in Singapore is the live instance: a national utility whose stated objectives are to "detect multiple financing" and "validate genuineness of trade". [09-competition](/docs/09-competition) already says interoperate rather than compete; the Code makes that a matter of good standing, not just strategy.

## 2. Collateral management: what the Tianjin agreement must say

HFW's note settles the question canon 4.4 left open, and raises the bar.

**A CMA is a bailment.** The borrower bails the goods to the collateral manager; the manager, as bailee, **attorns** to the lender, acknowledging it holds the goods on the lender's behalf. "Attornment is vital in order to ensure that the lender has good security." It issues a warehouse receipt **to the order of the lender** and may release **only on the lender's instructions**.

**Why that is worth more than a security interest.** In *Scipion Active Trading Fund v Vallis Group*, a CMA was held, as a matter of English law, to grant the lender as bailor a right to possession of the goods **irrespective of the validity of any security agreement** between borrower and lender, entitling the lender to damages against the collateral manager for breach of the CMA. For a corridor whose Mongolian leg has an unenforceable pledge and whose Chinese leg is governed by law we do not control, a contractual right to possession plus a damages claim against a solvent, insured inspector is a materially better asset than a charge.

**A stock monitoring agreement is not the same thing.** Under an SMA the inspector takes no possession and no responsibility for receipt, storage or security, and plays no active role in release; it monitors and reports. It is cheaper and weaker, used where goods sit at the borrower's own premises. Our design needs a CMA. If the Tianjin terminal will only accept an SMA, the bonded stage is a monitoring stage, and the 80% advance is not supported.

**The drafting points that decide whether it works** (all HFW's, all missing from our plan as currently written):

1. **Governing law**: choose a law that recognises CMAs — English or Swiss — and beware the inspector's standard terms carrying a different governing law and overriding the CMA.
2. **Which entity**: inspection groups operate through local subsidiaries; contract with one that can pay, and check whether it is the local subsidiary or the group holding company.
3. **Insurance**: the inspector must carry professional indemnity covering the contracting entity *and the affiliates on the ground*, and — the point that matters after 2020 — **infidelity cover for fraud or collusion by the inspector's own personnel**.
4. **Instructions**: the inspector is obliged to follow **the lender's** instructions, not the borrower's; and the lender should have the **option to pay the inspector's fees** if the borrower defaults, so the inspector cannot terminate or assert a lien over our goods.
5. **Staff rotation** at the site, to reduce collusion.
6. **Segregation**: goods segregated and marked to the order of the lender; where segregation is impossible (and in a tank farm, fungible liquid in shared tanks, it may be), "identification measures should be in place to ensure that the same goods are not financed by multiple banks". Original storage documents and the facility's own records checked against physical stock.
7. **Insurance on the goods**, with the lender named **loss payee**.
8. **Access**: the collateral manager must have "legally enforceable rights to access the storage facility at all times" and **exclusive possession and control of the designated section**; the lender too must have a right of access.

HFW's own conclusion is the one to quote to investors: CMAs "are not a cast iron solution … they cannot eliminate these risks entirely", must be tailored, and do not "obviate the need for lenders to remain alert and conduct ongoing KYC and KYT, even for clients with an impeccable track record." There is also a lighter alternative worth pricing for a short dwell: a **holding certificate** from a reputable storage facility, "in particular where the inventory is to be stored for a short period of time". Our dwell is nine days.

**What this changes.** The collateral management agreement moves from a line in the plan to a document with eight specified terms, a named counterparty entity, an insurance schedule including infidelity cover, and a fee the lender can pay. Until it exists, the model's 80% bonded advance is unsupported and the honest setting is 40%.

## 3. Financial crime: the four control categories

The Wolfsberg, ICC and BAFT Trade Finance Principles put a bank's controls in four categories: **due diligence, review, screening, and transaction monitoring**. The Principles are explicit that document review "by its nature cannot be successfully automated" and that a combination of automated and manual controls is required.

This is a sharper framing than the one in [14-sanctions-counsel-brief](/docs/14-sanctions-counsel-brief), and it is a better place for the protocol's actual claim. Our attestation layer is not a compliance product; it is an evidence product that feeds three of the four categories:

- **Due diligence**: unchanged by us, and the ABS Code's Appendix 3 list is the content.
- **Review**: the attestation set makes the review set machine-checkable — quantity across six documents, price against the marker, origin on the certificate, capacity against five tank containers. The red flags in the Deutsche Bank guide (quantity exceeding container capacity, description mismatch, no original transport document) become assertions with a signer.
- **Screening**: ours to do, on every counterparty, and on every attestor. The Code and the Principles both assume the lender screens; nothing in the protocol substitutes.
- **Transaction monitoring**: the one thing a per-cargo protocol is structurally good at, and the reason a published loss and delay dataset has value beyond marketing.

On **dual-use goods**, the ICC's guidance is candid that financial institutions "often lack the specialized knowledge required" and asks for standardised, machine-readable lists. Rendered animal fat is not a dual-use item, but it is subject to sanitary and by-product regimes (animal by-product rules on export and import, and the sustainability certification a Korean biofuel buyer needs), which is a documentary requirement in the credit, not a compliance footnote. The point for us: our red-flag matrix (plan item B3) should be built on these four categories, so that a bank reviewer recognises its own control taxonomy.

## 4. Capital: why a bank counterparty prices the way it does

My understanding, to be confirmed by any bank we deal with rather than asserted on the site:

- A **short-term self-liquidating documentary credit** arising from the movement of goods attracts a **20% credit conversion factor** for both the issuing and the confirming bank. This is why confirmation is cheap relative to a loan and why the LC is the instrument to build on.
- **Performance guarantees and standby credits** are proposed at a **50% CCF** under the US Basel endgame, with the industry arguing for 20%. A performance guarantee from the trader's bank in place of cash equity (canon 4.17) therefore costs the trader's bank more than the credit costs the offtaker's bank.
- The **leverage ratio** applies a flat **100%** to certain off-balance-sheet items, which is the industry's standing complaint and the reason some banks price trade instruments above their risk-weighted cost.

Two consequences for us. First, the cheapest capital in this structure is the offtaker's bank's, which is an argument for the transferable-credit shape ([10-unit-economics](/docs/10-unit-economics)) on capital grounds and not only on ours. Second, when we ask a bank to confirm, we are asking for a 20%-CCF product and should expect to be quoted in basis points per quarter, not in loan margin; if we are quoted like a loan, the bank has not classified us as trade finance, and that is information.

## 5. Borrowing-base conventions

The LMA publishes a Borrowing Base Facility Agreement developed with its Commodities Finance Working Party: our facility has a market precedent and should not be drafted from scratch. Two conventions to adopt:

- The borrowing base is eligible collateral **multiplied by advance rates**, with the lender retaining **discretion, within agreed parameters, to revise commodity pricing assumptions** used to value collateral. Our model re-determines against the marker; the *discretion* must be in the document.
- Receivables eligibility in the market form: the goods have actually been supplied; not more than 60 days overdue; not in dispute; arisen in the ordinary course; within concentration limits; and capable of first-priority security assignment. Our single-cargo note satisfies these trivially and should say so in the market's language.

## 6. What this adds to the plan

Ten items, all of which belong in [23-execution-plan](/docs/23-execution-plan) workstream B, and three of which change the model:

1. Borrower-level eligibility: governance, risk management and due-diligence conditions from Code Principles 1 to 3 and Appendix 3, as conditions precedent and information covenants.
2. The four Appendix 3 disclosures that catch circular trades, double financing and related-party corridors, including the related-party test on the renderer, terminal, forwarder and offtaker.
3. The Appendix 4 covenants: no other financing or security; genuine-sale declaration; no set-off or pay-when-paid; express inspection right.
4. The Code's letter-of-indemnity clause, including the demand right against the supplier, replacing the placeholder in the plan.
5. The CMA's eight drafting points, with infidelity cover and the lender's option to pay the inspector, plus a priced holding-certificate alternative for a nine-day dwell.
6. **Model**: if no CMA with attornment is in place at the bonded stage, the advance is the in-transit rate, not the bonded rate. Make that a rule in the advance logic rather than an assumption in the spec.
7. **Model**: an "inspector risk" line — the CMA fee, the insurance, and what happens to the recovery if the collateral manager is the failure point.
8. Red-flag matrix rebuilt on the Wolfsberg/ICC/BAFT four categories.
9. Facility agreement drafted from the LMA borrowing-base form, with the pricing-discretion clause.
10. **Site**: stop describing the terminal receipt as security until the CMA exists, and say which of CMA or SMA is in place per cargo.

None of this is exotic. All of it is what the counterparty across the table already does, and every item is cheaper to fix now than to discover in a first credit committee.

## Sources

- Association of Banks in Singapore, *Code of Best Practices — Commodity Financing*, November 2020, with Appendices 1 to 4. Industry working group of 28 banks convened May 2020, supported by MAS, Enterprise Singapore and ACRA.
- Holman Fenwick Willan, *Collateral Management and Stock Monitoring Agreements — the cast iron solution for lenders?*, Commodities, December 2020 (Olivier Bazin, Anne-Marie Pearce, Geneva), citing *Scipion Active Trading Fund v Vallis Group Limited*.
- The Wolfsberg Group, ICC and BAFT, *Trade Finance Principles*, 2019 amendments; ICC, *Financial crime risk controls: dual-use goods and proliferation financing* (2019, updated 2023).
- Basel III treatment of trade finance: 20% credit conversion factor on short-term self-liquidating documentary credits for issuing and confirming banks; 50% proposed for performance guarantees and standbys under the US endgame; leverage-ratio treatment of off-balance-sheet items. Secondary sources (WTO working papers on Basel III and trade finance; BAFT commentary on the endgame); to be confirmed with any bank counterparty rather than relied on here.
- Loan Market Association, Borrowing Base Facility Agreement and User Guide, developed with the LMA Commodities Finance Working Party (first published 2021, since updated).
- Association of Banks in Singapore, Trade Finance Registry, industry utility led by a workgroup including DBS and Standard Chartered.
