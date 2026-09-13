# House style

The identity, stated once. Live specimens are on the [house style page](/brand). This supersedes the five-theme system of the previous pass, which offered options in place of a decision.

## The principle

A cargo note is priced off documents executed by third parties: a consignment note, an assay, a warehouse receipt, a bill of lading, a letter of credit. Those instruments have a settled visual convention, and have had for a century: ruled fields under numbered references, capitalised labels, entries in a typewriter face, and a red chop where the instrument has been executed. Cargo Credit is presented in that register. Each page is a form, each component a field, and what has been executed carries the chop.

The position is defensible because no one in the category occupies it. The private-credit managers set navy and a serif over photography; the trade-finance vendors present as software; the tokenised platforms borrow the serif and add counters. None depicts the physical trade and none depicts the documents (see the [market review](/docs/22-design-benchmark)).

## The mark

A chop: the initials "CC" in the condensed cut, reversed out of the chop red, within the double rule of a hand stamp. The same object serves as the seal on every executed attestation, so the mark and the signature are one device. Minimum size 16 px. Clear space on all sides: the width of the inner rule. It is not recoloured; on a red ground it is placed on a white field.

The wordmark is the mark followed by "Cargo Credit" in Bricolage Grotesque, weight 700, width 80, tracking −2%. Mark and name appear together in a header; neither is used alone.

## Colour

| No. | Name | Original | Carbon copy | Use |
|---|---|---|---|---|
| 01 | Paper | `#F2EEE6` | `#161615` | The ground. |
| 02 | Field | `#FFFFFF` | `#1D1D1B` | The white of a form box: cards, tables, the tombstone, the drawing. |
| 03 | Ink | `#141414` | `#EDE9E0` | All type and every rule. |
| 04 | Pencil | `#77756F` | `#8F8B82` | Secondary text and labels. What is in pencil has not been executed. |
| 05 | Chop | `#D6301F` | `#E8452F` | Execution: the mark, the seals, the financed container. Never ornament, never a warning. |
| 06 | Carbon blue | `#2F4DA0` | `#7F97E6` | The franc, ZCHF, links. Nothing else is blue. |
| 07 | Manila | `#A8701A` | `#D39A3A` | Pending, indicative, to be appointed. |

Two copies of the same document: the original on paper (default) and the carbon copy (dark). The selection is retained in the browser and applied before first paint. There is no third theme.

Rules are ink at full strength (1 px) or a hairline of ink at 18%. There are no gradients, glows, blurs or frosted panels. Shadow is used only to lift a document off the desk: the tombstone, the deal card and the note-facts sheet.

## Type

- **Bricolage Grotesque** (variable: weight 200–800, width 75–100, optical size 12–96), self-hosted. Display at weight 750, width 78, tracking −3%, leading 0.94. Reading at weight 400, width 100, 16 px on 1.55. Labels at 10.5–11 px, weight 600, caps, tracking +14–16%.
- **JetBrains Mono** for every number, identifier, date, unit, hash and typed field. A figure is never set in the grotesk, so it is never mistaken for prose.
- No italics. Emphasis in a headline is carried by a red rule beneath the word, as a completed blank.
- No serif. The previous serif-with-Inter pairing is the default register of generated sites, and was withdrawn.

Swiss thousands separator (`CHF 64’000`), ISO dates, units with a thin space.

## The form

Each component is a field on a transport document: a numbered reference in the monospace, a capitalised label, the entry. Adjacent fields share a rule rather than stacking borders. Corners are square, to a maximum radius of 2 px. Buttons are ruled fields; the principal button is a block of ink that takes the chop on hover. Tables carry one ink rule beneath the header and hairlines between rows. Status is a ruled monospace label with a square marker. "Signed" is a chop set two and a half degrees off square; "void" is the same chop in ink; "paid" is the chop in blue.

Sections are numbered as in a term sheet (01, 02 …) so that any part of a page can be cited in correspondence.

## The drawing

The identity carries one illustration: the corridor, drawn in ink on the field. A tank container moves by rail from the renderer's gate in Ulaanbaatar, across the border at Zamyn-Üüd, into the Tianjin bonded tank terminal, up the gantry, aboard the vessel and on to Busan. The financed container is the single red object. Five chops are applied where the documents are executed and a blue one on redemption. It runs as a 28-second cycle on the overview, is advanced by scrolling on the house style page, and holds at the lift under reduced motion. The same corridor runs as the rule beneath the navigation on every page. No photography is used.

## Language

- **Terms of art** are used correctly or not at all: obligor, borrowing base, advance rate, tenor, first loss, presentation, perfection, conditions precedent.
- **Quantified.** Tonnes, days, francs and a document reference, in preference to a description.
- **Risk before return.** Illiquidity, concentration and currency are disclosed before the coupon is quoted, in the same type as the rest, never as a footnote.
- **Roles before names.** Counterparties are identified by role until they have executed: the Borrower, the Inspector, the Issuing Bank. Thereafter they are named.
- **Referenced.** Sections, fields and documents carry numbers, so that any part of the record can be cited.
- **Issuer, not manager.** The same function underwrites every cargo. Written as a protocol and an issuer of record, never as a discretionary manager.

Words that do not appear: seamless, unlock, leverage as a verb, revolutionise, ecosystem.

## Implementation

`src/theme/themes.css` holds the seven colours in both copies and aliases the earlier token names so that every component follows. `src/fonts.css` loads the two families. `src/index.css` carries the form system: `.box`, `.box-row`, `.box-k`, `.chop`, the ruled `.btn`, `.table` and `.pill`, and the ledger ruling behind the heroes. The mark and wordmark are in `src/components/Nav.tsx`. The tombstone and deal card are set as documents. The corridor drawing retains the ink version only. `/brand` supersedes `/design`.
