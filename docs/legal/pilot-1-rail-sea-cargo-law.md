# Pilot 1 — Cargo Law Research: 30 Days on Rail, then 3 Days at Sea

**Status:** research memo, v1 (13 September 2026)
**Scope:** the legal regimes that govern the cargo itself (carrier liability, transit periods, deemed loss, documents of title, insurance, customs, sanctions) for a first pilot shipment that spends roughly 30 days on rail and then roughly 3 days at sea.
**Not legal advice.** Figures and treaty statuses are current to September 2026 and are sourced at the end. Have transport counsel confirm the final contract stack before money moves.

---

## 0. Executive summary (read this first)

1. **There is no single law for a rail-plus-sea move.** The UN Multimodal Convention (1980) never entered into force and the Rotterdam Rules have only 5 of the 20 ratifications they need. Each leg is governed by its own mandatory regime, and the gaps (terminals, transhipment, unlocalised loss) are filled only by contract. A single multimodal contract (for example a FIATA FBL) is the practical fix.
2. **Rail is governed by CIM (COTIF, Europe, Türkiye, Caucasus) or SMGS (OSJD: China, Kazakhstan, Russia, Belarus, Central Asia).** Which one applies depends on where the goods are handed over and where delivery is, and the regime can switch mid-route at a "reconsignment" point. The common CIM/SMGS consignment note lets one paper document run the whole rail journey.
3. **"30 days" is a legal trigger word in rail law.** Under both CIM (Art. 29) and SMGS (Art. 27) the claimant may treat the goods as **lost 30 days after the transit period expires**. The transit period itself is calculated by formula (CIM: 24 h per 400 km wagon-load; SMGS: 24 h per 150 km for containers). On a long-haul container move the SMGS formula alone can produce a 60–70 day delivery period, so a 30-day rail leg may be "on time" in law even if it is late commercially. Agree the transit period in the contract.
4. **Rail carrier liability is capped low and time-barred fast.** CIM: 17 SDR/kg (roughly US$23/kg), delay capped at 4× the carriage charge, 1-year limitation. SMGS: no per-kilo cap (compensation is the value of the goods) but delay is a penalty of 6/18/30 % of carriage charge, claims for delay must be brought within **2 months** and all other claims within **9 months**, and **assignment of claims is prohibited (SMGS Art. 46 §1)**, which directly affects a financier.
5. **The sea leg will be Hague-Visby (most likely) or Hamburg Rules.** Hague-Visby: 666.67 SDR/package or 2 SDR/kg, 1-year time bar, nautical-fault defence, no delay liability as such. Hamburg: 835 SDR/package or 2.5 SDR/kg, delay capped at 2.5× freight, goods deemed lost after 60 days, 2-year time bar. For a ferry or ro-ro leg where the wagons stay on the train, the rail regime can extend to the sea (CIM Art. 1 §4 and Art. 38; SMGS Art. 3 "railway-ferry traffic") and the rail carrier then picks up sea-type defences (fire, perils of the sea, deck stowage).
6. **The rail consignment note is not a document of title.** CIM Art. 6 §5 says so in terms; UCP 600 Art. 24 treats rail documents as non-negotiable. Only a bill of lading (or a negotiable FIATA FBL) gives a lender a document that represents the goods. For the rail leg, control has to be engineered through: (a) being the named consignee or naming a controlled agent, (b) holding the **duplicate consignment note** (CIM Art. 18–19: the consignor's right of disposal can only be exercised by producing the duplicate), (c) a negotiable FBL issued by a multimodal operator for the whole journey, and (d) assignment of insurance. The new **UN Convention on Negotiable Cargo Documents** (adopted 15 Dec 2025, opens for signature in Accra on 26 Oct 2026, needs 10 ratifications) will eventually fix this, but not for this pilot.
7. **Cargo insurance has three traps on this route.** Institute Cargo Clauses (A) exclude loss *caused by* delay (cl. 4.5) and exclude seizure, arrest, restraint or detainment (cl. 6.2), so a customs seizure in transit is not covered without a specific extension. Institute War Clauses (Cargo) attach only while the goods are **on board an oversea vessel** (cl. 5.1), so there is no war cover during the 30 rail days unless bought separately. Cover ends 60 days after discharge from the vessel (cl. 8.1.4).
8. **Sanctions and seizure risk dominate the Russia/Belarus land bridge.** Russian Directive No. 1374 (15 Oct 2024) expanded transit bans on dual-use goods and led to confiscations; SMGS Art. 39 §2(10) relieves the carrier of liability for "checking, detention or confiscation of goods by public authorities". Russian Railways is under EU financing restrictions (Reg. 833/2014 Annex XIII) and a UK asset freeze. If the pilot has a UK or EU nexus, routing via Russia creates counterparty and payment issues that no cargo insurance solves. The Middle Corridor (Kazakhstan, Caspian, Azerbaijan, Georgia, Black Sea) avoids Russia but the Black Sea is a Joint War Committee Listed Area (amended July 2026).
9. **Electronic documents are now legally viable for both legs** if structured under the right law: UK Electronic Trade Documents Act 2023 (bills of lading, warehouse receipts, cargo insurance certificates); China's Electronic Documents Provisions (effective 1 Sept 2026, cover electronic railway consignment notes and require "exclusive control" for negotiable ones); China's revised Maritime Code (1 May 2026) gives electronic transport records document-of-title status; CIM Art. 6 §9 and SMGS Art. 15 §4 allow electronic consignment notes; the EU eFTI Regulation obliges authorities to accept electronic freight data from 9 July 2027.
10. **What a lender should insist on for the pilot** (Section 9): a single multimodal contract with a negotiable FBL consigned "to order"; an agreed transit period with contractual delay compensation (CIM Art. 16 §1 and Art. 33 §6; SMGS Art. 24 §1); a declared value on the consignment note to lift the CIM 17 SDR/kg cap (CIM Art. 34; SMGS Art. 17); ICC (A) plus War plus Strikes plus a confiscation/detention extension, lender as loss payee; and a claims calendar keyed to the 2-month SMGS delay bar.

---

## 1. Assumptions and route hypotheses

The repo contains no route data, so this memo covers the two corridors that produce "about 30 days rail, then about 3 days sea", and flags where the law differs.

| | Route A: Northern land bridge | Route B: Middle Corridor |
|---|---|---|
| Rail | China → Kazakhstan → Russia → Belarus → Poland (Małaszewicze) → onward, or ends at a North Sea / Baltic port | China → Kazakhstan → Caspian train-ferry or container ship (Aktau/Kuryk → Alat, under 24 h) → Azerbaijan → Georgia |
| Sea (≈3 days) | Short-sea or ro-ro (e.g., continental port → UK/Ireland/Scandinavia) | Black Sea: Poti → Constanța (48–54 h scheduled, 3–4 days typical) or Batumi → Burgas/Varna (≈72 h) |
| Rail law | SMGS in China/Kazakhstan/Russia/Belarus; CIM from the EU border (or CIM/SMGS common note throughout) | SMGS in China/Kazakhstan; Azerbaijan and Georgia are parties to **both** CIM and SMGS (CIM applied on part of the network) |
| Sea law | Hague-Visby (UK, most EU) | Georgia: Hague-Visby. Romania: Hamburg Rules (verify current status). Bulgaria and Türkiye: national codes derived from Hague/Hague-Visby |
| Headline risk | Sanctions, Russian transit bans and confiscation, Poland–Belarus border closures | Caspian fleet capacity and water levels, Black Sea war-risk listing, more border crossings |

Other assumptions: goods are containerised general cargo (not dangerous goods, not perishables), the borrower is the shipper or the consignee, and CargoCredit's interest is as a lender secured on the goods in transit. If any of these are wrong, Section 10 lists what changes.

---

## 2. The multimodal gap

- **No multimodal convention is in force.** The UN Convention on International Multimodal Transport of Goods (1980) never reached the ratifications needed. The Rotterdam Rules (2008) require 20 ratifications and have 5 (Congo, Spain, Togo, Cameroon, Benin), so they are not in force in 2026.
- **Result: "network liability."** Loss localised to the rail leg is governed by CIM or SMGS; loss localised to the sea leg by Hague-Visby or Hamburg; loss at a terminal, during transhipment, or that cannot be localised falls to whatever the contract says, and otherwise to national law of the forum.
- **Contractual solutions.** The UNCTAD/ICC Rules for Multimodal Transport Documents (1992) and the FIATA Multimodal Transport Bill of Lading (FBL) built on them give one operator responsibility door-to-door: presumed-fault liability (FBL cl. 6.2), limits of 666.67 SDR/package or 2 SDR/kg where a sea leg is included, 8.33 SDR/kg where it is not (cl. 8.3, 8.5), a network clause that substitutes the mandatory unimodal limit for a localised loss (cl. 8.6), delay capped at 2× freight and only if a declaration of interest in timely delivery was accepted (cl. 6.2, 8.7), goods deemed lost after 90 days (cl. 6.4), a 9-month time bar (cl. 17) and, critically, **negotiability and title** (cl. 3.1: "It shall constitute title to the goods and the holder, by endorsement of this FBL, shall be entitled to receive or to transfer the goods"). BIMCO's MULTIDOC is the equivalent shipping-industry form.
- **What a single contract does not do.** It does not override the mandatory unimodal regimes as against the actual rail or sea carriers; the multimodal operator sits in the middle and recovers from them on their terms and time bars.

---

## 3. The rail leg

### 3.1 Which rail regime applies

| | CIM (Uniform Rules, Appendix B to COTIF 1999) | SMGS (OSJD Agreement, 2015 edition, in force 1 July 2015) |
|---|---|---|
| Members relevant here | 51 OTIF Member States incl. all EU, UK, Türkiye, Georgia, Azerbaijan, Ukraine, Russia (CIM applied on part of network only for RU, GE, AZ). China applied for associate membership in April 2024; the decision was deferred. | OSJD railways incl. China, Mongolia, Kazakhstan, Kyrgyzstan, Uzbekistan, Turkmenistan, Tajikistan, Russia, Belarus, Ukraine, Moldova, Georgia, Azerbaijan, Iran, Baltic states, Poland, Slovakia, Hungary, Bulgaria, Vietnam, DPRK |
| Scope | Every contract of carriage by rail for reward where take-over and delivery are in two different Member States (Art. 1 §1). Applies to a supplementary sea or inland-waterway leg only if the service is on the COTIF Art. 24 list (Art. 1 §4). | Carriage "in international through railway traffic and international through railway-ferry traffic" (Art. 3 §1), including a waterway section the Parties have declared open (Art. 3 §2) |
| Mandatory? | Yes (Art. 5): derogations void unless the Rules allow them | Yes (Art. 6): contrary conditions null and void |
| Document | CIM consignment note; **"shall not have effect as a bill of lading"** (Art. 6 §5); electronic form permitted (Art. 6 §9) | SMGS consignment note in Russian or Chinese (Art. 15 §3); paper or electronic (Art. 15 §4) |
| Regime switch | The **common CIM/SMGS consignment note** (CIT/OSJD, manual GLV-CIM/SMGS, latest edition 12 Dec 2025) is a single document valid under CIM on the CIM part and under SMGS on the SMGS part. Without it, the note is rewritten at the reconsignment station and there are two contracts of carriage. | |

### 3.2 CIM — the numbers that matter

| Topic | Rule | Source |
|---|---|---|
| Transit period (default) | Wagon-load: 12 h for consignment + 24 h per 400 km or fraction. Less-than-wagon-load: 24 h + 24 h per 200 km. Carrier may add extra periods for gauge change, sea/inland waterway, road legs and exceptional circumstances; suspended on Sundays and statutory holidays; extended by any stay not caused by the carrier's fault. **Parties may agree a different transit period** (§1). | Art. 16 |
| Presumption of loss | Claimant may treat goods as lost when not delivered **within 30 days after expiry of the transit period**. If recovered within one year after compensation is paid, claimant may take them back against refund. | Art. 29 |
| Compensation for loss | Market value at place/day of take-over, **capped at 17 SDR per kg gross mass** short. | Art. 30 |
| Damage | Depreciation, capped at what total loss would give. | Art. 32 |
| Delay | Loss or damage from exceeding the transit period: **not more than 4× the carriage charge**. If the transit period was agreed, **other forms of compensation may be agreed** (§6). | Art. 33 |
| Lifting the cap | Declared value on the consignment note replaces the 17 SDR/kg limit (Art. 34); a declared special interest in delivery allows further proven loss up to the declared amount (Art. 35). | Arts. 34–35 |
| Loss of the right to limit | Intent, or recklessness with knowledge that loss would probably result. | Art. 36 |
| Rail-sea traffic | On listed sea services the carrier can add sea exemptions: fire (unless carrier's fault), saving life/property at sea, deck stowage with consignor's consent, perils of the sea — but only for loss occurring between loading on and unloading from the ship, and not if the claimant proves carrier/master/crew fault. | Art. 38 |
| Basis of liability | Strict between take-over and delivery, with exemptions for claimant's fault or order, inherent defect, unavoidable circumstances, and "special risks" (open wagons, packing, consignor loading, nature of goods, description, live animals, attendants). | Arts. 23, 25 |
| Right of disposal | Consignor may stop carriage, delay delivery, change consignee or place of delivery (Art. 18 §1) **but must produce the duplicate consignment note** (Art. 19 §1). Right ends once the consignee takes the note, accepts the goods or asserts rights. Consignee has the right to modify from the moment the note is drawn up unless the consignor says otherwise (Art. 18 §3). | Arts. 18–19 |
| Who can sue | Consignor until the consignee takes the note/goods/asserts rights; then consignee. Consignor must produce the duplicate. | Art. 44 |
| Forum | Courts agreed by the parties, or of the defendant's seat, place of take-over or place of delivery; no other courts. | Art. 46 |
| Extinction of claims | Acceptance of the goods extinguishes claims for partial loss/damage/delay, except: apparent damage ascertained before acceptance; non-apparent damage if ascertainment is requested **within 7 days**; delay if rights asserted **within 60 days**; wilful misconduct. | Art. 47 |
| Limitation | **1 year**; 2 years for wilful misconduct, cash-on-delivery and sale proceeds. Runs from the 30th day after expiry of the transit period for total loss. Suspended by a written claim until rejected. | Art. 48 |
| Dangerous goods | RID (Appendix C to COTIF). | Art. 9 |

### 3.3 SMGS (2015) — the numbers that matter

| Topic | Rule | Source |
|---|---|---|
| Delivery period (default) | **Containers: 1 day per 150 km** or part; other consignments 1 day per 200 km. **+1 day** for dispatch operations; **+2 days** for each transhipment or bogie change to another gauge and for railway-ferry traffic; carrier sets the period for the water section. Starts 00:00 the day after the contract is concluded; extended by delays beyond the carrier's control. Parties may agree otherwise (§1). | Art. 24 |
| Tracing and presumption of loss | Tracing may be requested 10 days after expiry of the delivery period; goods **deemed lost 30 days after expiry**. If they arrive within 6 months the consignee must accept them and refund the compensation. | Art. 27 |
| Amending the contract | Consignor may change destination station or consignee; consignee may do so only within the country of destination and only until the goods pass the border station of entry (then national law). No splitting of consignments. | Art. 25 |
| Carrier's lien | Carrier has a lien over goods in its charge until all payments under the contract are received; exercise governed by national law where exercised. | Art. 34 |
| Liability | For loss, shortage, damage between acceptance and delivery, and for exceeding the delivery period; grounds must be certified by a **formal report** (commercial act). | Art. 37 |
| Exemptions | Unavoidable circumstances; quality/packing; consignor/consignee fault; consignor loading/unloading; missing packaging; wrong description; unsuitable wagon/container; wrong method for perishables; **failure to complete customs formalities**; **"checking, detention or confiscation of goods by public authorities, for reasons beyond the carrier's control"**. | Art. 39 §2 |
| Compensation for loss | **The value of the goods** (no per-kilo cap), or the declared value; carriage charges refunded. | Art. 42 |
| Wastage allowances | Carrier not liable for shortage up to 2 % (liquid/moist) or 1 % (dry) of mass. | Art. 43 |
| Damage | Decrease in value. | Art. 44 |
| Delay | Penalty of **6 %, 18 % or 30 % of the carriage charge** depending on whether the overrun is up to 1/10, up to 3/10, or more than 3/10 of the delivery period. No delay penalty if loss compensation is paid. | Art. 45 |
| Claims | Only consignor (against contractual carrier) or consignee (against delivering carrier). **"Assignment of the right to make claims is not permitted."** Minimum claim 23 CHF. | Art. 46 |
| Right to sue | For loss: arises on the 30th day after expiry of the delivery period. Court at the respondent's location. | Art. 47 |
| Limitation | **2 months** for delay claims; **9 months** for everything else; suspended while a claim is being considered. | Art. 48 |
| Dangerous goods | Annex 2 to SMGS. | Art. 9 |

### 3.4 Worked example: what "30 days on rail" means in law

Assume a 40-ft container, 9,000 km rail, one gauge change (China/Kazakhstan) and one more at the EU border or a ferry on the Middle Corridor.

- **CIM formula (if it applied end to end):** 12 h + 23 × 24 h = 23.5 days, plus carrier extra periods for gauge changes and sea, plus Sundays and public holidays suspended. Roughly 27–30 days. A 30-day leg is at or just beyond the default period; the "deemed lost" date is around day 57–60.
- **SMGS formula for containers:** 9,000 / 150 = 60 days, +1 day dispatch, +2 days per gauge change or ferry, so about 65 days. A 30-day leg is **well within** the statutory delivery period: no delay penalty is triggered, and the goods are not deemed lost until about day 95.
- **Commercial reality:** China–Europe block trains run 12–20 days and the Middle Corridor targets 14–18. A pilot that takes 30 days is commercially late but may be legally on time. **Fix this by agreeing the transit/delivery period in the contract** (CIM Art. 16 §1, SMGS Art. 24 §1) and, under CIM, agreeing a bespoke delay remedy (Art. 33 §6). Under SMGS the penalty scale is mandatory, so build delay economics into the loan, not the carriage contract.

### 3.5 Terminal and transhipment risk on the rail leg

Gauge changes at Dostyk/Khorgos (China–Kazakhstan) and Brest/Małaszewicze (Belarus–Poland) or the Caspian and Black Sea ports mean the box is lifted, stored and reloaded several times. Under CIM/SMGS the carrier remains liable "whatever the railway infrastructure used" (CIM Art. 23 §1) while the goods are in its charge, but dwell time at these points is where insurance "ordinary course of transit" arguments arise (Section 6). Between 85 and 90 % of China–EU trains cross at Małaszewicze, which was disrupted by the Poland–Belarus border closures in autumn 2025.

---

## 4. The sea leg

### 4.1 Regimes and where they apply

| | Hague-Visby Rules (1968/1979) | Hamburg Rules (1978) | Rotterdam Rules (2008) | US COGSA (1936) |
|---|---|---|---|---|
| Status | In force in most trading nations incl. UK and most EU states, Georgia, Poland, Baltics | In force in 36 states (Ecuador latest, 1 Aug 2026); includes Romania (verify), several African and Latin American states | **Not in force** (5 of 20 ratifications) | US law; applies to US foreign trade |
| Applies when | Bill of lading issued in, or shipment from, a contracting state, or by clause paramount (Art. X) | Port of loading or discharge in a contracting state, or by clause | n/a | Shipments to/from US ports |
| Period | Tackle to tackle (loading to discharge); can be extended by contract | Port to port, while carrier is "in charge" (Art. 4) | | Tackle to tackle |
| Basis | Due diligence for seaworthiness plus a catalogue of exemptions incl. **nautical fault** and fire | Presumed fault; nautical fault abolished; fire only if claimant proves fault (Art. 5) | | As Hague |
| Limit | **666.67 SDR per package or 2 SDR per kg**, whichever higher (Art. IV r.5) | **835 SDR per package or 2.5 SDR per kg** (Art. 6) | | **US$500 per package** |
| Delay | No express delay liability; economic loss recoverable only where framed as loss or damage "in connection with" goods, subject to limit | Liable; capped at **2.5× freight** for the delayed goods (Art. 6(1)(b)) | | None |
| Deemed loss | None | **60 consecutive days** after the delivery date (Art. 5(3)) | | None |
| Notice | Apparent damage: at delivery; non-apparent: 3 days | 1 working day / 15 days; delay: 60 days (Art. 19) | | 3 days |
| Time bar | **1 year** from delivery or due delivery (Art. III r.6); applies to misdelivery too (UK Supreme Court, *Giant Ace*, 2024) | **2 years** (Art. 20) | | 1 year |
| Loss of limit | Intent or recklessness with knowledge (Art. IV r.5(e)) | Same (Art. 8) | | |
| Deck cargo | Goods stated on the bill as carried on deck and so carried fall outside the Rules | Covered if agreed or customary (Art. 9) | | |

For a UK-law bill, the Carriage of Goods by Sea Act 1992 s.2 transfers all rights of suit to the lawful holder of the bill, which is what lets a bank sue the carrier in its own name.

### 4.2 Short-sea, ferry and ro-ro specifics

- **Wagons on a train-ferry.** If the sea service is on the COTIF list, CIM covers it (Art. 1 §4) and the rail carrier gets the Art. 38 sea exemptions. SMGS treats railway-ferry traffic as part of the through carriage (Art. 3), with the carrier fixing the delivery period for the water section (Art. 24 §2) and a +2 days allowance (Art. 24 §3). In that case the "3 days at sea" are still inside the rail contract and no bill of lading is issued at all.
- **Containers transhipped to a container or ro-ro vessel.** This is a separate sea contract. On short-sea and ferry services a **sea waybill** rather than a bill of lading is common. The Hague-Visby Rules apply by their own force only to a bill of lading or similar document of title; under a sea waybill they apply by contractual incorporation (Art. X(c)) or, for UK carriers, via COGSA 1971. A waybill also gives a lender **no document of title** for the sea leg.
- **Deck stowage.** Containers on a ferry deck may be "deck cargo"; if the bill states so, Hague-Visby limits fall away in favour of the carrier's own terms.
- **General average.** If the ship suffers a casualty (grounding, fire, engine failure) the cargo contributes under the York-Antwerp Rules 2016 and the carrier will not release cargo without a GA bond from the cargo owner and a guarantee from the cargo insurer. A financed cargo can be held for weeks. ICC (A) cl. 2 covers GA contributions; the FBL cl. 15 makes the merchant indemnify the operator.

### 4.3 War risk on the Black Sea and Caspian

The Sea of Azov and Black Sea waters, enclosed by boundaries that reach Romanian waters and the Russia–Georgia border, remain on the Joint War Committee's Listed Areas (July 2026 amendment). That means standard cargo war cover must be specifically bought for the Poti/Batumi–Constanța/Burgas leg, usually at a per-voyage additional premium. Drifting mines off Romania and Bulgaria and drone attacks on tankers were reported in 2026. The Caspian is not a JWC Listed Area at the time of writing, but Caspian ferry capacity and falling water levels are the binding constraint there. The 2026 Strait of Hormuz crisis (from 28 Feb 2026) has pushed cargo onto the Middle Corridor, which grew 11 % in January–August 2026.

---

## 5. Documents, title and control — the part that matters most to a lender

### 5.1 What each document is

| Document | Legal nature | Transfers title? | Governs which leg |
|---|---|---|---|
| CIM consignment note | Evidence of the contract and of take-over; **"shall not have effect as a bill of lading"** (CIM Art. 6 §5) | No | Rail (CIM part) |
| SMGS consignment note | Same; non-negotiable | No | Rail (SMGS part) |
| Duplicate consignment note (CIM Art. 6 §4; SMGS) | Returned to the consignor; **the key that unlocks the right of disposal** (CIM Art. 19 §1) and is required to lodge a claim or sue (CIM Art. 43 §3, Art. 44 §5) | No, but controls redirection | Rail |
| Sea waybill | Receipt and evidence of contract; delivery to named consignee | No | Sea |
| Bill of lading (order/bearer) | Receipt, contract, **document of title**; holder gets rights of suit (UK COGSA 1992 s.2) | Yes | Sea only |
| FIATA FBL (negotiable) | Multimodal transport document; "shall constitute title to the goods" (cl. 3.1); ICC-endorsed, accepted under UCP 600 Art. 19 | Yes, contractually and by market practice | Door to door |
| UCP 600 treatment | Art. 24: road, rail, inland-waterway documents are non-negotiable and cannot transfer rights by endorsement | | |

### 5.2 How to get control on the rail leg today

1. **Be the consignee, or name a controlled consignee.** Under both CIM (Art. 44) and SMGS (Art. 46) only the consignor and consignee have rights against the carrier. A lender that is neither has no direct claim. Common structures: consign to the lender's collateral agent or to the freight forwarder "for the account of" the lender.
2. **Hold the duplicate consignment note.** Under CIM the consignor cannot redirect, stop or change consignee without producing it (Art. 19 §1). Taking the duplicate into custody (physically or, if electronic, by control of the record) is the closest rail-side analogue to holding a bill of lading. Note the limits: the consignee's own right to modify arises as soon as the note is drawn up unless the consignor excludes it on the note (Art. 18 §3), so the note must be marked accordingly.
3. **Use a negotiable FBL for the whole journey.** The multimodal operator issues an FBL "to order" covering rail and sea; the underlying CIM/SMGS notes are then issued to the operator as consignor/consignee. This is the standard bank-financeable structure.
4. **SMGS claims cannot be assigned (Art. 46 §1).** A security assignment of "all rights against carriers" is ineffective for the SMGS leg. The lender must instead rely on being (or controlling) the consignee, and on the insurance assignment.
5. **Assign the insurance.** ICC (A) cl. 15.1 covers an assignee; cl. 4.6 and 5.2 protect a good-faith buyer-assignee from the insolvency and unseaworthiness exclusions. Make the lender loss payee and take a notice of assignment.
6. **Security-interest law moves with the goods.** A pledge of goods in transit generally requires possession (actual or through a document of title), and perfection is governed by the law of the place where the goods are at the time (lex situs), which changes across 5–8 jurisdictions on this route. Where the goods rest in a terminal or bonded warehouse, a **warehouse receipt** issued to the lender's order is a recognised possessory document (also in the UK ETDA 2023 list).
7. **Carrier and forwarder liens rank ahead in practice.** SMGS Art. 34 and FBL cl. 14 give the carrier/operator a lien for unpaid charges; forwarders' standard trading conditions typically claim a general lien. Freight must be paid or guaranteed, or the collateral can be withheld.

### 5.3 What is changing (2025–2027)

- **UN Convention on Negotiable Cargo Documents.** Adopted by the UN General Assembly on 15 December 2025; opens for signature in Accra on 26 October 2026; enters into force after 10 ratifications. It creates an opt-in **negotiable cargo document** (paper or electronic) for any mode, including rail, that functions like a bill of lading as a document of title, without changing carrier liability regimes. Not usable for this pilot, but the structure to design toward.
- **China Electronic Documents Provisions** (Cyberspace Administration of China and nine other departments, 17 April 2026, **effective 1 September 2026**): expressly cover electronic railway consignment notes, electronic multimodal transport documents and electronic warehouse receipts; a "negotiable electronic document" must remain under **exclusive control** from creation to expiry with the controller identifiable.
- **China Maritime Code (revised, effective 1 May 2026):** electronic transport records have the same status as paper bills of lading, including as documents of title, on MLETR-style reliability and control tests.
- **Chongqing "railway bill of lading" pilot:** a financing-only document issued alongside the SMGS note; its status as a document of title outside China remains unresolved.
- **UK Electronic Trade Documents Act 2023** (in force 20 Sept 2023): electronic bills of lading, ship's delivery orders, warehouse receipts, mate's receipts, marine insurance policies and cargo insurance certificates have the same effect as paper if a reliable system gives exclusive control. France transposed MLETR in 2025 (Decree 2025-811); Singapore, Bahrain, UAE/ADGM are live. Electronic bills of lading were still only about 2 % of issuance in 2026.
- **EU eFTI Regulation (2020/1056):** Member State authorities must accept freight information via certified eFTI platforms from **9 July 2027**; platforms and authorities may start earlier.
- **EU/Common transit:** NCTS Phase 5 final rules from 21 January 2025; the paper-based rail transit simplification using the CIM note as the transit declaration is being phased out in favour of electronic transit declarations. ICS2 entry summary declarations now apply to rail carriers (last derogations ended mid-2026).

---

## 6. Cargo insurance on a 30 + 3 day move

Reference wording: Institute Cargo Clauses (A) 1/1/09 (CL382), Institute War Clauses (Cargo) 1/1/09 (CL385), Institute Strikes Clauses (Cargo) 1/1/09 (CL386). English law and practice (cl. 19).

| Issue | Clause | Effect on this pilot |
|---|---|---|
| Attachment | 8.1: from first movement in the warehouse for immediate loading; continues "during the ordinary course of transit" | Cover starts in China before the rail leg. |
| Delay | 8.3: cover **remains in force** during delay beyond the Assured's control, deviation, forced discharge, transhipment. But 4.5: **no cover for loss "caused by delay"** even if the delay is caused by an insured peril | The 30 rail days do not void cover, but deterioration, market fall or financing cost because of delay are not insured. |
| Storage in transit | 8.1.2 / 8.1.3: cover ends if the Assured elects to use a warehouse or container for storage "other than in the ordinary course of transit" | Dwell at gauge-change terminals is ordinary transit if it is the carrier's doing; a borrower who parks a box to wait for a price move ends the cover. |
| Termination of the carriage contract | 9: if the contract of carriage ends elsewhere than the destination (e.g., goods returned or detained), cover ends **unless prompt notice** is given and continuation requested (60 days at the port/place) | Build a notice protocol for turn-backs and detentions. |
| Post-discharge tail | 8.1.4: ends 60 days after discharge from the oversea vessel at the final port | For a 3-day sea leg followed by onward rail or road, the 60-day clock starts at the port. |
| Seizure | 6.2: excludes **capture, seizure, arrest, restraint or detainment** and consequences; 6.1 war; 6.3 derelict mines | **Customs seizure or confiscation in transit is excluded.** A "confiscation/detention" or "rejection" extension must be bought. |
| War cover | IWCC cl. 5.1: attaches only when loaded on an oversea vessel, ends on discharge or 15 days after arrival; 5.2 gives 15 days on land at a transhipment port | **No war cover on rail.** Land war risks need a separate political-violence policy. |
| Strikes, riots, terrorism | ICC (A) cl. 7 excludes; Strikes Clauses restore and, unlike war, extend to land transit | Buy Strikes cover for the whole route. |
| Insolvency of carrier | 4.6 excludes where the Assured knew or should have known; not applied against a good-faith assignee | Lender as assignee is protected. |
| Assignee | 15.1: assignee is an Assured; 15.2: no benefit to carriers/bailees | Take assignment plus loss-payee clause. |
| Duty to preserve recoveries | 16.2: Assured must preserve and exercise rights against carriers | Insurers will decline or reduce if the 2-month SMGS delay bar or the 7-day CIM non-apparent damage window is missed. |
| Insurable interest | 11.1: must exist at time of loss | A lender with a pledge or assignment has an insurable interest; document it. |
| Value | Incoterms 2020 CIP requires ICC (A) or equivalent for **110 % of the contract value** | Insure at 110 % of the financed value at least. |

Where Route A is used, the single largest **uninsured and unrecoverable** exposure is confiscation or return of goods by Russian or Belarusian authorities: the SMGS carrier is exempt (Art. 39 §2(10)), ICC (A) excludes it (cl. 6.2), and sanctions may block any claim against the state entity.

---

## 7. Customs, sanctions and other public law

### 7.1 Customs transit

- **Eurasian Economic Union** (Armenia, Belarus, Kazakhstan, Kyrgyzstan, Russia): one customs territory; goods move under a single EAEU customs transit declaration from the Kazakh entry point to the Belarusian exit point. A unified transit system with third countries was agreed in 2025; a revised EAEU Customs Code took effect around December 2025.
- **EU/Common Transit:** electronic transit declaration in NCTS (Phase 5 final from 21 January 2025). The CIM note is no longer needed as the transit document. TIR is not used for pure rail.
- **Middle Corridor:** separate customs regimes in Kazakhstan (EAEU), Azerbaijan, Georgia, then the EU (Romania/Bulgaria) or Türkiye; digital transit initiatives were in the 2026 Middle Corridor plan but each border still runs its own procedure.
- **Security filings:** EU ICS2 entry summary declarations are now mandatory for rail; the UK has its own safety and security declaration regime.

### 7.2 Sanctions and export controls (Route A)

- **Russian transit bans.** Government Directive No. 1374 of 15 October 2024 expanded the 2022 list of goods barred from transiting Russia, adding machinery, electronics and other dual-use items, with immediate effect; containers were confiscated and customs inspections increased at Vladivostok and Brest. Check the HS code of the pilot cargo against the current Russian list before booking.
- **EU sanctions (Reg. 833/2014).** The road-haulier ban (Art. 3l) does not cover rail, so rail transit through Russia is lawful for non-sanctioned goods. Russian Railways is in Annex XIII (restrictions on transferable securities and money-market instruments), so an EU lender cannot finance RZD, but paying rail freight for a lawful shipment is not itself prohibited. Belarusian Railway and related entities are affected by the Belarus sanctions regime; the Poland–Belarus crossings were closed in autumn 2025 and the backlog persisted.
- **UK sanctions.** Russian Railways is subject to a UK asset freeze (with trust-services restrictions added 18 May 2023). A UK person, or a transaction with a UK nexus, cannot make funds available to RZD directly or indirectly without a licence. A UK-law loan whose proceeds pay RZD freight needs sanctions structuring or a different route.
- **US restrictions.** Russian Railways is subject to OFAC debt and equity restrictions under EO 14024 directives; confirm current listing status before any US-dollar payment touches the chain.
- **Practical effect.** Forwarders have largely moved sanctions-sensitive China–EU cargo to sea, air or the Middle Corridor. For a *credit* pilot, the reputational and enforcement risk of a Russia routing is larger than the cargo-law risk.

### 7.3 Other public-law constraints

- Dangerous goods: RID (rail, COTIF), SMGS Annex 2 (rail, OSJD), IMDG Code (sea). Classification must be consistent across all three.
- Perishables and plant/animal products: SMGS Annex 1 §13 and national sanitary controls; not covered further here.
- Data: electronic consignment notes crossing into the EU are subject to GDPR for personal data fields; China's provisions add data-security requirements for the platform.

---

## 8. Claims calendar for a 33-day transit

Day 0 = goods taken over by the first rail carrier. Sea loading ≈ day 30. Discharge ≈ day 33.

| Event | CIM | SMGS | Hague-Visby | Hamburg | FBL |
|---|---|---|---|---|---|
| Apparent damage notice | Before acceptance (Art. 47) | Formal report at delivery (Art. 29, 37) | At delivery | Next working day | At delivery (cl. 16.1) |
| Non-apparent damage | **7 days** (Art. 47 §2 b) | Formal report | 3 days | 15 days | 6 days |
| Delay claim | Assert **within 60 days** (Art. 47 §2 c); cap 4× carriage charge | Notice; **sue within 2 months** (Art. 48) | n/a | Notice within 60 days; 2.5× freight | Only if interest declared; 2× freight |
| Goods deemed lost | 30 days after transit period | 30 days after delivery period | none | 60 days after due date | 90 days after due date |
| Suit time bar | 1 year (2 for wilful misconduct) | 9 months | 1 year | 2 years | 9 months |
| Insurance tail | | | 60 days after discharge (ICC 8.1.4) | | |

Loan covenants and default triggers should key off the *legal* deemed-loss dates, not the commercial ETA.

---

## 9. Recommendations for the pilot contract stack

1. **One multimodal contract.** Appoint a multimodal transport operator to issue a **negotiable FIATA FBL** (or MULTIDOC) "to order of [CargoCredit collateral agent]" covering warehouse-to-warehouse. Underlying CIM/SMGS notes and any sea document are issued to the operator.
2. **Agreed transit period and remedy.** Fix the rail transit period in the consignment note (CIM Art. 16 §1; SMGS Art. 24 §1). Under CIM, agree liquidated delay compensation under Art. 33 §6 and declare a special interest in delivery (Art. 35). Under SMGS the penalty scale is fixed; price delay into the facility.
3. **Declared value.** Enter a declared value (CIM Art. 34; SMGS Art. 17) so the 17 SDR/kg cap does not apply; expect a surcharge.
4. **Consignee and duplicate.** Name a controlled consignee; mark the note to exclude the consignee's right of disposal until release; take custody of the duplicate consignment note (or control of the electronic record).
5. **Insurance.** ICC (A) + Institute War (Cargo) + Institute Strikes (Cargo), 110 % of financed value, English law, with: a land war/political-violence extension for the rail leg; a confiscation/detention/rejection extension; a "delay in transit up to X days" extension if obtainable; lender as loss payee and assignee; a Black Sea war-risk voyage endorsement for Route B.
6. **Forum and law.** Under CIM Art. 46 §1 the parties can pick a Member State court; align it with the loan's governing law (English law recommended for ETDA and COGSA 1992 benefits).
7. **Sanctions gate.** For Route A, screen HS codes against Russian Directive 1374, screen all rail payees against EU/UK/US lists, and confirm no UK-nexus funds reach RZD. Prefer Route B for a first pilot with a UK or EU lender.
8. **Claims protocol.** Diary the 7-day, 60-day, 2-month and 9-month windows; require the borrower to lodge a formal report at delivery and to copy the lender.
9. **E-documents.** If the parties are in China and the UK, structure the FBL and any warehouse receipt as electronic under UK ETDA 2023 and the China 1 Sept 2026 provisions, on a platform that gives the lender exclusive control.
10. **Design for the NCD Convention.** Build the data model so a future negotiable cargo document (paper or electronic) can be slotted in when the convention enters into force.

---

## 10. Open questions that change the answer

- Exact route and border points (decides CIM vs SMGS, which sea regime, and the sanctions posture).
- Commodity and HS code (dangerous goods, perishables, dual-use transit bans, wastage allowances).
- Incoterm (who contracts carriage and insurance, and where risk passes: under CIP and CPT, risk passes to the buyer at handover to the first carrier).
- Whether the sea leg is a train-ferry (rail contract continues) or a transhipment to a container/ro-ro vessel (separate sea contract, possibly a waybill).
- Who the borrower is (shipper, consignee or trader) and the governing law of the facility.
- Whether the operator will issue a negotiable FBL and whether the lender's bank/LC counterparties accept it (UCP 600 Art. 19).

---

## Sources

Primary texts (article numbers cited above were checked against these):

- CIM Uniform Rules 1999 (COTIF Appendix B), English text: https://www.tgnfritom.com/media/3sehlfzv/enclosure-v-cim-conditions-uk.pdf ; OTIF explanatory report: https://www.otif.org/fileadmin/user_upload/otif_verlinkte_files/07_veroeff/03_erlaeut/rpex99-ru-cim-e.pdf ; OTIF membership table (1 Sept 2024): https://otif.org/fileadmin/images/pictures/Table1P_EN.pdf
- SMGS Agreement (2015 edition), English text: https://static.shipco.com/assets/downloads/pdf/SMGS-Agreement-English.pdf ; OSJD: https://en.osjd.org/en/8906/page/106077?id=2099
- CIM/SMGS Consignment Note Manual (GLV-CIM/SMGS), edition 12 Dec 2025: https://www.cit-rail.org/secure-media/files/documentation/freight/glv-cimsmgs/glv_cim-smgs_en_2025-12-12.pdf ; CIT overview: https://cit-rail.org/en/freight-traffic/cim-smgs/
- Hamburg Rules 1978 text (UNCITRAL): https://uncitral.un.org/sites/uncitral.un.org/files/media-documents/uncitral/en/hamburg_rules_e.pdf ; Ecuador ratification (36th state): https://unis.unvienna.org/unis/en/pressrels/2025/unisl384.html
- Hague-Visby limits and time bar: https://www.ukpandi.com/news-and-resources/news/article/briefings/2010/package-and-kilo-limitations-of-148-countries-ratification-of-conventions/ ; *Giant Ace* (UKSC 2024) on misdelivery: https://supremecourt.uk/cases/judgments/uksc-2023-0085 ; contracting-state analysis: https://www.kennedyslaw.com/en/thought-leadership/article/hague-visby-rules-when-is-a-country-a-contracting-state/
- Rotterdam Rules status: https://unctad.org/topic/transport-and-trade-logistics/policy-and-legislation/international-maritime-transport-law/rotterdam-rules ; https://en.wikipedia.org/wiki/Rotterdam_Rules
- US COGSA vs Carmack (*Kirby*, *Regal-Beloit*): https://www.lexology.com/library/detail.aspx?g=b5662ca1-3a80-4166-b2f9-56350a26d5d1
- FIATA FBL Standard Conditions (1992): https://www.mbslogistics.com/download/standard-conditions.pdf ; UNCTAD/ICC Rules for Multimodal Transport Documents: https://unctad.org/system/files/official-document/posdtetlbd2.en.pdf
- Institute Cargo Clauses (A) 1/1/09: https://www.if-insurance.com/globalassets/industrial/files/marine-cargo/institute-clauses/institute-cargo-clauses-a-2009.pdf ; Institute War Clauses (Cargo) 1/1/09: https://insurance.archgroup.com/wp-content/uploads/sites/2/Institute-War-Clauses-Cargo-1-01-09-CL385.pdf ; Institute Strikes Clauses (Cargo) 1/1/09: https://insurance.archgroup.com/wp-content/uploads/sites/2/Institute-Strikes-Clauses-Cargo-1-01-09-CL386.pdf
- Carriage of Goods by Sea Act 1992 s.2: https://www.legislation.gov.uk/ukpga/1992/50/section/2 ; Electronic Trade Documents Act 2023: https://www.legislation.gov.uk/ukpga/2023/38
- UN Convention on Negotiable Cargo Documents: https://uncitral.un.org/en/ncdconvention ; draft text A/80/17 Annex I: https://uncitral.un.org/sites/default/files/media-documents/uncitral/en/2511964e_annex_i.pdf ; FAQ (UNESCAP, Dec 2025): https://www.unescap.org/sites/default/d8files/2025-12/FAQ_December_2025_final.pdf ; Accra signing 26 Oct 2026: https://shippers.org.gh/index.php/ghana-to-host-signing-of-historic-un-negotiable-cargo-documents-convention-in-2026-as-the-ghana-shippers-authority-participates-in-its-development/ ; HFW analysis: https://www.hfw.com/insights/closing-the-legal-gap-what-the-convention-on-negotiable-cargo-documents-means-for-multimodal-logistics/
- China Electronic Documents Provisions (effective 1 Sept 2026): https://www.reedsmith.com/articles/china-adopts-new-provisions-on-electronic-documents-effective-1-september-2026/ ; China Maritime Code 2026: https://www.reedsmith.com/articles/china-adopts-major-amendments-to-maritime-law/ ; Chongqing railway bill of lading: https://stllawreview.com/index.php/2022/08/01/the-export-of-the-chinese-railway-bill-of-lading-system-a-milestone-in-chinas-global-rule-making/
- MLETR adoption 2026: https://cleareye.ai/electronic-bill-of-lading-news-2026-adoption-standards/ ; https://fiata.org/n/mletr-advances-eu-ics2-and-aviation-security-updates-and-upcoming-events/
- eFTI Regulation (full application 9 July 2027): https://transport.ec.europa.eu/transport-themes/logistics-and-multimodal-transport/efti-regulation_en ; https://www.clecat.org/en/news/newsletters/new-milestone-for-the-efti-regulation
- NCTS Phase 5 and rail transit: https://taxation-customs.ec.europa.eu/news/new-computerised-transit-system-ncts-deployment-phase-5-track-2024-12-20_en ; https://www.railcargo.com/en/news/conversion-of-vgv-sctp-to-ncts-phase-5 ; CIT on customs procedures: https://www.cit-rail.org/en/cit-news/article/155/custom-procedures-on-cim-consignment-note/
- UCP 600 Art. 19 and 24: https://www.tradefinance.training/blog/articles/road-rail-or-inland-waterway-transport-documents/ ; UNCITRAL WG VI background: https://uncitral.un.org/en/working_groups/6/negotiablecargodocuments
- Russian transit bans (Directive 1374): https://www.lexology.com/library/detail.aspx?g=30d75fe4-5e98-4e23-ad87-e33a2a5f39a7 ; https://www.railfreight.com/beltandroad/2025/02/20/problems-with-container-transit-through-russia-random-blockades-or-issue-resolved/ ; https://www.scmp.com/economy/china-economy/article/3301949/big-impact-russian-goods-seizures-cause-havoc-china-europe-rail-link
- EU/UK/US sanctions on Russian Railways: https://www.cov.com/en/news-and-insights/insights/2022/04/us-uk-and-eu-impose-additional-sanctions-and-export-controls-against-russia ; https://assets.publishing.service.gov.uk/media/6467094916c97600139a25e9/Notice_Russia_190523.pdf ; rail excluded from EU haulier ban: https://www.uirr.com/web-news/new-eu-sanctions-have-direct-impact-on-transport-rail-excluded ; Belarus: https://www.consilium.europa.eu/en/policies/sanctions-against-belarus/ ; Małaszewicze share: https://blog.gettransport.com/trends-in-logistic/busiest-china-europe-rail-border-crossings-2026/
- Middle Corridor: https://porteconomicsmanagement.org/pemp/contents/part5/automotive-roro-markets/train-ferries-on-the-caspian-sea-as-part-of-the-middle-corridor/ ; https://timesca.com/middle-corridor-freight-eastbound-cargo/ ; https://api.caspianpolicy.org/media/ckeditor_media/2026/06/10/how-to-maximize-the-middle-corridor-2026_gUPFnam.pdf ; Caspian ferry guide: https://blog.gettransport.com/trends-in-logistic/crossing-the-caspian-2026-aktau-baku-ferry-freight/ ; Black Sea ferries: https://www.sofmar.ge/sea-freight-bulgaria-georgia-routes-ports-transit/ ; https://plaske.ua/ferry-poti-varna-poti/en
- Black Sea / JWC Listed Areas 2026: https://www.esenyelpartners.com/maritime-risk-map-2026-jwc-updates/ ; https://www.ttclub.com/listed-area/ ; Hormuz crisis and insurance: https://voyagecover.com/guides/strait-of-hormuz-cargo-insurance-2026 ; https://www.weforum.org/stories/2026/04/how-middle-east-war-turning-governments-into-insurers-last-resort/
- General average: https://www.hfw.com/insights/york-antwerp-rules-2016-a-summary-july-2016/ ; CMI GA bond: https://comitemaritime.org/wp-content/uploads/2023/01/CMI-GA-Bond-Cargo.pdf
- Incoterms 2020 CIP insurance level: https://academy.iccwbo.org/incoterms/article/incoterms-2020-cip-or-cif/
- China OTIF application (deferred): https://otif.org/en/?news-pr=china-application-for-accession-to-otif ; https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX:32024D2586
