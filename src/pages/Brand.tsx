import { usePageMeta } from '../lib/seo'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Specimen from '../components/Specimen'
import CargoJourney from '../graphics/journey/CargoJourney'
import { HatchDefs, Plate, Rosette, Seal } from '../graphics/engraved/engraving'
import { PlateVessel } from '../graphics/engraved/vignettes'
import CorridorChart from '../graphics/engraved/CorridorChart'
import { Mark, Wordmark } from '../components/Nav'
import { useTheme } from '../theme/useTheme'

/** The four tones of the hatch, laid out as an engraver's scale so the steps can be compared side by side. */
function HatchScale() {
  const u = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 320 96" aria-hidden="true" focusable="false" style={{ display: 'block', width: '100%', height: 'auto', color: 'var(--ink)' }}>
      <defs><HatchDefs uid={u} /></defs>
      {['1', '2', '3', '4'].map((k, i) => (
        <g key={k}>
          <rect x={i * 80 + 4} y="4" width="72" height="66" fill={`url(#${u}-h${k})`} stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.55" />
          <text x={i * 80 + 40} y="88" textAnchor="middle" className="eng-num" fill="currentColor">{['7', '5', '3.4', '2.4'][i]}</text>
        </g>
      ))}
    </svg>
  )
}

/**
 * House style. The identity, stated once, so that every page, presentation and document is set the same way.
 * The principle: Cargo Credit is presented in the register of the instruments it finances. Ruled fields, entries in a
 * monospace, a navy seal where an instrument has been executed. Navy ink on ivory, one gilt hairline, two copies.
 */
const COLOURS: { k: string; name: string; hex: string; dark: string; use: string; var: string }[] = [
  { k: '01', name: 'Ivory', hex: '#F8F7F3', dark: '#0E1726', use: 'The ground on which every page is set. The carbon copy takes it to midnight.', var: '--paper' },
  { k: '02', name: 'Field', hex: '#FFFFFF', dark: '#131E31', use: 'The white of a ruled field: cards, tables, the tombstone, the drawing.', var: '--field' },
  { k: '03', name: 'Ink', hex: '#16233B', dark: '#E7EAF0', use: 'All type and every rule. Navy-black, never a flat black.', var: '--ink' },
  { k: '04', name: 'Pencil', hex: '#5B6372', dark: '#8A94A6', use: 'Secondary text, labels and captions. What is in pencil has not been executed.', var: '--pencil' },
  { k: '05', name: 'Navy', hex: '#1C3557', dark: '#9DB6DC', use: 'The house colour. The seal, the mark, the principal button, the financed container. Never brightened.', var: '--navy' },
  { k: '06', name: 'Gilt', hex: '#816735', dark: '#C3A45E', use: 'The single second hue, at the smallest sizes only: the emphasis hairline, a pending file, the redemption seal.', var: '--gilt' },
  { k: '07', name: 'Midnight', hex: '#0C1828', dark: '#070F1B', use: 'The full-bleed panel the corridor is printed on, light ink on dark, and the closing band. A surface, never a text colour.', var: '--midnight' },
  { k: '08', name: 'Claret', hex: '#8C2F39', dark: '#C4737C', use: 'A genuine error and nothing else. A rejected entry is struck through in ink first.', var: '--claret' },
]

export default function Brand() {
  usePageMeta('House style', 'The Cargo Credit house style: type, colour, engraving and the two copies.')
  const { copy, setCopy } = useTheme()
  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative' }}>
          <div className="eyebrow">00 · House style</div>
          <h1 className="h-display" style={{ maxWidth: '16ch' }}>Ruled fields, typed entries, a navy <em>seal.</em></h1>
          <p className="lede" style={{ marginTop: 22, maxWidth: '64ch' }}>
            A cargo note is priced off documents executed by third parties, so the house style is that of the documents: ruled fields under numbered references, entries in a monospace, capitalised labels, and a navy seal where an instrument has been executed. Navy ink on ivory, one gilt hairline, generous margins. No italics, no gradients and no ornament.
          </p>
          <div className="btn-row" style={{ marginTop: 26 }}>
            <button type="button" aria-pressed={copy === 'original'} className={'btn' + (copy === 'original' ? ' primary' : '')} onClick={() => setCopy('original')}>Original</button>
            <button type="button" aria-pressed={copy === 'carbon'} className={'btn' + (copy === 'carbon' ? ' primary' : '')} onClick={() => setCopy('carbon')}>Carbon copy</button>
            <span className="small muted" style={{ marginLeft: 6 }}>The same document on paper or as the carbon. Retained in this browser only.</span>
          </div>
        </div>
      </section>

      {/* MARK */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">01 · The mark</div>
            <h2 className="h2">The mark is a seal, applied wherever an instrument is executed.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '62ch' }}>Two initials at reading weight, in navy, within the double rule of a hand stamp. It is the only seal on the site that does not itself record a signature, which is the intention: the mark and the seal are one device.</p></Reveal>
          <div className="brand-marks" style={{ marginTop: 32 }}>
            <div className="box"><div className="box-k"><i>1.1</i>Mark</div><div className="brand-mark-row"><Mark size={96} /><Mark size={48} /><Mark size={28} /><Mark size={16} /></div><p className="small muted">Legible at 16 px. Minimum clear space on all sides: the width of the inner rule.</p></div>
            <div className="box"><div className="box-k"><i>1.2</i>Wordmark</div><div className="brand-mark-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 22 }}><Wordmark size={44} /><Wordmark size={22} /></div><p className="small muted">Bricolage Grotesque, weight 450, width 99, tracking +1.2%. It is used here and for the initials in the mark, and nowhere else. Mark and name appear together in a header; neither is used alone.</p></div>
            <div className="box"><div className="box-k"><i>1.3</i>Chops</div><div className="brand-mark-row" style={{ flexWrap: 'wrap', gap: 18 }}><span className="chop">Executed · inspector</span><span className="chop void">Void · wrong role</span><span className="chop gilt">Redeemed · day 40</span><span className="chop sm">Indicative</span><span className="chop flat sm void">Pre-launch</span></div><p className="small muted">Navy where an instrument is executed, a hairline where it is void or outstanding, gilt on redemption. A degree off square, except where set flat in a header.</p></div>
          </div>
        </div>
      </section>

      {/* COLOUR */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">02 · Colour</div>
            <h2 className="h2">Ivory, navy, and a single gilt hairline.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '62ch' }}>Navy carries the whole identity. Gilt appears only at the smallest sizes, and claret only where something has genuinely failed. References are distinguished by an underline rather than by a colour, which is why the palette can stay this short.</p></Reveal>
          <div className="brand-swatches" style={{ marginTop: 32 }}>
            {COLOURS.map((c) => (
              <div key={c.k} className="brand-swatch">
                <div className="brand-swatch-c" style={{ background: `var(${c.var})` }} />
                <div className="box-k" style={{ marginTop: 10 }}><i>{c.k}</i>{c.name}</div>
                <div className="mono small" style={{ color: 'var(--ink)' }}>{c.hex} <span className="muted">· carbon {c.dark}</span></div>
                <p className="small muted" style={{ marginTop: 6 }}>{c.use}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TYPE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">03 · Type</div>
            <h2 className="h2">One neutral grotesque, and a monospace for every entry.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Inter sets all text and headings, at the working sizes exchange and trading-house sites use. Display and headings are medium, weight 500, tracked −1.8 to −2.4%, up to 54 px; subheadings and section names are 600, the section names in 13 px capitals so the page can be scanned by its left edge. Bricolage Grotesque is kept for the wordmark and the initials in the seal. JetBrains Mono sets every figure, identifier, date and entry, so that a number is never mistaken for prose. There are no italics; emphasis in a headline is carried by a gilt hairline beneath the word, as a completed blank.</p></Reveal>
          <div className="box-row" style={{ marginTop: 32, border: '1px solid var(--rule)' }}>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.1</i>Display · Inter 500 / tracking −2.4%</div>
              <div className="h-display">The open market for <em>cargo-backed credit.</em></div>
              <div className="h2" style={{ marginTop: 16 }}>From signature to drawdown.</div>
            </div>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.2</i>Reading · Inter 400</div>
              <p className="lede">Per-cargo senior and junior notes in USDT, each secured on one identified cargo and priced from attestations signed by independent parties rather than from the borrower's balance sheet.</p>
              <p className="muted" style={{ marginTop: 12 }}>Body is 16 px on 1.62. Secondary text is set in pencil, never in a lighter weight.</p>
            </div>
          </div>
          <div className="box-row" style={{ marginTop: 18, border: '1px solid var(--rule)' }}>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.4</i>Labels · mono 500 / caps / +18%</div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>01 · Open marketplace · Ethereum</div>
              <div className="box-k"><i>12</i>Consignee</div>
              <div className="pill" style={{ marginTop: 6 }}><span className="dot" />Signed · verified</div>
            </div>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.5</i>Entries · mono</div>
              <div className="mono" style={{ fontSize: 14, lineHeight: 1.7 }}>LC 2026-3391 · USD 100,000 · SIGHT · BENEFICIARY THE SPV<br />SMGS 00417 · TKLU 740211-5 · 100.0 t · ULAANBAATAR → TIANJIN<br />eBL TJBU-88112 · to order of the SPV · 2026-09-24</div>
              <p className="small muted" style={{ marginTop: 10 }}>ISO dates, document references as issued, units set with a thin space.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FORM SYSTEM */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">04 · The form</div>
            <h2 className="h2">Each component is a field on a transport document.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '52ch' }}>A numbered reference, a capitalised label, the entry. Adjacent fields share a rule rather than stacking borders. Buttons are ruled fields; the principal button is a block of navy. Tables carry one rule beneath the header and hairlines between rows. Corners are square. Shadow is used only to lift a document off the desk.</p>
            <div className="box-row" style={{ marginTop: 24, border: '1px solid var(--rule)' }}>
              <div className="box" style={{ border: 0 }}><div className="box-k"><i>01</i>Shipper</div><div className="box-v">the Trader (Hong Kong)</div></div>
              <div className="box" style={{ border: 0 }}><div className="box-k"><i>02</i>Consignee</div><div className="box-v">to order of the Issuer SPV</div></div>
              <div className="box" style={{ border: 0 }}><div className="box-k"><i>03</i>Goods</div><div className="box-v mono">99.6 t rendered animal fat · 5 × 20′ ISO tank</div></div>
            </div>
            <div className="btn-row" style={{ marginTop: 22 }}>
              <button className="btn primary">Issue a cargo note</button>
              <button className="btn">Contact the desk</button>
              <button className="btn chf">Size a note</button>
              <button className="btn ghost">Read everything</button>
            </div>
            <div className="table-wrap" style={{ marginTop: 22 }}><table className="table"><thead><tr><th>Document</th><th>Signer</th><th>Status</th></tr></thead><tbody>
              <tr><td>Assay</td><td>the Inspector</td><td className="ok">signed</td></tr>
              <tr><td>eBL</td><td>the ocean carrier</td><td className="amber">pending</td></tr>
              <tr><td>Assay, second copy</td><td>the Trader</td><td className="bad">rejected · wrong role</td></tr>
            </tbody></table></div>
          </Reveal>
          <Reveal delay={1}><Specimen /></Reveal>
        </div>
      </section>

      {/* MOTIF */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">05 · The drawing</div>
            <h2 className="h2">The corridor, drawn in ink and sealed at each execution.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>The only illustration in the identity. A tank container moves by rail from the renderer's gate, across the border, into the bonded terminal, up the gantry, aboard the vessel and on to Busan. The financed container is the single navy object. Five seals are applied where the documents are executed and a gilt one on redemption. Under reduced motion the scene holds at the lift. The same corridor runs as the rule beneath the navigation on every page.</p></Reveal>
          <div className="brand-scene" style={{ marginTop: 28 }}><CargoJourney drive="scroll" /></div>
          <p className="small muted" style={{ marginTop: 10 }}>Advanced here by scrolling; on the overview it runs as a 28-second cycle.</p>
        </div>
      </section>

      {/* ENGRAVING */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">06 · The engraving</div>
            <h2 className="h2">Tone is the space between lines, never a grey.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Every graphic on this site is engraved and drawn parametrically: no bitmaps, no icon set, no library. The reference is the object a bank produced when it wanted to be believed — the bearer certificate, the Admiralty chart, the shipping line's vignette. Rosettes are <code>r(θ) = R + a·sin(kθ + φ)</code>, layered six deep at slightly different petal counts. Hatching carries tone by how close the burin runs, struck at 38°, and crosses itself to reach a true dark. Light falls from the upper left on every plate, so each shell is modelled band by band and each shadow falls to the right.</p></Reveal>
          <div className="grid cols-3" style={{ marginTop: 32 }}>
            <Reveal delay={1}><div className="box" style={{ height: '100%' }}>
              <div className="box-k"><i>6.1</i>Guilloché</div>
              <div style={{ display: 'grid', placeItems: 'center', padding: '10px 0', color: 'var(--navy)' }}><Rosette size={132} R={46} a={13} petals={11} layers={6} opacity={0.85} /></div>
              <p className="small" style={{ color: 'var(--ink-2)' }}>The same curve serves the medallion under a denomination and the braid round a border. The border repeats at a pitch fixed in pixels, so it never stretches into a doily.</p>
            </div></Reveal>
            <Reveal delay={2}><div className="box" style={{ height: '100%' }}>
              <div className="box-k"><i>6.2</i>Hatching</div>
              <div style={{ padding: '10px 0' }}><HatchScale /></div>
              <p className="small" style={{ color: 'var(--ink-2)' }}>Four tones at 7, 5, 3.4 and 2.4 units between lines, crosshatching to about 60% for the deepest shade. A flat grey fill appears nowhere on the site.</p>
            </div></Reveal>
            <Reveal delay={3}><div className="box" style={{ height: '100%' }}>
              <div className="box-k"><i>6.3</i>The seal</div>
              <div style={{ display: 'grid', placeItems: 'center', padding: '10px 0', color: 'var(--navy)' }}><Seal size={132} /></div>
              <p className="small" style={{ color: 'var(--ink-2)' }}>Two concentric rules, the legend set on the circle, the initials in the middle. The mark and the signature are one device.</p>
            </div></Reveal>
          </div>
          <div style={{ marginTop: 28 }}>
            <Plate n="Plate I" title="The vessel under way" note="The financed container is the one navy object">
              <PlateVessel />
            </Plate>
            <div style={{ marginTop: 28 }}>
              <Plate n="Plate II" title="The corridor, as an Admiralty sheet" note="Schematic · the advance by leg" ratio="960 / 540">
                <CorridorChart />
              </Plate>
            </div>
          </div>
        </div>
      </section>

      {/* VOICE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">07 · Voice</div>
            <h2 className="h2">Disclose the risk before quoting the return. Name no one who has not executed.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 32 }}>
            {[
              ['Terms of art', 'Used correctly or not at all: obligor, borrowing base, advance rate, tenor, first loss, presentation, perfection. A note "redeems on payment of the letter of credit".'],
              ['Quantified', 'Tonnes, days, dollars and a document reference. "100 t of tallow at US$1,000/t under a US$100,000 letter of credit", not "a commodity transaction".'],
              ['Risk before return', 'Illiquidity, concentration and currency are disclosed before the coupon is quoted, in the same type as the rest, never as a footnote.'],
              ['Roles before names', 'Counterparties are identified by role until they have executed: the Borrower, the Inspector, the Issuing Bank. Thereafter they are named.'],
              ['Referenced', 'Sections, fields and documents carry numbers, as in a term sheet, so that any part of the record can be cited in correspondence.'],
              ['Issuer, not manager', 'The same function underwrites every cargo. Written as a protocol and an issuer of record, never as a discretionary manager.'],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={((i % 3) + 1) as 1 | 2 | 3}><div className="box" style={{ height: '100%' }}><div className="box-k"><i>7.{i + 1}</i>{t}</div><p className="small" style={{ color: 'var(--ink-2)' }}>{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* RULES */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">08 · Rules</div>
            <h2 className="h2">Standing instructions.</h2></Reveal>
          <div className="box-row" style={{ marginTop: 28, border: '1px solid var(--rule)' }}>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>Do</i></div>
              <ul className="brand-list">
                <li>Set every figure and identifier in the monospace, without exception.</li>
                <li>Apply the seal only to an instrument that has been executed, or to the mark itself.</li>
                <li>Rule in ink, and share a rule between adjacent fields.</li>
                <li>Keep corners square; two pixels is the maximum radius.</li>
                <li>Let the corridor drawing remain the only image. No photography of vessels.</li>
                <li>Leave the margins wide. Air is the cheapest thing on the page and the most expensive-looking.</li>
              </ul>
            </div>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>Don't</i></div>
              <ul className="brand-list">
                <li>Italics, serifs, gradients, glows, frosted panels or shadow on a card.</li>
                <li>A second blue, a brightened navy, or gilt used as a fill rather than a hairline.</li>
                <li>Bricolage Grotesque outside the wordmark and the seal, a heading heavier than 600, or a wall of logos belonging to institutions that have not executed.</li>
                <li>Rounded pills, soft corners, translucent navigation.</li>
                <li>Seamless, unlock, leverage as a verb, revolutionise, ecosystem.</li>
              </ul>
            </div>
          </div>
          <div className="btn-row" style={{ marginTop: 28 }}>
            <Link to="/" className="btn primary">See it on the overview</Link>
            <Link to="/docs/23-brand-identity" className="btn ghost">The style note</Link>
            <Link to="/docs/24-elite-frontends" className="btn ghost">Why it is engraved</Link>
            <Link to="/docs/22-design-benchmark" className="btn ghost">The market review</Link>
          </div>
        </div>
      </section>

      <style>{`
        .brand-marks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid var(--rule)}
        .brand-marks .box{border:0;border-right:1px solid var(--rule);padding:20px}
        .brand-marks .box:last-child{border-right:0}
        .brand-mark-row{display:flex;align-items:center;gap:22px;padding:22px 0 16px;min-height:150px}
        @media(max-width:900px){.brand-marks{grid-template-columns:1fr}.brand-marks .box{border-right:0;border-bottom:1px solid var(--rule)}.brand-marks .box:last-child{border-bottom:0}}
        .brand-swatches{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:14px}
        .brand-swatch-c{height:110px;border:1px solid var(--rule)}
        @media(max-width:1100px){.brand-swatches{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media(max-width:600px){.brand-swatches{grid-template-columns:repeat(2,minmax(0,1fr))}}
        .brand-scene{border:1px solid var(--rule);background:var(--art-bg);height:clamp(220px,28vw,420px);overflow:hidden}@media (max-width:700px){.brand-scene{height:auto}}
        .brand-list{margin:0;padding-left:18px;display:grid;gap:8px;color:var(--ink-2);font-size:15px}
      `}</style>
    </main>
  )
}
