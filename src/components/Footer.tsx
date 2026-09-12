import { Link } from 'react-router-dom'
import { Mark } from './Nav'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div>
          <div className="brand" style={{ color: 'var(--ink)', marginBottom: 12 }}><Mark size={24} /> Cargo Credit</div>
          <p style={{ maxWidth: '36ch' }}>A protocol for traders to issue CHF notes against a single cargo, priced by signed attestations. First cargo: US$100,000 of biofuel, Mongolia → Korea, Interasia (HK).</p>
          <p style={{ marginTop: 14, fontSize: 13 }}>Zero 1 Labs · Singapore / Hong Kong / Zürich · September 2026</p>
        </div>
        <div>
          <h4>Product</h4>
          <ul>
            <li><Link to="/desk">Issuance desk</Link></li>
            <li><Link to="/frankencoin">Frankencoin integration</Link></li>
            <li><Link to="/investors">First issuance</Link></li>
            <li><Link to="/docs/09-competition">Competition</Link></li>
          </ul>
        </div>
        <div>
          <h4>Docs</h4>
          <ul>
            <li><Link to="/docs/00-executive-summary">Executive summary</Link></li>
            <li><Link to="/docs/04-technical-architecture">Architecture</Link></li>
            <li><Link to="/docs/02-legal-and-jurisdictions">Legal spine</Link></li>
            <li><Link to="/docs/11-series-one-term-sheet">Term sheet</Link></li>
          </ul>
        </div>
        <div>
          <h4>Elsewhere</h4>
          <ul>
            <li><a href="https://github.com/0xSoftBoi" target="_blank" rel="noreferrer">github.com/0xSoftBoi</a></li>
            <li><a href="https://frankencoin.com" target="_blank" rel="noreferrer">frankencoin.com</a></li>
            <li><a href="https://www.canton.network" target="_blank" rel="noreferrer">canton.network</a></li>
          </ul>
          <p style={{ marginTop: 18, fontSize: 12, color: 'var(--faint)' }}>
            Nothing on this site is an offer to sell or a solicitation to buy securities. Series one terms are indicative and for counsel. Unit economics are assumptions, not quotes.
          </p>
        </div>
      </div>
    </footer>
  )
}
