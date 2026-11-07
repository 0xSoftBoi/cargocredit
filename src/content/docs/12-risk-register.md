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
