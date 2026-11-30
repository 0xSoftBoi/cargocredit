# Study: elite front-ends, and why this site draws

A second review, narrower than the [first](/docs/22-design-benchmark) and aimed at one question: what do the houses at the top of the market actually *do* on a web page, and what is left for a new issuer to own? The subjects are Swiss and Singapore private banks, multigenerational family offices, boutique private credit, and the energy and commodity houses that finance the same cargoes this issuer does. Collected September 2026 from live sites.

## 1. What the elite register actually is

Read a dozen of these sites in a row and the convergence is total. Pictet, Lombard Odier, Union Bancaire Privée, Bordier, Bank of Singapore, Bessemer, Vitol, Trafigura: white or near-white ground, one very dark ink for type, a grotesk, generous whitespace, a modular card grid, and photography. Accent colour is either absent or a single mark — Bordier's maroon, Vitol's blue, a certification badge.

Three observations matter more than the palette.

**Restraint here is subtraction, not craft.** These pages are quiet because things have been *removed* — no motion beyond a fade, no decoration, no illustration at all. That is a legitimate strategy and it is the correct one for a bank whose name is already the argument. It is a weak strategy for an issuer nobody has heard of, because an empty page signals nothing at all. Emptiness only reads as confidence when the letterhead is already worth something.

**Heritage is told in words and photographed in buildings.** Lombard Odier anchors "Swiss Private Bank Since 1796" in the header and counts forty financial crises survived; Bordier sells five generations and a red building; Pictet runs a timeline from 1805. The claim is always textual. The imagery beneath it is a headquarters, a lobby, an employee. Nobody shows the *instruments* — the certificates, the ledgers, the engraved plates — that are the actual physical evidence of two centuries of practice, and which every one of these houses has in a vault.

**The physical trade is photographed, never drawn.** Vitol and Trafigura both run documentary industrial photography: pipe interiors, wind farms, mining operations, workers in PPE. Trafigura abstracts its supply chain into a network infographic. It is competent, expensive, and completely interchangeable — swap the logos and no reader would notice. Stock-photographed steel is the commodity sector's equivalent of a serif over a gradient.

## 2. The gap

The elite category signals quality by *removing*. Nobody signals it by *making*.

This matters because the two are not equivalent to a reader. A white page with a grotesk and a photograph can be produced in an afternoon and increasingly is, by anyone, at zero cost. A drawn plate cannot. Line work is one of the few remaining surfaces where effort is legible in the artefact itself: a guilloché rosette, a hand-traced coastline with shore hachures, a hull with sheer in it, hatching that carries tone by spacing rather than by opacity. The reader does not need to know what a guilloché is to register that someone sat down and did this.

The reference is not a web page. It is the object a private bank actually produced when it wanted to be believed: the engraved bearer certificate, the Admiralty chart, the marine insurance policy, the bill of lading with the shipping line's vignette in the corner. These were engraved for the same reason banknotes are — because the labour is the security. That convention has never been carried onto the web by anyone in this category, and it belongs to trade finance more naturally than to any other corner of credit, because trade finance *is* the paper.

## 3. What this produced

The house style is recorded in the [brand notes](/docs/23-brand-identity). The art system built on this review:

1. **Every graphic is an engraving, drawn parametrically.** No bitmaps, no icon set, no library. `src/graphics/engraved/engraving.tsx` holds the primitives: guilloché rosettes as `r(θ) = R + a·sin(kθ + φ)`, the same curve on an ellipse for the medallion a denomination sits on, braided bands for the borders, copperplate hatching at four tone steps that cross for the darks, a seal ring with its legend on a circle, and a plate caption. Tone is spacing, as on a plate — the burin cuts one line and the engraver varies how close the lines run — so nothing is ever a flat grey fill.

   Two rules separate this from a wireframe, and both took a second pass to get right. **Form is modelled**: a cylinder is cut into vertical bands whose hatching closes as the shell turns away from a light fixed at the upper left, paper left bare at the highlight, the far edge lifted a tone for reflected light. **The ramp reaches a true dark**: a single set of lines laid close enough to go black closes into a flat, so the deepest shade crosses a second set over the first. Line work that is correct but has no darks in it reads as graph paper, however accurate the drawing.

2. **A note is set as a specimen certificate.** A braided guilloché border whose pitch is fixed in pixels rather than stretched to the width of the card, the denomination over an engine-turned medallion with the amount left as a ruled blank, six numbered fields carrying only protocol terms, SPECIMEN struck across the clear ground below them, a signature rule and the house seal. The form is the nineteenth-century share certificate, because that is what a bearer instrument secured on one identified cargo actually is. It is shown blank, on the house style page, because no note has been issued.

3. **The corridor is an Admiralty sheet.** Graticule, neat line and graduated border, a 32-point compass rose with rhumb lines, soundings in fathoms, a ten-fathom contour, a chequered scale bar, and a title block carrying the projection and the disclaimer. Coastlines are hand-traced to a few dozen points and toned with shore hachures rather than filled, which is why the sheet says SCHEMATIC. The advance rate is marked at each leg, so the plate is a credit document that happens to be a chart.

4. **Three plates carry the collateral.** The vessel under way, the bonded warehouse beside the gantry, and the five instruments laid one over another with the seal on the uppermost. In each, the financed container is the single navy object; everything else is line and hatch. The eye finds the collateral without a caption telling it to.

5. **Nothing is photographed.** There is no stock imagery on this site and no logo wall. Where the incumbents would place a photograph of a terminal, there is a drawing of one.

## 4. Where this could still go

- The seal could be struck per instrument, with the attesting party's initials and the date of execution, rather than being a single house device.
- The certificate's guilloché could be seeded from the note's own reference, so no two notes carry the same rosette — which is what a security printer would have done.
- A ledger plate: a deployed note's cash flows, read from the chain, set as an engraved account with debit and credit ruled in facing columns.
- The chart could carry a second sheet at larger scale for the rail leg, drawn as a railway company's strip map rather than as a marine chart.

## Sources

Private banks: pictet.com, lombardodier.com, ubp.com, bordier.com, bankofsingapore.com, bank-vontobel.com (503 at the time of collection). Family office: bessemertrust.com. Energy and commodity: trafigura.com, vitol.com, mercuria.com (503 at the time of collection). Background on the engraving conventions being borrowed: Wikipedia on guilloché; Ben Hodosi, security document and guilloché design (benhodosi.com); Webstacks, "Bank Website Design: Best Practices & Examples" (2026). The wider survey of private-credit, trade-finance, tokenised and logistics sites is in the [first review](/docs/22-design-benchmark).
