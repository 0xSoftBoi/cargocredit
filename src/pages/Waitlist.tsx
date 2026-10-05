import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Fold from '../components/Fold'

/**
 * Issuer waitlist: institutions only. KYB off-chain, then on-chain
 * registration in IssuerRegistry unlocks cargo creation via CargoFactory.
 */
export default function Waitlist() {
  const [form, setForm] = useState({ company: '', contact: '', email: '', jurisdiction: '', volume: '', commodity: '' })
  const [done, setDone] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    // MVP: store locally; production wires to the KYB provider queue.
    setDone(true)
  }

  return (
    <main>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="kicker">For energy companies</p>
            <h1>Issue cargo notes on CargoCredit</h1>
            <p className="lede">
              Any energy company can join the marketplace as an issuer. Submit your
              company details, pass KYB, and start issuing cargo notes — one, two, three,
              four, as many cargos as you can document.
            </p>
          </Reveal>
        </div>
      </section>

      <Fold summary="How issuer onboarding works">
        <div className="wrap">
          <ol className="steps">
            <li><strong>Apply below.</strong> Institutions only — legal entity, jurisdiction, and trade volume.</li>
            <li><strong>KYB review.</strong> We verify the company, directors, and sanctions status with a licensed provider. Typically 3–5 business days.</li>
            <li><strong>On-chain registration.</strong> Approved issuers are registered in the <code>IssuerRegistry</code> contract by an approver. Your wallet can then call <code>CargoFactory.createCargo()</code>.</li>
            <li><strong>Issue notes.</strong> Each cargo gets its own advance controller and senior/junior notes. Attestors sign your documents; LPs subscribe in USDT.</li>
          </ol>
          <p className="muted small">
            One cargo, one lien — the factory rejects duplicate cargo commitments, and the
            lien registry enforces a single live lien per cargo across all issuers.
          </p>
        </div>
      </Fold>

      <section className="section">
        <div className="wrap narrow">
          <Reveal>
            <h2>Join the issuer waitlist</h2>
            {done ? (
              <div className="card success">
                <p><strong>Application received.</strong></p>
                <p className="muted">We'll be in touch at {form.email} once your KYB review starts. Approval registers your wallet in the on-chain issuer registry.</p>
                <p><Link to="/marketplace">Browse the marketplace →</Link></p>
              </div>
            ) : (
              <form className="form" onSubmit={submit}>
                <label>Legal company name
                  <input required value={form.company} onChange={set('company')} placeholder="e.g. Pacific Fuels Pte. Ltd." />
                </label>
                <label>Contact name
                  <input required value={form.contact} onChange={set('contact')} placeholder="Full name" />
                </label>
                <label>Work email
                  <input required type="email" value={form.email} onChange={set('email')} placeholder="name@company.com" />
                </label>
                <label>Country of incorporation
                  <input required value={form.jurisdiction} onChange={set('jurisdiction')} placeholder="e.g. Singapore" />
                </label>
                <label>Annual trade volume (USD)
                  <select value={form.volume} onChange={set('volume')} required>
                    <option value="">Select…</option>
                    <option>Under $10m</option>
                    <option>$10m – $50m</option>
                    <option>$50m – $250m</option>
                    <option>Over $250m</option>
                  </select>
                </label>
                <label>Primary commodity
                  <input value={form.commodity} onChange={set('commodity')} placeholder="e.g. biofuel feedstock, LNG, copper concentrate" />
                </label>
                <button className="btn primary" type="submit">Apply as issuer</button>
                <p className="muted small">Institutions only. Individuals and sole traders are not eligible to issue.</p>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </main>
  )
}
