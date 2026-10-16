import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'

/**
 * Open marketplace: every cargo deal created through CargoFactory.
 * Production reads listDeals() on-chain. No cargo notes have been deployed
 * yet, so the marketplace reads empty — honestly.
 */
export default function Marketplace() {
  return (
    <main>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="kicker">Open marketplace</p>
            <h1>Cargo notes</h1>
            <p className="lede">
              Every cargo note issued on CargoCredit, from every approved issuer.
              Browse live deals, check the attestations, and subscribe in USDT —
              if you're a registered LP.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="card" style={{ textAlign: 'center', padding: 'clamp(32px, 6vw, 72px)' }}>
              <div className="eyebrow" style={{ justifyContent: 'center' }}>No cargo notes deployed yet</div>
              <h2 className="h2" style={{ margin: '16px auto 0', maxWidth: '26ch' }}>The marketplace opens when the first issuer deploys.</h2>
              <p className="muted" style={{ margin: '14px auto 0', maxWidth: '56ch' }}>
                Production reads <span className="mono">CargoFactory.listDeals()</span> on-chain. Until a KYB-verified
                issuer deploys a per-cargo AdvanceController and its notes, there is nothing to browse and
                nothing to subscribe to — and we will not pretend otherwise.
              </p>
              <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
                <Link className="btn primary" to="/waitlist">Join the issuer waitlist</Link>
                <Link className="btn" to="/waitlist/lp">Join the LP waitlist</Link>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="cta-row">
              <div className="card">
                <h3>Energy company?</h3>
                <p className="muted">Issue your own cargo notes. Institutions only, KYB required.</p>
                <p><Link className="btn" to="/waitlist">Join the issuer waitlist</Link></p>
              </div>
              <div className="card">
                <h3>Capital to deploy?</h3>
                <p className="muted">Subscribe to cargo notes in USDT. Accredited investors and institutions; $200k / $1M minimums. Unregistered, restricted securities — risk of loss.</p>
                <p><Link className="btn" to="/waitlist/lp">Join the LP waitlist</Link></p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
