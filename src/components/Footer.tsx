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
            <li><Link to="/desk">For traders · issuance desk</Link></li>
            <li><Link to="/investors">For investors · Cargo Note 001</Link></li>
            <li><Link to="/investors#documents">Documents</Link></li>
            <li><Link to="/frankencoin">Frankencoin integration</Link></li>
            <li><Link to="/protocol">Protocol</Link></li>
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
            Nothing on this site is an offer to sell or a solicitation to buy securities. Cargo notes are offered only to professional, accredited or institutional investors under FinSA art. 36 (CH), SFA Part 13 exemptions (SG), the professional-investor exemption (HK) and Reg D 506(c) / Reg S (US and elsewhere). This site is advertising within the meaning of art. 68 FinSA; no prospectus has been prepared. Not reviewed by MAS, the SFC or FINMA. <Link to="/legal" style={{ color: 'var(--muted)', textDecoration: 'underline' }}>Important information</Link>.
          </p>
        </div>
      </div>
      <div className="wrap footer-bar">
        <span>© 2026 Zero 1 Labs. All rights reserved.</span>
        <span className="footer-links">
          <Link to="/legal#important">Important information</Link>
          <Link to="/legal">Legal</Link>
          <Link to="/docs/12-risk-register">Risk register</Link>
        </span>
        <span className="footer-social">
          <a href="https://github.com/0xSoftBoi" target="_blank" rel="noreferrer" aria-label="GitHub"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" /></svg></a>
          <a href="https://x.com/0xSoftBoi" target="_blank" rel="noreferrer" aria-label="X"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-7.2 8.3L23 22h-6.6l-5.2-6.8L5.3 22H2.2l7.7-8.8L1.5 2h6.8l4.7 6.2L18.9 2Zm-1.1 18h1.8L6.3 3.9H4.4L17.8 20Z" /></svg></a>
          <a href="https://www.linkedin.com/company/zero1labs" target="_blank" rel="noreferrer" aria-label="LinkedIn"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 20.4h-3.5v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1ZM7.1 20.4H3.6V9h3.5v11.4ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.5c0 1 .8 1.8 1.8 1.8h20.4c1 0 1.8-.8 1.8-1.8V1.7C24 .8 23.2 0 22.2 0Z" /></svg></a>
        </span>
      </div>
      <style>{`
        .footer-bar{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-top:40px;padding-top:22px;border-top:1px solid var(--line);font-size:13px;color:var(--faint)}
        .footer-links{display:flex;gap:18px}.footer-links a{color:var(--muted)}
        .footer-social{display:flex;gap:14px}.footer-social a{color:var(--muted);display:inline-flex;padding:6px;border:1px solid var(--line);border-radius:999px}.footer-social a:hover{color:var(--ink);border-color:var(--line-2)}
      `}</style>
    </footer>
  )
}
