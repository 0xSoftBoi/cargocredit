import { usePageMeta } from '../lib/seo'
import { Link } from 'react-router-dom'

const PLANNED: [string, string, string, string][] = [
  ['Smart-contract security audit', 'Independent audit firm', 'Before the first note is deployed', 'Not engaged'],
  ['Reserve attestation', 'Independent accountant, AICPA or ISAE 3000 standard', 'Monthly, from the first deployed cargo', 'Not engaged'],
  ['Circuit review', 'Zero-knowledge specialist', 'Before ZK mode is enabled for any cargo', 'Not engaged'],
  ['Bug bounty', 'Public programme', 'At mainnet deployment', 'Not launched'],
]

export default function Reports() {
  usePageMeta('Auditor reports', 'Every audit and attestation of Cargo Credit, published in full. None exists yet; this page lists what is planned.')
  return (
    <main className="pg">
      <section className="section pg-hero">
        <div className="wrap">
          <p className="kicker"><Link to="/reserves">Proof of reserves</Link> · Auditor reports</p>
          <h1>Auditor reports.</h1>
          <p className="lede">Every audit and attestation of Cargo Credit will be published here in full, with its date, scope and author. None exists yet: this page lists what is planned and states plainly that none of it has started.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Published</h2><span className="sec-count">0 reports</span></div>
          <div className="card" style={{ textAlign: 'center', padding: 'clamp(28px,5vw,56px)' }}>
            <span className="chop void">Coming soon</span>
            <p className="muted" style={{ margin: '14px auto 0', maxWidth: '56ch' }}>No report has been produced. The contracts are unaudited and no reserves exist to attest, because no notes have been deployed.</p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Planned</h2></div>
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Report</th><th>By</th><th>When</th><th>Status</th></tr></thead>
              <tbody>{PLANNED.map(([r, b, w, s]) => <tr key={r}><td>{r}</td><td data-label="By">{b}</td><td data-label="When">{w}</td><td data-label="Status" className="amber">{s}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>Meanwhile, the live reconciliation on <Link to="/reserves" style={{ textDecoration: 'underline' }}>Proof of reserves</Link> and the open-source contracts and tests are the evidence available.</p>
        </div>
      </section>
    </main>
  )
}
