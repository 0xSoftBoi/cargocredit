# Port and waterway registry — rail-sea legs

**Purpose.** A modular profile of every port that appears in the two official rail-ferry lists (SMGS Annex 5 Section 2 and OTIF's CIM List of Maritime and Inland Waterway Services), plus the containership pairings that matter for the pilot. Each entry says which contract regime applies across the water, what the state's sea-carriage treaty position is, what its national code caps liability at, whether the port is inside the Joint War Committee's listed area, and which sanctions flags attach. Machine-readable version: `ports.json`. Verbatim sources: `../evidence/pilot-1-source-quotes.md`.

**Read this first.** The single most useful fact for modularity is the regime of the water crossing:

| Regime of the crossing | What it means for the leg |
|---|---|
| **SMGS railway-ferry** (waterway listed in SMGS Annex 5 §2; wagons stay on rails) | No sea contract, no bill of lading. SMGS liability, limits and time bars continue; water-section delivery period is fixed in Annex 5 (Art. 24 §2), plus 2 days per transfer (Art. 24 §3). |
| **CIM-listed maritime service** (line in OTIF's COTIF Art. 24 list) | CIM continues across the sea (Art. 1 §4); the carrier gains the Art. 38 sea defences for loss during the sea passage only. |
| **Separate sea contract** (neither list, or containers lifted onto a vessel) | Hague-Visby or Hamburg by port, else national code; sea waybill common (no document of title); insurance and war-risk terms change at the quay. |

---

## 1. Caspian Sea

| Port | State | Gauge | Rail-ferry | Listed as | Counterparts (days) | Sea treaty of state | National cargo cap | JWC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| Aktau (Актау-Порт) | KZ | 1520 | Yes (portaktau.kz "Ferry complex") | SMGS Annex 5 §2 | Alat (2), Turkmenbashi (3) | Hamburg (a. 2008) | Law 284-II Art. 104: 666.67 / 2 units; delay ≤ freight; 1-year bar (Art. 236) | Not listed | EAEU customs; Caspian "sea" status open (Aktau Convention Art. 1) |
| Kuryk | KZ | 1520 | Yes (portkuryk.kz "Ferry berth") | Not in 2015 Annex 5 | Alat (commercial, <24 h) | Hamburg | as Aktau | Not listed | Check current OSJD notice for an Annex 5 entry before relying on an SMGS delivery period |
| Alat (Baku International Sea Trade Port) | AZ | 1520 | Yes | SMGS Annex 5 §2 | Aktau (2, ASCO), Turkmenbashi (1) | None | Merchant Shipping Code Art. 132.1: 666,67 / 2 hesablaşma vahidi | Not listed | OTIF member (CIM on part of network) and SMGS party |
| Turkmenbashi (Туркменбаши 1) | TM | 1520 | Yes | SMGS Annex 5 §2 | Alat (2), Aktau (3) | None | Code of 2008: not retrievable | Not listed | Not on the pilot routes |

## 2. Black Sea and Sea of Marmara

| Port | State | Gauge | Rail-ferry | Listed as | Counterparts (days) | Sea treaty of state | National cargo cap | JWC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| Poti (Морской порт Поти) | GE | 1520 | Yes; also container/Ro-Ro terminal (APM Terminals) | SMGS Annex 5 §2 | Varna (3–4), Chornomorsk (3–4), Kavkaz (2) | **Both** Hague-Visby (1968 Protocol, a. 20.2.1996) and Hamburg (a. 21.3.1996); no denunciation recorded | Maritime Code Art. 161: 666.67 / 2 SDR | Outside defined area | Poti–Constanţa is not on either list: separate sea contract |
| Batumi (Батумский морской порт) | GE | 1520 | Yes | SMGS Annex 5 §2 | Varna (3–4), Chornomorsk (4), Kerch (3) | as Poti | as Poti | Outside | Batumi–Burgas is commercial only |
| Varna (Варна Паромная / Порт Варна) | BG | 1435 network; ferry complex takes 1520 wagons | Yes | SMGS Annex 5 §2; **CIM↔SMGS regime-change station** (§1.3) | Batumi (3), Poti (3), Kavkaz (2), Chornomorsk (1) | None | КТК Art. 177(1): **300 leva per unit** unless a treaty binding Bulgaria applies; 1-year bar (Art. 357(2)(a)) | Outside | EU customs; the consignment note switches CIM↔SMGS here |
| Burgas | BG | 1435 | No rail-ferry listing | — | Batumi (commercial ro-ro) | None | as Varna | Outside | Separate sea contract under Bulgarian law unless clause paramount |
| Constanţa | RO | 1435 | CIM-listed ferry lines to Türkiye only | OTIF NOT-24046 | Samsun, Derince (CIM Art. 38 rules, since 1.7.2006) | Hamburg (a. 7.1.1982) | Hamburg: 835 / 2.5 SDR; 2-year bar | Outside ("around Romanian waters") | No Georgia line listed: Poti/Batumi → Constanţa is a separate sea contract, Hamburg at both ends on paper |
| Samsun | TR | 1435 | Yes (CIM-listed) | OTIF NOT-24051 | Constanţa | Hague 1924 only (a. 4.7.1955) | TTK Art. 1186: 666,67 / 2 ÖÇH | Outside | TCDD / CFR Marfă service |
| Derince | TR | 1435 | Yes (CIM-listed) | OTIF NOT-24051 | Constanţa | as Samsun | as Samsun | Outside | Marmara |
| Kavkaz (Порт Кавказ) | RU | 1520 | Yes | SMGS Annex 5 §2 | Varna (2–3), Poti (2), Krym (1) | Hague-Visby via 1979 Protocol (a. 29.4.1999) | КТМ РФ Art. 170: 666,67 / 2 SDR; delay ≤ freight | **Listed** (Russia is a named country: all ports + 12 nm) | EU/UK/US sanctions exposure |
| Novorossiysk | RU | — | No | — | — | as Kavkaz | as Kavkaz | **Listed** | Novorossiysk Commercial Sea Port is in EU Reg. 833/2014 Annex XIII |
| Chornomorsk (Ильичевск-Паромная) | UA | 1520 | Yes | SMGS Annex 5 §2 | Varna (1–2), Poti (3–4), Batumi (4) | None | КТМУ Art. 181: 666,67 / 2 units; 1-year bar (Art. 388) | **Inside** defined area | War; Ukrferry |
| Kerch / Krym ferry stations | UA (occupied) | 1520 | Yes (2015 list) | SMGS Annex 5 §2 | Poti (3), Kavkaz (1) | — | — | **Inside** | Crimea sanctions regime; not usable |

**JWLA-034 boundary, for placing any other Black Sea port.** The defined area starts "around Romanian waters, from the Ukraine-Romania border at 45° 10.858'N, 29° 45.929'E", runs through high-seas points to 43° 27.091'N, 31° 19.954'E, "and then east to the Russia-Georgia border at 43° 23.126'N, 40° 0.599'E". Everything south of that line east of 31°20'E, and the Romanian coast west of it, is outside. Russia is separately a named country.

## 3. North Sea and Baltic (Route A)

| Port | State | Gauge | Listed as | Counterparts | Sea treaty of state | JWC | Notes |
|---|---|---|---|---|---|---|---|
| Harwich | UK | 1435 | OTIF NOT-24047 | Zeebrugge (Stena Line, since 1.7.2006) | Hague-Visby (COGSA 1971) | Not listed | UK customs |
| Zeebrugge | BE | 1435 | OTIF NOT-24047 | Harwich | Hague-Visby (r. 6.9.1978) | Not listed | EU customs |
| Klaipėda (Draugystė-Paromas) | LT | 1520 | OTIF NOT-24044; SMGS Annex 5 §1.3 regime-change station | Sassnitz/Mukran; Ust-Luga–Baltiysk–Sassnitz | Hague-Visby + SDR (a. 2.12.2003) | Not listed | EU customs; CIM↔SMGS switch |
| Sassnitz/Mukran | DE | 1435 + 1520 | OTIF NOT-24044, NOT-24049 | Klaipėda; Trelleborg | Hague-Visby (HGB) | Not listed | EU |
| Ust-Luga (Лужская), Baltiysk (Балтийск) | RU | 1520 | OTIF NOT-24044 (LT chapter); SMGS Annex 5 §1.3 | Klaipėda, Sassnitz | Hague-Visby via 1979 Protocol | **Listed** (named country) | Sanctions exposure |
| Świnoujście | PL | 1435 | OTIF NOT-24045 | Ystad | Hague-Visby + SDR (r. 1980/1984) | Not listed | EU |
| Ystad, Trelleborg, Malmö, Göteborg, Helsingborg, Stockholm Värtan | SE | 1435 | OTIF NOT-24049 | Świnoujście; Sassnitz, Rostock; Lübeck; Frederikshavn; København; Mariehamn–Turku/Helsinki | Hague-Visby (r. 9.12.1974) | Not listed | EU |
| Rostock, Lübeck/Travemünde | DE | 1435 | OTIF NOT-24049, NOT-24040 | Trelleborg; Malmö, Hanko, Helsinki, Turku | Hague-Visby | Not listed | EU |
| Frederikshavn, København | DK | 1435 | OTIF NOT-24039 | Göteborg; Helsingborg | Hague-Visby (r. 20.11.1975) | Not listed | EU |
| Turku, Helsinki, Hanko, Mariehamn | FI | 1524 | OTIF NOT-24040 | Stockholm Värtan; Lübeck | Hague-Visby (r. 1.12.1984) | Not listed | EU (Åland fiscal territory for Mariehamn) |

Other CIM-listed lines for completeness: Marseille–Algiers (FR/DZ), Romanshorn–Friedrichshafen (CH/DE, Lake Constance), Tatvan–Van (TR, Lake Van), Sirkeci–Haydarpaşa (TR, Bosphorus), Civitavecchia–Golfo Aranci (IT, deleted 5.2.2015). Chapters exist for these 14 states only: DZ, BE, DK, FI, FR, IE, IT, LT, PL, RO, UK, SE, CH, TR. Belgium and Ireland chapters list no current lines of their own beyond the UK pairing.

## 4. Regime-change and gauge-change stations (SMGS Annex 5 §1.3)

Where the consignment note switches between CIM and SMGS and/or wagons change gauge (each transfer adds 2 days under SMGS Art. 24 §3): Варна Паромная (BG); Малашевиче / Brest, Кузница Белостоцкая / Bruzgi, Семянувка / Svisloch, Дорохуск / Yahodyn, Медыка / Mostyska II, Верхрата / Rava-Ruska, Хрубешув / Izov (PL/BY/UA); Šeštokai, Draugystė-Paromas (LT); Лужская, Балтийск (RU); Бранево / Mamonovo, Скандава / Zheleznodorozhny (PL/RU); Ungheni, Giurgiulești (MD/RO); Захонь / Chop, Eperjeske / Batevo (HU/UA); Čierna nad Tisou / Chop, Maťovce / Uzhhorod (SK/UA); Достык / Alashankou, Алтынколь / Khorgos (KZ/CN); Sarakhs, Etrek (TM/IR). Georgia–Türkiye (Akhalkalaki, Baku–Tbilisi–Kars) is not in the 2015 edition.

## 5. What is not in this registry, stated plainly

- Turkmenistan's cargo limits (code text not retrievable).
- National implementing codes of the Nordic states, Germany, Poland and Romania (treaty position given; code articles not compiled).
- The current (post-2015) edition of SMGS Annex 5; Kuryk and the Baku–Tbilisi–Kars gauge change post-date it.
- Port-level facts beyond the two official lists (berth gauge, terminal operator) are taken from each port's own site only where stated; none from third parties.
- UN/LOCODEs deliberately omitted to avoid unverified identifiers.
