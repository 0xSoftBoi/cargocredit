# Per-cargo issuance — indicative terms template (for counsel, not for distribution)

> Status, stated plainly: the contracts are unaudited; identity verification (Sumsub) is not live yet; no cargo notes have been deployed. Every figure below is indicative until an issuer's KYB is complete, counsel has signed off, and the deployment is on-chain.

Issuer: a KYB-verified issuer approved on-chain into the IssuerRegistry. The issuer deploys, per cargo, an AdvanceController with senior and junior note tranches through the CargoFactory. The issuer is lender of record on the facility, holds the security and the eBL, and is the enforcement party.

Instrument: CargoNote (ERC-20, USDT-denominated), senior and junior tranches per cargo. USDT is the only subscription, drawdown and settlement currency.
Size: per cargo, set by the issuer and published before subscription. No cargo may be drawn beyond the facility limit.
First-loss cover: the issuer posts 200 bps of first-loss cover at creation. The cover absorbs losses first; it is the issuer's skin in the game, and its presence and size are published per cargo.
Tenor: expected maturity on collection of the cargo's LC plus settlement; legal final maturity set per cargo and published with the terms. Redemption is permissionless after legal final: anyone may trigger it.
Coupon: set per cargo by the issuer, indicative until subscription closes. Accruing from subscription to the redemption date and paid at redemption from collections.
Use of proceeds: self-liquidating cargo advances meeting the Eligibility Criteria only. Each advance: USDT, drawn per attestation up to the stage advance rate and never beyond the borrower's documented disbursements; interest on drawn balances; arrangement fee set per cargo, once; repaid by the offtaker's LC paid to the issuer.
No FX leg: subscription, advances, LC proceeds and redemption are all USDT. There is no currency conversion and no hedge.

Eligibility Criteria (per cargo, indicative; attestor-signed evidence for each):
1. Registered security over the cargo and the receivable, perfected in the cargo's jurisdiction — attestation-only, 0% advance, where enforcement is not practicable.
2. Transport document hash bound to the cargo commitment (bill of lading or rail consignment note).
3. Independent assay on the lot within the window the terms name.
4. Location attestation: bonded warehouse receipt, or the carrier's signed eBL at sea. Never the borrower.
5. Offtaker LC or bank guarantee payable to the issuer; duplicate-financing check clear.
Advance: ≤ 80% of the lower of LC contract value and assay-adjusted value in a bonded zone or at sea under a title document to the issuer's order; ≤ 40% in transit under a non-title transport document; 0% otherwise. The advance is priced from the attestations only; the borrower's credit does not enter the function.
Privacy: per cargo, the issuer may elect the Noir/Honk ZK mode — attestations are proved rather than published, at materially higher gas cost (order of $200/week at current gas prices). Direct mode, with attestations on-chain, is the default.

Waterfall at redemption: (1) expenses, (2) issuer first-loss cover, (3) junior notes, (4) senior notes (interest before principal), (5) residual: 85% to the junior holders, 15% to the manager as carry. Enforced by the AdvanceController: triggerRedemption → settle → claim.
Reporting: per-attestation digest and event relayed to noteholders; the loss, delay and recovery record of every closed cargo published as the dataset it is.
Investor eligibility: LPs are KYC-verified and approved on-chain into the LPRegistry in the Accredited or Institution tier. KYC/AML on every holder; transfers restricted to verified holders.
Sanctions: no cargo of sanctioned origin or transit; origin attestation reviewed before the first cargo of any issuer; screening on all counterparties.
Governing law and disputes: set per cargo by the issuer's counsel; published with the terms.
Key risks (summary): enforcement delay and late LC payment, offtaker non-payment, sanctions, attestor collusion, borrower non-delivery, concentration in a single cargo, unaudited contracts, identity verification not yet live.
