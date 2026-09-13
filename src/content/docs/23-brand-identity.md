# Brand identity: the paperwork, kept

The identity, stated once. The live specimens are on the [brand page](/brand). This replaces the five-theme system of the previous pass, which was a set of options rather than a decision.

## The idea

A cargo note is priced by documents other people signed: a consignment note, an assay, a warehouse receipt, a bill of lading, a letter of credit. Those documents have a visual language of their own, and it is a hundred years old: ruled boxes with numbered corners, caps labels, typed fields, and a red chop on anything approved. Cargo Credit looks like that paperwork, done properly. The site is a form. Everything on it is a field. What has been signed carries the chop.

This is ownable because nobody in the category does it. The private-credit managers set navy and a serif over photography; the trade-finance fintechs look like software vendors; the tokenised platforms borrow the serif and add counters. None of them draw the physical trade and none of them draw the documents (see the [design benchmark](/docs/22-design-benchmark)).

## The mark

A chop: the initials "CC" in the condensed cut, reversed out of the chop red, inside the double rule of a rubber stamp. The same object appears as the seal on every signed attestation on the site, so the mark is literally the signature. Minimum size 16 px. Clear space: the width of the inner rule on every side. It is never recoloured; on a red ground it sits on a white field.

The wordmark is the mark followed by "Cargo Credit" in Bricolage Grotesque, weight 700, width 80, tracking −2%. In a header the mark and the name always appear together.

## Colour

| No. | Name | Original | Carbon copy | Use |
|---|---|---|---|---|
| 01 | Paper | `#F2EEE6` | `#161615` | The ground. |
| 02 | Field | `#FFFFFF` | `#1D1D1B` | The white of a form box: cards, tables, the tombstone, the drawing. |
| 03 | Ink | `#141414` | `#EDE9E0` | All type and every rule. |
| 04 | Pencil | `#77756F` | `#8F8B82` | Secondary text and labels. Pencil is what is not yet signed. |
| 05 | Chop | `#D6301F` | `#E8452F` | Signed, sealed, the mark, the container in the drawing. Never decoration, never a warning. |
| 06 | Carbon blue | `#2F4DA0` | `#7F97E6` | The franc, ZCHF, links. Nothing else is blue. |
| 07 | Manila | `#A8701A` | `#D39A3A` | Pending, indicative, to be appointed. |

Two copies of the same document: the original on paper (default) and the carbon copy (dark). The choice persists in the browser and is applied before first paint. There is no third theme.

Rules are ink at full strength (1 px) or a hairline of ink at 18%. There are no gradients, glows, blurs or glass. Shadows exist only to lift a document off the desk (the tombstone, the deal card, the note facts).

## Type

- **Bricolage Grotesque** (variable: weight 200–800, width 75–100, optical size 12–96), self-hosted. Display at weight 750, width 78, tracking −3%, leading 0.94. Reading at weight 400, width 100, 16 px on 1.55. Labels at 10.5–11 px, weight 600, caps, tracking +14–16%.
- **JetBrains Mono** for every number, identifier, date, unit, hash and typed field. A figure is never set in the grotesk, so it is never mistaken for prose.
- No italics anywhere. The emphasised word in a headline sits on a red rule, like a blank that has been filled in.
- No serif. The previous serif-plus-Inter pairing was the default register of generated sites, and it went.

Swiss thousands separator (`CHF 64’000`), ISO dates, units with a thin space.

## The form

Every component is a box on a bill of lading: a numbered corner in the monospace, a caps label, then the content. Adjacent boxes share a rule rather than stacking borders. Corners are square (2 px maximum). Buttons are ruled boxes; the primary button is a block of ink that turns to the chop on hover. Tables carry one ink rule under the header and hairlines between rows. Status is a boxed mono label with a square dot. "Signed" is a chop, two and a half degrees off square; "void" is the same chop in ink; "paid" is the chop in blue.

Sections are numbered like a term sheet (01, 02 …) so anything on a page can be cited.

## The drawing

The brand has one illustration: the cargo journey, drawn in ink on the field. A tank container goes by rail from the renderer's gate in Ulaanbaatar, across the border at Zamyn-Üüd, into the Tianjin bonded tank terminal, up a gantry crane, onto a ship, across to Busan. The container is the only red object. Five chops land where the documents are signed; a blue one when the note is repaid. It plays as a 28-second loop on the overview, scrubs with scroll on the brand page, and holds at the crane lift under reduced motion. The same journey runs as the one-line strip under the navigation on every page. There is no photography.

## Voice

Plain, specific, honest first, roles not names, numbered, never a fund. "No liquidity, and we say so first" is the register. Words that do not appear: seamless, unlock, leverage, revolutionise, ecosystem.

## What changed in the code

`src/theme/themes.css` holds the seven colours in both copies and aliases the earlier token names so every component follows. `src/fonts.css` loads the two families. `src/index.css` is the form system: `.box`, `.box-row`, `.box-k`, `.chop`, the ruled `.btn`, `.table`, `.pill`, the ledger ruling behind heroes. The mark and wordmark are in `src/components/Nav.tsx`. The tombstone and deal card are set as documents. The journey lost its alternative drawings and keeps the ink one. `/brand` replaces `/design`.
