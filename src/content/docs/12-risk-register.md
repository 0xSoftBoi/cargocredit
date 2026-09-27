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
| Cargo fraud (fictitious, duplicate or substituted cargo) | low per cargo (0.13% base, 0.5% stress) | fatal to the senior if the junior is per cargo | one junior per series; attestations from independent signers; one lien per cargo checked against MonetaGo; advances only in controlled yards. Credit insurance does not cover fraud | credit |
| Corridor access: the Mongolian exchange-law amendment could return and push more coal through state channels; China could again suspend Kazakh grain import permits (it did in 2026 over Russian grain); Dostyk–Alashankou rail backlogs | med | high | no law today closes coal to private traders (checked 27 Sep 2026); Mongolian counsel before each facility; fit facilities to MSE mechanics; on grain, a confirmed Chinese-bank LC and origin attestation; spread volume across coal, ore and grain | the founder |
| Offshore SPV not accepted as payee by Chinese banks (SAFE genuine-trade checks) | med | high | SPV or a corridor subsidiary is the named seller or LC beneficiary; CNY settlement; first-tier Chinese bank instruments | legal |
| Series A slips past month 24 | med | high | raise US$6m, not US$5m; lean team until volume is visible; first cargo on the critical path | the founder |
