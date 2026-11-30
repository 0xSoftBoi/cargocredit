import { Link } from 'react-router-dom'
import Crumbs from '../components/Crumbs'
import { usePageMeta } from '../lib/seo'

const ROWS: [string, string, string][] = [
  ['Smart-contract audit', 'Not performed', 'Planned before the first note is deployed. See audit reports.'],
  ['Source code', 'Public', 'Contracts, circuit, server and site are open source.'],
  ['Automated tests', 'More than 100 Foundry tests in 15 suites', 'Run in continuous integration on every push to main and every pull request, as are the circuit’s Noir tests.'],
  ['Change control', '48-hour timelock', 'Hook, LP registry and attestor root changes take effect 48 hours after proposal.'],
  ['ZK verifier', 'Immutable', 'Fixed at deployment; no setter. The emergency role can suspend the ZK path only.'],
  ['Privileged API requests', 'Signed per request', 'EIP-191 signature over method, path, body hash and time, valid five minutes, from an allowlisted reviewer wallet.'],
  ['Webhooks', 'HMAC verified', 'Verification-provider callbacks are checked against the raw request bytes.'],
  ['Applicant status links', 'Hashed at rest', 'Only a SHA-256 hash of each status token is stored.'],
  ['Rate limiting', '10 submissions per hour per IP', 'On application and contact submissions.'],
  ['Transport', 'HTTPS with HSTS', 'Plus nosniff, frame denial, strict referrer and permissions policies on every API response.'],
  ['Tracking', 'None', 'No cookies and no analytics. The only third-party script is the identity-verification widget, loaded during onboarding.'],
  ['Bug bounty', 'Not launched', 'Planned at mainnet deployment.'],
]

export default function Security() {
  usePageMeta('Security', 'Security statement for Cargo Credit: audit status, testing, change control, API authentication, transport and tracking.')
  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Risk and compliance'], ['Security']]} />
          <div className="xp-title"><div><h1>Security</h1><p className="xp-sub">Document CC-SEC-001 · Version 1.0 · 30 Nov 2026. Each control is stated with its current status.</p></div></div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap">
          <div className="dtable-wrap">
            <table className="dtable">
              <thead><tr><th>Control</th><th>Status</th><th>Detail</th></tr></thead>
              <tbody>{ROWS.map(([c, s, d]) => <tr key={c}><td>{c}</td><td className={/Not |None$/.test(s) && c !== 'Tracking' ? 'amber' : ''}>{s}</td><td className="muted">{d}</td></tr>)}</tbody>
            </table>
          </div>
          <h2 className="xp-h" style={{ marginTop: 40 }}>Reporting a vulnerability</h2>
          <p className="xp-p">Report suspected vulnerabilities through the <Link to="/contact">contact form</Link>, choosing “Something else” and starting the message with “Security”. Do not include exploit details in public issues. We acknowledge reports and will credit researchers who ask to be credited.</p>
        </div>
      </section>
    </main>
  )
}
