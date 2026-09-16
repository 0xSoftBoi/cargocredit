# The trade-finance canon: what three reference texts say, and where Cargo Note 001 sits in them

Research notes, September 2026. Three documents were read in full: Deutsche Bank Corporate Bank, *A Guide to Trade Finance* (April 2020, 100 pages, contributing editor David Meynell, senior technical adviser to the ICC Banking Commission); Craig Pirrong, *The Economics of Commodity Trading Firms*, abridged white paper (Trafigura, March 2015, 23 pages); and Trafigura, *Commodities Demystified*, second edition (2019, 84 pages). Page numbers below are the printed page numbers of each PDF. Nothing here is a quote from a counterparty; where a figure comes from outside the three texts it is marked as such.

The short version. The structure in [19-deal-structure](/docs/19-deal-structure) is the structure the canon describes: a self-liquidating, transactional loan against an identified cargo, drawn against collateral by stage, repaid by the buyer's bank paying the lender directly. The canon also names six things the current design does not handle, and one number that the design should be embarrassed by. They are in section 4. A second pass against the diagrams and the instruments (section 4b) finds something larger: the design is a lender in its security package and a seller of record in its cash flows and its LC, and the texts describe three distinct legal shapes it must choose between. The plan that follows is [23-execution-plan](/docs/23-execution-plan).

## 1. What each text is

| text | what it is | why it matters here |
|---|---|---|
| Deutsche Bank, *Guide to Trade Finance* (2020) | A bank's own primer: the settlement risk ladder, documentary credits and the ICC rules that govern them, supply-chain finance definitions, structured commodity finance (pre-export, prepayment, borrowing base, warehouse), export credit insurance, financial crime and digitalisation | It is the vocabulary a bank credit committee, a trade-finance fund and an LC-issuing bank will use to read our term sheet. Where our words differ from theirs, ours are wrong |
| Pirrong, *Economics of Commodity Trading Firms* (2015) | The academic account of what traders do (transform commodities in space, time and form), which risks they bear and which they hedge, how they are funded, and why they own terminals but not ships | It explains the borrower. The trader's margin, its funding, and what it will and will not do for a lender all follow from Pirrong's framework |
| Trafigura, *Commodities Demystified* (2019) | A large trader's description of its own operating model: sourcing, shipping, storage, blending, delivery, hedging and funding, with worked examples and numbers | It gives the operating benchmarks: margins, hedging mechanics, what an operations desk actually does with an LC, and a diagram of the receivables securitisation that CN-001 is a one-cargo version of |

## 2. CN-001 in the canon's own words

The canon has a name for every part of the structure. Using those names is not cosmetic: a lender reads a term sheet by pattern-matching to instruments it already has credit policy for.

| element of CN-001 | canonical name | source |
|---|---|---|
| Sight LC from the offtaker's bank to the SPV | *Documentary credit*, payable at sight against a complying presentation; top of the settlement risk ladder for the seller, "low (against compliant documents)" | DB p.14, p.20 |
| Advance against the bonded tank-farm receipt and assay | *Loan or advance against inventory* (GSCFF standard definition): finance against goods "pre-sold, un-sold, or hedged" over which the finance provider "takes a security interest ... and exercises a measure of control"; and *warehouse financing*: "the commodity itself is used as collateral ... controlled by an agent (designated warehouse) on behalf of the lending institution" | DB p.48, p.55 |
| Advance against the eBL, repaid by the LC | *Loan or advance against receivables*; the LC-backed receivable is the highest class of borrowing-base asset | DB p.48, p.52 |
| Advance by stage, never above the trader's disbursements, capped at 80% of contract value | *Borrowing base*: eligible assets × advance rate, reference price "usually the lower of cost price or market value", drawings limited to "the lower of the facility amount and the borrowing base amount" | DB p.52–53 |
| Advance released as evidence of the goods arrives | The *green clause* documentary credit: an advance "against presentation of warehouse receipts or similar documents ... with storage in the name of the bank as security". CN-001 is a green-clause advance funded by a note instead of by the buyer's bank | DB p.22 |
| SPV as beneficiary of the sale LC, funding the purchase | The middleman's *back-to-back* position: "the primary source of repayment for the second issuing bank is from the proceeds received from the master credit" | DB p.23 |
| Self-liquidating, repaid by the buyer's bank to the lender | "Commodity collateralised trade finance structures ... rely on self-liquidating cash flows"; "the off-taker then pays to an off-shore collection account pledged to the security agent"; "repaid upon the receipt of payments from the purchasers of the commodity" | DB p.50, p.50–51; Pirrong p.14; Demystified p.72 |
| The whole thing, at portfolio scale | Trafigura's own receivables securitisation: trader buys from producer under a bank LC; bilateral loan created; trader sells the encumbered receivable to an SPV; "customer pays the invoice directly to an SPV account"; SPV repays the loan. CN-001 does at cargo level what the seven-step diagram does at programme level | Demystified p.76–77 |
| Closed-end notes, no redemption before the cargo pays | The opposite of bank maturity transformation: trading firms "do not engage in maturity transformation as do banks"; in commodity securitisations "the liabilities have longer maturities than the underlying assets, meaning that the challenge they face is replenishing the assets, rather than rolling over the liabilities" | Pirrong p.14 |

## 3. What the canon confirms

These are the design choices already in the model that the three texts support directly. They belong in the pitch as citations, not as our opinion.

1. **Lend against the transaction, not the trader.** "Repayment of the debt comes from the transaction itself, and is therefore not dependent on the creditworthiness or cash flow of the trading firm as intermediary or that of the final buyer." (Demystified p.72.) The DB guide's PXF and BBF sections put the collection account in the lender's control for the same reason (p.50–52).
2. **Draw only against real disbursements.** Pirrong's explanation of why trade credit is safer than cash credit is our rule: "Cash is more fungible, and hence more easily diverted, than a commodity used as an input" (p.16). A drawing that can only pay a supplier, a railway or a terminal against a signed document is the least divertible form of credit.
3. **The independent inspector is standard, and the LC usually requires it.** "Operations teams focus in depth on cargo certification. They assess whether the quantity and quality of the cargo needs to be certified by an independent inspector. This may be specified as a requirement in an accompanying letter of credit." (Demystified p.57.) Volumes and qualities are reconciled "at every stage in the process to pinpoint discrepancies" (p.61).
4. **Every shipment is unique, so the assay is the price.** "There is no such thing as a standard physical commodity"; pricing is "determined by product quality and availability" (Demystified p.8–9). For tallow the FFA, MIU, titre and sulphur numbers on the inspection report are the contract. A quality claim, not a vanished cargo, is the realistic loss mode; the model's shortfall slider is that claim.
5. **Mark the facility to the collateral, often.** Bank facilities to traders are "marked to market periodically (e.g., weekly, or more often during periods of large price movements)" (Pirrong p.14; Demystified p.72: "at least weekly"). Borrowing bases are "re-determined on a regular and frequent basis" (DB p.52).
6. **Sell the currency forward.** A forward is "a currency exchange that will take place at a fixed exchange on a fixed future date" (DB p.68). The model books the forward at close and states its cost.
7. **Volume, not price, is the risk of a trading book.** "Variations in the quantity of commodity shipments, as opposed to variations in commodity flat prices, are better measures of the riskiness of traditional commodity merchandising operations" (Pirrong p.9; Demystified p.70). For a lender that means the risk to the series is cargoes that do not show up, which is the utilisation problem in section 7 of the deal-structure note.
8. **Device data is what the bank wants.** The DB guide's own list of what IoT gives trade finance: "tracking of goods in transit; checking atmospheric and environmental conditions ...; discovering problems ... at an earlier stage; ... potential reduction in fraud and corruption" and, on smart contracts, "programmable activation once certain criteria have been met, i.e. 'if this happens, then do that'" (p.79, p.81). An advance that moves when a registered attestor signs is that sentence.
9. **The market thesis is in the academic literature.** Pirrong, 2015: post-crisis deleveraging and dollar funding constraints "led to a reduction in bank extensions of commodity credit"; Basel III "could further reduce bank supply of commodity credit"; "any future reductions in traditional forms and sources of commodity finance would be likely to have greater impacts on smaller commodity trading firms than on the larger ones. This would tend to increase concentration"; and the response will be "greater reliance on shadow bank-type funding arrangements" (p.14–15). Trafigura: "Market conditions are much more challenging for medium-sized trading firms" (Demystified p.56); "Many banks have ceased direct lending to emerging market countries, but they remain comfortable to do so indirectly, with a commodity trading firm acting as intermediary" (p.74). DB: SME applications for trade finance "face routine rejection to the tune of 50%" (p.62). The gap in [01-market-and-prior-failures](/docs/01-market-and-prior-failures) was predicted in 2015 and confirmed by the traders themselves in 2019.

## 4. What the canon says that the design is missing

Each item: what the texts say, what it does to CN-001, and the fix. The fixes are sequenced in [23-execution-plan](/docs/23-execution-plan).

### 4.1 Documentary risk is the biggest risk of an LC, and it is not in the model or the register

"Banks deal only with documents and not with the goods, services or performance to which the documents may relate." The credit is "not ... a guarantee that the seller will definitely receive payment" (DB p.21). Payment is owed only against a *complying presentation*: documents that comply with the credit, with UCP 600, and with international standard banking practice, which "is far wider than the principles enshrined in ISBP 745" (p.20). A discrepant presentation turns a sight LC into a collection at the applicant's discretion, and it turns our day-33 repayment into a negotiation.

Two facts make this worse for CN-001 than for a normal exporter. First, the SPV is the beneficiary, so the SPV, not the trader, must assemble and present the documents. Nobody on the current org chart does that job. Second, the eBL: presenting an electronic record requires the credit to be subject to eUCP (version 2.0, in force 1 July 2019, DB p.84) and the issuing bank to accept the platform; Korea has domestic electronic-document law but is not MLETR-aligned ([02-legal-and-jurisdictions](/docs/02-legal-and-jurisdictions)), and the ICC's own survey found it "questionable whether or not the rights and liabilities under an eBL can be transferred without specific contractual agreement" (DB p.85). If the offtaker's bank wants paper, the day-20 eBL stage becomes a courier and the timeline moves.

Fix. (a) Make the LC's required-documents list and the attestation set the same list: inspection certificate, terminal receipt or bill of lading, invoice, packing list, certificate of origin, and any sustainability declaration the Korean buyer needs, each produced by a registered attestor, so that a compliant presentation and a fully attested cargo are the same event. (b) Put the LC draft in the DealSpec at close and render a presentation checklist on the desk. (c) Model a discrepancy: a cure period on the LC day and a failed-presentation scenario (4.5 below). (d) Appoint a negotiating or document-checking bank in Singapore and price it (4.7). (e) Ask the offtaker's bank, before close, whether it will issue subject to eUCP and accept the chosen eBL platform. (f) Dispute path for the LC: ICC DOCDEX, "a rapid, cost-effective, document-based procedure" (DB p.39), not SIAC.

### 4.2 Confirmation, and the issuing bank the senior is actually lending to

Confirmation "is used when the issuing bank has a poor credit rating and/or is located in a country with a high country risk rating or is not considered a good risk by the beneficiary" (DB p.21). CN-001 assumes an unconfirmed LC from a Korean bank. That may be fine, but it means the senior note's repayment is the unsecured obligation of one bank we have not named, in a country whose electronic-document law we do not rely on. The term sheet has no field for it.

Fix. A `lcConfirmed` term and an approved-issuing-bank rule in the eligibility criteria: either the LC is confirmed by a bank acceptable to the SPV, or the issuing bank is on a published list. Show "Confirmed: no" on the note facts if that is the case, and price the difference. From series one, consider a short-term credit-insurance policy on the issuing bank (4.6).

### 4.3 Sanctions clauses inside the LC

"A number of documentary credits are currently issued, advised or confirmed with wording to the effect that a bank will be unable to handle a presentation that may violate any conditions of these sanction regulations" (DB p.25); the ICC issued guidance on such clauses in 2014 (p.90). An open-ended sanctions clause is a right for the issuing bank to refuse a compliant presentation on its own judgment about a Mongolian origin. Our sanctions work in [14-sanctions-counsel-brief](/docs/14-sanctions-counsel-brief) is about our own exposure; this is about the bank's option not to pay.

Fix. LC text review at close is a condition precedent to the first drawing; no open-ended sanctions clause, or the risk is named and the advance on the payment stage is cut.

### 4.4 Control of the goods at the terminal: custody and hold-up are the same counterparty

Warehouse financing is where the canon's fraud story lives: "the 2014 warehouse receipts fraud involving the multiple pledging of the same collateral ... in the Eastern Chinese ports of Qingdao and Penglai"; "due diligence procedures should always be carefully adhered to including the choice of warehouse" (DB p.55). Pirrong adds the economics: a storage operator who knows the goods must move quickly "has considerable bargaining power that he can exploit" by "threatening to delay performance", because contracts are incomplete and slow to enforce (p.18). Trafigura's own text: "facility owners may try to charge premium rates by, for example, instituting delivery delays and enforcing an artificially high price for an 'express' service" (Demystified p.45). This is why traders own terminals and charter ships.

CN-001 relies on a Tianjin bonded tank terminal to (a) hold the goods to the SPV's order, (b) sign the receipt that unlocks the 80% stage, and (c) release the goods to the ocean carrier on time. The terminal is the custodian, the attestor and the hold-up risk in one. The Tianjin one-cargo-one-lien registry catches a double pledge of *our* receipt; it does not catch a terminal that issues a receipt for tanks it does not hold, or one that will not release without a fee.

Fix. A collateral management or tripartite agreement between the SPV, the trader and the terminal, in the form banks use: receipts to the SPV's order, acknowledgement of the SPV's security, release only on the SPV's instruction, storage and handling fees fixed in advance, inspection access, and the inspector's presence at intake and release. Without it the bonded stage is a 40% stage with a nicer document.

### 4.5 Borrowing-base mechanics the model lacks: re-determination, cure, and the fall-back value

DB describes the machinery that goes with a borrowing base: reports "weekly, bi-monthly or monthly"; if the base falls below the drawn amount "the borrower has the obligation to remedy this shortfall by delivering additional eligible assets ..., to pledge additional cash ... or to repay (part of) the loans outstanding within the relevant remedy period (usually a few business days)" (p.52–53). PXF facilities carry a "cover ratio" with a top-up obligation (p.51).

CN-001 has a fixed-price LC, so the receivable does not move. But until documents are presented the collateral is goods, and goods have a market price. Tallow has no liquid futures; hedging would be by proxy with high basis risk (Pirrong p.8–9 on basis, p.10 on illiquid markets). If the LC fails (4.1, 4.3) the SPV owns 100 t of animal fat in Busan or Tianjin and must sell it at the marker less a haircut and resale costs, in a market where the buyer knows the seller is a lender. The model has no such scenario; its shortfall slider assumes the LC pays something.

Fix. Three additions to the model: a `lcOutcome` input (paid / cured after a discrepancy / failed) with a cure period; a liquidation value on failure (tonnes × marker × (1 − haircut) − liquidation costs); and a marker check at each goods-stage milestone with a remedy period and a top-up or repay rule. Print the haircut at which the senior is impaired. Add a commodity-liquidity test to the eligibility criteria: a published marker, and a named second buyer at the discharge port.

### 4.6 Credit insurance and export credit agencies exist for exactly this receivable

Short-term export credit insurance covers "credit terms provided by the seller of up to 180 days"; "policies can be assigned to banks as security"; it is "recognised as an eligible credit risk mitigation instrument for regulatory capital relief" (DB p.56, p.60). The Berne Union's members provide US$2.5trn of risk capital a year and support 13% of cross-border trade (p.56). Political-risk cover (confiscation, expropriation, nationalisation, deprivation) is bought on the Lloyd's market (Demystified p.71). ADB's Trade Finance Program guarantees the trade instruments of banks in developing Asia (DB p.63); Mongolian banks are in it, which matters if the purchase leg from the renderer ever needs a Mongolian LC.

Fix. Not for a US$100,000 first cargo, where the premium minimum would swamp the economics. For series one, get indicative terms from a broker for a specific-buyer or specific-bank policy on the offtaker's LC bank, and decide whether an insured senior is the thing that closes the raise. Show the cost as a line in the series model.

### 4.7 The SPV has no operations desk

Trafigura's account of what happens after a trader closes a deal (Demystified p.57, p.60–61): an operator coordinates logistics, appoints inspectors and agents, tracks laytime and demurrage, reconciles quantities and qualities at every hand-off, and "the firm's trade finance department ensures that the documents accompanying a letter of credit are in order." CN-001 assigns US$1,000 per cargo to "servicing and monitoring" and names nobody. The trader can do the logistics; the trader cannot present the SPV's documents to the LC bank, and should not be the only party checking them.

Fix. Name the servicer: the SPV's Singapore bank as advising and negotiating bank for document checking, plus a named operations contact for the corridor. Re-cost the servicing line from their quotes; expect it to rise and say so on the unit-economics page.

### 4.8 The number to be embarrassed by: the trader's margin

"This is a low-margin business. Trading firms typically earn 3 percent or less on a given transaction" (Demystified p.56). The worked example on p.68–69: a gross margin of US$1.50 a barrel on Ghanaian crude, delivery costs of US$1.00, and "hedge financing costs, covering hedge finance, insurance and trade credit" of US$0.35, leaving 15 cents net: about 0.2% of the cargo's value.

CN-001's trade has a 9.2% gross margin at the assumed US$730/t purchase price, and the model's eligibility gate requires 5%. Pirrong gives a legitimate reason a corridor can pay that: "the tighter the constraints affecting a particular transformation process, the more expensive that transformation is" (p.6), and Mongolia to Korea through a bonded tank farm is a bottleneck. But the finance cost the model charges, US$1,681 on a US$100,000 cargo, is 1.7% of contract value for 31 days. Against a Trafigura-normal margin that is more than half the trader's profit; against 9.2% it is a fifth. The design works only if the corridor really is fat, and the one input that decides it is the one marked "assumption" in the DealSpec.

Fix. Benchmark the margin against the industry figure on the market-data page; make the break-even purchase price (the price at which the trader's net after finance is zero) a model output; require the trader's last three realised margins on this lane before close; and treat a documented gross margin under twice the finance cost as a repricing or a walk.

### 4.9 Contract performance risk, and what the LC does about it

"Sellers have an incentive to default when prices rise subsequent to their contracting for a sales price"; buyers renege when prices fall; in iron ore and coal "this has tended to result in traders dealing with such buyers only on a spot basis" (Pirrong p.10; Demystified p.17 on Chinese steel makers reneging in 2008–09). CN-001 is fixed-price on both legs, so the renderer has an incentive to default if tallow rises above US$730 before loading, and the offtaker if it falls below US$1,000 before payment.

The design already handles both, and should say so. The renderer is paid at loading against the consignment note, so a seller default costs the trader a cargo, not the lender a loan. The LC, once issued, is "separate from the underlying sale or other contract" (DB p.21): the buyer's price regret becomes irrelevant to the bank's obligation, and the only way the buyer escapes is through documentary discrepancy (4.1). The LC converts contract-performance risk into documentary risk. That sentence belongs on the Investors page. It also means the LC must be issued and advised *before* the first drawing pays the renderer, which the milestone table implies (day 0 before day 2) but the term sheet does not state as a condition precedent.

### 4.10 The revolving structure the canon assumes

Trade-finance securitisations "are typically baskets of assets ... with an average life of 180 days, and many being less than 90. For this reason, assets have to be replenished on a regular basis" (DB p.49, citing the TRAFIN programme). Trafigura's SPV runs "a revolving bond facility giving the trading firm longer term credit" against receivables that pay in 30 to 60 days (Demystified p.77). Pirrong: the challenge in these vehicles is "replenishing the assets, rather than rolling over the liabilities" (p.14). Borrowing bases are revolving, with a run-off period of six to twelve months before final maturity (DB p.53).

Series one is closed-end and pays the senior for 90 days while each loan is out for 31: the 59% utilisation in section 7 of the deal-structure note is the tax the structure pays for being simple. The canon's answer is the standard one: a revolving note with a replenishment period during which repaid cargoes are replaced by new eligible cargoes, and a run-off period during which no new cargoes are added and the note amortises as the last ones pay. The eligibility criteria become the replenishment test.

Fix. Keep series one closed-end (it is the record we need). Design series two as a revolving note and model it now, so the utilisation number on the site is shown next to what fixes it.

Modelled (see [10-unit-economics](/docs/10-unit-economics)): a revolving note lifts utilisation from 59% to 61% over 218 days and 66% over 403 days, against a ceiling of 74% set by this cargo's drawing profile. The structure is not the constraint; the 40% first drawing on a consignment note, the nine days to the second drawing and the five-day gap are. The canon's revolving note is worth having for the cargo count and the loss data it produces; it does not by itself fix utilisation, and the site should not say it does.

### 4.11 Financial crime: map the red flags to the attestations

Trade-based money laundering is "the misrepresentation of the price, quantity or quality of an import or export" (DB p.87). DB's red-flag list (p.92): no original transport document; goods description not matching; "quantity of goods exceeds known capacity of containers"; unusually favourable payment terms; pressure and avoidance. The Wolfsberg, ICC and BAFT Trade Finance Principles (2017) are the standard banks apply (p.93).

Every one of those flags is a field an attestor signs: quantity on the terminal receipt and the eBL against tank capacity, quality on the assay, price against the marker, the transport document from the carrier. The one-cargo-one-lien registry and the marker check are anti-TBML controls in the bank's own vocabulary, and should be presented as such to any bank consuming the feed.

Fix. A red-flag matrix in the sanctions brief: each DB and FATF indicator, the attestation that evidences it, and the party that signs. KYC on attestors as well as on the trader.

### 4.12 Words

Use the GSCFF standard definitions (DB p.43) in the term sheet: *loan or advance against inventory* for the bonded stage, *loan or advance against receivables* for the eBL and LC stage, *documentary credit* not "LC" in the defined terms, *borrowing base* for the advance schedule. Cite UCP 600, ISBP 745 and eUCP 2.0 for the credit, URDG 758 if any guarantee is taken from the trader, URC 522 if a failed presentation is re-routed as a collection. A bank reader stops reading a term sheet that invents names for things it already has.

## 4b. Second pass: what the diagrams and the instruments say about the shape of the deal

The first pass mapped the texts onto the structure as it stands. This pass reads the structure against the texts, and finds that the canon describes three legal shapes for what CN-001 is trying to do, and that the current design is a blend of two of them without saying so.

### 4.13 Cash never touches the trader

Trafigura's LC chain (Demystified p.73, "Issuing letters of credit"): the producer is paid by an LC from the *trader's bank*; the trader is paid by an LC from the *buyer's bank*; the trader's bank is repaid when the buyer's bank pays. The barrel and the bill of lading move left to right, the two credits move right to left, and the one dollar of profit is the only cash the trader ever sees. Trafigura's securitisation diagram (p.76) is the same: the bank pays the producer under a credit (step 2), the trader sells the encumbered receivable to the SPV (step 5), the customer "pays the invoice directly to an SPV account" (step 7). Pirrong's reason (p.16): a commodity is hard to divert and cash is not.

CN-001's cash flows label each drawdown "to the Trader". The deal-structure note says the advance funds the supplier, the railway, the terminal and the carrier, and the model already caps drawings at those disbursements, so the intent is right and the wording is wrong. The canon's version is stricter than the intent: the SPV pays the payee, against the payee's document, for the trader's account. The trader never has the money to divert. This is a term-sheet clause and a label change in the model, and it removes a class of fraud the attestations do not otherwise catch.

### 4.14 Lender, or seller of record? The design is both, and cannot be

Under UCP 600 the beneficiary of a documentary credit is the party that ships the goods and presents the documents; a bank pays the beneficiary against a complying presentation (DB p.20). CN-001 names the Issuer SPV as LC beneficiary *and* as "lender of record" holding a pledge. A lender who is the beneficiary of the sale credit is, in the bank's eyes, the seller. The canon offers three ways to resolve this, and each is a different product.

| shape | how it works | source | what it does to CN-001 |
|---|---|---|---|
| **(i) Loan with assignment of proceeds and pledge** | Trader is beneficiary; trader assigns the credit's proceeds to the SPV; SPV takes a pledge over goods and the receivable; trader presents the documents | PXF and BBF forms: proceeds "to an off-shore collection account pledged to the security agent", pledges over export contracts, receivables and goods (DB p.50–52) | The operations problem in 4.7 goes away (the trader presents) but the pledge is the security, and in Mongolia a pledge is enforced in 18 to 36 months ([02-legal-and-jurisdictions](/docs/02-legal-and-jurisdictions)). The SPV depends on the trader presenting correctly |
| **(ii) Purchase and resale: SPV as seller of record** | SPV buys the cargo (from the renderer, or from the trader at the gate), holds title through the corridor, sells to the offtaker under the LC, and pays the trader a fee or a deferred price | The bank *owns* the metal in a repo "because the banks find it more attractive ... to own the material rather than to finance it" (Demystified p.74); murabaha, the cost-plus sale, "is considered ideal for trade finance" (DB p.64); Pirrong: inventory lending is low-risk where "there is little risk of perfecting legal title" (p.14) | Title replaces the pledge: in a judicial-only jurisdiction, owning the goods is worth more than a security interest in them. The SPV is legitimately the LC beneficiary. It is also Shariah-compatible, which opens Gulf capital. The cost: the SPV is owner, importer of record in the bonded zone, and the party sued for quality, environmental and sanctions matters; and it must present the documents (4.7) |
| **(iii) Transferable credit** | Offtaker's credit is issued transferable to the trader; the trader transfers part to the renderer as second beneficiary; the renderer is paid from the master credit on presentation. The note funds only what the credit cannot: rail, handling, ocean freight, insurance | Transferable and back-to-back credits (DB p.23): "the primary source of repayment ... is from the proceeds received from the master credit"; revolving credits are "popular with commodity trading houses" (p.23) | Capital need falls from US$78,000 to about US$18,000 per cargo, because the buyer's bank funds the purchase leg. The constraint: the renderer is paid at presentation, not at loading, and Mongolian producers demand payment at loading. A red clause on the transferred credit could bridge that, at the offtaker's bank's discretion |

The current design is (i) in its security package and (ii) in its cash flows and its LC. Counsel must pick one. The recommendation from the texts is (ii) for the Mongolian leg, where the pledge is worthless, with the trader holding the economic margin through a deferred-price or fee arrangement, and (iii) explored with the offtaker's bank because it changes the capital requirement by a factor of four. This is decision D1 in [23-execution-plan](/docs/23-execution-plan).

### 4.15 The bill of lading does not stop delivery: the letter of indemnity

Trafigura's glossary (p.81): "Letter of indemnity (LOI): a guarantee that losses will not be suffered should certain provisions of a contract not be met. If a BL is not available, then a letter of indemnity is submitted to the owners for the delivery of the goods instead." In practice cargo is routinely discharged against an LOI from the charterer before the bill of lading arrives. An eBL to the SPV's order is a document of title, but the carrier can still release the tanks at Busan to whoever gives it an LOI, and the offtaker or the trader can give one. The SPV's title then becomes a claim against the carrier and the indemnifier, which is a lawsuit, not collateral.

Fix. The booking or charter must prohibit release against an LOI, or make the SPV the only party entitled to give one; the discharge terminal is notified of the SPV's interest before arrival; the LC's documents are presented before the vessel arrives so that release and payment coincide. A register row and a term-sheet clause.

### 4.16 The attestor registry should be an accreditation regime

LME metal is "deliverable at any of the 650 LME-accredited warehouses around the world" (Demystified p.66). The reason an LME warrant is bankable is not the signature on it but the accreditation behind it: rules on who may operate a warehouse, audit rights, load-out obligations, and a public list. CN-001's attestor registry is a list of addresses allowed to sign for a role. The canon says the list needs rules: criteria for a terminal to be registered (receipts to order, release mechanics, audit access, insurance), a published register, and a removal process. Trafigura's own storage is under "independent audits and regular due diligence" (p.46). The collateral management agreement in 4.4 is the per-terminal contract; the accreditation regime is the standard it is written to.

### 4.17 Guarantees the design could use and does not

The DB guide's demand-guarantee section (p.26–31, ISP98 and URDG 758) describes three instruments that fit gaps in CN-001:

- A **performance guarantee** from the trader's bank, "normally around 5–10% of the contract value" (p.28), would stand in for the cash equity the trader must otherwise leave in the cargo, and is what a bank would ask an unrated trader for.
- An **advance payment guarantee** from the renderer's bank, "between 5–25% of contract value" (p.29), is the instrument if the renderer is ever paid before loading. Mongolian banks are in ADB's Trade Finance Program (DB p.63), which is what would make such a guarantee acceptable.
- A **commercial standby** (p.34) or a demand guarantee payable to the SPV is the payment instrument when the Korean buyer trades on open account and will not open a documentary credit. The term sheet already accepts "LC or bank guarantee"; it should name the rules (ISP98, URDG 758) and note that a demand under URDG 758 needs a statement of breach (p.27).

### 4.18 The fallback path for a discrepant presentation is a collection, and it has rules

When documents are refused under a credit, the standard route is to send them on collection: documents against payment (D/P) under URC 522, delivered to the buyer "only upon payment" (DB p.17). The buyer then decides whether to pay for the goods it contracted for. The model's cure path (4.5) should carry this as the intermediate outcome between paid and failed: the LC does not pay, the buyer takes the documents against payment a few days later, and the SPV has lost the bank's undertaking but not the sale. Every LC deal has this path; ours should show it.

### 4.19 An abnormal margin is itself a red flag

Pirrong, on sanctions: "since these sanctions create price disparities of the type that commodity firms routinely profit from, they create an enticement for trading firms to attempt to evade the sanctions" (p.11). DB's red flags include "unusually favourable payment terms" and inconsistency "with customer strategy" (p.92). Section 4.8 treated CN-001's 9.2% gross margin as a bottleneck premium that makes the finance cost bearable. The canon says the same number can be the signature of an origin or a route that is not what the documents say, on a lane adjacent to Russia. The sanctions brief should treat a documented margin far above the industry norm as a trigger for enhanced origin diligence, not only as good news for the lender.

### 4.20 The LC is a message with fields, and the desk should hold it as one

Banks exchange credits as SWIFT MT700-series messages and extend them to corporates through the MT798 trade envelope (DB p.83). A credit's required documents (field 46A), additional conditions (47A), expiry (31D), latest shipment date (44C), presentation period (48), partial shipments (43P) and availability (41A) are structured fields. If the DealSpec holds the credit in those fields, the presentation checklist in 4.1 is generated rather than typed, the milestone dates can be checked against 44C and 31D, and the eUCP question is a field value. That is how the LC document list becomes the attestation list mechanically.

### 4.21 Smaller items the first pass dropped

- **The bonded dwell is storage, and storage has a price.** Trafigura's copper case (p.32) earns a time arbitrage by warehousing concentrate in contango. Tianjin days 11 to 20 are modelled as pure cost; for a trader they are optionality, for the lender they are interest days. When tallow markers are in contango the trader has a reason to dwell longer, and the model's late-LC slider is where that shows.
- **Prepayment finance is the competing product.** In PPF the *off-taker* is borrower of record and prepays the exporter, with limited recourse of 10–25% (DB p.51–52). A Korean refiner with bank lines could prepay the trader against its own guarantee. When the trader asks why it needs us, that is the alternative it is weighing; our answer is speed, the trader's independence from one buyer, and the buyer not wanting the exposure.
- **The trader's first-loss is a known convention.** In prepay structures "the trading firm may keep a risk participation (e.g. 10%)" (Pirrong p.16). A trader-posted junior in later series has a precedent, and 10% is the number the market uses.
- **Deutsche Bank already prices credit off device data.** Its Smart Asset Financing product transfers "financial benefits to clients based on clients sharing asset usage data with the Bank" over the industrial internet of things (DB p.66). A bank's own product line is the precedent for an advance rate that moves on sensor data; put it in [09-competition](/docs/09-competition).
- **Transparency is the price of capital markets.** Trafigura could issue its perpetual bond only "after a binding commitment to issue financial statements twice a year" (Demystified p.77). Our published per-note loss and delay dataset is the same bargain at a smaller scale; say so to investors.
- **Irrevocable only.** Revocable credits no longer appear in UCP (DB p.20); the eligibility criteria should say irrevocable anyway, because the term sheet will be read by people who check.

## 5. Numbers worth quoting, with their sources

| figure | value | source |
|---|---|---|
| Share of trade on open account, by volume | about 80% | DB p.15 |
| Factoring advance rate | up to 90% of invoice value, usually without recourse | DB p.46 |
| Forfaiting tenors | over 180 days to 10 years, average 3–5 | DB p.46 |
| Trade-finance securitisation asset life | average 180 days, many under 90; assets replenished | DB p.49 |
| PPF limited recourse to the off-taker | typically 10–25% of the loan | DB p.52 |
| Borrowing-base reporting and cure | weekly to monthly reports; remedy period "a few business days" | DB p.52–53 |
| Borrowing-base tenor and run-off | 1–5 years; run-off 6–12 months | DB p.53 |
| Short-term credit insurance | cover up to 180 days | DB p.60 |
| Berne Union members | US$2.5trn risk capital a year, 13% of cross-border trade, US$50bn claims paid since 2008 | DB p.56 |
| SME trade-finance rejection rate; MDB decline rate | about 50%; 7% | DB p.62 |
| Performance guarantee; advance payment guarantee | 5–10% of contract; 5–25% | DB p.28–29 |
| Bank leverage vs trading-firm leverage | 9–14 (US banks), 9.6–37 (European); traders median 4 | Pirrong p.21 |
| Share of Swiss traders' commodity finance from five banks | 75%, three of them French | Pirrong p.14 |
| Transactional bank finance to large traders | "often 100%" of collateral value, marked weekly | Pirrong p.10, p.14 |
| Trader's margin on a transaction | "3 percent or less" | Demystified p.56 |
| Worked crude example: gross, delivery, finance and credit, net | US$1.50, US$1.00, US$0.35, US$0.15 a barrel | Demystified p.68 |
| LME initial margin | 5–8% of the physical transaction in normal times | Demystified p.67 |
| Share of world crude traded through intermediaries | about one third, 30m b/d; Trafigura about 5% of the traded market | Demystified p.15 |
| Steel mills' iron-ore inventories, then and now | 40 days to 10 days as credit tightened; storage outsourced to traders | Demystified p.50 |

## 6. What this does not settle

The three texts describe the bank and large-trader world. None of them addresses a lender without a balance sheet, an issuer that is a note contract, or a first-loss holder who is also the operator. They also predate the 2020 Singapore frauds and the 2023 Trafigura nickel loss, which is why the attestation layer is not in them. What they settle is the shape of the loan, the documents, the counterparties and the words. What they leave to us is the evidence layer, which is the business.

## Sources

- Deutsche Bank Corporate Bank, *A Guide to Trade Finance*, April 2020. Contributing editor David Meynell; Deutsche Bank contributors Russell Brown, Clarissa Dann, Sandra Primiero, Daniel Schmand, Werner Schmidt. flow.db.com.
- Craig Pirrong, *The Economics of Commodity Trading Firms*, abridged white paper summary, Trafigura, March 2015. The unabridged 2014 paper is at trafigura.com/research.
- Trafigura Group, *Commodities Demystified: A Guide to Trading and the Global Supply Chain*, second edition, 2019. Lead writer David Buchan, Oxford Institute for Energy Studies.
- ICC rules referred to in the texts: UCP 600, ISBP 745, eUCP 2.0 and eURC 1.0 (in force 1 July 2019), URDG 758 (2010), ISP98 (1999), URC 522 (1996), URF 800 (2013), URBPO (2013), DOCDEX (revised 2014); GSCFF *Standard Definitions for Techniques of Supply Chain Finance* (2016); ICC *Guidance Paper on the Use of Sanctions Clauses in Trade Finance-Related Instruments Subject to ICC Rules* (2014); Wolfsberg Group, ICC and BAFT *Trade Finance Principles* (2017).
