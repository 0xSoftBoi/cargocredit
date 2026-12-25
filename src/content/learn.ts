/**
 * The Learn library: explainers on how Cargo Credit works, insights on the market it serves, and a glossary.
 * Bodies are Markdown, rendered by `marked`. Opinions are the company's own; nothing here is advice.
 */
export type LearnKind = 'explainer' | 'insight' | 'glossary'

export interface LearnEntry {
  slug: string
  kind: LearnKind
  title: string
  date: string
  summary: string
  body: string
  related?: string[]
}

export const KIND_LABEL: Record<LearnKind, string> = { explainer: 'Explainer', insight: 'Market insight', glossary: 'Glossary' }
export const KIND_PATH: Record<LearnKind, string> = { explainer: 'explainers', insight: 'market-insights', glossary: 'glossary' }

const E = (slug: string, title: string, date: string, summary: string, body: string, related?: string[]): LearnEntry => ({ slug, kind: 'explainer', title, date, summary, body, related })
const I = (slug: string, title: string, date: string, summary: string, body: string, related?: string[]): LearnEntry => ({ slug, kind: 'insight', title, date, summary, body, related })
const G = (slug: string, title: string, summary: string, body = '', related?: string[]): LearnEntry => ({ slug, kind: 'glossary', title, date: '2026-11-01', summary, body: body ? `${summary}\n\n${body}` : summary, related })

export const LEARN: LearnEntry[] = [
  /* ------------------------------ explainers ------------------------------ */
  E('the-first-corridor', 'Where the cargo comes from: the first corridor', '2026-11-18',
    'Rendered animal fat from Mongolia, by rail through Zamyn-Üüd to Tianjin, by sea to Busan. Why this route first, and what each leg produces on paper.',
    `The first corridor is deliberately unglamorous: **rendered animal fat (tallow)** from Mongolian processors, sold CFR Busan to Korean buyers who pay by letter of credit.

## Why this route

- **Standard documents.** Every leg produces a document an independent party already issues: the rail consignment note, the bonded terminal receipt, the inspection report, the ocean bill of lading, the letter of credit.
- **Bank-paid offtake.** Korean buyers pay by documentary credit, so repayment comes from a bank, not from the trader.
- **Under-served traders.** Mongolian exporters are small, far from their buyers' banks, and routinely refused working capital.

## The legs, and what each one proves

| Leg | Document | Signed by | Proves | Advance tier |
|---|---|---|---|---|
| Ulaanbaatar → Zamyn-Üüd → Tianjin | SMGS consignment note | Rail carrier | Carriage | 40% |
| Tianjin bonded zone | Tank-farm receipt to the SPV's order | Terminal | Location, control | 80% |
| Tianjin bonded zone | Inspection and assay | Surveyor | Quantity, quality | gate |
| Tianjin → Busan | eBL to the SPV's order | Ocean carrier | Title | 80% |
| Busan | Letter of credit | Offtaker's bank | Payment | gate |

The demo cargo — 100 t at USD 1,000/t — walks this route in the [attestation desk](/desk), and the animated corridor on the [overview](/) follows it leg by leg.`, ['how-attestations-price-an-advance', 'smgs', 'electronic-bill-of-lading']),

  E('how-a-cargo-is-held-and-verified', 'How a cargo is held and verified', '2026-11-16',
    'Who has the goods at each moment, who can release them, and how that control is evidenced on-chain without publishing the cargo.',
    `Investors in a cargo note never hold the goods. What protects them is **control**: at every moment, someone independent holds the cargo, and the documents that release it are made out to the SPV.

## In transit by rail
The rail carrier holds the goods under an SMGS consignment note. The note proves carriage but is not a document of title, which is why only 40% can be advanced at this stage.

## In the bonded zone
The goods sit in a customs-controlled tank farm. The terminal issues a receipt **to the order of the SPV**: it will release the goods only on the SPV's instruction. A surveyor samples and assays the lot in place.

## At sea
The ocean carrier issues an electronic bill of lading to the SPV's order on an MLETR-compliant platform. Whoever controls the eBL controls the cargo; the SPV does.

## On-chain
None of this is published. What goes on-chain is:

- a **salted commitment** to the cargo, with a live lien held by its controller before any advance;
- an **attestation** per document, signed by the registered terminal, carrier, surveyor or bank, binding that commitment and the document's hash.

Anyone can verify that the right parties signed for the same cargo; nobody learns which cargo it is. Read the live reconciliation on [Proof of reserves](/reserves).`, ['bonded-warehouse', 'spv', 'cargo-commitment']),

  E('pricing-a-cargo-note', 'Pricing a cargo note: coupon, tenor and yield', '2026-11-10',
    'Notes are quoted per 100 of face value. How the senior coupon, the time to legal final and the price combine into a yield, and why junior trades differently.',
    `On the [book](/trade), notes are quoted like bonds: **per 100 of face value**. A price of 99.60 means 99.60 USDT buys 100 USDT of face.

## Senior notes
A senior note pays its principal plus a fixed coupon at settlement. Its yield to legal final, in the simple form the terminal shows, is:

\`yield ≈ (coupon + (100 − price) ÷ years) ÷ ((100 + price) ÷ 2)\`

So a 9% senior note at 99.60 with four months to legal final yields a little over 10%: the coupon, plus the pull to par over a short tenor.

## Junior notes
A junior note has no fixed coupon. It is paid principal after senior, then 85% of any residual after the issuer's cover is returned. It trades below par because it absorbs losses before senior, and above par when a cargo has clearly sold well.

## What moves the price
- **Attestations.** A cargo that has moved from rail note to eBL has a stronger claim.
- **Time.** As legal final approaches, prices pull toward expected recovery.
- **The offtaker's LC.** Confirmation by a second bank tightens the price; a discrepancy widens it.`, ['tranche', 'legal-final', 'yield-to-final']),

  E('life-of-a-cargo-note', 'The life of a cargo note, from creation to claim', '2026-11-06',
    'A day-by-day walk through one cargo: creation, lien, attestations, subscription, advances, delivery, settlement and claims.',
    `## Day 0 — creation
The issuer calls \`CargoFactory.createCargo()\`. One transaction deploys the controller and both notes and pulls the first-loss cover. In a second transaction, \`requestLien()\`, the issuer registers the cargo's lien in the controller's name; nothing can be advanced before that.

## Days 1–5 — attestations and subscription
The bank attests the letter of credit; the rail carrier attests the consignment note. Approved LPs subscribe in USDT; notes are minted to them.

## Day 6 — first advance
With assay, LC and rail note attested, up to 40% can be drawn — never more than the trader has paid out.

## Days 10–20 — bonded zone and title
The terminal receipt and assay arrive; the eBL follows at loading. The advance rises to 80%.

## Days 30–60 — delivery and payment
The cargo discharges in Busan, the documents are presented, the LC pays. Proceeds return to the controller.

## Settlement
Redemption is triggered, \`settle()\` runs the waterfall once, holders claim, and the lien is released. If the issuer goes silent, anyone can trigger redemption after legal final.

At every stage, the [cargo page](/marketplace) and [Proof of reserves](/reserves) show where it stands.`, ['the-redemption-waterfall', 'what-backs-a-cargo-note']),

  E('how-attestations-price-an-advance', 'How attestations price an advance', '2026-11-12',
    'The advance rate on a cargo is a function of which independent parties have signed which documents. The borrower’s credit is not an input.',
    `A bank lending against a cargo asks two questions: does the cargo exist, and will it be paid for? It answers them with documents — an assay, a warehouse receipt, a bill of lading, a letter of credit — and with its view of the borrower.

Cargo Credit keeps the documents and drops the view of the borrower. Each document is signed, as an **EIP-712 attestation**, by the party that issued it: the inspector signs the assay, the terminal signs the receipt, the carrier signs the bill of lading, the bank signs the letter of credit. The signature binds the document’s hash, the cargo commitment, the signer’s registered role and a timestamp.

## The rules

| Documents attested | Advance |
|---|---|
| No assay, or no letter of credit | 0% |
| Assay + LC + rail consignment note (carriage, not title) | up to 40% |
| Assay + LC + bonded terminal receipt to the SPV’s order | up to 80% |
| Assay + LC + electronic bill of lading to the SPV’s order | up to 80% |

Two caps sit on top: never more than **90% loan-to-value**, and never more than the trader has **actually paid out** for the goods.

## What gets rejected

- A signature that does not verify — the document was altered after signing.
- A signer who is not registered for any role.
- A signer registered for the wrong role — a carrier signing an assay. Traders are not registered for any role, so a trader’s signature on its own cargo is rejected too.

You can try all three in the [attestation desk](/desk).`, ['eip-712', 'advance-rate', 'what-backs-a-cargo-note']),

  E('what-backs-a-cargo-note', 'What backs a cargo note', '2026-11-08',
    'One identified cargo, one live lien, the USDT in its own controller, and the issuer’s first-loss cover. Nothing is pooled.',
    `A cargo note is a claim on one cargo. Not a fund, not a pool, not the issuer’s balance sheet.

## The four layers

1. **The cargo.** Evidenced by its title document (an eBL or a bonded receipt to the SPV’s order), an independent assay, and the offtaker’s letter of credit, each attested by its issuer.
2. **The lien.** A salted commitment to the cargo is registered in the LienRegistry in the name of the cargo’s own controller. No advance can be drawn without it, and it can be released only after settlement. A second lien on the same commitment reverts.
3. **The controller.** Every subscription lands in a per-cargo AdvanceController. USDT leaves it only as an advance within the attested limit, or through the waterfall.
4. **The cover.** The issuer posts at least 200 bps of first-loss cover when the cargo is created. It is paid back last, so it absorbs losses first.

## Senior and junior

Each cargo issues two tranches. **Senior** notes are paid first, principal plus a fixed coupon. **Junior** notes are paid next, then take 85% of any residual after the cover is returned. The order is coded in the contract and cannot be changed after issuance.

See the live reconciliation on [Proof of reserves](/reserves).`, ['first-loss-cover', 'waterfall', 'lien-registry']),

  E('the-redemption-waterfall', 'The redemption waterfall, step by step', '2026-11-03',
    'When the letter of credit pays, settle() runs once and records every holder’s share. Here is the order, and why the cover is last.',
    `Redemption has four stages: **triggered**, **settled**, **claimed**, and the lien **released**.

## Who can trigger

The issuer (as operator) can trigger redemption at any time. It is meant to do so once proceeds have arrived, but the contract does not check. After the notes’ **legal final**, anyone can — so a silent issuer cannot trap holders.

## The order of payment

1. Senior principal plus coupon accrued until redemption was triggered.
2. Junior principal.
3. The issuer’s first-loss cover, back to the issuer.
4. Any residual: 85% to junior holders pro rata, 15% to the manager.

Losses run the other way: the cover is exhausted first, then junior, then senior. That is what “first-loss” means: it is first to lose because it is last to be paid.

## Claiming

settle() records totals once; each holder then calls claim() for their own share. No one can claim twice, and no one can claim for someone else.

Model your own numbers on [Issuance and settlement](/settlement).`, ['waterfall', 'legal-final', 'first-loss-cover']),

  E('physical-vs-cash-settlement', 'Physical versus cash settlement', '2026-10-28',
    'Cargo notes settle in cash. The physical cargo settles between the trader and the offtaker under the letter of credit. Here is how the two connect.',
    `In a cargo note, **investors never take delivery** of tallow or copper concentrate. The physical leg runs between trader and offtaker: the cargo is shipped under an eBL, the documents are presented under the letter of credit, the bank pays.

What investors hold is a cash claim on those proceeds. The connection is the SPV: the title documents are made out to its order, and the letter of credit names it as beneficiary. Payment therefore lands where the controller can reach it, not in the trader’s account.

## If the physical leg fails

If the offtaker rejects the cargo or the LC is not honoured, the SPV still holds title. The cargo can be resold, and the proceeds run through the same waterfall. Losses fall on the cover first, then junior.

## Secondary trades

A trade of a note on the [book](/trade) is a cash trade of the claim: note for USDT, in one transaction, between two approved LPs. The cargo does not move.`, ['letter-of-credit', 'electronic-bill-of-lading', 'spv']),

  E('who-can-participate', 'Who can participate, and how onboarding works', '2026-10-21',
    'Issuers are institutions that pass KYB. LPs are accredited investors or institutions that pass KYC or KYB. Attestors sign from registered keys.',
    `## Issuers

Commodity traders and producers, as institutions. They apply on the [issuer waitlist](/waitlist), pass KYB, and are registered in IssuerRegistry. Only a registered issuer can call CargoFactory.createCargo().

## Liquidity providers

Accredited investors and institutions. They apply on the [LP waitlist](/waitlist/lp), pass KYC (individuals) or KYB (institutions), and a reviewer confirms their exemption basis — Regulation D Rule 506(c) for US accredited investors, Regulation S for non-US persons. They are then registered on-chain with a tranche profile.

## Attestors

Inspectors, terminals, carriers and banks. They do not apply for funding; they register signing keys for their role, and sign the documents they already issue.

## The pipeline

Waitlist → Sumsub KYB/KYC → manual review → on-chain registration. The waitlist and review tooling are live; the Sumsub account is not yet, so applications are saved and reviewed by hand. Track an application on [Status](/status).`, ['kyb', 'regulation-s', 'rule-506c']),

  E('zero-knowledge-mode', 'Zero-knowledge mode: proving a cargo without showing it', '2026-10-14',
    'For cargoes whose documents are commercially sensitive, a Noir circuit proves a valid attestation set and its advance rate without revealing the documents.',
    `Attestations reveal more than a trader might like: counterparties, prices, routes. For most cargoes that is acceptable to approved LPs. For some, it is not.

In **ZK mode**, the attestations stay off-chain. A Noir circuit takes them as private inputs and proves, with an UltraHonk proof verified on-chain, that:

- every signature verifies against a registered attestor of the right role,
- every attestation binds the same cargo commitment and registry root,
- the attestations are fresh,
- and the resulting advance rate is the public output.

The controller accepts the proven rate until it expires. Nothing about the cargo is published except the commitment.

## Cost

Verification costs gas: roughly $200 a week at recent prices for a cargo that refreshes its proof weekly. That is why ZK mode is chosen per cargo, not imposed on all of them.`, ['zero-knowledge-proof', 'eip-712']),

  E('connecting-programmatically', 'Connecting programmatically', '2026-10-07',
    'Notes are ERC-20s on Ethereum mainnet. Any custody stack that signs Ethereum transactions can hold, subscribe and transfer them.',
    `Institutions do not need our web interface.

- **Custody.** Notes are standard ERC-20s (6 decimals, matching USDT). MPC wallets, HSM-backed signers and multisigs all work.
- **Reads.** Every figure on this site is a contract read: CargoFactory.listDeals(), AdvanceController views such as redemptionStatus() and previewWaterfall(), note supplies.
- **REST.** The onboarding API serves application status, LP compliance profiles and notifications.
- **Orders.** An order-entry interface for the secondary book is specified for the venue partner.

The full reference is in [API and connectivity](/docs/25-api-and-connectivity).`, ['erc-20']),

  /* ------------------------------ insights ------------------------------ */
  I('how-institutions-get-exposure', 'How institutions get exposure to trade finance', '2026-11-19',
    'Bank balance sheets, trade-finance funds, receivables platforms and now per-cargo notes. What each one gives an investor, and what it hides.',
    `Trade finance has a long record of low losses and short tenors, which is why institutions want it. Until recently there were three ways in.

| Route | What you own | Transparency | Liquidity |
|---|---|---|---|
| Bank risk participation | A share of a bank's loan | What the bank shares | Bilateral |
| Trade-finance fund | Units in a pool | Monthly factsheet | Redemption gates |
| Receivables platform | Invoices of large buyers | Per invoice | Usually hold to maturity |
| Cargo note | A claim on one cargo | Every attestation, lien and balance on-chain | Transfer between approved LPs |

Funds are the most common route and the source of the best-known losses: when a fund holds a pool, a single fraudulent counterparty can be hidden among good ones until it is too late, and redemption gates trap investors at the worst moment.

A per-cargo note trades breadth for visibility. You choose the cargo, you see who signed for it, and nothing else is in your position.`, ['tokenised-private-credit', 'trade-finance-funds-vs-cargo-notes']),

  I('trade-finance-funds-vs-cargo-notes', 'Trade-finance funds versus cargo notes', '2026-11-11',
    'A fund diversifies but asks you to trust its manager. A cargo note concentrates but lets you verify. When each makes sense.',
    `## The case for a fund
Diversification across hundreds of transactions; a professional team doing credit work; one subscription document.

## The case against
You cannot see the transactions. You rely on the manager's controls, and on insurance that may not pay. Redemptions are periodic and can be suspended.

## The case for a cargo note
- **Verifiability.** The attestations, the lien and the controller balance are public.
- **Alignment.** The issuer's first-loss cover is pulled at creation and paid back last.
- **No redemption run.** Notes are closed-end and term-matched to their cargo.

## The case against
Concentration: one cargo, one offtaker, one corridor. An investor who wants diversification has to build it by subscribing to many cargoes — which the marketplace makes possible in small tickets, but does not do for you.

Most institutions will want both: a fund for breadth, notes for the exposures they want to see.`, ['how-institutions-get-exposure']),

  I('the-trade-finance-gap', 'The trade finance gap, and who falls into it', '2026-11-15',
    'Banks reject a large share of trade finance applications from small and mid-sized firms. The rejection is about cost and compliance, not the cargo.',
    `The Asian Development Bank’s surveys have put the global trade finance gap — requests that banks reject — at around **USD 2.5 trillion** in recent editions. The rejections fall hardest on small and mid-sized firms and on emerging-market corridors.

The reasons banks give are rarely “the cargo was bad”. They are:

- **Know-your-customer cost.** Onboarding a small trader costs a bank roughly what onboarding a large one does, for a fraction of the revenue.
- **Capital treatment.** Short-dated trade loans to unrated counterparties carry capital charges out of proportion to their loss history.
- **Fraud fear.** A handful of large frauds — duplicate warehouse receipts, fabricated cargoes — made every unknown trader look like a risk.

Each is a problem of **evidence**, not of the underlying asset. A cargo with an independent assay, a bonded receipt and a confirmed letter of credit is a good risk whoever owns it. Cargo Credit is built on that observation: price the evidence, and make duplicate pledges fail at registration.`, ['why-commodity-fraud-happens', 'how-attestations-price-an-advance']),

  I('why-commodity-fraud-happens', 'Why commodity fraud keeps happening', '2026-11-05',
    'The recurring frauds in commodity finance share one mechanism: the same goods, or no goods, pledged to several lenders who cannot see each other.',
    `The large commodity-finance frauds of the last decade look different on the surface — metals in a port warehouse, oil in storage tanks, nickel that turned out to be stones — and identical underneath.

**The same evidence was shown to more than one lender, and none of them could see the others.** Warehouse receipts were duplicated; cargoes were pledged twice; documents were issued by parties related to the borrower.

Two design choices address this directly:

1. **A shared lien registry.** Every financed cargo registers a salted commitment. A second lien on a live commitment reverts. Lenders do not need to trust each other or share data; they only need to use the same registry.
2. **Role-bound signatures.** A document only counts when signed by a registered party of the right role. Traders are not registered, so a trader cannot attest its own warehouse receipt.

Neither makes fraud impossible — a corrupt terminal can still sign a false receipt — but both move the failure from the courtroom to the registration step, and put a named, registered signer on every document.`, ['lien-registry', 'warehouse-receipt']),

  I('bilateral-vs-marketplace', 'Bilateral lending versus an open marketplace', '2026-10-30',
    'Trade finance is placed one bank at a time. A marketplace changes who can fund, how prices form, and what an investor can verify.',
    `In bilateral trade finance, price formation is private. A trader asks two or three banks; each quotes on its own view; the trader picks one. Nobody else learns the price, and the next trader starts from scratch.

A marketplace changes three things:

- **Who can fund.** Any approved investor can subscribe to any cargo, in tickets far smaller than a bank’s minimum.
- **How prices form.** Coupons and secondary prices are visible. A corridor that repays builds a public record.
- **What can be verified.** Investors see the attestations, the lien and the controller’s balance themselves, not a summary from an arranger.

What a marketplace does not change is the credit work. Someone still has to decide that a corridor, a commodity and an offtaker are acceptable. On Cargo Credit that judgement is encoded in which attestor roles are registered and which documents gate an advance — and it is published.`, ['the-trade-finance-gap']),

  I('tokenised-private-credit', 'Tokenised private credit: what worked and what did not', '2026-10-18',
    'On-chain private credit has grown fast and failed visibly. The failures teach more than the growth.',
    `On-chain private credit protocols have financed billions of dollars of loans since 2020. Several also took visible losses. The pattern in the losses is consistent:

- **Pooled exposure.** Investors funded pools, not loans, and could not see what they owned.
- **Delegated underwriting.** A pool delegate chose borrowers on judgement; investors relied on the delegate’s reputation.
- **Off-chain collateral, on-chain promises.** The legal claim on collateral was weak or untested.

What worked: **first-loss capital from the originator** (aligned incentives), **coded waterfalls** (no discretion at the worst moment), and **transfer restrictions** enforced in the token (no leakage to unapproved holders).

Cargo Credit takes the second list and avoids the first: one cargo per note set, underwriting by attestation rather than delegate, title to the SPV’s order, and a minimum 200 bps of issuer first-loss cover pulled at creation. The research behind this is in [research/](https://github.com/0xSoftBoi/cargocredit/tree/main/research).`, ['first-loss-cover', 'what-backs-a-cargo-note']),

  I('electronic-trade-documents', 'Electronic trade documents have become law', '2026-10-09',
    'MLETR-based statutes in the UK and Singapore give electronic bills of lading the legal status of paper. That makes on-chain title practical.',
    `For most of shipping’s history, title to goods at sea moved with a piece of paper: the original bill of lading. Whoever held it could claim the cargo. That made digitising trade finance hard — a PDF is not a document of title.

The UNCITRAL **Model Law on Electronic Transferable Records** (MLETR) changed this. Jurisdictions that adopt it recognise an electronic record as equivalent to the paper original when a reliable system ensures exclusive control. **Singapore** amended its Electronic Transactions Act in 2021; the **United Kingdom’s** Electronic Trade Documents Act 2023 took effect that year.

For Cargo Credit this matters at the 80% advance tier: an eBL made out to the SPV’s order, on an MLETR-compliant platform, is a document of title the SPV actually controls — and its issuance can be attested by the carrier like any other document.`, ['electronic-bill-of-lading', 'mletr']),

  /* ------------------------------ glossary ------------------------------ */
  G('borrowing-base', 'Borrowing base', 'The amount a borrower may draw at a given moment, computed from eligible collateral.', 'On Cargo Credit the borrowing base is the attested advance rate × contract value, capped at 90% LTV and at paid-out.'),
  G('confirmed-lc', 'Confirmed letter of credit', 'An LC to which a second bank adds its own undertaking to pay.', 'Confirmation removes the risk of the issuing bank or its country.', ['letter-of-credit']),
  G('coupon', 'Coupon', 'The fixed rate a senior note accrues on its principal.', 'Accrues from the creation of the notes until redemption is triggered, and is paid before junior principal.'),
  G('delivery-versus-payment', 'Delivery versus payment (DvP)', 'Settlement in which the asset and the payment move together or not at all.', 'Arrives with the venue partner; today block transfers are free of payment.'),
  G('demurrage', 'Demurrage', 'A charge for holding a ship, container or tank beyond the agreed time.', 'A cost that can eat into a cargo’s margin when documents are late.'),
  G('face-value', 'Face value', 'The principal amount a note represents: one unit is one USDT of face.', 'Prices are quoted per 100 of face.'),
  G('free-of-payment', 'Free of payment (FoP)', 'A transfer of an asset with no simultaneous payment leg.', 'Block transfers on /trade are FoP; the parties settle USDT separately.'),
  G('offtake-agreement', 'Offtake agreement', 'A buyer’s contract to purchase a producer’s output.', 'The offtaker’s LC is what repays a cargo note.'),
  G('pre-export-finance', 'Pre-export finance', 'Credit to a producer before goods are shipped, repaid from export proceeds.', 'Riskier than cargo finance because the goods may not yet exist.'),
  G('tenor', 'Tenor', 'The time from funding to repayment.', 'Cargo notes are term-matched to their cargo, typically 30 to 120 days.'),
  G('transfer-hook', 'Transfer hook', 'Code that runs on every token transfer and can block it.', 'NoteTransferHook checks both parties against LPRegistry and the tranche profile.'),
  G('yield-to-final', 'Yield to final', 'The annualised return from buying a note at a price and holding it to legal final.', 'Shown on the terminal for every instrument.', ['pricing-a-cargo-note']),

  G('advance-rate', 'Advance rate', 'The share of a cargo’s contract value that can be drawn against it.', 'On Cargo Credit it is set by which documents are attested: 0% without assay and LC, 40% on a rail consignment note, 80% on title. Capped at 90% LTV and at the amount paid out.', ['how-attestations-price-an-advance']),
  G('assay', 'Assay', 'An independent inspector’s certificate of a cargo’s quantity and quality.', 'For rendered fats: net weight, free fatty acids, moisture and impurities, titre, sulphur. Required for any advance.'),
  G('attestation', 'Attestation', 'A signature by a registered party over the hash of a document it issued.', 'Cargo Credit attestations are EIP-712 typed data binding the cargo commitment, document type and hash, role and time.', ['eip-712']),
  G('bonded-warehouse', 'Bonded warehouse', 'A customs-controlled store where goods sit before duty is paid.', 'A receipt from a bonded terminal, made out to the SPV’s order, locates the cargo under customs control and supports the 80% tier.'),
  G('cargo-commitment', 'Cargo commitment', 'A salted hash identifying a cargo on-chain without describing it.', 'Computed from trader, commodity, quantity, route and a secret salt. Liens and attestations bind to it.', ['lien-registry']),
  G('cfr', 'CFR (Cost and Freight)', 'An Incoterm: the seller pays carriage to the named port; risk passes when goods are loaded.', 'The demo cargo is priced CFR Busan.'),
  G('controller', 'Advance controller', 'The per-cargo contract that holds subscriptions, makes advances and runs the waterfall.', 'Deployed by CargoFactory with the cargo’s two notes. Cash never leaves it except as an advance or through settlement.'),
  G('eip-712', 'EIP-712', 'The Ethereum standard for signing structured, typed data rather than opaque bytes.', 'It lets a signer see exactly what they sign, and a contract verify it cheaply.'),
  G('electronic-bill-of-lading', 'Electronic bill of lading (eBL)', 'A bill of lading issued and transferred as an electronic record with the legal effect of paper.', 'A document of title in MLETR jurisdictions. Made out to the SPV’s order, it supports the 80% tier.', ['mletr']),
  G('erc-20', 'ERC-20', 'The standard interface for fungible tokens on Ethereum.', 'Cargo notes are ERC-20s with 6 decimals and a transfer hook that enforces eligibility.'),
  G('first-loss-cover', 'First-loss cover', 'Capital posted by the issuer that absorbs losses before any investor.', 'Minimum 200 bps of the cargo, pulled atomically at creation and returned last in the waterfall.'),
  G('incoterms', 'Incoterms', 'ICC rules defining who pays for carriage and insurance, and when risk passes.', 'Examples: FOB, CFR, CIF, DAP.'),
  G('kyb', 'KYB / KYC', 'Know your business / know your customer: identity and ownership checks before onboarding.', 'Issuers and institutional LPs pass KYB; individual accredited investors pass KYC.'),
  G('legal-final', 'Legal final', 'The date by which a note must be redeemed, whatever happens to the cargo.', 'After legal final, anyone can trigger redemption.'),
  G('letter-of-credit', 'Letter of credit (LC)', 'A bank’s undertaking to pay the seller on presentation of conforming documents.', 'Governed by UCP 600. The offtaker’s LC, naming the SPV as beneficiary, is required for any advance.', ['ucp-600']),
  G('lien-registry', 'Lien registry', 'The on-chain register of live liens on cargo commitments.', 'A second lien on a live commitment reverts, so a cargo cannot be financed twice.'),
  G('ltv', 'Loan-to-value (LTV)', 'Amount advanced divided by the value of the collateral.', 'Cargo Credit caps advances at 90% LTV.'),
  G('mletr', 'MLETR', 'UNCITRAL’s Model Law on Electronic Transferable Records.', 'Adopted in Singapore (2021) and the UK (2023), among others. Gives electronic trade documents the legal effect of paper.'),
  G('offtaker', 'Offtaker', 'The buyer of the cargo at destination.', 'Its bank issues the letter of credit that repays the notes.'),
  G('regulation-s', 'Regulation S', 'The US safe harbour for offers and sales made outside the United States.', 'Non-US LPs subscribe under Reg S; their tranche profile blocks transfers to US persons.'),
  G('rule-506c', 'Rule 506(c)', 'A Regulation D exemption permitting general solicitation if every buyer is a verified accredited investor.', 'US LPs subscribe under 506(c) after accreditation is verified.'),
  G('smgs', 'SMGS consignment note', 'The rail consignment note under the OSJD agreement used across Eurasian railways.', 'Proves carriage, not title, so it supports only the 40% tier.'),
  G('spv', 'SPV', 'Special purpose vehicle: an entity that exists only to hold a deal’s assets.', 'Title documents and the LC are made out to the SPV, keeping the cargo away from the trader’s other creditors.'),
  G('tranche', 'Tranche', 'A slice of a financing with its own priority.', 'Each cargo has a senior and a junior tranche.'),
  G('ucp-600', 'UCP 600', 'The ICC’s Uniform Customs and Practice for Documentary Credits, the rulebook for most letters of credit.'),
  G('warehouse-receipt', 'Warehouse receipt', 'A document issued by a warehouse acknowledging that it holds specified goods.', 'Duplicated receipts are the classic commodity-finance fraud; the lien registry addresses it.'),
  G('waterfall', 'Waterfall', 'The fixed order in which proceeds are paid out.', 'Senior, junior, cover back, then the residual 85/15.', ['the-redemption-waterfall']),
  G('zero-knowledge-proof', 'Zero-knowledge proof', 'A proof that a statement is true which reveals nothing beyond its truth.', 'Cargo Credit’s optional ZK mode proves a valid attestation set and advance rate without revealing the documents.', ['zero-knowledge-mode']),
]

// glossary reads alphabetically; articles newest first
const ORDER: LearnKind[] = ['explainer', 'insight', 'glossary']
LEARN.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || (a.kind === 'glossary' ? a.title.localeCompare(b.title) : b.date.localeCompare(a.date)))

export const learnBySlug = (s: string) => LEARN.find((e) => e.slug === s)
