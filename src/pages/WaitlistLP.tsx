import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Fold from '../components/Fold'

/**
 * LP waitlist: accredited investors and institutions. KYC/accreditation
 * off-chain, then on-chain registration in LPRegistry unlocks subscriptions.
 */
export default function WaitlistLP() {
  const [form, setForm] = useState({ name: '', email: '', type: '', jurisdiction: '', ticket: '' })
  const [done, setDone] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setDone(true)
  }

  return (
    <main>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="kicker">For liquidity providers</p>
            <h1>Provide liquidity to cargo notes</h1>
            <p className="lede">
              Accredited investors and institutions can subscribe to cargo notes in
              USDT and earn senior or junior yield backed by real cargo. Join the
              waitlist, pass KYC and accreditation, and get access to the marketplace.
            </p>
          </Reveal>
        </div>
      </section>

      <Fold summary="How LP onboarding works">
        <div className="wrap">
          <ol className="steps">
            <li><strong>Apply below.</strong> Choose accredited individual or institution.</li>
            <li><strong>KYC + accreditation.</strong> Identity, source of funds, sanctions screening, and accreditation verification by a licensed provider.</li>
            <li><strong>On-chain registration.</strong> Approved LPs are registered in the <code>LPRegistry</code> contract with their tier. Only registered wallets can call <code>subscribe()</code> on a cargo's controller.</li>
            <li><strong>Subscribe.</strong> Browse live cargos on the marketplace and subscribe in USDT. Senior notes get paid first; junior notes take first loss and the residual.</li>
          </ol>
          <p className="muted small">
            Eligibility mirrors the note terms: Switzerland FinSA art. 36, Singapore SFA
            s.272A/272B, Hong Kong professional investors, US Reg D 506(c) with
            on-chain accreditation attestation. Retail is not admitted.
          </p>
        </div>
      </Fold>

      <section className="section">
        <div className="wrap narrow">
          <Reveal>
            <h2>Join the LP waitlist</h2>
            {done ? (
              <div className="card success">
                <p><strong>Application received.</strong></p>
                <p className="muted">We'll be in touch at {form.email} to start KYC and accreditation. Approval registers your wallet in the on-chain LP registry.</p>
                <p><Link to="/marketplace">Browse the marketplace →</Link></p>
              </div>
            ) : (
              <form className="form" onSubmit={submit}>
                <label>Full name / entity name
                  <input required value={form.name} onChange={set('name')} placeholder="Name" />
                </label>
                <label>Email
                  <input required type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" />
                </label>
                <label>I am a…
                  <select value={form.type} onChange={set('type')} required>
                    <option value="">Select…</option>
                    <option>Accredited individual investor</option>
                    <option>Institution / fund</option>
                    <option>Family office</option>
                  </select>
                </label>
                <label>Country of residence / incorporation
                  <input required value={form.jurisdiction} onChange={set('jurisdiction')} placeholder="e.g. Switzerland" />
                </label>
                <label>Indicative ticket size (USDT)
                  <select value={form.ticket} onChange={set('ticket')} required>
                    <option value="">Select…</option>
                    <option>Under 100k</option>
                    <option>100k – 500k</option>
                    <option>500k – 2m</option>
                    <option>Over 2m</option>
                  </select>
                </label>
                <button className="btn primary" type="submit">Apply as LP</button>
                <p className="muted small">Accredited investors and institutions only. Subject to KYC, sanctions screening, and jurisdictional eligibility.</p>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </main>
  )
}
