# Design benchmark: private credit, trade finance and the cargo journey

How the incumbents present themselves on the web, where the trade-finance and tokenised players diverge, and what this site does about it. Collected September 2026 from live homepages and their stylesheets; hex values and font names are from CSS where a site could be fetched, and are flagged where they could not. The choices this research produced are on the [brand page](/brand).

## 1. The institutional register (Blackstone, Blue Owl, Ares, Apollo, HPS, Golub, Oaktree, KKR, Carlyle, Sixth Street)

- **Light canvas, midnight ink.** Nearly every manager is white or off-white with one very dark navy for type and brand: Ares `#000834`, HPS `#000037`, Blue Owl `#00244f`, Oaktree `#0a2540`, Sixth Street `#172f4d`, KKR `#072535`. Warm neutrals are creeping in (Ares cream `#fcf7ef`, sand `#edebe2`). Dark is used only as a section flip (Oaktree's hero, Apollo Wealth).
- **One restrained accent, often metallic.** Gold at Golub (`#be9936`) and Figure (`#c8aa55`); a single electric blue at HPS (`#295cea`) and Ares (`#559cff`); KKR's yellow (`#ffd828`). Trafigura and KKR are the multi-hue outliers.
- **Serif display over a grotesk body is now the default.** Ares (FK Roman + Saans), HPS (BlackerPro + PP Neue Montreal), Blue Owl (Kepler throughout), Oaktree (Orpheus Pro + Roboto), Sixth Street (Playfair + Inter), Federated Hermes (Bauer Bodoni + Avenir), Blackstone (Chronicle). Sans-only sites (Golub's Trade Gothic, KKR's Ghost) read older.
- **Motion is an abstract 3D object or a corporate video.** Ares' rendered spinning ring, HPS' silver ribbed torus, Apollo's lattice. Scroll reveals are gentle fades. No parallax gimmicks.
- **A stats band under the hero**: three or four figures, always AUM, years and people. Numbers are the credibility device.
- **Audience routing**: "For Sponsors / For Investors" (Golub), "Institutional / Wealth / Family Capital" (KKR), "Investors / Borrowers" (Scipion). Retail vehicles get compliance-first microsites (K-FIT, BCRED) with the risk block mid-page and the portal login as the primary call to action.
- **Photography, not illustration**, and no logistics imagery at all. Even Apollo's "Global Industrial Renaissance" is shot as highways and plants.
- **Soft calls to action**: "Learn more", "Explore our solutions", "Connect with us". Nothing transactional above the fold.

## 2. Where trade finance and tokenised credit diverge

- **Trade-finance fintechs speak SaaS, not asset management.** Webflow and Framer templates, "Book a demo", bank-logo walls (Komgo, Contour, Drip Capital), process steps and FAQ accordions. Palettes are brighter and cooler: Komgo purple `#34006b`, Marco aqua `#10ccc3`, Tradeteq `#20b4cb`, Twinco's neon mint `#03febd` on navy. Geometric sans faces (Gilroy, Montserrat, Raleway, Figtree). They look like software vendors, which undermines the "I hold your money" trust a lender needs.
- **The physical trade is almost never shown.** Of twelve trade-finance sites, only Gunvor (stock tanker photography) and Tradewind (a carton) use logistics imagery; Trafigura abstracts it into a static supply-chain infographic; MonetaGo uses a network graph. Ships and containers are treated as a cliché to avoid, which leaves the motif free for a firm that draws it well.
- **Tradeteq is the structural template for a two-sided note platform**: distinct "investor blue" and "originator blue" tokens, stats in notes and instruments issued, an "Access trade finance opportunities" card next to "Attract institutional investors". This site's *For traders / For investors* navigation follows it.
- **Tokenised players borrow the institutional serif and add live data.** Maple (SeasonMix serif + Geist + animated APY counters), Ondo (ABC Arizona serif + ticker), Superstate (Söhne + Söhne Mono on warm off-white `#fafaf9`). Yields, TVL and holder counts sit above the fold; "Launch app" is paired with "View disclosures" (Percent). Goldfinch's table of named underlying managers borrows incumbents' track records.
- **Warm off-white plus a monospace is the emerging "credible crypto" look**, deliberately distant from neon DeFi.
- **Commodity funds are the weakest sites in the set.** Scipion is a page-builder template; Kimura's domain is a redirect stub. Senior secured commodity finance has no visual owner.

## 3. How the logistics sector animates cargo (Flexport, Maersk, Forto, Freightos, project44, FourKites, Vizion, Zencargo, Nowports, Windward, Kpler, Sennder and others)

Almost nobody animates the physical journey. The category has converged on three modes: full-bleed vessel photography or video with a track-and-trace box (the carriers, Nowports), product-dashboard screenshots (project44, Beacon, Xeneta, Portcast), and network or map graphs with pulsing dots (FourKites, Kpler, Windward, Sennder's map of loads over time). The memorable exceptions commit to a dark ground and one accent (CargoKite, `#FF471D` on `#212121`; FourKites; Kpler). Design galleries hold the journey-shaped work: Codrops' scroll-driven SVG route maps (a dot following a path, a "camera" group counter-translating), single-purpose CodePens of a crane swing, a train with turning wheels, a container ship on CSS waves. None combine train, crane, ship and dock into one scene.

Technique findings that shaped the build: animate only `transform` and `opacity` on groups; SMIL `animateMotion` is still supported everywhere but runs on the main thread, so keep it to ambient dots; `pathLength="1"` makes dash-draw keyframes reusable; scroll-driven CSS animations (`animation-timeline: scroll()`) are in Chrome, Edge and Safari 26 but not yet shipping in Firefox at the time of writing, so a scrubbed timeline needs a fallback; under `prefers-reduced-motion` freeze at a meaningful frame rather than removing the scene.

## 4. What the site does with this

The first response to this review was five switchable themes and three drawings of the corridor. That offered options in place of an identity and was withdrawn. The decision is recorded in the [house style](/docs/23-brand-identity) and shown on the [house style page](/brand). In summary:

1. **The presentation follows the documents.** Ruled fields under numbered references, entries in a monospace, capitalised labels, a red chop where an instrument has been executed. No one in the category depicts the documents or the physical trade, so both positions are available.
2. **One neutral grotesque (Inter) for text and headings, and one monospace (JetBrains Mono) for entries.** Headings are medium; section names are 13 px capitals at weight 600, so the page can be scanned by its left edge. Bricolage Grotesque, which first set the whole site, is kept for the wordmark and the seal. No serif, no italics: it is the serif-plus-Inter pairing that is the default register of generated sites, and Inter is used here without a serif.
3. **Navy ink on ivory, with a single gilt hairline**, in two copies of the same document (original and carbon). Navy carries the seal, the mark and the financed container; gilt appears only at the smallest sizes. The incumbents' navy is used here without their photography, and references are underlined rather than coloured.
4. **The corridor as the only illustration**, drawn in ink with navy seals where the documents are executed, used as the overview hero and as the rule beneath the navigation.
5. **The conventions worth keeping from the incumbents stay**: a deal summary above the fold, stats with an as-of date, disclosures in the same type system, the *For traders / For investors* split, a monospace for every number.

## 5. Opportunities not yet taken

- Number-flow counters on the marketplace's live figures, as Maple does, once notes are deployed.
- Swiss-style visible column rules in the hero.
- A "note anatomy" figure: cargo value bar, advance rate, note principal, coupon, the over-collateralisation gap shaded in paper.
- A credibility strip of concrete facts (issuer, auditor, custodian, notes issued, average tenor, realised losses) in place of a logo wall, once there are facts to put in it.

## Sources

Managers: blueowl.com, ares.com and arcc.ares.com, apollo.com and apollo.com/wealth, hpspartners.com, golubcapital.com, oaktreecapital.com, kkr.com and k-fit.com, carlyle.com/our-business/global-credit, sixthstreet.com, bcred.com (blocked; snippets), the Gorlovetsky Blackstone brand case study. Trade finance: federatedhermes.com (Trade Finance Strategy), twincocapital.com, dripcapital.com, tradewindfinance.com, marcofi.com, komgo.io, contour.network, monetago.com, tradeteq.com, liquidx.com, taulia.com, tradefinanceglobal.com. Tokenised: centrifuge.io (blocked), maple.finance, percent.com, goldfinch.finance, ondo.finance, superstate.com, figure.com, securitize.io. Commodity: trafigura.com and trafigura.com/finance, gunvorgroup.com, mercuria.com (blocked), ingwb.com and rabobank.com (blocked), kimuracapital.com, scipion-capital.com. Logistics: flexport.com, maersk.com, forto.com, freightos.com, project44.com, fourkites.ai, vizionapi.com, beacon.com, zencargo.com, nuvocargo.com, shippeo.com, nowports.com, windward.ai, kpler.com, xeneta.com, container-xchange.com, portcast.io, sennder.com, cargo.one, uberfreight.com, flockfreight.com, cargokite.com; awwwards.com/sites/cargokite; Codrops "Scroll-driven SVG map animations" (May 2026), "Motion Paths: past, present and future", "Animated map path for interactive storytelling"; MDN on scroll-driven animations, `animateMotion` and `pathLength`; caniuse animation-timeline; WebKit "Features in Safari 26.0"; web.dev on prefers-reduced-motion.
