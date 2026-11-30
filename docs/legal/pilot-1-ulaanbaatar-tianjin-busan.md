# Pilot 1 — the actual route: Ulaanbaatar → Zamyn-Üüd → Tianjin → Busan

**Status:** research memo v1.3, 30 November 2026 (v1.0: 21 November). Not legal advice. Every figure is quoted verbatim in `evidence/pilot-1-source-quotes.md`, Parts E and G. v1.1 adds the Busan end: Korean quarantine, customs and conflict-of-laws rules (bottom line 8; §4; §5). v1.2 (same day) adds the Korean notices in force, the Ulaanbaatar Railway ownership and sanctions lists, Mongolian export rules and the Chinese customs pledge procedure (evidence Part H). v1.3 records the cargo as the founder describes it: solidified tallow pellets, bulk in lined dry containers. The site's sample documents still describe ISO tanks and a heated tank farm, and should be brought into line.

**Why this memo exists.** The earlier memo (`pilot-1-rail-sea-cargo-law.md`) assumed two China–Europe routes. The site on `main` describes a different pilot, and this memo covers it. Route facts are taken from the site: `src/graphics/corridor.ts` ("Ulaanbaatar … Zamyn-Üüd … Tianjin … Busan"), `src/lib/issuance.ts` (the five documents and the advance function) and `src/pages/Legal.tsx`.

| | What the site says |
|---|---|
| Cargo | 100 t rendered animal fat (tallow, biofuel feedstock), solidified into pellets for safer transport, carried bulk in lined 20′ dry containers (five on the site's figures). Still HS 1502: the form does not change the heading. The site's sample documents still say "5 × 20′ ISO tank containers" |
| Rail | SMGS consignment note, Ulaanbaatar → Tianjin via Zamyn-Üüd |
| Terminal | Tianjin comprehensive bonded zone; warehouse receipt "held to the order of the SPV"; surveyor's assay sampled there. With pellets this is a bonded warehouse or container yard, not the "heated tank farm" in the site's sample receipt |
| Sea | Electronic bill of lading Tianjin → Busan, "to order of the SPV" |
| Payment | Sight letter of credit, US$100,000, CFR Busan, beneficiary the SPV |
| Advance rule | Nothing without assay and LC; 40% on the consignment note alone; 80% on the warehouse receipt or the eBL |

---

## 0. Bottom line

1. **The 40% cap on rail is well founded, and may be generous.** Under SMGS only the consignor and the consignee may claim against the railway, and "Assignment of the right to make claims is not permitted" (Art. 46 §1). Only they can redirect the goods (Art. 25). A lender that is neither has no claim and no control during the rail leg.
2. **The 80% gate on the Tianjin warehouse receipt has a gap.** Goods in a Chinese bonded zone or in transit are "customs-supervised goods", and the Customs Law says they may not be pledged without customs permission (Art. 37). The transit-goods rules repeat the ban (GACC Order 260, Art. 4). A pledge of the receipt also needs the words "质押" endorsed on it, the terminal's signature or seal, and delivery to the pledgee (Supreme People's Court interpretation, Art. 59). The site's model checks none of these three.
3. **Tallow is an animal product, which adds a quarantine layer.** In transit it needs the exporting state's official quarantine certificate, and "未经动植物检疫机关批准，不得开拆包装或者卸离运输工具": it may not be opened or unloaded without the quarantine authority's approval (Quarantine Law Art. 27). Sampling the pellets for the assay and unstuffing the containers into a bonded warehouse both fall within that sentence.
4. **The sea leg is governed by Chinese law whatever the bill of lading says.** The 2025 Maritime Code, in force since 1 May 2026, applies its Chapter IV to any international contract whose port of loading or discharge is in China (Art. 295). The carrier's cap is 666.67 units of account per package or 2 per kilogram (Art. 57), delay is capped at the freight (Art. 58), and the time to sue is one year (Art. 284). Korea's Commercial Act gives the same figures (Arts. 797, 814). A choice of English law in the eBL does not move these numbers in a Chinese court.
5. **The eBL works in China, and is uncertain in Korea.** China gives a negotiable electronic transport record the same effect as a paper bill if it is kept on a reliable system with exclusive control (Maritime Code Arts. 82–85; Electronic Documents Provisions in force 1 September 2026). Korea recognises an electronic bill of lading only when it is issued by registration with a registry designated by the Minister of Justice (Commercial Act Art. 862). An eBL on a foreign platform under the UK Act is outside that article. Delivery at Busan is where this matters.
6. **"30 days on rail" is about twice the SMGS delivery period.** For containers SMGS allows one day per 150 km, plus one day for dispatch and two for the gauge change (Art. 24). At roughly 1,700 km that is about 15 days. If the 30 days are one consignment note, the railway is in delay from about day 16 and the goods are deemed lost 30 days after that (Art. 27). If the 30 days include dwell at the border or in Tianjin, say so in the documents.
7. **One sanctions point is specific to this route, and the official record narrows it.** The Mongolian carrier is Ulaanbaatar Railway, a Soviet–Mongolian joint-stock company.
   - **Who owns the Russian half.** Russian presidential decrees say its Russian 50% is federal property, which Russian Railways holds in trust management, not as owner (Decree No. 965 of 2009, extended by No. 957 of 2024).
   - **What the directive reaches.** Russian Railways is subject to OFAC Directive 3 under EO 14024 (non-SDN list; new debt over 14 days and new equity). OFAC extends a directive to entities 50% or more *owned* by a listed entity (FAQ 985), and its 50 Percent Rule "speaks only to ownership and not to control" (FAQ 398).
   - **The lists.** Ulaanbaatar Railway is not on the OFAC, EU or UK lists.
   - **What is left.** Whether Russian state ownership of the half matters under any other measure is still for sanctions counsel.
8. **Importing the tallow at Busan needs a case-by-case decision by the Korean quarantine agency, and Korean law decides who owns it while it is at sea. This is the pilot's hardest gate.**
   - **Quarantine article.** Korea lists animal fat as a designated quarantine article unless it is processed or sterilised (가축전염병예방법 시행규칙 Art. 31(1)10). Import needs the exporting country's quarantine certificate (Act Art. 34) and inspection on arrival, which may take place in the bonded area (Art. 36).
   - **The processing notice.** The notice in force (농림축산검역본부고시 제2023-42호) exempts beef tallow only when it is sterilised and sealed in airtight containers for room-temperature storage, which loose pellets in container liners probably do not meet: a liner is not obviously "기밀성이 있는 용기나 포장" sealed after sterilisation. It also lists HS 1502.10 beef tallow as a BSE-related item, importable from a non-BSE country only after wet heat (121℃ for 15–20 minutes, or 115℃ for 35) or dry heat (160–170℃ for 1–2 hours) and room-temperature stability (Art. 3③).
   - **The ban notice.** Mongolia and China are not import-ban regions (농림축산식품부고시 제2026-106호), but no Korean import health conditions for tallow were found. For an article with neither, the ban notice says it "cannot be imported" unless it carries an export quarantine certificate and the head of the quarantine agency finds no risk to animal or public health (Art. 3③).
   - **Why the pellets help.** Solid pellets are stable at room temperature, which a heated liquid is not. That opens two routes to put to the quarantine agency. (1) Notice 2023-42 Art. 3③: if the rendering met the wet-heat (121℃, 15–20 minutes) or dry-heat standard and the pellets store at room temperature, a BSE-related item from a non-BSE country "수입할 수 있다". Mongolia is not on Korea's BSE list. (2) Row 13 of the same notice: tallow sterilised and then sealed in airtight packaging stable at room temperature is exempt altogether. Hermetically sealed bags would fit that wording better than loose bulk in a liner. Both are readings of the text; the ban notice's Art. 3③ (no import health conditions) still applies until the agency confirms. The rendering plant's time-and-temperature records become a core document.
   - **What to do before shipping.** Ask the quarantine agency for that finding, or for import health conditions. Put the rendering heat-treatment record and the Mongolian international veterinary certificate (Border Quarantine Law Art. 11.1.2, issued within 24 hours before loading) in the document set.
   - **Title at sea.** Rights in goods in transit follow the law of the destination country (국제사법 Art. 36). A security right over a bill of lading follows the law governing the right it represents (Art. 37).
   - **Customs.** The customs law does not bar a pledge. It contemplates a pledgee of goods in a bonded area, who must hand them to the buyer if customs sells them after the storage period (관세법 Art. 208(3)).
   - **What to add.** Make the Korean quarantine finding, the export certificate and the Mongolian veterinary certificate conditions of the 80% eBL advance. Have the pledge over the cargo reviewed under Korean law as well as Chinese law.

---

## 1. Stage by stage

| Stage | Contract | Carrier's cap | Delay | Time to sue | Who controls the goods | Customs status |
|---|---|---|---|---|---|---|
| **Ulaanbaatar → Zamyn-Üüd** (Ulaanbaatar Railway, 1520 mm) | SMGS consignment note | Value of the goods (Art. 42) | 6–30% of freight (Art. 45) | 9 months; 2 months for delay (Art. 48) | Consignor: may change destination or consignee (Art. 25 §2) | Mongolian export |
| **Zamyn-Üüd / Erlian** (gauge change 1520 → 1435) | Same note | Same | +2 days added to the period (Art. 24 §3) | Same | Consignee may redirect "only as long as the goods are at the border station of entry" (Art. 25 §3) | Entry into China; quarantine certificate presented (Quarantine Law Art. 24) |
| **Erlian → Tianjin** (China Railway, 1435 mm) | Same note | Same | Same | Same | Consignor; consignee only on arrival | Customs-supervised: transit goods, or bonded on entry to the zone |
| **Tianjin bonded warehouse** | Storage contract; warehouse receipt (Civil Code Arts. 908–910) | Keeper's liability under the storage contract | — | General limitation | Holder of the receipt, if endorsed and countersigned by the keeper (Art. 910) | Customs-supervised: no pledge without customs permission (Customs Law Art. 37) |
| **Tianjin → Busan** | Sea carriage under an order eBL | 666.67 units per package or 2 per kg (Maritime Code Art. 57; Korean Commercial Act Art. 797) | Freight on the delayed goods (Art. 58) | 1 year (Art. 284; Korean Art. 814) | Holder of the eBL: delivery is "向电子运输记录的持有人交付" (Art. 87(4)) | Exit from China; Korean import at Busan |

---

## 2. The rail leg: SMGS

- **Both states are parties.** The 2025 OSJD text lists "People's Republic of China" and "Mongolia" among the parties. South Korea is not a party, which is why the rail contract ends at Tianjin.
- **Carrier and border.** SMGS Annex 5 names the Mongolian carrier as «Акционерное общество «Улан-Баторская железная дорога» УБЖД» and lists the crossing as «Замын-Ууд – Эрлянь 1520 (УБЖД) → 1435 (КЖД)». UN/LOCODE: Zamyn-Üüd `MN ZUU` (43°45′N 111°52′E), Erenhot `CN ERC` (43°38′N 111°58′E).
- **Delivery period (Art. 24).** "for containers: 1 day (24 hours) per 150 km or part thereof"; plus "one day for operations connected with shipment"; plus two days "each time the goods are transshipped to wagons of a different gauge". The period "shall be extended for the duration of any delay en route for reasons beyond the control of the carrier". Distance here is my approximation (about 710 km in Mongolia and 980 km in China); the tariff distance tables were not read.
- **Loss.** Tracing may be requested 10 days after the period expires; the goods "shall be deemed lost if they have not been delivered to the consignee within 30 days upon expiry of the goods delivery period" (Art. 27).
- **Control and claims.** Only the consignor and consignee may instruct the carrier (Art. 25) or claim (Art. 46). For the SPV to have either, it must be named as consignee on the note, or the shipper must act on its instructions under a separate agreement. The site's label for this document, "proves carriage, not title", is correct.

## 3. China: transit, quarantine and the bonded terminal

**Two customs routes exist, and the documents must pick one.**

| | Transit goods (过境货物) | Entry into the comprehensive bonded zone |
|---|---|---|
| Definition | "由境外启运，通过中国境内陆路继续运往境外的货物" (Order 260 Art. 2; Customs Law Art. 100) | Goods from abroad entering the zone are bonded (Order 256 Art. 11); storage and international transit are permitted zone businesses (Art. 5) |
| Time limit | Must leave within six months of entry, extendable by three (Order 260 Art. 18) | "区内货物不设存储期限": no storage time limit (Order 256 Art. 33) |
| Opening, sampling, unloading | Not without customs approval; animal products "未经海关批准不得卸离运输工具" (Order 260 Art. 4) | Quarantine at the entry port or in the zone (Order 256 Art. 10) |
| Changing containers or vehicle | Needs transshipment formalities at a place customs designates (Order 260 Art. 12) | Zone procedures |
| Mixing | May not share a container with other goods (Order 260 Art. 10) | — |
| Pledge | Barred without customs approval (Order 260 Art. 4) | Barred without customs permission (Customs Law Art. 37) |

The route still has to be chosen. If the five containers stay sealed from Erenhot to the ship, transit in the same units under Order 260 fits, and no warehouse receipt is issued: the 80% gate then rests on the eBL alone. If the pellets are unstuffed into a bonded warehouse and a warehouse receipt issued, that is the bonded-zone route, with quarantine approval to unload. (The site's sample documents still describe ISO tanks on the note and the bill and a lot "in tank farm 3, heated" on the receipt, which no longer matches the cargo.)

**Quarantine.** Tallow is an animal product. The carrier or escort must present "输出国家或者地区政府动植物检疫机关出具的检疫证书" at entry (Quarantine Law Art. 24; Order 260 Art. 8), and the goods may not be opened or unloaded during transit without approval (Art. 27).

**What makes the warehouse receipt good security under Chinese law.**

1. A warehouse receipt can be pledged (Civil Code Art. 440(3)), and the pledge is created when the receipt is delivered to the pledgee (Art. 441).
2. The receipt must be endorsed with the word "质押" and signed or sealed by the keeper (Supreme People's Court interpretation on security, Art. 59). The right to take delivery passes only when the holder endorses and the keeper signs or seals (Civil Code Art. 910).
3. Customs must permit the pledge, because the goods are customs-supervised (Customs Law Art. 37).
4. If the same goods are covered by several receipts or also charged directly, priority follows the order of publicity, and where that cannot be shown the creditors share pro rata (interpretation Art. 59). This is the double-pledge risk the site's lien register is built to stop; the register does not bind a Chinese court.

A receipt "held to the order of the SPV" without the keeper's countersignature and customs permission is evidence of location. It is not yet a perfected pledge.

**How customs permission is actually obtained (evidence H9). Which bonded area holds the pellets decides everything.**

| Where the pellets are stored | Route to a pledge | Source |
|---|---|---|
| **Dongjiang** (天津东疆, the former bonded port area, now Dongjiang comprehensive bonded zone) | **Tianjin Customs Announcement 2019 No. 5.** It covers pledges to financial institutions of bonded goods stored there. The warehouse operator gives customs a guarantee and files a copy of the pledge contract, stamped with its seal, within 10 working days of signing. While pledged, transfers follow zone rules and customs may inspect. The goods leave the zone only after clearance | Dongjiang management committee site (reproduction); still in force is not confirmed |
| Any other Tianjin bonded area | **No published procedure for ordinary bonded goods.** GACC's pledge filing covers only bonded standard warehouse receipts of exchange-listed futures products (GACC Ann. 2019 No. 158). Its mortgage procedure covers processing-trade goods only, mortgaged to a domestic bank against a duty deposit (GACC Ann. 2018 No. 104) | MOFCOM and Beijing Commerce Bureau reproductions |

Three practical points follow:
- **Put the pellets in Dongjiang.** If the SPV wants the warehouse receipt to count toward the 80% gate, store the pellets in Dongjiang and have the warehouse operator make the customs filing.
- **Check the pledgee.** No text says whether a foreign lender counts as a "financial institution". The GACC filing forms ask for a PRC unified social credit code. Plan for a PRC bank or a PRC-registered fronting lender as pledgee, or confirm with Tianjin Customs.
- **Register the pledge.** Warehouse-receipt and bill-of-lading pledges are registrable in the PBOC Credit Reference Center's unified registry. The secured party registers itself, and the registry does not review content (State Council 国发〔2020〕18号; PBOC Order 〔2021〕第7号 Art. 7). Register it, so the site's lien register is matched by the one Chinese courts look at.

## 4. The sea leg: Tianjin to Busan

- **No convention applies.** China appears in the Belgian depositary lists only for Hong Kong and Macao; South Korea and Mongolia appear in none; none of the three is in the Hamburg Rules list.
- **Chinese Maritime Code (2025 revision).** Period of responsibility for containerised goods runs from receipt at the loading port to delivery at the discharge port (Art. 47). Limits: "每件或者每个其他货运单位为666.67计算单位，或者按照货物毛重计算，每千克为2计算单位，以其中赔偿限额较高的为准" (Art. 57). Where the bill lists the units inside a container those count; otherwise each container is one unit. Delay: the freight on the delayed goods (Art. 58). The limits fall away for intentional or reckless loss (Art. 60). Notice of non-apparent damage: 15 days for containerised goods (Art. 88); delay claims need written notice within 60 days (Art. 89). Time bar: one year from delivery, with 90 days for recourse (Art. 284). Defences still include the crew's fault in navigation or management of the ship, and "货物的自然特性或者固有缺陷", the nature or inherent defect of the goods (Art. 52), which is the defence to expect if pellets soften, clump or melt in a hot container in summer. State the cargo, its melting point and any temperature limit on the bill, and keep the container away from heat sources on board.
- **Mandatory reach.** "装货港或者卸货港位于中华人民共和国境内的国际海上货物运输合同，适用本法第四章的规定" (Art. 295).
- **Worked figure.** The higher of the two limits applies. For 99.6 t the weight limit is 99,600 kg × 2 = 199,200 units of account, against 5 × 666.67 = 3,333 on a five-container count (bulk pellets in a liner are not packaged, so each container is one unit). The weight limit governs and sits well above a US$100,000 cargo, so the cap is unlikely to bite on a total loss. The eBL should still state the gross weight, since the weight limit is computed from it.
- **Title.** An order bill is transferred by endorsement (Art. 80). A negotiable electronic transport record has the same effect as a paper document if it meets the statutory conditions (Art. 82), and delivery is made to its holder (Art. 87(4)). The detailed standards are the Electronic Documents Provisions, in force 1 September 2026.
- **Korea.** Limit: "매 포장당 또는 선적단위당 666과 100분의 67 계산단위의 금액과 중량 1킬로그램당 2 계산단위의 금액 중 큰 금액" (Commercial Act Art. 797). Time bar: one year from delivery, extendable by agreement (Art. 814). Electronic bills: issued "법무부장관이 지정하는 등록기관에 등록을 하는 방식으로", by registration with a registry the Minister of Justice designates (Art. 862).
- **Korean conflict rules.** A contract follows the law the parties chose (국제사법 Art. 45). Without a choice, it follows the most closely connected law (Art. 46). The maritime chapter (Art. 94) has no rule for carriage contracts or bills of lading. Rights in goods in transit follow the law of the destination (Art. 36).
- **Korean customs and quarantine at Busan.** Foreign goods stay in a bonded area until the import declaration is accepted (관세법 Arts. 155, 248(3)). Storage in a bonded warehouse runs up to one year as the Korea Customs Service sets, extendable by up to one year (Art. 177). A transfer before declaration makes the transferee liable for duty (Art. 19). Quarantine: see bottom line 8.
- **War risk.** JWLA-034 (29 July 2026) has no entry for China, Korea or the Yellow Sea.
- **Ports and distance.** Tianjin Xingang `CN TXG` (38°59′N 117°42′E); Busan `KR PUS` (35°08′N 129°03′E). NGA Pub. 151 gives Busan – Dagu (via Maenggol Sudo) as 702 nautical miles, about 2.3 days at 13 knots. Dagu is at the Hai He mouth beside Xingang.

## 5. What this means for the site's five gates

| Gate on the site | Law found | Gap |
|---|---|---|
| SMGS note → 40% | Not title; claims and control belong to consignor and consignee only | The SPV needs to be the consignee, or have the shipper's instructions under contract. Otherwise 40% rests on carriage evidence alone |
| Assay at the bonded terminal | Sampling an animal product in transit needs quarantine and customs approval | Record the approval reference in the attestation, or take the assay before loading in Mongolia |
| Warehouse receipt → 80% | Pledge needs "质押" endorsement, keeper's signature, delivery, and customs permission. Bonded goods may not be pledged "未经海关批准" (GACC guide). A mortgage to a financial institution requires a customs guarantee (海关事务担保条例 Art. 5(7)). There is no separate licensing item | Store in Dongjiang, where Tianjin Customs Ann. 2019 No. 5 gives a pledge route (operator's guarantee, contract filed within 10 working days). Add four fields to the receipt attestation: endorsement, keeper countersignature, the customs filing, and the PBOC registry entry |
| eBL → 80% | Title in China; Chapter IV mandatory; Korean recognition tied to a designated registry | Confirm with the carrier how delivery at Busan is made against a foreign-platform eBL, or switch to paper for discharge (Maritime Code Art. 86 allows conversion) |
| Release at Busan | Tallow is a Korean quarantine article and a BSE-related item; with no import health conditions, import needs the quarantine agency head's finding of no risk (수입금지지역 고시 Art. 3③) | Obtain that finding before the 80% eBL advance. Put the Mongolian veterinary certificate and the heat-treatment record in the document set. Watch the bonded storage period: a customs sale overrides the pledge (관세법 Art. 208) |
| LC, CFR Busan, sight | Under CFR the seller buys no insurance | The SPV's collateral is uninsured at sea unless the SPV insures its own interest. Cover the financed value |

## 5a. Other sea lanes

Alternative exits and destinations are covered in `sea-routes-east-asia.md` (v1.1): other Chinese ports, Chinese coastal shipping, Japan, Taiwan, Hong Kong, Singapore, Vietnam, Malaysia, Indonesia, the Philippines and Thailand. Korean Articles 797, 814 and 862 have since been read on the official law.go.kr site (evidence F3). The China–Mongolia transit agreement and its designated ports were read on the Chinese treaty database (evidence F2).

## 6. Not verified, stated plainly

- Ulaanbaatar Railway's current shareholding in writing. A Mongolian minister told Parliament in 2010 that it is held "50.0, 50.0" by Russia and Mongolia. A 2012 Government resolution names the Minister of Road and Transport as the Mongolian side's general shareholder. The Russian 50% is federal property in trust management by Russian Railways (evidence H7, H11). No later document confirming the split was found.
- Whether Russian state ownership of half of Ulaanbaatar Railway engages any measure other than Directive 3. This is for sanctions counsel.
- Korean import health conditions for tallow (none found), and how the quarantine agency handles a case-by-case request for Mongolian tallow. Korean biofuel-feedstock rules were not checked.
- Korean law on a foreign-platform electronic bill of lading beyond the text of Art. 862.
- Rail distances, and therefore the 15-day delivery period, are approximate.
- Whether any Mongolian act other than the 1996 export-duty law (timber only) levies export duty on tallow; veterinary certification practice.
- Whether Tianjin Customs Announcement 2019 No. 5 (Dongjiang pledges) is still in force, and whether a foreign financial institution can be the pledgee; tianjin.customs.gov.cn was bot-protected.
