# Risk register

| risk | likelihood | impact | mitigation | owner |
|---|---|---|---|---|
| Sanctions exposure (transshipment, origin) | med | fatal | counsel before cargo one; origin attestation; tier-1 corridors only | the founder |
| Enforcement delay (MN 18–36 mo) | high | high | MN leg attestation-only; perfect in KZ; advance 0 otherwise | credit |
| Offtaker non-payment / SAFE remittance block | med | high | LC or bank guarantee to SPV; fiat settlement; buyer bank pre-check | credit |
| Device removed / re-bolted | med | med | seal+tracker pairing; weighbridge corroboration; GAP caps advance | ops |
| Operator collusion with borrower | low | high | operator independent of borrower; two-operator rule above US$5m; audit rights | ops |
| Duplicate financing across registries | med | high | MonetaGo check + own commitment registry | credit |
| Liquidity mismatch (Centrifuge failure) | low | fatal | closed-end series; no redemption window; stated in docs | structure |
| Securities non-compliance | low | fatal | 506(c)/Reg S, KYC, transfer restrictions, counsel | legal |
| Single-borrower concentration Series 1 | high | med | disclosed; junior first-loss; size cap | structure |
| Canton dependency / Daml talent | med | low | design portable; verifier and device unchanged | eng |
| Border dwell longer than modelled | med | med | interest accrues; seal monitoring; extension clause | credit |
| Founder key-person | high | high | documented processes; operator runs verifier, not us | the founder |
| Documentary discrepancy: LC not paid on first presentation (UCP 600: banks deal in documents, not goods) | high | high | LC's required documents = the attestation set; SPV presents via a document-checking bank; eUCP 2.0 agreed with the issuing bank before close; cure period and failure scenario in the model | credit |
| Issuing-bank credit and country risk on an unconfirmed LC | med | high | confirmation by an approved bank or issuing bank on the published list; short-term credit insurance from series one; "Confirmed: no" shown on the note facts until it is | credit |
| Sanctions clause in the LC lets the issuing bank refuse a compliant presentation | low | high | LC text reviewed as a condition precedent to the first drawing; no open-ended clause (ICC 2014 guidance) or the payment-stage advance is cut | legal |
| Terminal hold-up or collusion at the bonded tank farm (Qingdao 2014; Pirrong's temporal specificity) | med | high | collateral management agreement: receipts to the SPV's order, release on the SPV's instruction, fees fixed, inspector at intake and release; two-operator rule above US$5m | ops |
| Trader margin too thin for the finance cost (industry norm 3% or less; CN-001 assumes 9.2%) | med | high | margin benchmarked on the market-data page; break-even purchase price as a model output; realised margins on the lane required before close; under 2× finance cost → reprice or walk | credit |
| No hedge for the fall-back: tallow has no liquid futures; a failed LC leaves the SPV selling goods at the marker | med | med | goods-stage advance capped at cost; liquidation haircut and resale costs modelled; a published marker and a named second buyer at the discharge port as eligibility criteria | credit |

| Cargo released at discharge against a letter of indemnity, bypassing the eBL to the SPV's order | med | high | booking and sale contract prohibit release against an LOI other than the SPV's; discharge terminal notified of the SPV's interest; presentation timed so payment and release coincide | legal |
| Drawdown paid to the trader and diverted (cash is fungible, the cargo is not) | med | high | every disbursement paid to the payee against the payee's document, for the trader's account; nothing to the borrower's account | credit |
| Structural ambiguity: SPV is lender with a pledge and seller of record under the LC at once | high | fatal | decision D1 with counsel before documents are drafted: loan with assignment of proceeds, purchase and resale, or transferable credit | legal |
| Abnormal margin as a sanctions or origin signal (a bottleneck premium and an evasion premium look alike) | low | fatal | documented margin far above the 3% industry norm triggers enhanced origin and route diligence under the sanctions brief | the founder |

Sources for the last ten rows: [22-trade-finance-canon](/docs/22-trade-finance-canon), sections 4.1 to 4.8 and 4.13 to 4.19.
