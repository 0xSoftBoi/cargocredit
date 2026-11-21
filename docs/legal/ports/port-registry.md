# Port and waterway registry — rail-sea legs (v3.0, 21 Nov 2026)

## 0. The pilot route: Ulaanbaatar → Zamyn-Üüd → Tianjin → Busan

**This is the route the site describes.** The sections after it cover Europe and the Caspian for later corridors and are not on the pilot route. Full analysis: `../pilot-1-ulaanbaatar-tianjin-busan.md`. Quotes: evidence file Part E.

| Point | State | UN/LOCODE (function · status · coordinates) | Gauge | Role | Regime from here | Carrier's cap | Time to sue | JWC |
|---|---|---|---|---|---|---|---|---|
| Ulaanbaatar | MN | MNULN · ---45--- · AI · — | 1520 | Origin station | SMGS, Ulaanbaatar Railway | Value of the goods (Art. 42) | 9 months; 2 for delay | Not listed |
| Zamyn-Üüd | MN | MNZUU · --3--6-- · RL · 4345N 11152E | 1520 | Border; gauge change | SMGS; +2 days (Art. 24 §3) | Same | Same | Not listed |
| Erenhot (Erlian) | CN | CNERC · -23----- · AS · 4338N 11158E | 1435 | Entry into China; quarantine certificate | SMGS; customs-supervised transit | Same | Same | Not listed |
| Tianjin Xingang | CN | CNTXG · 1------- · AS · 3859N 11742E | 1435 | Bonded tank terminal; end of rail, start of sea | Warehouse receipt, then sea contract | Sea: 666.67 / 2 units (Maritime Code Art. 57) | 1 year (Art. 284) | Not listed |
| Busan | KR | KRPUS · 1234567- · AF · 3508N 12903E | — | Discharge; LC pays | — | 666.67 / 2 units (Commercial Act Art. 797) | 1 year (Art. 814) | Not listed |

Three rules decide the security on this route. Goods under Chinese customs supervision cannot be pledged without customs permission (Customs Law Art. 37). A warehouse receipt pledge needs the word "质押" endorsed, the keeper's signature and delivery (Supreme People's Court interpretation, Art. 59). Chapter IV of the Chinese Maritime Code governs the sea leg whatever law the bill of lading chooses (Art. 295).

---

# Registry for later corridors (Europe and the Caspian)

**Purpose.** A modular profile of every port that appears in the two official rail-ferry lists (SMGS Annex 5 Section 2 and OTIF's CIM List of Maritime and Inland Waterway Services), the Russian and Iranian Caspian ports a route engine must be able to reject with a reason, and the containership pairings that matter for the pilot. Each entry carries its UN/LOCODE (official release 2025-1), says which contract regime applies across the water, what the state's sea-carriage treaty position is, what its national code caps liability at, whether the port is inside the Joint War Committee's listed area (computed from the circular's own coordinates), and which sanctions flags attach. Machine-readable version: `ports.json`. Verbatim sources: `../evidence/pilot-1-source-quotes.md` (Part A10 for UN/LOCODE, B14–B26 for the national codes added in versions 2.0 and 2.1).

**Read this first.** The single most useful fact for modularity is the regime of the water crossing:

| Regime of the crossing | What it means for the leg |
|---|---|
| **SMGS railway-ferry** (waterway listed in SMGS Annex 5 §2; wagons stay on rails) | No sea contract, no bill of lading. SMGS liability, limits and time bars continue; water-section delivery period is fixed in Annex 5 (Art. 24 §2), plus 2 days per transfer (Art. 24 §3). |
| **CIM-listed maritime service** (line in OTIF's COTIF Art. 24 list) | CIM continues across the sea (Art. 1 §4); the carrier gains the Art. 38 sea defences for loss during the sea passage only. |
| **Bilateral rail-ferry rules** (Russian Caspian ports → Aktau, 2007 CIS Rail Council Rules) | Wagons stay on rails; the Rules govern rail–shipowner–shipper relations and fall back to SMGS for everything else («Во всех остальных случаях применяются положения СМГС и ОП СМГС»). Not an Annex 5 waterway. |
| **Separate sea contract** (neither list, or containers lifted onto a vessel) | Hague-Visby or Hamburg by port, else national code; sea waybill common (no document of title); insurance and war-risk terms change at the quay. |

**How to read the UN/LOCODE column.** Code, then the function string from the release (position 1 = sea port, 2 = rail terminal, 3 = road terminal, 4 = airport, 5 = international mail centre, 6 = multimodal facility, B = border crossing, 0 = not officially functional), then the status code, then the coordinates the release gives (blank where the release has none). Status codes per UNECE Recommendation 16: AM approved by the UN/LOCODE maintenance team; RL recognized location (name confirmed against a gazetteer, trade relevance not confirmed); and the legacy codes AA approved by national government agency, AC by Customs, AF by national facilitation body, AI adopted by an international organization (IATA or ECLAC), AS by national standardization body. QQ is not defined on the Recommendation page and appears only on old unverified entries. The function and status fields describe the UN/LOCODE record, not the physical port: Kuryk, for example, is coded as a road terminal only, although its own site shows a ferry berth.

**How the JWC column was computed.** JWLA-034 (29 July 2026) encloses the Black Sea and Sea of Azov defined waters by a line from the Ukraine–Romania border at 45° 10.858'N, 29° 45.929'E through eight high-seas points to 43° 27.091'N, 31° 19.954'E, "and then east to the Russia-Georgia border at 43° 23.126'N, 40° 0.599'E". A port with UN/LOCODE coordinates is **inside** when it lies north of that line at its longitude and east of the western start; ports west of the start or south of the line are **outside**. Ports without release coordinates are placed from the description. Separately, "Russia" and "Iran" are named countries: all their ports and coastal waters to 12 nm are listed whatever the sea. The Caspian, Baltic and North Sea have no defined-waters entry.

---

## 1. Caspian Sea

| Port | State | UN/LOCODE (function · status · coordinates) | Gauge | Rail-ferry | Listed as | Counterparts (days) | Sea treaty of state | National cargo cap | JWC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| Aktau (Актау-Порт) | KZ | KZAAU · 12-4---- · AI · 4339N 05109E | 1520 | Yes (portaktau.kz "Ferry complex") | SMGS Annex 5 §2 | Alat (2), Turkmenbashi (3); Olya, Makhachkala (2007 Rules) | Hamburg (a. 2008) | Law 284-II Art. 104: 666.67 / 2 units; delay ≤ freight; 1-year bar (Art. 236) | Not listed | EAEU customs; Caspian "sea" status open (Aktau Convention Art. 1) |
| Kuryk | KZ | KZKUR · --3----- · RL · 4312N 05139E | 1520 | Yes (portkuryk.kz "Ferry berth") | Not in 2015 Annex 5 | Alat (commercial, <24 h) | Hamburg | as Aktau | Not listed | UN/LOCODE records road function only; check current OSJD notice before relying on an SMGS delivery period |
| Alat (Baku International Sea Trade Port) | AZ | AZALA · 1-3----- · AM · 3957N 04924E | 1520 | Yes | SMGS Annex 5 §2 | Aktau (2, ASCO), Turkmenbashi (1) | None | Code Art. 132.1: 666,67 / 2 hesablaşma vahidi; delay ≤ freight (132.2); 1-year bar (318.1) — **official e-qanun text read** | Not listed | OTIF member (CIM on part of network) and SMGS party |
| Turkmenbashi (Туркменбаши 1) | TM | TMKRW · 1234---- · AI · 4001N 05258E | 1520 | Yes | SMGS Annex 5 §2 | Alat (2), Aktau (3) | None | **Code 2008 Art. 158: 666,67 / 2 расчетные единицы; delay ≤ freight; 1-year bar (Art. 373)** (FAOLEX copy read) | Not listed | Not on the pilot routes |
| Olya (Оля, Astrakhan hub) | RU | RUOYA · 1-3----- · RL · 4547N 04732E | 1520 | Yes (handover station, 2007 Rules) | **2007 RU–KZ Rules**, not Annex 5 | Aktau | Hague-Visby via 1979 Protocol | КТМ РФ Art. 170: 666,67 / 2 SDR | **Listed** (named country) | Russian Railways is a listed entity (EU Annex XIII, UK, OFAC) |
| Makhachkala (Махачкала) | RU | RUMCX · 1234---- · AI · 4258N 04730E | 1520 | Yes (handover station, 2007 Rules) | **2007 RU–KZ Rules** | Aktau | as Olya | as Olya | **Listed** | as Olya |
| Astrakhan (Астрахань) | RU | RUASF · 1--4---- · AI · — | — | No (hub named in the Rules; rail handover is at Olya) | — | — | as Olya | as Olya | **Listed** | — |
| Bandar Amirabad (بندر امیرآباد) | IR | IRAMD · 123-56-- · RL · 3647N 05321E | 1435 | Not verified from any official list | None | — | **Original Hague Rules 1924 only** (a. 26.4.1966, in force 26.10.1966); no 1968/1979 Protocol, no Hamburg | Not compiled | **Listed** (Iran named country) | Iran sanctions regimes; **IRBAM "Amirabad" is a different place on the Persian Gulf** |
| Bandar-e Anzali (بندر انزلی) | IR | IRBAZ · 1------- · RL · 3728N 04928E | — | No | None | — | as Amirabad | Not compiled | **Listed** | as Amirabad |
| Nowshahr (نوشهر) | IR | IRNSH · 1------- · RL · — | — | No | None | — | as Amirabad | Not compiled | **Listed** | as Amirabad |

## 2. Black Sea and Sea of Marmara

| Port | State | UN/LOCODE | Gauge | Rail-ferry | Listed as | Counterparts (days) | Sea treaty of state | National cargo cap | JWC (computed) | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| Poti (Морской порт Поти) | GE | GEPTI · 1------- · QQ · — | 1520 | Yes; also container/Ro-Ro terminal (APM Terminals) | SMGS Annex 5 §2 | Varna (3–4), Chornomorsk (3–4), Kavkaz (2) | **Both** Hague-Visby (1968 Protocol, a. 20.2.1996) and Hamburg (a. 21.3.1996); no denunciation recorded | Maritime Code Art. 161: 666.67 / 2 SDR; **limitation 2 years for legal entities, 3 for natural persons (Art. 369)** | Outside (south of the line's eastern end at 43° 23.126'N) | Poti–Constanţa is not on either list: separate sea contract |
| Batumi (Батумский морской порт) | GE | GEBUS · 1--4---- · AI · — | 1520 | Yes | SMGS Annex 5 §2 | Varna (3–4), Chornomorsk (4), Kerch (3) | as Poti | as Poti | Outside (same reason) | Batumi–Burgas is commercial only |
| Varna (Варна Паромная / Порт Варна) | BG | BGVAR · 1--4---- · AI · — (also BGVAZ Varna-Zapad) | 1435 network; ferry complex takes 1520 wagons | Yes | SMGS Annex 5 §2; **CIM↔SMGS regime-change station** (§1.3) | Batumi (3), Poti (3), Kavkaz (2), Chornomorsk (1) | None | КТК Art. 177(1): **300 leva per unit** unless a treaty binding Bulgaria applies; 1-year bar (Art. 357) — confirmed in the consolidation to ДВ 108/2020 | Outside (west of 29° 45.929'E) | EU customs; the consignment note switches CIM↔SMGS here |
| Burgas | BG | BGBOJ · 1------- · AC · — | 1435 | No rail-ferry listing | — | Batumi (commercial ro-ro) | None | as Varna | Outside | Separate sea contract under Bulgarian law unless clause paramount |
| Constanţa | RO | ROCND · 1234-6-- · AI · 4411N 02839E | 1435 | CIM-listed ferry lines to Türkiye only | OTIF NOT-24046 | Samsun, Derince (CIM Art. 38 rules, since 1.7.2006) | Hamburg (a. 7.1.1982; Decret 343/1981 Art. 2); 1924 Convention ratified 1937, **denounced with effect 21.3.2003** | Hamburg: 835 / 2.5 SDR; 2-year bar | Outside (44.183°N 28.650°E, west of the boundary start) | No Georgia line listed: Poti/Batumi → Constanţa is a separate sea contract, Hamburg at both ends on paper |
| Samsun | TR | TRSSX · 1--4---- · AI · 4117N 03620E | 1435 | Yes (CIM-listed) | OTIF NOT-24051 | Constanţa | Hague 1924 only (a. 4.7.1955) | TTK Art. 1186: 666,67 / 2 ÖÇH; 1-year bar (Art. 1188) — **official mevzuat.gov.tr file read** | Outside (41.283°N; boundary at 43.413°N there) | TCDD / CFR Marfă service |
| Derince | TR | TRDRC · 1-3----- · QQ · — | 1435 | Yes (CIM-listed) | OTIF NOT-24051 | Constanţa | as Samsun | as Samsun | Outside (Marmara) | — |
| Kavkaz (Порт Кавказ) | RU | RUKZP · 123--6-- · RL · 4525N 03646E | 1520 | Yes | SMGS Annex 5 §2 | Varna (2–3), Poti (2), Krym (1) | Hague-Visby via 1979 Protocol (a. 29.4.1999) | КТМ РФ Art. 170: 666,67 / 2 SDR; delay ≤ freight | **Inside** (45.417°N; boundary 43.410°N) and named country | EU/UK/US sanctions exposure |
| Novorossiysk | RU | RUNVS · 123--6-- · RL · 4443N 03746E | — | No | — | — | as Kavkaz | as Kavkaz | **Inside** (44.717°N; boundary 43.403°N) and named | Novorossiysk Commercial Sea Port is in EU Reg. 833/2014 Annex XIII |
| Chornomorsk (Ильичевск-Паромная) | UA | UAILK · 123--6-- · AA · 4619N 03040E | 1520 | Yes | SMGS Annex 5 §2 | Varna (1–2), Poti (3–4), Batumi (4) | None | КТМУ Art. 181: 666,67 / 2 units; 1-year bar (Art. 388) | **Inside** (46.317°N; boundary 44.881°N at 30.667°E) | War; Ukrferry |
| Kerch / Krym ferry stations | UA (occupied) | UAKEH · 0------- · AA · 4521N 03629E | 1520 | Yes (2015 list) | SMGS Annex 5 §2 | Poti (3), Kavkaz (1) | — | — | **Inside** (45.350°N; boundary 43.412°N) | Crimea sanctions regime; UN/LOCODE function "0" (not officially functional); not usable |

## 3. North Sea and Baltic (Route A)

| Port | State | UN/LOCODE | Gauge | Listed as | Counterparts | Sea treaty of state | National cargo cap | JWC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| Harwich | UK | GBHRW · 1------- · AF · — | 1435 | OTIF NOT-24047 | Zeebrugge (Stena Line, since 1.7.2006) | Hague-Visby (COGSA 1971) | 666.67 / 2 SDR; 1 year | Not listed | UK customs |
| Zeebrugge | BE | BEZEE · 1-3----- · AI · 5120N 00312E | 1435 | OTIF NOT-24047 | Harwich | Hague-Visby (r. 6.9.1978) | Not compiled | Not listed | EU customs |
| Klaipėda (Draugystė-Paromas) | LT | LTKLJ · 12-4---- · AI · — | 1520 | OTIF NOT-24044; SMGS Annex 5 §1.3 regime-change station | Sassnitz/Mukran; Ust-Luga–Baltiysk–Sassnitz | Hague-Visby + SDR (a. 2.12.2003) | Not compiled | Not listed | EU customs; CIM↔SMGS switch |
| Sassnitz/Mukran | DE | DESAS · 123----- · AF · — (Mukran DEMUK) | 1435 + 1520 | OTIF NOT-24044, NOT-24049 | Klaipėda; Trelleborg | Hague-Visby (HGB) | **HGB § 504: 666,67 / 2 Rechnungseinheiten; § 605: 1 year** (two matching reproductions; official site unreachable) | Not listed | EU |
| Ust-Luga (Лужская), Baltiysk (Балтийск) | RU | RUULU · 123----- · RL · 5940N 02819E; RUBLT · 1------- · QQ · — | 1520 | OTIF NOT-24044 (LT chapter); SMGS Annex 5 §1.3 | Klaipėda, Sassnitz | Hague-Visby via 1979 Protocol | КТМ РФ Art. 170 | **Listed** (named country) | Sanctions exposure |
| Świnoujście | PL | PLSWI · 123----- · RL · 5354N 01415E | 1435 | OTIF NOT-24045 | Ystad | Hague-Visby + SDR (r. 1980/1984) | **Kodeks morski Art. 167 § 1: limit by reference to the 1924 Convention as amended by the 1968 and 1979 Protocols; Art. 108 § 2: 1 year for bill-of-lading claims** (original 2001 act read) | Not listed | EU |
| Ystad, Trelleborg, Malmö, Göteborg, Helsingborg, Stockholm Värtan | SE | SEYST, SETRG, SEMMA, SEGOT, SEHEL, SESTO (all status AA/AI; coordinates in JSON) | 1435 | OTIF NOT-24049 | Świnoujście; Sassnitz, Rostock; Lübeck; Frederikshavn; København; Mariehamn–Turku/Helsinki | Hague-Visby (r. 9.12.1974) | **Sjölag 13 kap. 30 §: 667 SDR per kolli / 2 SDR per kg; 1-year bar (19 kap. 1 §)** (riksdagen.se read) | Not listed | EU |
| Rostock, Lübeck/Travemünde | DE | DERSK · 12345--- · AF · 5405N 01208E; DELBC · 12345--- · AF · — (DETRV Travemünde) | 1435 | OTIF NOT-24049, NOT-24040 | Trelleborg; Malmö, Hanko, Helsinki, Turku | Hague-Visby | as Sassnitz | Not listed | EU |
| Frederikshavn, København | DK | DKFDH · 12------ · AF · —; DKCPH · 12345--- · AF · 5540N 01235E | 1435 | OTIF NOT-24039 | Göteborg; Helsingborg | Hague-Visby (r. 20.11.1975) | Søloven § 280: 667 / 2 SDR; delay 2.5 × freight; 1-year bar (§ 501) — one reproduction read; official site script-rendered | Not listed | EU |
| Turku, Helsinki, Hanko, Mariehamn | FI | FITKU · 1-34---- · AI · 6027N 02217E; FIHEL · 1-345--- · AS · 6010N 02456E; FIHKO · 1------- · AI · —; FIMHQ · 1--4---- · AI · 6006N 01957E | 1524 | OTIF NOT-24040 | Stockholm Värtan; Lübeck | Hague-Visby (r. 1.12.1984) | **Merilaki 13 luku 30 §: 667 SDR per kolli / 2 SDR per kg; 1-year bar (19 luku 1 §)** (Finlex open data read) | Not listed | EU (Åland fiscal territory for Mariehamn) |
| Rotterdam / Amsterdam (not on either list) | NL | — | 1435 | — | transhipment alternative | Hague-Visby + SDR | **BW 8:388: 666,67 rekeneenheden per collo / 2 per kg; 1-year bar (8:1711)** (wetten.overheid.nl read) | Not listed | Included for pricing a separate sea contract only |

Other CIM-listed lines for completeness: Marseille–Algiers (FRMRS–DZALG), Romanshorn–Friedrichshafen (CHRMH–DEFDH, Lake Constance), Tatvan–Van (TR, Lake Van; no UN/LOCODE match for Tatvan, Van = TRVAN), Sirkeci–Haydarpaşa (TRSIR–TRHAY, Bosphorus), Civitavecchia–Golfo Aranci (ITCVV–ITGAI, deleted 5.2.2015). Chapters exist for these 14 states only: DZ, BE, DK, FI, FR, IE, IT, LT, PL, RO, UK, SE, CH, TR.

## 4. Regime-change and gauge-change stations (SMGS Annex 5 §1.3)

Where the consignment note switches between CIM and SMGS and/or wagons change gauge (each transfer adds 2 days under SMGS Art. 24 §3): Варна Паромная (BG); Малашевиче / Brest, Кузница Белостоцкая / Bruzgi, Семянувка / Svisloch, Дорохуск / Yahodyn, Медыка / Mostyska II, Верхрата / Rava-Ruska, Хрубешув / Izov (PL/BY/UA); Šeštokai, Draugystė-Paromas (LT); Лужская, Балтийск (RU); Бранево / Mamonovo, Скандава / Zheleznodorozhny (PL/RU); Ungheni, Giurgiulești (MD/RO); Захонь / Chop, Eperjeske / Batevo (HU/UA); Čierna nad Tisou / Chop, Maťovce / Uzhhorod (SK/UA); Достык / Alashankou, Алтынколь / Khorgos (KZ/CN); Sarakhs, Etrek (TM/IR). Georgia–Türkiye (Akhalkalaki, Baku–Tbilisi–Kars) is not in the 2015 edition.

## 5. What is not in this registry, stated plainly

- Germany's HGB §§ 504 and 605 are read from two matching reproductions, not from the official site, which stayed unreachable in every round. Denmark's Søloven §§ 280 and 501 are read from a single reproduction because the official site is script-only.
- Iran: no national-law figures. Whether Amirabad has a working rail-ferry berth is not confirmed by any official list.
- Russia's limitation period for sea cargo claims (КТМ Art. 408) was not read; Belgium's and Lithuania's national codes are not compiled.
- Bulgaria's Code is confirmed to the end of 2020; amendments after that are not excluded.
- The current (post-2015) edition of SMGS Annex 5; Kuryk and the Baku–Tbilisi–Kars gauge change post-date it. The 2007 Russia–Kazakhstan Rules were read from a reproduction, not the CIS Council's publication.
- Several registry ports have no coordinates in the release (every port marked "—" above, including Poti, Batumi, Varna, Burgas and Derince), so their war-risk placement rests on the boundary description, not on a computation.
- Port-level facts beyond the official lists (berth gauge, terminal operator) are taken from each port's own site only where stated; none from third parties.

## 6. Time bars by forum (new in v2.1)

The limit figures converge on Hague-Visby almost everywhere, but the time to sue does not. Diarise to the shortest period any forum on the leg could apply.

| Period | Where | Source read |
|---|---|---|
| 9 months (2 months for delay) | Any crossing that stays under SMGS | SMGS Art. 48 |
| 1 year | CIM crossings; KZ, AZ, TM, TR, BG, UA, PL (bill-of-lading claims), DE, DK, SE, FI, NL, UK | CIM Art. 48; national articles listed in `ports.json` |
| 2 years | Hamburg by treaty (RO); Georgia for legal entities (3 years for natural persons) | Hamburg Art. 20; Maritime Code of Georgia Art. 369(1) |
| Not read | Russia (КТМ Art. 408), Iran, Belgium, Lithuania | — |

Georgia is the outlier that matters for the pilot: its Code gives a legal entity two years, which matches Hamburg and is double the Hague-Visby year that its own limit figures follow. A Hague-Visby clause paramount on a Poti or Batumi sea leg therefore shortens the time to sue as well as lowering the limit.
