import { Link } from 'react-router-dom'
import { Mark } from './Nav'
import { DEAL, P } from '../deals'
import ThemeSwitcher from '../theme/ThemeSwitcher'

/**
 * The footer, set the way a regulated firm sets one: the link columns, then the entity chain and the risk disclosure in
 * two columns of small type, then the copyright line.
 *
 * The entity chain says who does what, under what law, and what is *not* covered — the regulated firm's habit of
 * stating the limits of its own oversight. Every statement here is one the Legal page already makes. Nothing claims a
 * licence, registration or review that does not exist: there are none, and the footer says so in as many words.
 */

const COLUMNS: { h: string; links: [string, string][] }[] = [
  { h: 'Notes', links: [[DEAL.name, '/investors'], ['Series one', '/docs/11-series-one-term-sheet'], ['Documents', '/investors#documents'], ['Risk register', '/docs/12-risk-register']] },
  { h: 'Issuance', links: [['Issue a note', '/desk'], ['Attest a document', '/desk#attest'], ['Specs & fees', '/specs'], ['Forge check', '/desk?check=forge']] },
  { h: 'Protocol', links: [['How it works', '/protocol'], ['Live data', '/frankencoin'], ['Attestation schema', '/docs/16-attestation-schema'], ['Privacy on Canton', '/docs/05-privacy-canton']] },
  { h: 'Company', links: [['Docs', '/docs'], ['Legal', '/legal'], ['House style', '/brand'], [DEAL.contactLabel, DEAL.contactHref]] },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-top">
          <Link to="/" className="brand" aria-label="Cargo Credit, overview"><Mark size={24} /><span>{P.brand.name}</span></Link>
          <nav className="foot-cols" aria-label="Footer">
            {COLUMNS.map((c) => (
              <div key={c.h}>
                <h4>{c.h}</h4>
                <ul>{c.links.map(([t, to]) => <li key={t}><Link to={to}>{t}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="foot-legal">
          <div>
            <p>{P.brand.name} is the name under which {P.manager.name} develops and operates the protocol software. Cargo notes are issued by {P.issuer.name}, a special-purpose vehicle in {P.issuer.where} that is lender of record, beneficiary of the letter of credit and holder of the security. Each note is secured on one identified cargo and is repaid from the letter of credit on that cargo.</p>
            <p>Neither {P.issuer.name} nor {P.manager.name} holds a licence, registration or authorisation from any financial regulator in any jurisdiction, and none is claimed. Until one is obtained, or a licensed intermediary is engaged, the protocol issues only the {P.issuer.short}'s own notes: opening it to other issuers is a regulated activity in Hong Kong, Singapore and Switzerland.</p>
            <p>This site is advertising within the meaning of art. 68 of the Swiss Financial Services Act. No prospectus has been prepared, and nothing on this site has been reviewed by FINMA, the Monetary Authority of Singapore or the Securities and Futures Commission. Cargo notes are offered only to professional, accredited or institutional investors under the exemptions set out under <Link to="/legal#important">Important information</Link>. Nothing here is an offer to sell or a solicitation to buy any security.</p>
          </div>
          <div>
            <p>An investment in a cargo note is illiquid, closed-end and can lose all of its value. There is no redemption window and no secondary market is promised. Repayment depends on a single trader's cargo, a single offtaker's letter of credit, the movement of the dollar against the franc, and enforcement in Hong Kong and China. Illustrative economics are not a guide to future returns; figures on this site are assumptions, not quotes.</p>
            <p>Notes are subscribed and repaid in ZCHF, a collateralised stablecoin issued by the Frankencoin protocol. ZCHF is not a bank deposit and is not guaranteed by any bank, government or central bank; its peg to the franc can fail. Before relying on anything here, read the <Link to="/docs/12-risk-register">risk register</Link> and the <Link to="/legal#important">important information</Link>.</p>
          </div>
        </div>

        <div className="foot-bar">
          <span>© 2026 {P.brand.name}. All rights reserved.</span>
          <span className="foot-bar-links">
            <Link to="/legal#important">Important information</Link>
            <Link to="/legal">Legal</Link>
            <Link to="/specs">Specs &amp; fees</Link>
            <span title="This site sets no cookies and runs no analytics.">No cookies · no analytics</span>
            <ThemeSwitcher />
          </span>
        </div>
      </div>
    </footer>
  )
}
