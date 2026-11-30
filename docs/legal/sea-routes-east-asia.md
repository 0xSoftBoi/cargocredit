# Sea routes for the corridors: China, Korea, Japan, Taiwan, Hong Kong and Southeast Asia

**Status:** research memo v1.3, 30 November 2026 (v1.0 was 29 November; v1.1 earlier the same day). v1.2 adds the Korean, Japanese and Taiwanese quarantine notices in force and official Philippine and Thai texts (evidence Part H). v1.3 records the pilot cargo as solidified tallow pellets, bulk in lined dry containers. Not legal advice. Every figure is quoted verbatim in `evidence/pilot-1-source-quotes.md`, Parts F and G. The lane data is `ports/sea-lanes.json`, generated from `ports/ports.json` by `ports/sea-lanes.mjs`.

**Scope.** The site's corridors end at sea in three ways:
- **Rail to a Chinese port, then ship abroad.** Mongolian and Central Asian cargo goes this way. The pilot ships tallow from Tianjin to Busan for a Hong Kong trader.
- **Chinese coastal shipping.** Mongolian coal and ore sold to Chinese offtakers often finishes by coastal ship from a northern port to the south.
- **Other markets.** The research names Korea, Japan, Vietnam, Malaysia and Indonesia as markets, with Singapore law for the SPV.

This memo covers every sea lane those imply. Land routes come later.

**What changed in v1.1.**
- Every item v1.0 listed as not verified was re-read from official texts.
- Indonesia, the Philippines and Thailand were added.
- Customs and tallow quarantine at each destination were added.
- The lane network was rebuilt clear of land and checked against NGA Pub. 151.

| | Count |
|---|---|
| States with a sea-carriage profile | 12 (mainland China, Hong Kong, Korea, Japan, Taiwan, Vietnam, Singapore, Malaysia, Indonesia, the Philippines, Thailand, Russia) |
| Ports, each with its UN/LOCODE | 46 |
| Lanes composed | 727: 95 clear, 449 caution, 183 rejected |
| Distances checked against NGA Pub. 151 | 28 pairs. Median +4.8%; 22 within ±7%. The pilot lane is 706 nm against Pub. 151's 702 |

---

## 0. Bottom line

1. **Tallow needs veterinary clearance almost everywhere it lands. At Busan it needs a case-by-case decision.**
   - **Korea.** Untreated animal fat is a designated quarantine article. The processing notice in force (고시 제2023-42호) exempts beef tallow only when it is sterilised and sealed in airtight containers, and lists HS 1502.10 as a BSE-related item. Mongolia and China are not ban regions, but Korea has no import health conditions for tallow. Under the ban notice (고시 제2026-106호 Art. 3③) such an article "cannot be imported" unless it carries an export certificate and the head of the quarantine agency finds no risk. Ask for that finding before the pilot ships. The pilot cargo is solidified tallow pellets, which store at room temperature. That supports the notice's heat-treatment route for BSE-related items from non-BSE countries (Art. 3③, wet heat 121℃ for 15–20 minutes or equivalent) if the rendering records prove the heat. Mongolia is not on Korea's BSE list.
   - **Japan.** Rendered tallow heated to 100℃ for an hour, or an equivalent, is outside the quarantine articles (8動検第252号). It still needs an application every shipment and an export certificate of insoluble impurities of 0.15% or less.
   - **Taiwan.** Rendered tallow (1502.10) is not on the quarantine list; only unrendered fat (1502.90) is.
   - **Vietnam and Indonesia.** Quarantine, with an origin certificate.
   - **Singapore, Malaysia, the Philippines and Thailand.** A permit or licence. Singapore and Thailand require it even for cargo in transit.
   - **Hong Kong.** No instrument names it.
2. **Customs never blocks a pledge; it controls removal.**
   - No destination read bars the transfer or pledge of goods in bond.
   - Korea and Japan expressly contemplate a pledgee of goods in a bonded area (관세법 Art. 208(3); 関税法 Arts. 80-2, 85).
   - Malaysia and Singapore treat the holder of a customs-warehouse deposit receipt as owner.
   - The lender's risk is the customs sale of goods left past the storage period, which overrides the pledge. Korea allows up to one year plus up to one; Japan two years; Vietnam 12 months, 24 from March 2027.
3. **Carrier caps converge at 666.67 SDR per package or 2 SDR per kilogram, with four exceptions, and every state gives one year to sue.**
   - Singapore: S$1,563.65 per package or S$4.69 per kg, fixed by the only order under its Act (G.N. No. S 172/1982).
   - Thailand: 10,000 baht per unit or 30 baht per kg.
   - The Philippines: US$500 per package with no weight alternative. Bulk pellets in five lined containers could be capped at US$2,500, so declare value on the bill.
   - Indonesia: no statutory cap at all. A carrier may stipulate one as low as 600 rupiah (KUHD Art. 470). On an Indonesian lane, write a declared value or a contractual limit into the bill.
4. **Any lane touching mainland China runs under Chinese law.** Chapter IV of the 2025 Maritime Code applies whatever law the bill chooses (Art. 295).
5. **The electronic bill of lading is where lanes really differ.**
   - Title moves electronically by statute only in mainland China and Singapore.
   - Korea recognises an electronic bill only through a designated registry (Art. 862).
   - Japan's law passed the Diet unanimously on 25 November 2026. It is not yet promulgated and comes into force within a year of promulgation.
   - Hong Kong published a Model Law bill on 6 November 2026. It is before LegCo and applies only where all parties consent.
   - Malaysia extends the carriage Rules to electronic documents (Article IA) but gives them no title effect.
   - The Philippines lets rights in goods pass by a unique data message (RA 8792 s. 26).
   - Taiwan, Vietnam and Indonesia have only general e-document equivalence. Thailand was not researched.
   - The site's 80% eBL gate is solid only where cargo is delivered in mainland China or Singapore.
6. **For Busan, Korean law governs title to the cargo while it is at sea.** Rights in goods in transit follow the law of the destination country (국제사법 Art. 36). A security right over a bill of lading follows the law governing the right it represents (Art. 37). The lender's pledge over the tallow on the Tianjin–Busan leg should be checked against Korean property law, not only Chinese law.
7. **Chinese coastal shipping is still the strongest sea leg for a lender.**
   - It is domestic carriage under Chapter IV (Art. 43).
   - The carrier has no navigation-fault or fire defence (Art. 52).
   - An electronic bill works at both ends.
   - Only Chinese-flag ships may carry without approval (Art. 5).
8. **Exit ports are fixed by treaty for two landlocked states.**
   - Mongolian transit cargo uses the open ports of Liaoning, Hebei and Tianjin (2014 agreement, Art. 2(1)(2)).
   - Kazakh transit cargo has Lianyungang under the China–Kazakhstan agreement of 11 September 1995. That agreement is in force from signature with no fixed term, applies both states' laws (Art. 2), and says Chinese ships are to carry half of it (Art. 5).
9. **Russian Far East ports are out.** Russia is a JWLA-034 named country and sanctions-exposed. JWLA-034 lists no other East or Southeast Asian waters.

---

## 1. State by state

| State | Treaty position | Statute and scope | Carrier's cap | Time to sue | Electronic bill as title | Tallow on landing |
|---|---|---|---|---|---|---|
| **Mainland China** | None (Hague and Visby apply to Hong Kong and Macao only) | Maritime Code 2025, Chapter IV: mandatory from or to China (Art. 295); domestic carriage too (Art. 43) | 666.67 / 2 SDR (Art. 57) | 1 year (Art. 284) | **Yes** (Arts. 82–87) | Origin only in this layer |
| **Hong Kong** | Hague and Hague-Visby from 1 Jul 1997 | Cap. 462: force of law; applies to shipments from Hong Kong (s. 3) | 666.67 / 2 units of account | 1 year | **Bill pending** (gazetted 6 Nov 2026; Bills Committee from 20 Nov; consent-based) | No instrument names it |
| **Korea** | None | Commercial Act Part V when Korean law governs; party choice (국제사법 Art. 45) | 666.67 / 2 계산단위 (Art. 797) | 1 year (Art. 814) | **Registry only** (Art. 862) | **Case-by-case approval**: quarantine article, BSE-related item, no import health conditions |
| **Japan** | Hague-Visby with SDR | International Carriage of Goods by Sea Act (Art. 1) | 666.67 / 2 SDR, delay too (Art. 9) | 1 year (Commercial Code Art. 585) | **Enacted 25 Nov 2026, not in force** | Exempt if heated 100℃ / 1 h or equivalent; application every shipment; impurities ≤ 0.15% |
| **Taiwan** | None | Maritime Act; applies where it protects a Taiwanese party better (Art. 77) | 666.67 / 2 SDR (Art. 70) | 1 year (Art. 56) | General e-document law only | Rendered tallow (1502.10) not on the quarantine list |
| **Vietnam** | None | Maritime Code 2015 | 666.67 / 2 SDR (Art. 152(1)); a container is one package unless the packages are listed (Art. 152(2)) | 1 year (Art. 169) | General e-document law only | **Quarantine article** (Circular 01/2026 lists "mỡ") |
| **Singapore** | Hague-Visby; SDR Protocol signed only | 1972 Act: force of law; applies to shipments from Singapore (s. 3) | **S$1,563.65 / S$4.69 per kg** (1982 order) | 1 year | **Yes** (ETA Part 2A) | **Permit**, even in transit |
| **Malaysia** | None by treaty | Act 527 with Hague-Visby and SDR since 15 Jul 2021; Peninsular only (s. 1(2)) | 666.67 / 2 SDR (Art. IV r. 5) | 1 year (Art. III r. 6) | Rules extend to e-documents; no title effect | **Permit** (MAQIS Act s. 11) |
| **Indonesia** | None | Commercial Code Arts. 466–517d: all carriage from Indonesian ports (Art. 517c) | **No statutory cap**; stipulated cap ≥ 600 rupiah (Art. 470) | 1 year (Art. 487) | General e-document law only | **Quarantine**: origin health certificate (UU 21/2019 Art. 33) |
| **Philippines** | Visby and Hamburg signed only | US COGSA via Commonwealth Act 65 (foreign trade); Civil Code applies the destination's law (Art. 1753) | **US$500 per package**, no weight alternative | 1 year (COGSA s. 3(6)) | Unique data message with a reliable method (RA 8792 s. 26) | **Permit**: BAI import clearance (DA DC 14 s. 2025) |
| **Thailand** | None | COGSA B.E. 2534; overrides a foreign-law clause if a party is Thai (s. 4) | **10,000 / 30 baht** (s. 58) | 1 year (s. 46) | **Bill pending** (Model Law draft, hearing May–Jun 2026) | **Licence**, even in transit (Animal Epidemics Act s. 31) |
| **Russia** | Hague-Visby with SDR | Rejected for the pilot | 666.67 / 2 SDR | Not read | Not researched | Not read |

---

## 2. Lane families

Days are at 13 knots with no port time. Where NGA Pub. 151 lists the pair, its distance is used; otherwise the network figure is used. The network figure runs a median 4.8% over Pub. 151 where it can be checked.

| Lane | Distance | Days | Status | What decides it |
|---|---|---|---|---|
| Tianjin → Busan (the pilot) | 702 nm (Pub. 151, via Dagu) | 2.3 | Caution | Chinese law at sea. Delivery at Busan needs the Korean registry or paper. Tallow import needs the Korean quarantine agency's case-by-case finding |
| Caofeidian → Guangzhou (coastal coal) | 1,530 nm (network) | 4.9 | Clear | Domestic carriage; Chinese-flag ship only |
| Qinhuangdao → Xiamen (coastal coal) | 1,114 nm (Pub. 151) | 3.6 | Clear | As above |
| Dalian → Incheon | 290 nm (Pub. 151) | 0.9 | Caution | Korean eBL delivery and quarantine |
| Jinzhou → Kobe | 1,070 nm (network) | 3.4 | Caution | Japan's eBL law not yet in force; quarantine |
| Tianjin → Yokohama | 1,394 nm (Pub. 151, via Dagu) | 4.5 | Caution | As above |
| Tianjin → Kaohsiung | 1,306 nm (network) | 4.2 | Caution | Taiwan Art. 77; no eBL title rule |
| Lianyungang → Hai Phong | 1,603 nm (network) | 5.1 | Caution | Outside the Mongolian-transit provinces (Kazakh transit port). Vietnam: container counts as one package; quarantine |
| Tianjin → Singapore | 2,770 nm (Pub. 151, via Dagu) | 8.9 | Clear (permit) | eBL works at both ends; tallow needs a permit even in transit |
| Qingdao → Port Klang | 2,686 nm (Pub. 151, via Singapore) | 8.6 | Caution | No eBL title rule in Malaysia; MAQIS permit |
| Hong Kong → Busan | 1,144 nm (Pub. 151) | 3.7 | Caution | Cap. 462 from Hong Kong; Korean eBL delivery and quarantine |
| Tianjin → Jakarta | 3,088 nm (Pub. 151, via Dagu) | 9.9 | Caution | No statutory cap in Indonesia; no eBL title rule; origin health certificate |
| Hong Kong → Manila | 631 nm (Pub. 151) | 2.0 | Caution | US$500 package cap; unique-message eBL rule; BAI import clearance |
| Qingdao → Laem Chabang | 2,603 nm (network) | 8.3 | Caution | Thai Act overrides foreign-law clauses with a Thai party; eBL law still a draft; livestock licence |
| Vostochny → Busan | 508 nm (Pub. 151, Nakhodka) | 1.6 | Rejected | Russia: named country and sanctions |

`sea-lanes.json` holds all 727 lanes. A flag marked `~` is a clearance or permit to obtain; `!` is critical.

---

## 3. What this means for the site's gates

| Gate | Lanes where it holds | Lanes where it needs work |
|---|---|---|
| eBL → 80% | Delivery in mainland China or Singapore | Korea: designated registry or paper at discharge. Japan: paper until the Act is in force. Hong Kong: until the bill passes, and then only with every party's consent. Malaysia, Taiwan, Vietnam, Indonesia: no title rule. Philippines: unique-message rule, untested for a lender. Thailand: Model Law draft only |
| Release of cargo to the buyer | Hong Kong; Taiwan for rendered tallow | Korea: obtain the quarantine agency's finding before advancing. Japan: per-shipment application and impurity certificate. Elsewhere: make the veterinary certificate or permit a condition of release and of the borrowing base |
| Security over goods in bond | All destinations read: no bar on pledge | Track the storage period. A customs sale after it lapses overrides the pledge |
| Port choice for Mongolian cargo | Liaoning, Hebei and Tianjin ports | Shandong, Jiangsu and southern ports: ordinary SMGS route only |
| Sea-leg cover | Every lane except Russia | Russian Far East: reject |
| Limits in the cargo-loss model | 666.67 / 2 SDR in eight states | Singapore S$; Thailand baht; Philippines US$500 per package; Indonesia uncapped, so declare value in the bill |

---

## 4. Not verified, stated plainly

The full table is in the evidence file, Part H8. The items that matter for the pilot:

- **Korea** has no import health conditions for tallow that a title search could find. How the quarantine agency handles a case-by-case request for Mongolian tallow is unknown until someone asks.
- **Japan's** promulgation date, law number and commencement order are not yet issued.
- **Thailand's** Carriage of Goods by Sea Act is now read from the Royal Gazette's own scan (Vol. 108, Part 203, 22 Nov 1991). Whether it has been amended rests on a title search of a third-party Gazette catalogue, which found no amending act.
- **Malaysia's** Sabah and Sarawak regime is traced to Sarawak G.N.S. 240/1960, whose text was not found online.
- **Vietnam:** the only later amendment, the Law on Planning 112/2025 (in force 1 March 2026), touches port-planning articles, not Arts. 152 or 169. Laws voted on 20–21 November 2026 are not yet published. The draft Maritime and Waterway Code was discussed, not passed.
- **Distances** use the 2001 edition of Pub. 151.
