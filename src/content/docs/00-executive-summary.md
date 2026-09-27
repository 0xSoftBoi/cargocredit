# Cargo Credit — executive summary

**One line.** Self-liquidating loans against physical commodity cargoes that prove their own existence, location, integrity and encumbrance — with a device-signed attestation layer, a blind one-cargo-one-lien registry, and privacy enforced at the ledger level on Canton.

**The gap.** After the 2020 Singapore frauds (Hin Leong ~US$3.5bn, Agritrade; >US$5bn combined bank exposure), ABN Amro and BNP Paribas exited commodity finance and lending concentrated around Vitol, Trafigura and Glencore. Mid-tier traders (US$50m–1bn turnover) lost lines and never got them back. Document-hash registries exist (MonetaGo runs Singapore's Trade Finance Registry and a SWIFT validation service; Komgo has 200+ banks and traders), yet Radiant World (Aug 2026) still happened — and no registry proves the cargo physically exists or is intact.

**Why prior on-chain attempts failed.** Goldfinch (>US$100m originated, ~US$18m defaults, wound down June 2026), Centrifuge trade-finance pools (Harbor Trade Credit 2: all assets in default since April 2023; Maker funded redemptions with new debt). Every one lent against a borrower's word — an invoice, a receivable, a reported cash flow — and promised lenders liquidity the assets could not support.

**What is different.** (1) Collateral is a specific, identified cargo, not a receivable. (2) Five attestations per cargo — pledge filing, transport document, independent assay, device-signed location/seal, offtaker payment instrument — set the advance rate; the borrower's credit does not. (3) Repayment is routed from the offtaker to the SPV, never through the borrower. (4) Closed-end, term-matched series; no redemption window. (5) Every party sees only its own contracts (Canton).

**Corridors.** The pilot is tallow (biofuel feedstock) from Mongolia to Korea via Tianjin, about US$2m a year, which proves the protocol. Volume comes from mid-tier flows into China: Mongolian coal, ore and fluorspar, and Kazakh grain and ore (22-regulation-volumes-raise §4). The research below was written for Central Asia → China. Landlocked rail flows where the title document does not exist (rail consignment notes are not documents of title), so the attestation registry is worth more than at sea. Financing window = border dwell in bonded zones (Alashankou, Khorgos, Ganqimaodu).

**Raise.**
- **Notes:** in US dollars, subscribed in USDT or USDC, senior coupon SOFR + 7%, one junior per series.
- **Company:** at least US$5m of equity, aiming for US$6m, for a lean team and the company's own first-loss. The Series A falls at months 21–24.
- **Volume:** tallow is the pilot, about US$2m a year to Korea. Volume comes from mid-tier Mongolian minerals and Central Asian flows into China, about US$100–380m a year by year 3.

The case is in [22-regulation-volumes-raise](/docs/22-regulation-volumes-raise).

**Series one.** US$2–3m senior notes, 90 days, founder-funded junior first-loss (20–25%), 3–4 cargoes, one bonded zone, one inspection operator. Reg D 506(c) with on-chain accredited attestations (SEC CDI 260.40, July 2026) + Reg S. Singapore SPV lender of record.

**Gating items.** US sanctions counsel (Central Asia transshipment, OFAC) before a cargo is touched; securities counsel on issuer domicile; Singapore counsel on loan and pledge docs.

**Moat.** Not the registry — MonetaGo has that and we interoperate with it. The moat is the attestation dataset: cargo-level physical evidence (seal, mass, location) bound to liens and loan outcomes, accumulating across corridors. Nobody has loss data tied to sensor evidence.

**Unit economics (illustrative).** Structured as transactional trade finance: the facility funds one purchase, is drawn per attestation up to 80% of the LC contract value, charges 14% p.a. ACT/360 on drawn balances plus a 0.75% arrangement fee once, and is repaid the day the LC pays. A $2.0m cargo: $1.6m drawn for 31 days → $34.0k gross, $5k cost for the borrower's account, $29.0k net before losses (1.8% of the peak loan). Edge condition: verification cost under $5k per cargo. See 10-unit-economics.md and 19-deal-structure.md.
