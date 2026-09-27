import { Link } from 'react-router-dom'
import { Mark } from './Nav'
import { DEAL, P } from '../deals'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div>
          <div className="brand" style={{ color: 'var(--ink)', marginBottom: 12 }}><Mark size={24} /> {P.brand.name}</div>
          <p style={{ maxWidth: '36ch' }}>A protocol for traders to issue USD notes, subscribed in USDT or USDC, against a single cargo, priced by signed attestations. First cargo: US${DEAL.contractUsd.toLocaleString('en-US')} of biofuel feedstock, {DEAL.corridor.origin} → {DEAL.corridor.destination}, for {P.trader.note?.split(';')[0]}.</p>
          <p style={{ marginTop: 14, fontSize: 13 }}>{P.brand.name} · Singapore / Hong Kong / Zürich · September 2026</p>
        </div>
        <div>
          <h4>Product</h4>
          <ul>
            <li><Link to="/desk">For traders · issuance desk</Link></li>
            <li><Link to="/investors">For investors · {DEAL.name}</Link></li>
            <li><Link to="/investors#documents">Documents</Link></li>
            <li><Link to="/stablecoins">USDT and USDC subscription</Link></li>
            <li><Link to="/protocol">Protocol</Link></li>
          </ul>
        </div>
        <div>
          <h4>Docs</h4>
          <ul>
            <li><Link to="/docs/00-executive-summary">Executive summary</Link></li>
            <li><Link to="/docs/19-deal-structure">Deal structure</Link></li>
            <li><Link to="/docs/21-market-data">Market data</Link></li>
            <li><Link to="/docs/11-series-one-term-sheet">Term sheet</Link></li>
          </ul>
        </div>
        <div>
          <h4>Elsewhere</h4>
          <ul>
            <li><Link to={DEAL.contactHref}>{DEAL.contactLabel}</Link></li>
            <li><a href="https://tether.to" target="_blank" rel="noreferrer">tether.to</a></li>
            <li><a href="https://www.circle.com/usdc" target="_blank" rel="noreferrer">circle.com/usdc</a></li>
            <li><a href="https://www.canton.network" target="_blank" rel="noreferrer">canton.network</a></li>
          </ul>
          <p style={{ marginTop: 18, fontSize: 12, color: 'var(--faint)' }}>
            Nothing on this site is an offer to sell or a solicitation to buy securities. Cargo notes are offered only to professional, accredited or institutional investors under FinSA art. 36 (CH), SFA Part 13 exemptions (SG), the professional-investor exemption (HK) and Reg D 506(c) / Reg S (US and elsewhere). This site is advertising within the meaning of art. 68 FinSA; no prospectus has been prepared. Not reviewed by MAS, the SFC or FINMA. <Link to="/legal" style={{ color: 'var(--muted)', textDecoration: 'underline' }}>Important information</Link>.
          </p>
        </div>
      </div>
      <div className="wrap footer-bar">
        <span>© 2026 {P.brand.name}. All rights reserved.</span>
        <span className="footer-links">
          <Link to="/legal#important">Important information</Link>
          <Link to="/legal">Legal</Link>
          <Link to="/docs/12-risk-register">Risk register</Link>
        </span>
        <span className="footer-social">
          <Link to={DEAL.contactHref}>{DEAL.contactLabel}</Link>
        </span>
      </div>
      <style>{`
        .footer-bar{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-top:40px;padding-top:22px;border-top:1px solid var(--line);font-size:13px;color:var(--faint)}
        .footer-links{display:flex;gap:18px}.footer-links a{color:var(--muted)}
        .footer-social{display:flex;gap:14px}.footer-social a{color:var(--muted);display:inline-flex;padding:6px 12px;border:1px solid var(--line);border-radius:999px}.footer-social a:hover{color:var(--ink);border-color:var(--line-2)}
      `}</style>
    </footer>
  )
}
