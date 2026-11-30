import { Link } from 'react-router-dom'
import CargoJourney from '../graphics/journey/CargoJourney'
import Disclaimer from '../components/Disclaimer'
import { DOCS } from '../lib/issuance'
import { usePageMeta } from '../lib/seo'
import { DOCUMENTS, NOTICES, fmtDay } from '../content/exchange'

/**
 * The home page, set the way trading houses and exchanges set theirs: one sentence on what the business does, the
 * instrument's key terms beside it, the business lines, the corridor, dated notices and controlled documents, then
 * assurance. Every figure is a protocol constant; nothing is a forecast.
 */

const TERMS: [string, string][] = [
  ['Instrument', 'Senior and junior notes, one cargo per issue'],
  ['Settlement', 'USDT on Ethereum mainnet'],
  ['Advance on title', 'Up to 80% of contract value'],
  ['Maximum LTV', '90% of landed cost'],
  ['Issuer first-loss cover', 'Minimum 200 bps, posted at creation'],
  ['Minimum subscription', 'USD 200,000 / USD 1,000,000'],
  ['Eligibility', 'Approved accredited investors and institutions'],
]

const LINES: [string, string, string, string][] = [
  ['Cargo Notes', 'Closed-end notes financing one identified cargo, in a senior and a junior tranche, settled in USDT.', '/markets/cargo-notes', 'Contract specifications'],
  ['Issuance and settlement', 'A registered issuer creates a cargo, posts first-loss cover and draws advances; proceeds pay out through a fixed waterfall.', '/settlement', 'Issue and redeem'],
  ['Attestation', 'Inspectors, terminals, carriers and banks sign the documents they already issue. Their signatures, not the borrower’s credit, set the advance.', '/protocol', 'How pricing works'],
  ['Assurance', 'Every cargo’s cash, advances, cover, notes outstanding and lien are public contract state, reconciled on the reserves page.', '/reserves', 'Proof of reserves'],
]

/** The demo cargo's documents, in the order they are signed along the corridor. */
const REGISTER = ['lc', 'smgs', 'receipt', 'assay', 'ebl'].map((k) => {
  const d = DOCS.find((x) => x.key === k)!
  return { key: k, title: d.title, ref: d.sample.split(' · ')[0], who: d.who, gate: d.gate, date: d.sample.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? '' }
})

const ASSURE: [string, string, string][] = [
  ['Proof of reserves', 'Live reconciliation of every cargo, and a public JSON feed.', '/reserves'],
  ['Compliance and conduct', 'Know-your-counterparty, sanctions, anti-bribery and sourcing.', '/compliance'],
  ['Security', 'Audit status, testing, change control and API authentication.', '/security'],
  ['Rulebook', 'The marketplace rules in draft, published for comment.', '/rulebook'],
]

export default function Home() {
  usePageMeta('Cargo Credit', 'Cargo Credit finances physical commodity cargoes against documents signed by the parties that handled them, through per-cargo senior and junior USDT notes on Ethereum.')
  return (
    <main className="hm">
      <section className="hm-hero">
        <div className="wrap hm-hero-in">
          <div>
            <h1>Financing physical commodity cargoes against independently attested documents.</h1>
            <p className="hm-lede">Cargo Credit is a marketplace for cargo-backed credit. Registered commodity traders raise against one identified cargo at a time; accredited investors and institutions fund it in USDT. The advance is limited by what the inspector, terminal, carrier and bank have signed.</p>
            <div className="hm-links">
              <Link to="/markets/cargo-notes" className="tl">Contract specifications</Link>
              <Link to="/settlement" className="tl">Issuance and settlement</Link>
              <Link to="/contact" className="tl">Contact the desk</Link>
            </div>
          </div>
          <aside className="hm-terms" aria-label="Key terms">
            <div className="hm-terms-head"><span>Cargo Note · key terms</span><Link to="/markets/cargo-notes">Full specifications</Link></div>
            <dl>{TERMS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="hm-terms-foot">Status: pre-launch. Contracts unaudited; no notes deployed.</div>
          </aside>
        </div>
      </section>

      <section className="hm-sec">
        <div className="wrap">
          <div className="hm-sec-head"><h2>What we do</h2></div>
          <div className="hm-lines">
            {LINES.map(([t, d, to, cta]) => (
              <div key={t} className="hm-line"><h3>{t}</h3><p>{d}</p><Link to={to} className="tl">{cta}</Link></div>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-sec">
        <div className="wrap">
          <div className="hm-sec-head"><h2>First corridor: Ulaanbaatar – Tianjin – Busan</h2><Link to="/learn/the-first-corridor" className="tl">About the corridor</Link></div>
          <div className="hm-corridor">
            <div className="hm-scene"><CargoJourney drive="still" at={0.55} caption={false} /></div>
            <div>
              <p className="hm-p">Rendered animal fat moves by rail from Mongolia through the Zamyn-Üüd crossing to a bonded tank farm in Tianjin, then by sea to Busan, sold CFR against a documentary letter of credit. Each leg produces a document an independent party already issues.</p>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Document</th><th>Issued by</th><th>Evidences</th><th>Date</th></tr></thead>
                  <tbody>{REGISTER.map((r) => <tr key={r.key}><td>{r.title}<span className="dt-sub mono">{r.ref}</span></td><td>{r.who}</td><td className="cap">{r.gate}</td><td className="nowrap">{r.date ? fmtDay(r.date) : ''}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="xp-fine">Demonstration cargo with simulated signing keys. <Link to="/desk">Sign its documents in the attestation desk</Link>.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="hm-sec">
        <div className="wrap hm-two">
          <div>
            <div className="hm-sec-head"><h2>Notices</h2><Link to="/notices" className="tl">All notices</Link></div>
            <ul className="hm-list">
              {NOTICES.slice(0, 5).map((n) => (
                <li key={n.ref}><span className="hm-date">{fmtDay(n.date)}</span><span className="hm-cat">{n.category}</span><Link to={'/notices/' + n.ref.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>{n.title}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="hm-sec-head"><h2>Documents</h2><Link to="/documents" className="tl">Document library</Link></div>
            <ul className="hm-list">
              {DOCUMENTS.filter((d) => d.status !== 'Planned').slice(0, 5).map((d) => (
                <li key={d.code}><span className="hm-date mono">{d.code}</span><span className="hm-cat">{d.status} · v{d.version}</span><Link to={d.to}>{d.title}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="hm-sec">
        <div className="wrap">
          <div className="hm-sec-head"><h2>Risk and compliance</h2></div>
          <div className="hm-assure">
            {ASSURE.map(([t, d, to]) => <Link key={t} to={to} className="hm-tile"><h3>{t}</h3><p>{d}</p></Link>)}
          </div>
        </div>
      </section>

      <section className="hm-sec">
        <div className="wrap hm-two">
          <div>
            <div className="hm-sec-head"><h2>Participation</h2></div>
            <p className="hm-p">Issuers are commodity trading and producing companies admitted after know-your-business review. Liquidity providers are accredited investors and institutions admitted after know-your-customer review and an eligibility check. Every admission is decided by a named reviewer.</p>
            <div className="hm-links"><Link to="/waitlist" className="tl">Apply as an issuer</Link><Link to="/waitlist/lp" className="tl">Apply as a liquidity provider</Link><Link to="/status" className="tl">Application status</Link></div>
          </div>
          <div>
            <div className="hm-sec-head"><h2>Current status</h2></div>
            <table className="spec compact">
              <tbody>
                <tr><th scope="row">Contracts</th><td>Open source, unaudited</td></tr>
                <tr><th scope="row">Onboarding</th><td>Applications reviewed by hand; verification provider pending</td></tr>
                <tr><th scope="row">Notes deployed</th><td>None</td></tr>
                <tr><th scope="row">Secondary trading</th><td>Not operating; block transfers between approved LPs once notes exist</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="hm-sec last">
        <div className="wrap"><Disclaimer /></div>
      </section>
    </main>
  )
}
