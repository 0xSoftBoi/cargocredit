# Series one — indicative term sheet (for counsel, not for distribution)

Issuer: [Series 1 of Delaware Series LLC / Cayman SPC sub-fund / Singapore VCC sub-fund], wholly owned by the manager (Singapore).
Lender of record: the issuer SPV (Singapore). Loans to borrowers under Singapore-law facility agreements; pledges under local law (KZ/UZ), English or Singapore law on sale contracts.

Instrument: Senior Secured Notes, Series 1 (CIP-56 on Canton; ERC-3643 wrapper optional later).
Size: US$2.0–3.0m senior. Junior (first-loss) US$0.5–0.75m subscribed by founder entity; minimum 20% of total.
Tenor: expected maturity on collection of the last cargo's LC plus seven days; legal final maturity 90 days from closing. Extension: one 30-day extension by issuer if a cargo is in enforcement; disclosed on-chain.
Currency and subscription: US dollars. Subscribed and repaid in USDT or USDC (USDC only for US persons); a holder may elect a bank wire at redemption.
Coupon: SOFR + 7.0% p.a. (about 10.6% at SOFR of 3.62%), fixed at closing, ACT/360, accruing from closing to the redemption date and paid at redemption from collections. No interim redemptions. No secondary liquidity promised.
Use of proceeds: self-liquidating cargo loans meeting the Eligibility Criteria only. Each loan: USD, drawn per attestation up to the stage advance rate and never beyond the borrower's documented disbursements; interest at the borrower rate ACT/360 on drawn balances with a 30-day minimum interest period per drawing; arrangement fee 0.75% of contract value once; transaction costs for the borrower's account, deducted from the advance; repaid by the offtaker's LC paid to the SPV.
Eligible LC: fixed price, no price-adjustment clause; sale price checked against the published CFR marker for the commodity on the issue date.

Eligibility Criteria (per cargo):
1. Registered pledge in a Tier-1 jurisdiction (KZ, UZ, SG, English-law BL) — Tier-2 (MN) attestation-only, 0% advance.
2. Transport document hash bound to commitment (BL or eCIM/SMGS).
3. Independent assay (SGS/Intertek) within 14 days.
4. Device attestation: sealed, in-geofence, mass within tolerance; no open BREACH/SUBSTITUTION; GAP caps advance at 40%.
5. Offtaker LC or bank guarantee payable to the SPV; MonetaGo duplicate-financing check clear.
Advance: ≤ 80% of the lower of LC contract value and assay-adjusted value in a bonded zone or at sea under a title document to the SPV's order; ≤ 40% in transit under a non-title transport document; 0% otherwise. Never more than 90% of landed cost: the borrower funds at least 10% of each cargo. LC must cover ≥ 1.15× everything owed to the SPV on the cargo.
Concentration: no single cargo > 40% of series; single borrower permitted in Series 1 (disclosed).
Cross-collateralisation: one junior per series. The junior absorbs a loss on any cargo in the series before any senior loss. A junior per cargo is only about 16% of that cargo's LC value, so one fraud reaches the senior. In the Monte Carlo (npm run sim:company), a junior per cargo gives senior holders a loss within 36 months in 29% of paths on base losses (77% on stress); pooling per series cuts that to 4% (23% on stress).

Waterfall at redemption: (1) expenses, (2) senior coupon, (3) senior principal, (4) junior principal, (5) residual: 85% junior / 15% manager.
Manager origination fee: none on series one. From series two (revolving) the Manager receives 0.5% of each cargo's LC value, paid from collections after senior principal and before junior principal, so it is cut before a senior holder loses anything.
Series two onward (indicative): revolving. As a cargo repays, its proceeds fund the next eligible cargo inside the same note until a reinvestment end date; target utilisation about 85%. Same eligibility, advance and concentration rules; noteholders are paid coupon quarterly and principal at the note's legal final.
Junior control: the junior holder controls enforcement and any restructuring decision on a cargo in default (the first-loss holder has the information and the incentive). Retention is published as a metric per note (junior share of total, and who holds it); where the junior is posted by the trader or a sponsor rather than the founder, the retention rule follows the informed party.
Reporting: per-attestation digest and event relayed to noteholders (NoteReport); monthly written report; full loss/delay dataset published at series close as probability of default, loss given default and days late per note.
Investor eligibility: US accredited (Reg D 506(c); on-chain accreditation attestation permitted under SEC CDI 260.40, 21 July 2026, which carries over the minimum-investment conditions of the March 2025 Latham & Watkins no-action letter, US$200k for individuals and US$1m for entities, so US holders sit above those minimums) or non-US (Reg S). KYC/AML on every holder; transfer restricted to verified holders.
Sanctions: no cargo of Russian, Iranian or DPRK origin or transit; origin attestation reviewed by sanctions counsel; OFAC/EU/UK screening on all counterparties.
Governing law: Singapore (notes), with issuer-domicile law for the vehicle. Disputes: SIAC.
Key risks (summary): enforcement delay, border dwell and late LC payment, offtaker non-payment, sanctions, attestor collusion, stablecoin depeg or issuer freeze (the note is a USD claim, not a coin claim), single-borrower concentration, capital utilisation between cargoes.
