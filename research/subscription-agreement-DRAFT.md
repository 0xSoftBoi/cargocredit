# SUBSCRIPTION AGREEMENT — DRAFT TEMPLATE

> **STATUS: DRAFT. NOT LEGAL ADVICE. NOT FOR USE.**
> This template was prepared as a starting point for the CargoCredit
> exemption path (Rule 506(c) / Regulation S). It must be reviewed,
> completed, and approved by qualified securities counsel before any
> offer or sale. Bracketed items [LIKE THIS] must be completed by
> counsel. This template does not create an attorney-client relationship.

---

## CARGO NOTE SUBSCRIPTION AGREEMENT

**Issuer:** [Legal name of per-cargo issuing entity], a [jurisdiction]
[entity type] (the "Issuer").

**Purchaser:** [Name], [entity type / individual], [jurisdiction]
(the "Purchaser").

**Cargo:** [Cargo identifier / AdvanceController address]

**Date:** [Date]

### Recitals

A. The Issuer is offering senior and junior USDT-denominated cargo
   notes (the "Notes") relating to the above cargo.
B. The Notes have not been registered under the U.S. Securities Act of
   1933 (the "Securities Act") and are offered (i) in the United States
   in reliance on Rule 506(c) of Regulation D, only to accredited
   investors whose status the Issuer has verified, and (ii) outside the
   United States in reliance on Regulation S.
C. The Purchaser wishes to subscribe for Notes on the terms below.

### 1. Subscription

1.1 The Purchaser subscribes for [senior/junior] Notes in the aggregate
    amount of **[USDT amount]**, which is not less than the minimum
    investment for the Purchaser's tier (USD 1,000,000 for entities /
    USD 200,000 for natural persons) (the "Minimum Investment").

1.2 The subscription is payable in USDT (6 decimals) to the cargo
    controller contract at [address] via the `subscribe()` function.
    Notes are minted at face value upon receipt.

1.3 This subscription is irrevocable once the Issuer countersigns,
    except as required by law.

### 2. Purchaser representations and warranties

The Purchaser represents and warrants that:

2.1 **Accredited status.** The Purchaser is an accredited investor as
    defined in Rule 501(a) of Regulation D, specifically under Rule
    **501(a)(__) [counsel: Purchaser to identify the specific category
    relied upon — e.g., (a)(1), (a)(3), (a)(5), (a)(6)]**, and the
    Purchaser has provided the documentation or confirmations the
    Issuer required to verify such status.

2.2 **No third-party financing of the Minimum Investment.** The Minimum
    Investment is not financed in whole or in part by any third party
    for the specific purpose of making this investment.

2.3 **Tranche.** The Purchaser is [a "U.S. person" as defined in Rule
    902(k) of Regulation S / not a U.S. person]. [If non-U.S.: the
    offer was made and the subscription is executed outside the United
    States in an offshore transaction, and no directed selling efforts
    were made in the United States.]

2.4 **Restricted securities.** The Purchaser understands the Notes are
    "restricted securities," have not been registered, and may not be
    offered, sold, or transferred except pursuant to registration or an
    available exemption. On-chain transfers are technically gated and
    any transfer in violation of this Agreement is void.

2.5 **Risk acknowledgment.** The Purchaser understands: (a) the Notes
    involve risk of partial or total loss, including cargo, counterparty,
    legal-enforcement, and smart-contract risk; (b) the Notes are
    illiquid with no public market; (c) the Issuer's contracts are
    unaudited; (d) USDT and Ethereum carry their own technological and
    market risks.

2.6 **Verification consent.** The Purchaser consents to identity and
    accreditation verification, including via the Issuer's verification
    provider, and to the Issuer retaining verification records.

2.7 **No advice.** No tax, legal, or investment advice has been given
    by the Issuer; the Purchaser has relied solely on its own advisors.

2.8 **Anti structuring.** The Purchaser has not split or structured
    subscriptions to evade the Minimum Investment.

### 3. Issuer representations

3.1 The Issuer has authority to enter into this Agreement and issue the
    Notes.
3.2 To the Issuer's knowledge after reasonable inquiry, no "bad actor"
    disqualification under Rule 506(d) applies to the offering.

### 4. Conditions to closing

Verification of the Purchaser's accredited status, receipt of funds,
and on-chain LP approval must all be complete. The Issuer may reject
any subscription in its sole discretion.

### 5. General

5.1 **Governing law:** [jurisdiction — counsel to advise].
5.2 **Entire agreement; amendments in writing.**
5.3 **Notices** to [addresses / emails].
5.4 The Purchaser's representations survive closing.

**ISSUER:** _________________________ Date: _______

**PURCHASER:** _________________________ Date: _______

---

*Counsel checklist for finalizing: confirm tranche mechanics (506(c)
vs Reg S) match the purchaser's facts; confirm the Minimum Investment
figures against the March 2025 no-action letter conditions; add
jurisdiction-specific provisions (ERISA, tax); align the "void
transfer" language with the NoteTransferHook's actual behavior;
confirm bad-actor language against the Rule 506(d) inquiry actually
performed.*
