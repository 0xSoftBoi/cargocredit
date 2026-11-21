import { Link } from 'react-router-dom'
import { Mark } from './Nav'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div>
          <div className="brand" style={{ color: 'var(--ink)', marginBottom: 12 }}><Mark size={24} /> CargoCredit</div>
          <p style={{ maxWidth: '36ch' }}>An open marketplace for cargo-backed credit on Ethereum. KYB-verified issuers deploy per-cargo notes; accredited LPs subscribe in USDT; advances are priced by signed attestations.</p>
          <p style={{ marginTop: 14, fontSize: 13 }}>Zero 1 Labs · Singapore / Hong Kong / Zürich · October 2026</p>
        </div>
        <div>
          <h4>Product</h4>
          <ul>
            <li><Link to="/exchange">Exchange</Link></li>
            <li><Link to="/exchange/trade">Trade (paper)</Link></li>
            <li><Link to="/exchange/api">Exchange API &amp; MCP</Link></li>
            <li><Link to="/marketplace">Marketplace</Link></li>
            <li><Link to="/protocol">Protocol</Link></li>
            <li><Link to="/desk">Attestation demo</Link></li>
            <li><Link to="/investors">For LPs</Link></li>
          </ul>
        </div>
        <div>
          <h4>Participate</h4>
          <ul>
            <li><Link to="/waitlist">Issue notes · issuer waitlist</Link></li>
            <li><Link to="/waitlist/lp">Provide liquidity · LP waitlist</Link></li>
            <li><Link to="/status">Application status</Link></li>
            <li><Link to="/docs">Docs</Link></li>
          </ul>
        </div>
        <div>
          <h4>Elsewhere</h4>
          <ul>
            <li><a href="https://github.com/0xSoftBoi/cargocredit" target="_blank" rel="noreferrer">GitHub · contracts</a></li>
            <li><Link to="/legal">Legal</Link></li>
          </ul>
          <p style={{ marginTop: 18, fontSize: 12, color: 'var(--faint)' }}>
            Nothing on this site is an offer to sell or a solicitation to buy securities. Cargo notes are offered only to professional, accredited or institutional investors under the applicable exemptions in each jurisdiction. No prospectus has been prepared. The smart contracts are unaudited. Onboarding (Sumsub KYB/KYC) is not yet live. <Link to="/legal" style={{ color: 'var(--muted)', textDecoration: 'underline' }}>Important information</Link>.
          </p>
        </div>
      </div>
      <div className="wrap footer-bar">
        <span>© 2026 CargoCredit. All rights reserved.</span>
        <span className="footer-links">
          <Link to="/legal#important">Important information</Link>
          <Link to="/legal">Legal</Link>
          <Link to="/docs/12-risk-register">Risk register</Link>
        </span>
      </div>
      <style>{`
        .footer-bar{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-top:40px;padding-top:22px;border-top:1px solid var(--line);font-size:13px;color:var(--faint)}
        .footer-links{display:flex;gap:18px}.footer-links a{color:var(--muted)}
      `}</style>
    </footer>
  )
}
