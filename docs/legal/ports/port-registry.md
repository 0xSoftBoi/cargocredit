# Port and waterway registry — rail-sea legs (v2.0, 21 Nov 2026)

**Purpose.** A modular profile of every port that appears in the two official rail-ferry lists (SMGS Annex 5 Section 2 and OTIF's CIM List of Maritime and Inland Waterway Services), the Russian and Iranian Caspian ports a route engine must be able to reject with a reason, and the containership pairings that matter for the pilot. Each entry carries its UN/LOCODE (official release 2025-1), says which contract regime applies across the water, what the state's sea-carriage treaty position is, what its national code caps liability at, whether the port is inside the Joint War Committee's listed area (computed from the circular's own coordinates), and which sanctions flags attach. Machine-readable version: `ports.json`. Verbatim sources: `../evidence/pilot-1-source-quotes.md` (Part A10 for UN/LOCODE, B14–B20 for the national codes added in this version).

**Read this first.** The single most useful fact for modularity is the regime of the water crossing:

| Regime of the crossing | What it means for the leg |
|---|---|
| **SMGS railway-ferry** (waterway listed in SMGS Annex 5 §2; wagons stay on rails) | No sea contract, no bill of lading. SMGS liability, limits and time bars continue; water-section delivery period is fixed in Annex 5 (Art. 24 §2), plus 2 days per transfer (Art. 24 §3). |
| **CIM-listed maritime service** (line in OTIF's COTIF Art. 24 list) | CIM continues across the sea (Art. 1 §4); the carrier gains the Art. 38 sea defences for loss during the sea passage only. |
| **Bilateral rail-ferry rules** (Russian Caspian ports → Aktau, 2007 CIS Rail Council Rules) | Wagons stay on rails; the Rules govern rail–shipowner–shipper relations and fall back to SMGS for everything else («Во всех остальных случаях применяются положения СМГС и ОП СМГС»). Not an Annex 5 waterway. |
| **Separate sea contract** (neither list, or containers lifted onto a vessel) | Hague-Visby or Hamburg by port, else national code; sea waybill common (no document of title); insurance and war-risk terms change at the quay. |

**How to read the UN/LOCODE column.** Code, then the function string from the release (position 1 = sea port, 2 = rail terminal, 3 = road terminal, 4 = airport, 5 = international mail centre, 6 = multimodal facility, B = border crossing, 0 = not officially functional), then the status code as printed in the release, then the coordinates the release gives (blank where the release has none). The function and status fields describe the UN/LOCODE record, not the physical port: Kuryk, for example, is coded as a road terminal only, although its own site shows a ferry berth.

**How the JWC column was computed.** JWLA-034 (29 July 2026) encloses the Black Sea and Sea of Azov defined waters by a line from the Ukraine–Romania border at 45° 10.858'N, 29° 45.929'E through eight high-seas points to 43° 27.091'N, 31° 19.954'E, "and then east to the Russia-Georgia border at 43° 23.126'N, 40° 0.599'E". A port with UN/LOCODE coordinates is **inside** when it lies north of that line at its longitude and east of the western start; ports west of the start or south of the line are **outside**. Ports without release coordinates are placed from the description. Separately, "Russia" and "Iran" are named countries: all their ports and coastal waters to 12 nm are listed whatever the sea. The Caspian, Baltic and North Sea have no defined-waters entry.

---

## 1. Caspian Sea

| Port | State | UN/LOCODE (function · status · coordinates) | Gauge | Rail-ferry | Listed as | Counterparts (days) | Sea treaty of state | National cargo cap | JWC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| Aktau (Актау-Порт) | KZ | KZAAU · 12-4---- · AI · 4339N 05109E | 1520 | Yes (portaktau.kz "Ferry complex") | SMGS Annex 5 §2 | Alat (2), Turkmenbashi (3); Olya, Makhachkala (2007 Rules) | Hamburg (a. 2008) | Law 284-II Art. 104: 666.67 / 2 units; delay ≤ freight; 1-year bar (Art. 236) | Not listed | EAEU customs; Caspian "sea" status open (Aktau Convention Art. 1) |
| Kuryk | KZ | KZKUR · --3----- · RL · 4312N 05139E | 1520 | Yes (portkuryk.kz "Ferry berth") | Not in 2015 Annex 5 | Alat (commercial, <24 h) | Hamburg | as Aktau | Not listed | UN/LOCODE records road function only; check current OSJD notice before relying on an SMGS delivery period |
| Alat (Baku International Sea Trade Port) | AZ | AZALA · 1-3----- · AM · 3957N 04924E | 1520 | Yes | SMGS Annex 5 §2 | Aktau (2, ASCO), Turkmenbashi (1) | None | Code Art. 132.1: 666,67 / 2 hesablaşma vahidi; delay ≤ freight (132.2) — **official e-qanun text read** | Not listed | OTIF member (CIM on part of network) and SMGS party |
| Turkmenbashi (Туркменбаши 1) | TM | TMKRW · 1234---- · AI · 4001N 05258E | 1520 | Yes | SMGS Annex 5 §2 | Alat (2), Aktau (3) | None | **Code 2008 Art. 158: 666,67 / 2 расчетные единицы; delay ≤ freight** (FAOLEX copy read) | Not listed | Not on the pilot routes |
| Olya (Оля, Astrakhan hub) | RU | RUOYA · 1-3----- · RL · 4547N 04732E | 1520 | Yes (handover station, 2007 Rules) | **2007 RU–KZ Rules**, not Annex 5 | Aktau | Hague-Visby via 1979 Protocol | КТМ РФ Art. 170: 666,67 / 2 SDR | **Listed** (named country) | Russian Railways is a listed entity (EU Annex XIII, UK, OFAC) |
| Makhachkala (Махачкала) | RU | RUMCX · 1234---- · AI · 4258N 04730E | 1520 | Yes (handover station, 2007 Rules) | **2007 RU–KZ Rules** | Aktau | as Olya | as Olya | **Listed** | as Olya |
| Astrakhan (Астрахань) | RU | RUASF · 1--4---- · AI · — | — | No (hub named in the Rules; rail handover is at Olya) | — | — | as Olya | as Olya | **Listed** | — |
| Bandar Amirabad (بندر امیرآباد) | IR | IRAMD · 123-56-- · RL · 3647N 05321E | 1435 | Not verified from any official list | None | — | No Hamburg (UN list), no 1968/1979 Protocol (Belgian lists); 1924 unverified | Not compiled | **Listed** (Iran named country) | Iran sanctions regimes; **IRBAM "Amirabad" is a different place on the Persian Gulf** |
| Bandar-e Anzali (بندر انزلی) | IR | IRBAZ · 1------- · RL · 3728N 04928E | — | No | None | — | as Amirabad | Not compiled | **Listed** | as Amirabad |
| Nowshahr (نوشهر) | IR | IRNSH · 1------- · RL · — | — | No | None | — | as Amirabad | Not compiled | **Listed** | as Amirabad |

## 2. Black Sea and Sea of Marmara

| Port | State | UN/LOCODE | Gauge | Rail-ferry | Listed as | Counterparts (days) | Sea treaty of state | National cargo cap | JWC (computed) | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| Poti (Морской порт Поти) | GE | GEPTI · 1------- · QQ · — | 1520 | Yes; also container/Ro-Ro terminal (APM Terminals) | SMGS Annex 5 §2 | Varna (3–4), Chornomorsk (3–4), Kavkaz (2) | **Both** Hague-Visby (1968 Protocol, a. 20.2.1996) and Hamburg (a. 21.3.1996); no denunciation recorded | Maritime Code Art. 161: 666.67 / 2 SDR | Outside (south of the line's eastern end at 43° 23.126'N) | Poti–Constanţa is not on either list: separate sea contract |
| Batumi (Батумский морской порт) | GE | GEBUS · 1--4---- · AI · — | 1520 | Yes | SMGS Annex 5 §2 | Varna (3–4), Chornomorsk (4), Kerch (3) | as Poti | as Poti | Outside (same reason) | Batumi–Burgas is commercial only |
| Varna (Варна Паромная / Порт Варна) | BG | BGVAR · 1--4---- · AI · — (also BGVAZ Varna-Zapad) | 1435 network; ferry complex takes 1520 wagons | Yes | SMGS Annex 5 §2; **CIM↔SMGS regime-change station** (§1.3) | Batumi (3), Poti (3), Kavkaz (2), Chornomorsk (1) | None | КТК Art. 177(1): **300 leva per unit** unless a treaty binding Bulgaria applies; 1-year bar (Art. 357(2)(a)) | Outside (west of 29° 45.929'E) | EU customs; the consignment note switches CIM↔SMGS here |
| Burgas | BG | BGBOJ · 1------- · AC · — | 1435 | No rail-ferry listing | — | Batumi (commercial ro-ro) | None | as Varna | Outside | Separate sea contract under Bulgarian law unless clause paramount |
| Constanţa | RO | ROCND · 1234-6-- · AI · 4411N 02839E | 1435 | CIM-listed ferry lines to Türkiye only | OTIF NOT-24046 | Samsun, Derince (CIM Art. 38 rules, since 1.7.2006) | Hamburg (a. 7.1.1982; Decret 343/1981 Art. 2) | Hamburg: 835 / 2.5 SDR; 2-year bar | Outside (44.183°N 28.650°E, west of the boundary start) | No Georgia line listed: Poti/Batumi → Constanţa is a separate sea contract, Hamburg at both ends on paper |
| Samsun | TR | TRSSX · 1--4---- · AI · 4117N 03620E | 1435 | Yes (CIM-listed) | OTIF NOT-24051 | Constanţa | Hague 1924 only (a. 4.7.1955) | TTK Art. 1186: 666,67 / 2 ÖÇH | Outside (41.283°N; boundary at 43.413°N there) | TCDD / CFR Marfă service |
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
| Sassnitz/Mukran | DE | DESAS · 123----- · AF · — (Mukran DEMUK) | 1435 + 1520 | OTIF NOT-24044, NOT-24049 | Klaipėda; Trelleborg | Hague-Visby (HGB) | **HGB § 504 not retrievable (site down on every attempt); left blank** | Not listed | EU |
| Ust-Luga (Лужская), Baltiysk (Балтийск) | RU | RUULU · 123----- · RL · 5940N 02819E; RUBLT · 1------- · QQ · — | 1520 | OTIF NOT-24044 (LT chapter); SMGS Annex 5 §1.3 | Klaipėda, Sassnitz | Hague-Visby via 1979 Protocol | КТМ РФ Art. 170 | **Listed** (named country) | Sanctions exposure |
| Świnoujście | PL | PLSWI · 123----- · RL · 5354N 01415E | 1435 | OTIF NOT-24045 | Ystad | Hague-Visby + SDR (r. 1980/1984) | **Kodeks morski Art. 167 § 1: limit by reference to the 1924 Convention as amended by the 1968 and 1979 Protocols; Art. 108 § 2: 1 year for bill-of-lading claims** (original 2001 act read) | Not listed | EU |
| Ystad, Trelleborg, Malmö, Göteborg, Helsingborg, Stockholm Värtan | SE | SEYST, SETRG, SEMMA, SEGOT, SEHEL, SESTO (all status AA/AI; coordinates in JSON) | 1435 | OTIF NOT-24049 | Świnoujście; Sassnitz, Rostock; Lübeck; Frederikshavn; København; Mariehamn–Turku/Helsinki | Hague-Visby (r. 9.12.1974) | **Sjölag 13 kap. 30 §: 667 SDR per kolli / 2 SDR per kg** (riksdagen.se read) | Not listed | EU |
| Rostock, Lübeck/Travemünde | DE | DERSK · 12345--- · AF · 5405N 01208E; DELBC · 12345--- · AF · — (DETRV Travemünde) | 1435 | OTIF NOT-24049, NOT-24040 | Trelleborg; Malmö, Hanko, Helsinki, Turku | Hague-Visby | as Sassnitz (not retrievable) | Not listed | EU |
| Frederikshavn, København | DK | DKFDH · 12------ · AF · —; DKCPH · 12345--- · AF · 5540N 01235E | 1435 | OTIF NOT-24039 | Göteborg; Helsingborg | Hague-Visby (r. 20.11.1975) | Søloven § 280: 667 / 2 SDR — **secondary sources only; official site script-rendered** | Not listed | EU |
| Turku, Helsinki, Hanko, Mariehamn | FI | FITKU · 1-34---- · AI · 6027N 02217E; FIHEL · 1-345--- · AS · 6010N 02456E; FIHKO · 1------- · AI · —; FIMHQ · 1--4---- · AI · 6006N 01957E | 1524 | OTIF NOT-24040 | Stockholm Värtan; Lübeck | Hague-Visby (r. 1.12.1984) | **Merilaki 13 luku 30 §: 667 SDR per kolli / 2 SDR per kg** (Finlex open data read) | Not listed | EU (Åland fiscal territory for Mariehamn) |
| Rotterdam / Amsterdam (not on either list) | NL | — | 1435 | — | transhipment alternative | Hague-Visby + SDR | **BW 8:388: 666,67 rekeneenheden per collo / 2 per kg** (wetten.overheid.nl read) | Not listed | Included for pricing a separate sea contract only |

Other CIM-listed lines for completeness: Marseille–Algiers (FRMRS–DZALG), Romanshorn–Friedrichshafen (CHRMH–DEFDH, Lake Constance), Tatvan–Van (TR, Lake Van; no UN/LOCODE match for Tatvan, Van = TRVAN), Sirkeci–Haydarpaşa (TRSIR–TRHAY, Bosphorus), Civitavecchia–Golfo Aranci (ITCVV–ITGAI, deleted 5.2.2015). Chapters exist for these 14 states only: DZ, BE, DK, FI, FR, IE, IT, LT, PL, RO, UK, SE, CH, TR.

## 4. Regime-change and gauge-change stations (SMGS Annex 5 §1.3)

Where the consignment note switches between CIM and SMGS and/or wagons change gauge (each transfer adds 2 days under SMGS Art. 24 §3): Варна Паромная (BG); Малашевиче / Brest, Кузница Белостоцкая / Bruzgi, Семянувка / Svisloch, Дорохуск / Yahodyn, Медыка / Mostyska II, Верхрата / Rava-Ruska, Хрубешув / Izov (PL/BY/UA); Šeštokai, Draugystė-Paromas (LT); Лужская, Балтийск (RU); Бранево / Mamonovo, Скандава / Zheleznodorozhny (PL/RU); Ungheni, Giurgiulești (MD/RO); Захонь / Chop, Eperjeske / Batevo (HU/UA); Čierna nad Tisou / Chop, Maťovce / Uzhhorod (SK/UA); Достык / Alashankou, Алтынколь / Khorgos (KZ/CN); Sarakhs, Etrek (TM/IR). Georgia–Türkiye (Akhalkalaki, Baku–Tbilisi–Kars) is not in the 2015 edition.

## 5. What is not in this registry, stated plainly

- Germany's HGB figures (§ 504 limit, § 605 time bar): gesetze-im-internet.de answered 503 or reset the connection on every attempt across three rounds. Treaty position given; figures left null rather than copied from secondary sources.
- Denmark's Søloven § 280: official text is script-rendered; the figures shown are from secondary sources and are marked as such in the JSON.
- Iran: no national-law figures; its 1924 Hague status is unverified because the Belgian depositary's 1924 list is no longer linked from its index page (the 1968 and 1979 lists were re-read: no Iran). Whether Amirabad has a working rail-ferry berth is not confirmed by any official list.
- The current (post-2015) edition of SMGS Annex 5; Kuryk and the Baku–Tbilisi–Kars gauge change post-date it. The 2007 Russia–Kazakhstan Rules were read from a reproduction, not the CIS Council's publication.
- UN/LOCODE status-code meanings (AA, AI, AF, RL, QQ…) are in UNECE Recommendation 16 Annex II, which was not re-read; the codes are reproduced as printed. Several registry ports have no coordinates in the release (every port marked "—" above, including Poti, Batumi, Varna, Burgas and Derince), so their war-risk placement rests on the boundary description, not on a computation.
- Port-level facts beyond the official lists (berth gauge, terminal operator) are taken from each port's own site only where stated; none from third parties.
