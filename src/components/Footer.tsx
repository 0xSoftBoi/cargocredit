import { Link } from 'react-router-dom'
import { Mark } from './Nav'
import ThemeSwitcher from '../theme/ThemeSwitcher'

/**
 * The footer, set the way a regulated firm sets one: the link columns, then the entity and regulatory position beside
 * the risk disclosure in two columns of small type, then the bar.
 *
 * Every statement here is one the Legal and overview pages already make, in substance and nearly in wording. Nothing
 * claims a licence, registration, audit or review that does not exist; the footer says so in as many words.
 */

const COLUMNS: { h: string; links: [string, string, boolean?][] }[] = [
  { h: 'Markets', links: [['Cargo Note specifications', '/markets/cargo-notes'], ['Market data', '/markets/cargo-notes/data'], ['Hours and calendar', '/markets/cargo-notes/calendar'], ['Fees', '/markets/cargo-notes/fees'], ['Marketplace', '/marketplace'], ['Trade', '/trade']] },
  { h: 'Issuance', links: [['Issue and redeem', '/settlement'], ['Protocol', '/protocol'], ['Attestation desk', '/desk'], ['Apply as an issuer', '/waitlist'], ['Apply as a liquidity provider', '/waitlist/lp'], ['Application status', '/status']] },
  { h: 'Risk and compliance', links: [['Proof of reserves', '/reserves'], ['Audit and attestation reports', '/reports'], ['Rulebook', '/rulebook'], ['Compliance and conduct', '/compliance'], ['Security', '/security'], ['Risk register', '/docs/12-risk-register']] },
  { h: 'Company', links: [['About', '/about'], ['Notices', '/notices'], ['Document library', '/documents'], ['Learn', '/learn'], ['API and connectivity', '/docs/25-api-and-connectivity'], ['Contact', '/contact'], ['Source code', 'https://github.com/0xSoftBoi/cargocredit', true]] },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <Link to="/" className="brand" aria-label="Cargo Credit, overview"><Mark size={24} /><span>Cargo Credit</span></Link>
            <p className="foot-where">Zero 1 Labs · Singapore / Hong Kong / Zürich</p>
          </div>
          <nav className="foot-cols" aria-label="Footer">
            {COLUMNS.map((c) => (
              <div key={c.h}>
                <h4>{c.h}</h4>
                <ul>{c.links.map(([t, to, ext]) => <li key={t}>{ext ? <a href={to} target="_blank" rel="noreferrer">{t}</a> : <Link to={to}>{t}</Link>}</li>)}</ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="foot-legal">
          <div>
            <p>Cargo Credit is an open marketplace for cargo-backed credit on Ethereum, built by Zero 1 Labs. KYB-verified issuers deploy per-cargo senior and junior USDT notes through CargoFactory and post first-loss cover at creation; KYC-verified accredited investors and institutions subscribe in USDT; advances are priced from EIP-712 attestations signed by registered inspectors, terminals, carriers and banks.</p>
            <p>Neither the issuer nor the manager is a licensed financial institution, intermediary or adviser in any jurisdiction. Operating a venue for third-party issuers is a regulated activity in Switzerland, Singapore and Hong Kong, and requires a licence or a licensed partner.</p>
            <p>Nothing on this site is an offer to sell or a solicitation to buy securities. Cargo notes are offered only to professional, accredited or institutional investors under the applicable exemptions, including Rule 506(c) of Regulation D and Regulation S in the United States. No prospectus has been prepared. This site is advertising within the meaning of art. 68 of the Swiss Financial Services Act. See the <Link to="/legal#important">important information</Link>.</p>
          </div>
          <div>
            <p>An investment in a cargo note is illiquid, closed-end and can lose all of its value. There is no redemption window and no secondary market is promised. Repayment depends on a single trader's cargo, a single offtaker's letter of credit, and enforcement in Hong Kong and China. Past or illustrative economics are not a guide to future returns; numbers on this site are assumptions, not quotes.</p>
            <p>The smart contracts are unaudited. Onboarding (Sumsub KYB/KYC) is not yet live, and no cargo notes have been deployed. USDT is a US-dollar-referenced token, not a bank deposit and not covered by depositor protection. Before relying on anything here, read the <Link to="/docs/12-risk-register">risk register</Link>.</p>
          </div>
        </div>

        <div className="foot-bar">
          <span>© 2026 Cargo Credit. All rights reserved.</span>
          <span className="foot-bar-links">
            <Link to="/legal#important">Important information</Link>
            <Link to="/legal">Legal disclaimer</Link>
            <Link to="/compliance#data">Privacy</Link>
            <Link to="/security">Security</Link>
            <Link to="/brand">House style</Link>
            <span title="This site sets no cookies and runs no analytics.">No cookies · no analytics</span>
            <ThemeSwitcher />
          </span>
        </div>
      </div>
    </footer>
  )
}
