# Pilot 1 — Cargo Law Research: 30 Days on Rail, then 3 Days at Sea

**Status:** research memo, v3.2 (21 November 2026).
**Companion file:** `docs/legal/evidence/pilot-1-source-quotes.md` holds a verbatim quote, in the source language, for every figure below, with the URL it was read from and whether it was read directly or through a summarising tool. Use it to check any line of this memo without trusting the memo.
**Scope:** the legal regimes that govern the cargo itself (carrier liability, transit periods, deemed loss, documents of title, insurance, customs, sanctions) for a first pilot shipment of roughly 30 days on rail and roughly 3 days at sea.
**Not legal advice.** Have transport counsel confirm the final contract stack before money moves.

> **Read this first.** The pilot route on the site is Ulaanbaatar → Zamyn-Üüd → Tianjin → Busan. This memo assumed two China–Europe routes (section 1) and does not cover it. The route-specific analysis is in `pilot-1-ulaanbaatar-tianjin-busan.md`. What carries over from this memo: the SMGS rules in section 3.3, the document and electronic-bill analysis in section 5, and the insurance wordings in section 6. The CIM, Caspian, Black Sea and European material applies only to later corridors.

**What changed in v3.2 (21 Nov).** Port registry rebuilt on official UN/LOCODE identifiers with computed war-risk placement and Caspian coverage (section 11). Two corrections from direct reading: Romania ratified the 1924 Convention in 1937 and denounced it with effect 21 March 2003 (it was not a mere signatory), and Georgia's Maritime Code gives a legal entity two years to sue, not one. Limitation periods are now recorded for every code read.

**What changed in v3.1 (14 Sept).** Kazakhstan and Bulgaria maritime codes now read and quoted; Belgian depositary lists for 1924/1968/1979 read (Georgia is party to both Hague-Visby and Hamburg); every remaining tool-summarised source except the IMF rate re-read from the raw page.

**What changed since v2.**
- Every claim previously taken from a summarising tool was re-read from the raw source (Russian Resolution 1374 text, China's Electronic Documents Provisions, Türkiye's TTK Art. 1186, UK ETDA and COGSA sections, eFTI Regulation, Polish government notices). Items that still could not be read from the official publisher are listed in Section 11 and in Part D of the evidence file.
- New primary evidence: **SMGS Annex 5 (Network Informational Manual), Section 2** lists the Caspian and Black Sea train-ferry waterways that run under the SMGS contract, with their statutory delivery periods. **Varna–Batumi is listed at 3 days**, Alat–Aktau at 2 days. Constanța is not listed. This changes how the "3 days at sea" leg should be modelled (Section 4.2).
- Bare assertions in v2 are now sourced: COTIF Art. 45 (French prevails); Hamburg Art. 1(6) and Art. 2 (scope); Constitution of Georgia Art. 4(5) (treaty prevails over the Maritime Code); Aktau Convention Art. 1 (the Caspian is defined as a "body of water", neither sea nor lake).

---

## 0. Executive summary

1. **There is no single law for a rail-plus-sea move.** The UN Multimodal Convention (1980) never entered into force and the Rotterdam Rules have 5 of the 20 ratifications they need (UN depositary: Benin, Cameroon, Congo, Spain, Togo). Each leg has its own mandatory regime; terminals, transhipment and unlocalised loss are covered only by contract. A single multimodal contract (for example a negotiable FIATA FBL) is the practical fix.
2. **Rail is CIM (COTIF) or SMGS (OSJD), and the regime can switch mid-route.** The common CIM/SMGS consignment note lets one document run the whole rail journey. Varna Паромная (Bulgaria) is a listed CIM↔SMGS regime-change station (SMGS Annex 5, Section 1.3).
3. **The "3 days at sea" may not be a sea contract at all.** If wagons roll onto a train-ferry, the SMGS contract continues across the water: SMGS Annex 5 lists Varna–Batumi (3 days), Varna–Poti, Alat–Aktau (2 days), Alat–Turkmenbashi (1 day) and Poti/Batumi–Ilyichevsk (4 days) as railway-ferry waterways. The rail carrier stays liable (SMGS Art. 37), the delivery period for the water section is the one in Annex 5 (Art. 24 §2), and no bill of lading is issued. If instead containers are lifted onto a vessel, a separate sea contract arises, governed by Hague-Visby or Hamburg (point 5).
4. **"30 days" is a statutory trigger in rail law.** CIM Art. 29: goods may be treated as lost "dans les trente jours qui suivent l'expiration des délais de livraison"; SMGS Art. 27 §2: "deemed lost … within 30 days upon expiry of the goods delivery period". The delivery period itself is formula-based (CIM Art. 16: 24 h per 400 km for wagon-loads; SMGS Art. 24: «1 сутки на каждые начатые 150 км» for containers). On a long container haul the SMGS formula yields 60–70 days, so a 30-day rail leg is legally on time. Agree the period in the contract (both regimes allow it).
5. **Rail carrier liability is low and time-barred fast.** CIM: 17 SDR/kg (Art. 30 §2), delay "n'excède pas le quadruple du prix de transport" (Art. 33 §1), 1-year limitation (Art. 48). SMGS: value of the goods, no per-kilo cap (Art. 42), delay penalty 6/18/30 % of the carriage charge (Art. 45), **2 months** to sue for delay and **9 months** for anything else (Art. 48), and «Переуступка права требования не допускается» (assignment of claims prohibited, Art. 46 §1).
6. **Sea leg: Hague-Visby or Hamburg by port.** Hague-Visby (UK COGSA 1971; most EU; Poland, Latvia, Lithuania per the Belgian 1968 list): 666.67 SDR/package or 2 SDR/kg, 1-year bar. Hamburg (36 parties incl. **Georgia, Kazakhstan, Romania** per the UN depositary): 835 / 2.5 SDR, delay capped at 2.5× freight, deemed loss after 60 days, 2-year bar, applies whenever the port of loading *or* discharge is in a contracting state (Art. 2(1)). A containership leg Poti→Constanța is Hamburg at both ends on paper. But **Georgia is also a party to the 1968 Hague-Visby Protocol** (acceded 20 Feb 1996, one month before Hamburg) and the Belgian depositary records no denunciation, although Hamburg Art. 31(3) requires one; Georgia's Maritime Code (Art. 161) and Kazakhstan's Law on Merchant Shipping (Art. 104) both carry the Hague-Visby figures. Expect a Georgian or Kazakh court to reach for its own code. Bulgaria is party to neither regime and its code caps cargo loss at 300 leva per unit (Art. 177). Whether Hamburg reaches the Caspian at all is open: the Aktau Convention defines the Caspian only as "the body of water surrounded by the land territories of the Parties".
7. **The rail consignment note is not a document of title.** CIM Art. 6 §5: « La lettre de voiture n'a pas la valeur d'un connaissement. » Lender control on rail comes from being the consignee, holding the **duplicate** (CIM Art. 19 §1 requires it for any subsequent order), a negotiable FBL, and an assignment of insurance. The UN Convention on Negotiable Cargo Documents (GA res. 80/162, 15 Dec 2025; signing Accra 26 Oct 2026; in force 180 days after the 10th instrument, Art. 25) will change this later, not for this pilot, and expressly leaves carrier liability untouched (Art. 1(3)).
8. **Insurance traps.** ICC (A) cl. 4.5 excludes loss "caused by delay"; cl. 6.2 excludes "capture seizure arrest restraint or detainment"; Institute War Clauses cl. 5.1.1 attach "only as the subject-matter insured … is loaded on an oversea vessel", so no war cover on rail; cl. 8.1.4 ends cover 60 days after discharge.
9. **Sanctions and seizure on the Russia/Belarus land bridge.** Russian Government Resolution No. 1374 of 15 Oct 2024 (official publication 0001202410180029; signed 15.10, published 18.10, in force 20.10.2024) expanded Annex 3 to Resolution 313, the list of goods whose transit exemption is withdrawn: HS 8501–8507, 8517, 8526, 8542, 8806–8807, 6101–6216, 6401–6506 and others. SMGS Art. 39 §2(10) relieves the carrier for «проверки, задержания, конфискации груза государственными органами». Russian Railways is in EU Reg. 833/2014 Annex XIII (Art. 5(4)(a)), is a UK designated person ("the DP is Russian Railways", OFSI notice INT/2022/1438977) and is under OFAC Directive 3 (Federal Register, 2 March 2022). Poland closed all Belarus crossings, including the three rail crossings, from 12 to 25 September 2025 (gov.pl).
10. **Electronic documents.** UK ETDA 2023 s.1 (in force 20 Sept 2023); China's Electronic Documents Provisions Art. 25 (covers 电子铁路货运单 and 电子多式联运单证), Art. 14 (排他控制 for negotiable ones), Art. 26 (effective 1 Sept 2026); China Maritime Code Arts. 82–87 (effective 1 May 2026, Art. 310); CIM Art. 6 §9; SMGS Art. 15 §4; EU eFTI Art. 5(1) obligation from 9 July 2027.

---

## 1. Assumptions and route hypotheses

| | Route A: Northern land bridge | Route B: Middle Corridor |
|---|---|---|
| Rail | China → Kazakhstan → Russia → Belarus → Poland (Małaszewicze) → onward or to a North Sea / Baltic port | China → Kazakhstan → Caspian (Aktau/Kuryk → Alat) → Azerbaijan → Georgia |
| Sea (≈3 days) | Short-sea or ro-ro to UK/Ireland/Scandinavia | **Train-ferry Batumi/Poti → Varna: 3 days per SMGS Annex 5** (stays under SMGS); or containership Poti → Constanța (separate sea contract) |
| Rail law | SMGS to the EU border, then CIM; common CIM/SMGS note throughout | SMGS throughout to Varna Паромная (CIM↔SMGS regime-change station), then CIM into the EU. Azerbaijan and Georgia are parties to both COTIF/CIM and SMGS |
| Sea law if a separate sea contract | Hague-Visby (UK via COGSA 1971; most EU). Note: Harwich–Zeebrugge (Stena Line) is a CIM-listed maritime service (UK chapter NOT-24047), so a rail contract can run across that crossing under CIM Art. 1 §4 | Hamburg by treaty for Kazakhstan, Georgia, Romania (UN depositary). Azerbaijan (Merchant Shipping Code Art. 132.1), Türkiye (TTK Art. 1186): 666.67 / 2 SDR. Bulgaria: not verified |
| Customs | EAEU transit (Art. 144: rail 2,000 km per month, min. 7 days); EU NCTS | EAEU, Azerbaijan, Georgia, then EU (Bulgaria/Romania) or Türkiye |
| Headline risk | Sanctions, Russian transit bans, confiscation, border closures | Caspian capacity, Black Sea war-risk listing (JWLA-034), more borders |

Other assumptions: containerised general cargo; borrower is shipper or consignee; CargoCredit is a lender secured on goods in transit.

---

## 2. The multimodal gap

- No multimodal convention is in force (Rotterdam Rules: 5 of 20 ratifications; UN depositary list in the evidence file).
- Result: network liability. Localised loss follows the leg's regime; the rest follows the contract or the forum's national law.
- Contractual fix: FIATA FBL (or MULTIDOC). FBL cl. 3.1 "shall constitute title to the goods"; cl. 8.3 limits 666.67 SDR/package or 2 SDR/kg with a sea leg; cl. 8.5 8.33 SDR/kg without; cl. 8.6 network clause; cl. 8.7 delay capped at 2× freight; cl. 6.4 deemed lost after 90 days; cl. 17 9-month time bar; cl. 14 lien.
- The UN NCD Convention creates a negotiable document for any mode but "does not modify the rights and obligations of the transport operator, consignor or consignee or their liability" (Art. 1(3)) and is opt-in (Art. 3(1)).

---

## 3. The rail leg

### 3.1 Which regime, and where it switches

| | CIM (COTIF 1999 Appendix B) | SMGS (OSJD, edition 1 July 2025) |
|---|---|---|
| Authentic text | French, German, English; « En cas de divergence, seul le texte français fait foi » (COTIF Art. 45 §1) | Russian and Chinese; OSJD's English is an unofficial translation |
| Members relevant here | OTIF list includes Azerbaijan, Georgia, Russia, Iran, Pakistan; Jordan is associate; Kazakhstan and China are not members (China's April 2024 application deferred; nothing since on OTIF's news page) | Per SMGS Art. 15 §3: China, Kazakhstan, Russia, Belarus, Ukraine, Georgia, Azerbaijan, Iran, Bulgaria, Poland, Hungary, Slovakia, Baltics, Central Asia, Mongolia, Vietnam, DPRK, Laos |
| Sea extension | Only on services in the COTIF Art. 24 list (CIM Art. 1 §4). **Romania's chapter (NOT-24046) and Türkiye's (NOT-24051), both dated 30.08.2024, list Constanţa–Samsun and Constanţa–Derince** as maritime services subject to the Convention and to the Art. 38 special liability rules since 01.07.2006, operated by CFR Marfă and TCDD. **No chapter exists for Georgia or Bulgaria** (chapter numbering DZ 36, BE 38, DK 39, FI 40, FR 41, IE 42, IT 43, LT 44, PL 45, RO 46, UK 47, SE 49, CH 50, TR 51 leaves no gap), so Constanţa–Poti and Varna–Batumi are **not** CIM-listed lines | "international through railway-ferry traffic, including a waterway section of the route which the Parties have declared open" (Art. 3 §2). **Annex 5 Section 2 lists:** Alat–Aktau-Port (ASCO, 2 days); Alat–Turkmenbashi (1 day); Varna–Batumi (Bulgarian Maritime Fleet, 3 days); Varna–Poti; Varna–Kavkaz (2 days); Batumi/Poti–Ilyichevsk (Ukrferry, 4 days); Kavkaz–Poti (2 days). No Constanța line. (2015 edition; later amendments are issued as notices.) |
| Regime-change stations | Annex 5 Section 1.3 lists the stations where the contract regime changes, e.g. Brest/Małaszewicze, Kuźnica, and « Республика Болгария | Варна Паромная | ЦИМ → СМГС / СМГС → ЦИМ » | |
| Document | Consignment note; « n'a pas la valeur d'un connaissement » (Art. 6 §5); electronic permitted (Art. 6 §9); duplicate returned to consignor (Art. 6 §4) | Consignment note in Russian or Chinese; paper or electronic (Art. 15 §4) |
| Mandatory | Art. 5 | Art. 6 |

### 3.2 CIM rules (authentic French text quoted in the evidence file)

| Topic | Rule | Art. |
|---|---|---|
| Transit period | Agreed, else maximum: wagon-load 12 h + 24 h per 400 km; LCL 24 h + 24 h per 200 km; carrier may add periods for gauge change, sea, road, exceptional circumstances; suspended Sundays/holidays | 16 |
| Deemed loss | 30 days after the transit period expires; recovery within one year → take-back against refund | 29 |
| Loss | Market value at take-over, cap 17 units of account per kg gross | 30 |
| Delay | Up to 4× carriage charge; other remedy may be agreed if the period was agreed (§6) | 33 |
| Lift the cap | Declared value (34); special interest in delivery (35) | 34–35 |
| Rail-sea | On listed services: fire, saving life/property, deck stowage, perils of the sea, only for loss during the sea passage, not if fault proved | 38 |
| Right of disposal | Consignor may stop, delay, re-consign (18 §1) **but must produce the duplicate** (19 §1); consignee's right runs from issue of the note unless excluded on it (18 §3) | 18–19 |
| Who sues | Consignor until consignee takes note/goods/asserts rights; consignor must produce the duplicate (44 §5) | 44 |
| Forum | Courts agreed by the parties or of defendant's seat, take-over or delivery place; « D'autres juridictions ne peuvent être saisies » | 46 |
| Extinction | Non-apparent damage: ascertainment within 7 days; delay: assert within 60 days | 47 |
| Limitation | 1 year (2 for wilful misconduct etc.); total loss runs from the 30th day after the period | 48 |

### 3.3 SMGS rules (OSJD 2025 EN and Russian text quoted in the evidence file)

| Topic | Rule | Art. |
|---|---|---|
| Delivery period | Agreed, else: containers 1 day per started 150 km; others 1 day per 200 km; +1 day dispatch; +2 days per gauge change and per transfer to a ferry waterway; water section per the carrier (Annex 5); starts 00:00 next day | 24 |
| Deemed loss | Tracing after 10 days; deemed lost 30 days after expiry; return within 6 months against refund | 27 |
| Amendments | Consignor: destination/consignee; consignee only in destination country until border station of entry | 25 |
| Lien | Until all payments received; exercise per national law | 34 |
| Liability | Loss/shortage/damage from acceptance to delivery, and delay; formal report required | 37 |
| Exemptions | Incl. (9) customs formalities not completed by consignor/consignee; (10) checking, detention or confiscation by public authorities | 39 §2 |
| Ferry section | Carrier also released where loss on the water section is due to circumstances the carrier could not avoid, etc. | 39 §7 |
| Loss | Value of the goods or declared value; carriage charges refunded | 42 |
| Delay | 6 / 18 / 30 % of carriage charge by proportion of overrun; none if loss paid | 45 |
| Claims | Consignor or consignee only; **assignment prohibited**; 23 CHF floor; carrier answers within 180 days | 46 |
| Suit | Only after a claim; at respondent's location; loss claim arises on day 30 after expiry | 47 |
| Limitation | 2 months (delay); 9 months (other) | 48 |
| Dangerous goods | Annex 2; on ferry sections also the IMDG Code (Art. 9 §2) | 9 |

### 3.4 Worked example: what "30 days on rail" means

Container, 9,000 km, two gauge changes. CIM formula: 12 h + 23 × 24 h ≈ 23.5 days plus extras and suspended Sundays ≈ 27–30 days; deemed loss ≈ day 57–60. SMGS formula: 9,000 / 150 = 60 days + 1 + 2 + 2 = 65 days; deemed loss ≈ day 95. A 30-day pilot is commercially late and legally on time unless the period is agreed (CIM 16 §1; SMGS 24 §1). EAEU customs transit for rail: 2,000 km per month, minimum 7 days (Customs Code Art. 144(2)).

### 3.5 Terminals and borders

Gauge changes at Dostyk/Khorgos and at Brest/Małaszewicze, and rail-to-ferry transfers at Aktau/Kuryk, Alat, Poti/Batumi and Varna, are where dwell time accumulates and where insurance "ordinary course of transit" arguments arise. Poland suspended all traffic at the Belarus crossings, "zarówno transportu samochodowego, jak i pociągów towarowych", including Kuźnica–Grodno, Siemianówka–Svisloch and Terespol–Brest, from midnight 12 September 2025, and reopened them at midnight 24/25 September 2025 (MSWiA and voivodeship notices on gov.pl).

---

## 4. The sea leg

### 4.1 Regimes

| | Hague-Visby | Hamburg | Rotterdam | US COGSA |
|---|---|---|---|---|
| Status | UK: COGSA 1971 s.1(2) "force of law"; most EU | In force 1 Nov 1992; 36 parties incl. Georgia (a. 21 Mar 1996), Kazakhstan (a. 18 Jun 2008), Romania (a. 7 Jan 1982), Ecuador (2025) | Not in force (5 of 20) | US trades |
| Applies when | Bill of lading issued in, or shipment from, a contracting state, or by clause (Art. X); UK: only where a bill of lading or similar document of title is issued, or a non-negotiable receipt expressly incorporates (COGSA 1971 s.1(4), (6)) | Port of loading **or** port of discharge in a contracting state, or document issued there, or by clause (Art. 2(1)); charter-parties excluded (2(3)) | | |
| Period | Tackle to tackle | While carrier "in charge" at port of loading, during carriage, at port of discharge (Art. 4) | | |
| Basis | Due diligence + exemptions incl. nautical fault | Presumed fault (Art. 5(1)); no nautical-fault defence | | |
| Limit | 666.67 units/package or 2 units/kg (Art. IV r.5(a)) | 835 / 2.5 (Art. 6(1)(a)) | | US$500/package |
| Delay | None express | 2.5× freight, not exceeding total freight (Art. 6(1)(b)) | | |
| Deemed loss | None | 60 consecutive days (Art. 5(3)) | | |
| Notice | At delivery / 3 days | Next working day / 15 days; delay 60 days (Art. 19) | | |
| Time bar | 1 year (Art. III r.6) | 2 years (Art. 20) | | 1 year |
| Forum | Contract | Claimant may sue at defendant's seat, place of contract, port of loading or discharge, or agreed place (Art. 21) | | |

**National codes on the Middle Corridor**

| State | Treaty | National code | Cargo limit |
|---|---|---|---|
| Kazakhstan | Hamburg (a. 18 Jun 2008); not in the Belgian 1924/1968/1979 lists | Law No. 284-II (2002): Art. 103 (value of goods; declared value); **Art. 104(1): «666,67 расчетной единицы за место … либо две расчетные единицы за один килограмм»**; Art. 104(2): delay capped at the freight; **Art. 236(2): one-year limitation** for cargo | The Law keeps Hague-Visby figures although Kazakhstan is a Hamburg party; the treaty governs by Art. 2(1)(a) where the port of loading is Kazakh, subject to the Caspian point below |
| Azerbaijan | None (absent from all lists) | Ticarət Gəmiçiliyi Məcəlləsi Art. 132.1; delay capped at the freight (132.2); **one-year limitation (318.1)** | 666,67 / 2 hesablaşma vahidi |
| Georgia | **Both**: acceded to the 1968 Hague-Visby Protocol on 20 Feb 1996 (in force 20 May 1996, Belgian depositary list, no denunciation recorded) **and** to the Hamburg Rules on 21 Mar 1996 (UN list). Hamburg Art. 31(3) obliges a Hamburg party to denounce the 1968 Protocol with effect from Hamburg's entry into force for it; the Belgian list shows no Georgian denunciation | Maritime Code Art. 161: 666.67 / 2 SDR (Hague-Visby figures); **Art. 369(1): limitation of two years for legal entities, three for natural persons** (Hamburg-length, not the Hague-Visby year); Constitution Art. 4(5): treaty prevails over domestic acts | Which treaty a Georgian court applies is genuinely uncertain. Put a clause paramount in the sea contract and price for the lower Hague-Visby figure |
| Romania | Hamburg (a. 7 Jan 1982, Decret 343/1981 Art. 2); 1924 Convention ratified 4 Aug 1937 and **denounced with effect 21 Mar 2003** (Belgian list); not in 1968/1979 lists | Hamburg applies as treaty law; two-year limitation (Art. 20) | 835 / 2.5 |
| Türkiye | 1924 Convention (acceded 4 Jul 1955); not in 1968/1979 or Hamburg lists | TTK No. 6102 Art. 1186; **Art. 1188: one-year forfeiture period**, extendable by agreement after the claim arises (official mevzuat.gov.tr text) | 666,67 / 2 Özel Çekme Hakkı |
| Bulgaria | None (absent from 1924/1968/1979 and Hamburg lists) | Кодекс на търговското корабоплаване **Art. 177(1): «не повече от 300 лева за всяка единица товар»** (≈ €153), unless an international treaty binding Bulgaria sets another amount (177(3)); **Art. 357(2)(a): one-year limitation** for cargo claims | Confirmed in a consolidation carrying amendments to ДВ 108/22.12.2020 (Art. 177(1) last amended 2002); the official lex.bg text is behind a bot wall, so amendments after 2020 are not excluded. Under a Varna sea contract governed by Bulgarian law the cap is very low |

**Is the Caspian "sea" for Hamburg?** Hamburg Art. 1(6) covers a contract "to carry goods by sea from one port to another". The Aktau Convention (2018) deliberately defines the Caspian as "the body of water surrounded by the land territories of the Parties" and calls it neither sea nor lake. A Kazakh court applying its own Law on Merchant Shipping would likely treat Aktau–Alat carriage as merchant shipping; whether Hamburg applies by treaty is untested. Treat it as an open point and rely on the contract's choice of law and the SMGS ferry route where possible.

### 4.2 Train-ferry versus transhipment: the decisive distinction for this pilot

- **Wagons on a train-ferry.** Under SMGS, carriage "assisted by waterway transport provided that the goods travels in a wagon or on its own axles from the departure station to the destination station" is railway-ferry traffic within the SMGS contract (definitions; Art. 3). Annex 5 gives the water-section delivery period: Varna–Batumi 3 days, Alat–Aktau 2 days. No sea contract and no bill of lading arise; SMGS liability, limits and time bars apply throughout; the IMDG Code applies to dangerous goods on the water section (Art. 9 §2). Under CIM the equivalent only works on COTIF-listed services (Art. 1 §4). On the Black Sea the only listed lines are Constanţa–Samsun and Constanţa–Derince (Romania and Türkiye chapters); a Georgia–Romania crossing is not listed, so a CIM contract cannot extend across Poti–Constanţa and a separate sea contract is unavoidable on that pairing.
- **Containers lifted onto a vessel.** A separate contract of carriage by sea arises. Hamburg applies if either port is in a contracting state (Georgia, Kazakhstan, Romania); otherwise the national code. On short-sea and ferry services a **sea waybill** is common; under a waybill Hague-Visby applies only by incorporation (COGSA 1971 s.1(6)(b)), and there is no document of title for the sea leg.
- **Deck stowage and general average** as in v2: bills stating deck carriage take the cargo outside Hague-Visby; Hamburg Art. 9 covers agreed deck carriage; a general-average casualty holds the cargo until a GA bond and guarantee are provided (York-Antwerp Rules 2016; ICC (A) cl. 2 covers the contribution).

### 4.3 War risk

JWLA-034 (29 July 2026) lists "Sea of Azov and Black Sea waters enclosed by the following boundaries", beginning at the Ukraine-Romania border, and contains no Caspian entry. Institute War Clauses cover only on board an oversea vessel (cl. 5.1.1). The Black Sea ferry leg therefore needs a specific war-risk endorsement; the rail legs need a separate land political-violence cover if wanted.

---

## 5. Documents, title and control

Unchanged in substance from v2, now with quotes in the evidence file: CIM Art. 6 §5 (note is not a bill of lading); Art. 19 §1 (duplicate required for subsequent orders); Art. 18 §3 (consignee's right unless excluded on the note); Art. 44 (who may sue); SMGS Art. 46 §1 (no assignment of claims); FBL cl. 3.1 (title); COGSA 1992 s.2(1) (rights of suit for bill, waybill consignee, delivery-order holder); ETDA 2023 s.1; China Provisions Arts. 14, 25, 26; China Maritime Code Arts. 82–87; NCD Convention Arts. 1(3), 2(5), 3(1), 12, 25.

Control levers for the lender: be or control the consignee; take the duplicate consignment note (or control of the electronic record); use a negotiable FBL for the whole journey; take an assignment of the cargo insurance (ICC (A) cl. 15.1); use warehouse receipts at transhipment points; pay or guarantee freight to defeat the carrier's lien (SMGS Art. 34; FBL cl. 14).

---

## 6. Insurance

Unchanged from v2 (clauses quoted verbatim in the evidence file). The three exposures that matter most on this route: delay-caused loss (cl. 4.5), seizure/detention (cl. 6.2), and the absence of war cover off the vessel (IWCC cl. 5.1.1). Buy the extensions listed in Section 9.

---

## 7. Customs and sanctions

- **EAEU**: Customs Code Art. 144(2)–(3): rail transit period 2,000 km per month, minimum 7 calendar days, and that rate is also the maximum.
- **EU**: NCTS Phase 5 final from 21 Jan 2025; eFTI acceptance obligation from 9 July 2027 (Art. 5(1) + Commission timeline).
- **Russia**: Resolution 313 §2 exempts transit "начинающихся и заканчивающихся за пределами территории Российской Федерации" **except** goods in Annex 3; Resolution 1374 (in force 20 Oct 2024) expanded Annex 3 with the HS headings listed in point 9 of the summary. Check the pilot HS code against the current Annex 3 before booking.
- **EU sanctions**: Art. 3l bans road haulage by Russian undertakings, not rail; Annex XIII (Art. 5(4)(a)) bars dealing in RZD securities issued after 12 April 2022.
- **UK**: RZD is a designated person (OFSI GL notice INT/2022/1438977); RZD directors designated 18 May 2023 with trust-services restrictions. Since 28 Jan 2026 the UK Sanctions List is the sole list. No UK-nexus funds may reach RZD without a licence.
- **US**: RZD under EO 14024 Directive 3 (Federal Register 2 Mar 2022): no new debt over 14 days or new equity.

---

## 8. Claims calendar for a 33-day transit

| Event | CIM | SMGS | Hague-Visby | Hamburg | FBL |
|---|---|---|---|---|---|
| Non-apparent damage | 7 days | Formal report | 3 days | 15 days | 6 days |
| Delay | Assert within 60 days; 4× charge | Sue within 2 months; 6/18/30 % | n/a | Notice 60 days; 2.5× freight | If interest declared; 2× freight |
| Deemed lost | +30 days after period | +30 days after period | none | +60 days | +90 days |
| Suit | 1 year | 9 months | 1 year | 2 years | 9 months |
| Insurance tail | | | 60 days after discharge | | |

National codes can displace the sea columns: Georgia's Maritime Code gives a legal entity two years (Art. 369(1)) although its limit figures are Hague-Visby; every other code read on the two routes gives one year. The registry's section 6 lists the period by forum.

---

## 9. Recommendations for the pilot contract stack

1. One multimodal contract with a negotiable FBL "to order of [collateral agent]".
2. Agree the transit period (CIM 16 §1 / SMGS 24 §1) and, under CIM, a bespoke delay remedy (33 §6) and special interest in delivery (35).
3. Declared value on the note (CIM 34; SMGS 17).
4. Controlled consignee; note marked to exclude the consignee's right of disposal until release; custody of the duplicate.
5. **Prefer the train-ferry routing** (Batumi/Poti–Varna, 3 days, Annex 5) so the whole 33 days sit under one SMGS/CIM chain with the common consignment note, rather than a separate sea contract with a waybill and a Hamburg/Hague-Visby split.
6. Insurance: ICC (A) + War + Strikes at 110 % of financed value; land political-violence extension; confiscation/detention extension; Black Sea war-risk endorsement; lender loss payee and assignee.
7. Forum: agree a CIM Art. 46 §1 court; note Hamburg Art. 21 gives claimants the port of loading or discharge if a sea contract exists.
8. Sanctions gate for Route A: HS code against Annex 3 to Resolution 313; payees against EU/UK/US lists; no UK-nexus funds to RZD.
9. Claims protocol keyed to the 7-day, 60-day, 2-month and 9-month windows.
10. E-documents under ETDA 2023 and China's 1 Sept 2026 provisions on a platform giving the lender exclusive control (Maritime Code Art. 85; Provisions Art. 14).

---

## 10. Open questions

- Exact route and border points; train-ferry or transhipment at each water crossing.
- Commodity and HS code.
- Incoterm and who contracts carriage and insurance.
- Borrower identity and facility governing law.
- Whether the operator will issue a negotiable FBL and whether LC banks accept it (UCP 600 Art. 19).

---

## 11. Port and waterway registry

A modular, port-by-port profile (contract regime across each water crossing, state treaty position, national cap, war-risk listing, sanctions flags, regime-change stations) is in `docs/legal/ports/port-registry.md` with a machine-readable `docs/legal/ports/ports.json` (v2.0, 21 Nov 2026). Every port is keyed by its UN/LOCODE from the official 2025-1 release, with the release's function, status and coordinates; the Joint War Committee placement is computed from the JWLA-034 boundary coordinates rather than asserted; Russian (Olya, Makhachkala, Astrakhan) and Iranian (Amirabad, Anzali, Nowshahr) Caspian ports are carried so a route engine can reject them with a reason. Version 2.1 adds the limitation period by forum and the UN/LOCODE status-code meanings. Compose a leg from the port pair using the twelve composition rules in the JSON.

## 12. Verification status (summary; full quotes in the evidence file)

**Read directly from the official or authentic text:** COTIF/CIM (OTIF French consolidated text; English text for Arts. 1, 18, 19, 38, 44); SMGS (OSJD 2025 English edition; Russian text); SMGS Annex 5 (2015 edition, official Estonian gazette copy); Hamburg Rules text and UN status list; Rotterdam Rules UN status; UN NCD Convention text (A/80/17 Annex I); Aktau Convention (Kremlin official English); COGSA 1971 s.1, COGSA 1992 s.2, ETDA 2023 s.1 (legislation.gov.uk raw text); EU Reg. 2022/328 OJ text (Annex XIII); eFTI Regulation consolidated text and Commission timeline page; OFSI GL notice and 19/05/2023 notice; Federal Register RZD entry; Russian Resolution 1374 (identity on the official portal; text via reproduction) and Resolution 313 §2 (reproduction); EAEU Customs Code Art. 144 (official PDF); China Provisions Arts. 14, 25, 26 (official republication) and Maritime Code Arts. 82–87, 310 (NPC Gazette PDF); Constitution of Georgia Art. 4(5) and Maritime Code Art. 161 (FAOLEX copy of matsne text); Azerbaijan Code Art. 132.1 (FAOLEX copy); Türkiye TTK Art. 1186 (reproduction of the official text); Polish gov.pl notices; JWLA-034; ICC (A), War and Strikes clause wordings; FIATA FBL conditions.

**Also read directly:** OTIF CIM List of Maritime and Inland Waterway Services, chapters Romania (NOT-24046), Türkiye (NOT-24051) and UK (NOT-24047), 30.08.2024.

**Also read directly (14 Sept 2026):** COGSA 1971 Schedule (Art. III r.6, IV r.5(a), Art. X); Commission FAQ on Art. 3l (road transport undertakings); UNCITRAL NCD page (adoption 15 Dec 2025, GA res. 80/162) and the UNCITRAL 60 calendar ("26 October, Accra … signing ceremony of the Accra Convention on Negotiable Cargo Documents"); OTIF news page (no China item after 26 Apr 2024); Belgian depositary lists for the 1924 Convention, 1968 Protocol and 1979 Protocol (Etats-lies-1924/1968/1979.pdf, last modified 28 May 2021); Kazakhstan Law No. 284-II Arts. 103, 104, 236 (two independent reproductions with identical text; adilet.zan.kz itself is script-only); Bulgaria KTK Arts. 176–181 and 357 (reproduction with amendments to 2006).

**Correction from direct reading:** the summarising tool had reported Kazakhstan's Art. 104 as "2.75 SDR/kg or 667.67 SDR per package" and Art. 236 as three years. The text says 666,67 / 2 расчетные единицы and one year. The v2 figure is withdrawn.

**Read only through a summarising tool:** IMF SDR rate (1.371860 USD/SDR, 11 Sept 2026; imf.org blocks direct fetches from this environment).

**Also read directly (21 Nov 2026, port registry v2.0):** UN/LOCODE release 2025-1 (official UNECE artifact; codes, functions, statuses, coordinates); JWLA-034 re-read in full (Iran and Russia named countries; complete Black Sea boundary); Sweden Sjölag 13 kap. 30 § (riksdagen.se); Finland Merilaki 13 luku 30 § (Finlex open data); Netherlands BW 8:388 (wetten.overheid.nl); Azerbaijan Code Arts. 132.1–132.2 (official e-qanun); Turkmenistan Code Arts. 158–159 (FAOLEX copy); Poland Kodeks morski Arts. 108, 165, 167 (Sejm ELI PDF of the 2001 act); Romania Decret 343/1981 Art. 2 (reproduction); the 2007 Russia–Kazakhstan rail-ferry Rules (reproduction); UN Hamburg status page and Belgian 1968/1979 lists re-checked for Iran (absent).

**Closing round (21 Nov 2026, registry v2.1):** Türkiye TTK Arts. 1186 and 1188 from the official mevzuat.gov.tr file; Bulgaria KTK Arts. 177 and 357 in the consolidation to ДВ 108/2020; Belgian 1924 list at its new address (Iran acceded 1966; Romania ratified 1937 and denounced with effect 21 Mar 2003, correcting the earlier "signatory only"); Georgia Maritime Code Art. 369; limitation articles of Azerbaijan, Turkmenistan, Sweden, Finland and the Netherlands; UNECE Recommendation 16 status codes. Germany HGB §§ 504 and 605 were read from two matching reproductions and Denmark Søloven §§ 280 and 501 from one, because both official sites stayed unreachable.

**Still not verified on the official site:** the current consolidated edition of SMGS Annex 5 (osjd.org is script-rendered and two searches found no copy; 2015 edition used); Bulgaria KTK amendments after 2020; Russia КТМ Art. 408 (limitation period); Iranian national figures and the Amirabad ferry berth; the Ghana Shippers' Authority page (the Accra date is taken from UNCITRAL's own calendar instead).
