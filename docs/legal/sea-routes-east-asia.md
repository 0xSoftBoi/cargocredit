# Sea routes for the corridors: China, Korea, Japan, Taiwan, Hong Kong and Southeast Asia

**Status:** research memo v1.0, 29 November 2026. Not legal advice. Every figure is quoted verbatim in `evidence/pilot-1-source-quotes.md`, Part F. The lane data is `ports/sea-lanes.json`, generated from `ports/ports.json` by `ports/sea-lanes.mjs`.

**Scope.** The site's corridors end at sea in three ways. Mongolian and Central Asian cargo is railed to a Chinese port and shipped abroad: the pilot ships tallow from Tianjin to Busan for a Hong Kong trader. Mongolian coal and ore sold to Chinese offtakers often finishes by coastal ship from a northern port to the south. And the research names Korea, Japan, Vietnam, Malaysia and Indonesia as markets, with Singapore law for the SPV. This memo covers every sea lane those imply. Land routes come later.

| | Count |
|---|---|
| States with a sea-carriage profile | 9 (mainland China, Hong Kong, Korea, Japan, Taiwan, Vietnam, Singapore, Malaysia, Russia) |
| Ports, each with its UN/LOCODE | 38 |
| Lanes composed | 601: 95 clear, 341 caution, 165 rejected |

Indonesia, the Philippines and Thailand are not covered.

---

## 0. Bottom line

1. **The carrier's cap and the time to sue are almost the same everywhere.** Mainland China, Hong Kong, Korea, Japan, Taiwan, Vietnam and (by inference) Malaysia all cap the carrier at 666.67 SDR per package or 2 SDR per kilogram, and all give one year to sue. On the 100-tonne pilot the weight limit is about 199,200 SDR, above the cargo's value. Sea law is not where these lanes differ in money.
2. **Singapore is the exception, and it is easy to get wrong.** Its 1972 Act states the limit as "10,000 francs per package or unit or 30 francs per kilo", because Singapore never ratified the 1979 SDR Protocol. The minister fixes the equivalent by gazette order (s. 3(8)); that order was not found. Do not price a Singapore shipment at 666.67 SDR.
3. **Any lane touching mainland China runs under Chinese law.** Chapter IV of the 2025 Maritime Code applies to any international carriage whose port of loading or discharge is in mainland China, whatever law the bill chooses (Art. 295).
4. **The electronic bill of lading is where lanes really differ.** Title moves electronically by statute only in mainland China (Maritime Code Arts. 82–87) and Singapore (Electronic Transactions Act Part 2A). Korea recognises an electronic bill only through a registry the Minister of Justice designates (Commercial Act Art. 862). Japan's law is still a bill: the cabinet approved it on 23 October 2026, and the official Commercial Code still shows the target articles as deleted. Hong Kong has no statute on control of an electronic document of title. Taiwan, Vietnam and Malaysia were not researched. The site's 80% gate on the eBL is therefore solid only where the cargo is delivered in mainland China or Singapore.
5. **Chinese coastal shipping is the strongest sea leg for a lender.** For Mongolian coal railed to Caofeidian or Qinhuangdao and shipped to Guangzhou or Xiamen, Chapter IV now applies to carriage between Chinese ports (Art. 43). The carrier loses the navigation-fault and fire defences on a domestic voyage (Art. 52). It must keep the ship seaworthy throughout the voyage, not only at sailing (Art. 48). An electronic bill works at both ends. The trade-off is cabotage: only a Chinese-flag ship may carry without Ministry approval (Art. 5).
6. **Mongolian transit cargo has designated exit ports.** The China–Mongolia agreement of 21 August 2014 designates "the open ports of North-East China (Liaoning) and North China (Hebei, Tianjin)" (Art. 2(1)(2)). That covers Tianjin, Caofeidian, Tangshan, Qinhuangdao, Huanghua, Dalian, Yingkou, Jinzhou and Dandong. Qingdao, Rizhao, Lianyungang and the southern ports are usable only under Art. 2(1)(3), the ordinary SMGS route.
7. **Russian Far East ports are out.** Vostochny, Vladivostok and Zarubino are in a JWLA-034 named country and sanctions-exposed. JWLA-034 lists no other East or Southeast Asian waters, so war cover is standard on every other lane.
8. **Korea is now verified from the official site.** The current Commercial Act on law.go.kr, in force from 10 September 2026, gives the same Articles 797, 814 and 862 as the reproductions read earlier.

---

## 1. State by state

| State | Treaty position | Statute and scope | Carrier's cap | Time to sue | Electronic bill as title |
|---|---|---|---|---|---|
| **Mainland China** | None (Hague and Visby apply to Hong Kong and Macao only) | Maritime Code 2025, Chapter IV. Mandatory for international carriage from or to China (Art. 295); governs domestic carriage too (Art. 43) | 666.67 / 2 SDR (Art. 57) | 1 year (Art. 284) | **Yes** (Arts. 82–87; Provisions in force 1 Sep 2026) |
| **Hong Kong** | Hague and Hague-Visby from 1 Jul 1997 | Cap. 462: Rules have force of law, and apply where the port of shipment is in Hong Kong (s. 3) | 666.67 / 2 units of account (Sch. Art. IV r. 5(a)) | 1 year (Art. III r. 6) | **No statute.** Cap. 553 excludes negotiable instruments, not bills of lading; no rule on control |
| **Korea** | None | Commercial Act Part V, when Korean law governs | 666.67 / 2 계산단위 (Art. 797) | 1 year, extendable (Art. 814) | **Registry only** (Art. 862) |
| **Japan** | Hague-Visby with SDR (in force 1 Jun 1993) | International Carriage of Goods by Sea Act: carriage where loading or discharge is outside Japan (Art. 1) | 666.67 / 2 SDR, covering delay too (Art. 9) | 1 year (Commercial Code Art. 585, applied by Art. 15) | **Bill only.** Cabinet approved 23 Oct 2026; new Arts. 771–780; in force within a year of promulgation |
| **Taiwan** | None | Maritime Act. Where Taiwan is the port of loading or discharge, it applies if it protects a Taiwanese party better (Art. 77) | 666.67 / 2 SDR (Art. 70) | 1 year (Art. 56) | Not researched |
| **Vietnam** | None | Maritime Code 2015, in force 1 Jul 2017 | 666.67 / 2 SDR (Art. 152) | 1 year (Art. 169) | Not researched |
| **Singapore** | Hague-Visby (in force 23 Jun 1977); SDR Protocol signed only | Carriage of Goods by Sea Act 1972: force of law, and applies where the port of shipment is in Singapore (s. 3) | **10,000 francs / 30 francs per kg**; equivalent fixed by order (s. 3(8)), not found | 1 year (Art. III r. 6) | **Yes** (ETA Part 2A, 2021) |
| **Malaysia** | None by treaty | COGSA 1950 with Hague-Visby and SDR since 15 Jul 2021 (Peninsular only); Sabah and Sarawak keep the Hague Rules | 666.67 / 2 SDR (inferred) | 1 year (inferred) | Not researched |
| **Russia** | Hague-Visby with SDR | Rejected for the pilot | 666.67 / 2 SDR (Art. 170) | Not read | Not researched |

---

## 2. Lane families

Distances are great-circle sums over the schematic network in `ports.json` and understate real sailings. Days are at 13 knots, with no port time.

| Lane | Distance | Days | Status | What decides it |
|---|---|---|---|---|
| Tianjin → Busan (the pilot) | 779 nm | 2.5 | Caution | Chinese law at sea; eBL title good at Tianjin, delivery at Busan needs the Korean registry or paper |
| Caofeidian → Guangzhou (coastal coal) | 1,572 nm | 5.0 | Clear | Domestic carriage: no navigation-fault or fire defence; Chinese-flag ship only |
| Qinhuangdao → Xiamen (coastal coal) | 1,190 nm | 3.8 | Clear | As above |
| Dalian → Incheon | 277 nm | 0.9 | Caution | Shortest export lane; Korean eBL delivery |
| Jinzhou → Kobe | 1,103 nm | 3.5 | Caution | Japan's eBL law not yet in force |
| Tianjin → Yokohama | 1,404 nm | 4.5 | Caution | As above |
| Tianjin → Kaohsiung | 1,349 nm | 4.3 | Caution | Taiwan Art. 77 may override the chosen law; eBL not researched |
| Lianyungang → Hai Phong | 1,842 nm | 5.9 | Caution | Outside the Mongolian-transit provinces; Vietnam's eBL law not researched |
| Tianjin → Singapore | 2,862 nm | 9.2 | Clear | eBL works at both ends; Singapore's limit is in francs |
| Qingdao → Port Klang | 2,825 nm | 9.1 | Caution | Outside the Mongolian-transit provinces; Malaysia figures inferred |
| Hong Kong → Busan | 1,234 nm | 4.0 | Caution | Cap. 462 applies from Hong Kong; no Hong Kong eBL statute |
| Vostochny → Busan | 617 nm | 2.0 | Rejected | Russia: named country and sanctions |

`sea-lanes.json` holds all 601 lanes in the same form.

---

## 3. What this means for the site's gates

| Gate | Lanes where it holds | Lanes where it needs work |
|---|---|---|
| eBL → 80% | Delivery in mainland China (coastal coal) or Singapore | Delivery in Korea: issue through the designated registry or switch to paper for discharge. Japan: paper until the bill is law. Hong Kong: no statutory basis for control. Taiwan, Vietnam, Malaysia: unresearched |
| Port choice for Mongolian cargo | Liaoning, Hebei and Tianjin ports | Shandong, Jiangsu and southern ports: confirm the ordinary SMGS route works for the cargo before the borrowing base relies on it |
| Sea-leg cover | Every lane except Russia: no JWLA-034 listed waters | Russian Far East: reject |
| Limits in the cargo-loss model | 666.67 / 2 SDR almost everywhere | Singapore: francs, equivalent not found. Malaysia: figures inferred |

---

## 4. Not verified, stated plainly

- **Singapore's franc equivalent.** The ministerial order under s. 3(8) was not found, so the money value of the limit is unknown.
- **Malaysia** was read only through law-firm notes and Bernama, not from the gazette (Act A1613, P.U.(A) 305/2021).
- **Vietnam's** official signed code is a scan without a text layer; Articles 152 and 169 come from a reproduction, and the 2025 consolidated text was not compared.
- **Japan's** bill status after 23 October 2026 (passage, promulgation, commencement order) was not found on the Diet's site.
- **Electronic bills in Taiwan, Vietnam and Malaysia** were not researched. Korean conflict-of-laws rules on a bill choosing another law were not researched.
- **Customs and import rules** at every destination were not researched, and neither was quarantine for animal products outside China.
- **Kazakh cargo through Lianyungang** may have its own basis under China–Kazakhstan arrangements; not researched.
- **Indonesia, the Philippines and Thailand** are not covered.
- **Distances and days** are schematic.
