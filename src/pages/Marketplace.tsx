import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'

/**
 * Open marketplace: every cargo deal created through CargoFactory.
 * Production reads listDeals() on-chain; the genesis deal is shown statically.
 */
const deals = [
  {
    id: 'CN-001',
    issuer: 'Inter-Asia Energy',
    cargo: '100 t biofuel feedstock · Mongolia → Tianjin → Korea',
    size: 'US$100,000 LC',
    advance: 'up to 80% on title, 40% on rail',
    tenor: '~90 days',
    status: 'Live — accepting LP subscriptions',
  },
]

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
          <div className="deal-grid">
            {deals.map(d => (
              <Reveal key={d.id}>
                <article className="card deal-card">
                  <div className="deal-head">
                    <span className="mono">{d.id}</span>
                    <span className="pill live">{d.status}</span>
                  </div>
                  <h3>{d.cargo}</h3>
                  <dl className="facts">
                    <div><dt>Issuer</dt><dd>{d.issuer}</dd></div>
                    <div><dt>Size</dt><dd>{d.size}</dd></div>
                    <div><dt>Advance</dt><dd>{d.advance}</dd></div>
                    <div><dt>Tenor</dt><dd>{d.tenor}</dd></div>
                  </dl>
                  <p><Link to="/investors">View note terms →</Link></p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="cta-row">
              <div className="card">
                <h3>Energy company?</h3>
                <p className="muted">Issue your own cargo notes. Institutions only, KYB required.</p>
                <p><Link className="btn" to="/waitlist">Join the issuer waitlist</Link></p>
              </div>
              <div className="card">
                <h3>Capital to deploy?</h3>
                <p className="muted">Subscribe to cargo notes in USDT. Accredited investors and institutions.</p>
                <p><Link className="btn" to="/waitlist/lp">Join the LP waitlist</Link></p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
