import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Fold from '../components/Fold'
import SumsubKyc from '../components/SumsubKyc'
import { useWaitlistSubmit, refreshKycToken } from '../lib/waitlist'

/**
 * LP waitlist: accredited investors and institutions. Application is stored
 * server-side, then Sumsub KYC runs in the embedded WebSDK widget. A human
 * reviewer approves admission; approval registers the wallet in LPRegistry.
 */
export default function WaitlistLP() {
  const [form, setForm] = useState({ name: '', email: '', type: '', jurisdiction: '', wallet: '', ticket: '' })
  const { state, submit } = useWaitlistSubmit()

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const tier = form.type === 'Accredited individual investor' ? 'individual' as const : 'institution' as const
    void submit({
      kind: 'lp',
      wallet: form.wallet.trim(),
      company: form.name.trim(),
      contact: form.name.trim(),
      email: form.email.trim(),
      jurisdiction: form.jurisdiction.trim(),
      volume: form.ticket,
      tier,
    })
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
            <li><strong>KYC + accreditation.</strong> Identity, sanctions screening, and accreditation verification in the widget below.</li>
            <li><strong>Human review.</strong> A reviewer checks jurisdiction, sanctions, and tier — identity verification alone does not admit anyone.</li>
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
            {state.phase === 'kyc' ? (
              <SumsubKyc token={state.token} onNeedToken={() => refreshKycToken(state.id)} />
            ) : state.phase === 'saved' ? (
              <div className="card success">
                <p><strong>Application received.</strong></p>
                <p className="muted">
                  {state.sumsub === 'not_configured'
                    ? 'Identity verification opens soon — your application is saved and we\'ll email you when KYC starts.'
                    : 'Verification is temporarily unavailable — your application is saved and we\'ll email you to complete KYC.'}
                  {' '}Approval registers your wallet in the on-chain LP registry.
                </p>
                <p><Link to="/marketplace">Browse the marketplace →</Link></p>
              </div>
            ) : (
              <form className="form" onSubmit={onSubmit}>
                {state.phase === 'error' && (
                  <div className="card"><p><strong>Something went wrong.</strong></p><p className="muted">{state.message}</p></div>
                )}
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
                <label>Ethereum wallet (for on-chain registration)
                  <input required value={form.wallet} onChange={set('wallet')} placeholder="0x…" pattern="0x[0-9a-fA-F]{40}" title="A 0x Ethereum address" />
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
                <button className="btn primary" type="submit" disabled={state.phase === 'submitting'}>
                  {state.phase === 'submitting' ? 'Submitting…' : 'Apply as LP'}
                </button>
                <p className="muted small">Accredited investors and institutions only. Subject to KYC, sanctions screening, and jurisdictional eligibility.</p>
                <p className="muted small">Operator? <Link to="/review">Open the reviewer dashboard →</Link></p>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </main>
  )
}
