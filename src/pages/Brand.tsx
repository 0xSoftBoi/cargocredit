import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Tombstone from '../components/Tombstone'
import CargoJourney from '../graphics/journey/CargoJourney'
import { Mark, Wordmark } from '../components/Nav'
import { useTheme } from '../theme/ThemeContext'

/**
 * Brand page. The identity, stated once so that every page, deck and document is set the same way.
 * The idea: Cargo Credit looks like the paperwork it replaces, done properly. Ruled boxes, typed fields, a red chop
 * on anything signed. One typeface, one monospace, paper and ink, two copies of the same document.
 */
const COLOURS: { k: string; name: string; hex: string; dark: string; use: string; var: string }[] = [
  { k: '01', name: 'Paper', hex: '#F2EEE6', dark: '#161615', use: 'The ground. Every page sits on it. The carbon copy inverts it.', var: '--paper' },
  { k: '02', name: 'Field', hex: '#FFFFFF', dark: '#1D1D1B', use: 'The white of a form box: cards, tables, the tombstone, the drawing.', var: '--field' },
  { k: '03', name: 'Ink', hex: '#141414', dark: '#EDE9E0', use: 'All type and every rule. Rules are 1 px of ink at full strength, or a hairline.', var: '--ink' },
  { k: '04', name: 'Pencil', hex: '#77756F', dark: '#8F8B82', use: 'Secondary text, labels, captions. What is written in pencil is not yet signed.', var: '--pencil' },
  { k: '05', name: 'Chop', hex: '#D6301F', dark: '#E8452F', use: 'Signed. The mark, the stamps, the container in the drawing, the signed state. Never decoration, never a warning.', var: '--chop' },
  { k: '06', name: 'Carbon blue', hex: '#2F4DA0', dark: '#7F97E6', use: 'The franc, ZCHF, links. Nothing else is blue.', var: '--blue' },
  { k: '07', name: 'Manila', hex: '#A8701A', dark: '#D39A3A', use: 'Pending, indicative, to be appointed. The colour of a folder that is still open.', var: '--manila' },
]

export default function Brand() {
  const { copy, setCopy } = useTheme()
  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative' }}>
          <div className="eyebrow">00 · Brand</div>
          <h1 className="h-display" style={{ maxWidth: '12ch' }}>The paperwork, <em>kept.</em></h1>
          <p className="lede" style={{ marginTop: 22, maxWidth: '62ch' }}>
            A cargo note is priced by documents other people signed. So the brand is the document: ruled boxes with numbered corners, typed fields, caps labels, and a red chop on anything that has been signed. One typeface, one monospace, paper and ink. Nothing glows, nothing is rounded, nothing is in italics.
          </p>
          <div className="btn-row" style={{ marginTop: 26 }}>
            <button type="button" className={'btn' + (copy === 'original' ? ' primary' : '')} onClick={() => setCopy('original')}>Original</button>
            <button type="button" className={'btn' + (copy === 'carbon' ? ' primary' : '')} onClick={() => setCopy('carbon')}>Carbon copy</button>
            <span className="small muted" style={{ marginLeft: 6 }}>The same document, on paper or as the carbon. Stored in this browser.</span>
          </div>
        </div>
      </section>

      {/* MARK */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">01 · The mark</div>
            <h2 className="h2">A chop. The same seal that lands on every signed document.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '62ch' }}>Two initials in the condensed cut, reversed out of the chop red, inside the double rule of a rubber stamp. It is the only red square on the site that is not a signature, which is the point: the brand is the signature.</p></Reveal>
          <div className="brand-marks" style={{ marginTop: 32 }}>
            <div className="box"><div className="box-k"><i>1.1</i>Mark</div><div className="brand-mark-row"><Mark size={96} /><Mark size={48} /><Mark size={28} /><Mark size={16} /></div><p className="small muted">Reads at 16 px. Minimum clear space: the width of the inner rule on every side.</p></div>
            <div className="box"><div className="box-k"><i>1.2</i>Wordmark</div><div className="brand-mark-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 22 }}><Wordmark size={44} /><Wordmark size={22} /></div><p className="small muted">Bricolage Grotesque, weight 700, width 80, tracking −2%. Mark and name, never one without the other in a header.</p></div>
            <div className="box"><div className="box-k"><i>1.3</i>Chops</div><div className="brand-mark-row" style={{ flexWrap: 'wrap', gap: 18 }}><span className="chop">Signed · inspector</span><span className="chop void">Void · wrong role</span><span className="chop blue">Paid · day 33</span><span className="chop sm">Indicative</span><span className="chop flat sm void">Pre-launch</span></div><p className="small muted">Red for signed and sealed, ink for void and not-yet, blue when francs have moved. Two and a half degrees off square unless set flat in a header.</p></div>
          </div>
        </div>
      </section>

      {/* COLOUR */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">02 · Colour</div>
            <h2 className="h2">Paper, ink, one red, one blue.</h2></Reveal>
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
            <h2 className="h2">One grotesk with a width axis, and a monospace for anything typed.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Bricolage Grotesque does the whole job: condensed and heavy for display, normal width for reading, caps at small sizes for form labels. JetBrains Mono sets every number, identifier, date and typed field, so a figure is never mistaken for prose. There are no italics. The emphasised word in a headline sits on a red rule instead, like a blank that has been filled in.</p></Reveal>
          <div className="box-row" style={{ marginTop: 32, border: '1px solid var(--rule)' }}>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.1</i>Display · 750 / width 78</div>
              <div className="h-display" style={{ fontSize: 'clamp(44px, 6vw, 88px)' }}>Where cargo <em>clears.</em></div>
              <div className="h2" style={{ marginTop: 16 }}>Signatures in. Credit out.</div>
            </div>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.2</i>Reading · 400 / width 100</div>
              <p className="lede">Senior secured notes against a single identified cargo, issued in Swiss francs and subscribed in ZCHF, underwritten by what independent parties have signed rather than by the borrower's name.</p>
              <p className="muted" style={{ marginTop: 12 }}>Body is 16 px on 1.55. Secondary text is pencil, never a lighter weight.</p>
            </div>
          </div>
          <div className="box-row" style={{ marginTop: 18, border: '1px solid var(--rule)' }}>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.3</i>Labels · mono 600 / caps / +14%</div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>01 · Private credit · one cargo at a time</div>
              <div className="box-k"><i>12</i>Consignee</div>
              <div className="pill" style={{ marginTop: 6 }}><span className="dot" />Signed · verified</div>
            </div>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>3.4</i>Typed fields · mono</div>
              <div className="mono" style={{ fontSize: 14, lineHeight: 1.7 }}>CHF 64’000 · LEAD + 9.50% · 40 D EXPECTED · 90 D LEGAL FINAL<br />SMGS 00417 · TKLU 740211-5 · 100.0 t · ULAANBAATAR → TIANJIN<br />eBL TJBU-88112 · to order of the Issuer SPV · 2026-09-24</div>
              <p className="small muted" style={{ marginTop: 10 }}>Swiss thousands separator. Dates ISO. Units with a thin space.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FORM SYSTEM */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">04 · The form</div>
            <h2 className="h2">Every component is a box on a bill of lading.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '50ch' }}>Numbered corner, caps label, the content. Boxes share rules rather than stacking borders. Buttons are ruled boxes; the primary button is a block of ink that turns to the chop on hover. Tables have one ink rule under the header and hairlines between rows. Corners are square. Shadows exist only to lift a document off the desk.</p>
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
          <Reveal delay={1}><Tombstone /></Reveal>
        </div>
      </section>

      {/* MOTIF */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">05 · The drawing</div>
            <h2 className="h2">One cargo, drawn in ink, chopped where it is signed.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>The only illustration the brand has. A tank container goes by rail from the renderer's gate across the border into the bonded terminal, up the crane, onto the ship, to Busan. The container is the one red object. Five chops land where the documents are signed; a blue one when the note is repaid. Under reduced motion it holds at the lift. The same journey runs as the line under the navigation on every page.</p></Reveal>
          <div className="brand-scene" style={{ marginTop: 28 }}><CargoJourney drive="scroll" /></div>
          <p className="small muted" style={{ marginTop: 10 }}>This copy is scrubbed by scrolling. On the overview it plays as a 28-second loop.</p>
        </div>
      </section>

      {/* VOICE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">06 · Voice</div>
            <h2 className="h2">Say the risk first. Name nobody who has not signed.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 32 }}>
            {[
              ['Plain', 'Short sentences. The verb early. No "leverage", no "seamless", no "unlock". A cargo note "is repaid the day the LC pays".'],
              ['Specific', 'Tonnes, days, francs, a check digit. "100 t of tallow at US$1,000/t under a US$100,000 LC", not "a commodity trade".'],
              ['Honest first', '"No liquidity, and we say so first." Disclosures in the same type as everything else, never a footer apology.'],
              ['Roles, not names', 'Counterparties are roles until they sign: the Trader, the Inspector, the Offtaker\'s bank. Then they are named.'],
              ['Numbered', 'Sections, boxes and documents carry numbers like a term sheet, so anything can be cited: "box 12", "section 07".'],
              ['Not a fund', 'The first trader\'s cargo and a stranger\'s twentieth are underwritten by the same function. Write as a protocol, never as a manager.'],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={((i % 3) + 1) as 1 | 2 | 3}><div className="box" style={{ height: '100%' }}><div className="box-k"><i>6.{i + 1}</i>{t}</div><p className="small" style={{ color: 'var(--ink-2)' }}>{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* RULES */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">07 · Rules</div>
            <h2 className="h2">What we do not do.</h2></Reveal>
          <div className="box-row" style={{ marginTop: 28, border: '1px solid var(--rule)' }}>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>Do</i></div>
              <ul className="brand-list">
                <li>Set numbers and identifiers in the monospace, always.</li>
                <li>Use the chop only for something that has been signed, sealed or is the mark.</li>
                <li>Rule with ink. Share borders between adjacent boxes.</li>
                <li>Keep the corners square. Two pixels is the maximum radius.</li>
                <li>Let the drawing be the only picture. No photography of ships.</li>
              </ul>
            </div>
            <div className="box" style={{ border: 0 }}>
              <div className="box-k"><i>Don't</i></div>
              <ul className="brand-list">
                <li>Italics, serifs, gradients, glows, blurred glass, drop shadows on cards.</li>
                <li>Red as a warning or a decoration. Warnings are manila; errors are struck through in ink.</li>
                <li>A second typeface, a second blue, a logo wall of banks that have not signed.</li>
                <li>Round pills, soft corners, glassy navigation bars.</li>
                <li>Words like seamless, unlock, leverage, revolutionise, ecosystem.</li>
              </ul>
            </div>
          </div>
          <div className="btn-row" style={{ marginTop: 28 }}>
            <Link to="/" className="btn primary">See it on the overview</Link>
            <Link to="/docs/23-brand-identity" className="btn ghost">The identity, written up</Link>
            <Link to="/docs/22-design-benchmark" className="btn ghost">The research it answers</Link>
          </div>
        </div>
      </section>

      <style>{`
        .brand-marks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid var(--rule)}
        .brand-marks .box{border:0;border-right:1px solid var(--rule);padding:20px}
        .brand-marks .box:last-child{border-right:0}
        .brand-mark-row{display:flex;align-items:center;gap:22px;padding:22px 0 16px;min-height:150px}
        @media(max-width:900px){.brand-marks{grid-template-columns:1fr}.brand-marks .box{border-right:0;border-bottom:1px solid var(--rule)}.brand-marks .box:last-child{border-bottom:0}}
        .brand-swatches{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:14px}
        .brand-swatch-c{height:110px;border:1px solid var(--rule)}
        @media(max-width:1100px){.brand-swatches{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media(max-width:600px){.brand-swatches{grid-template-columns:repeat(2,minmax(0,1fr))}}
        .brand-scene{border:1px solid var(--rule);background:var(--art-bg);height:clamp(220px,28vw,420px);overflow:hidden}
        .brand-list{margin:0;padding-left:18px;display:grid;gap:8px;color:var(--ink-2);font-size:15px}
      `}</style>
    </main>
  )
}
