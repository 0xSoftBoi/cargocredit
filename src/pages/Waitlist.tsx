import { usePageMeta } from '../lib/seo'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Fold from '../components/Fold'
import SumsubKyc from '../components/SumsubKyc'
import { useWaitlistSubmit, refreshKycToken } from '../lib/waitlist'

/**
 * Issuer waitlist: institutions only. Application is stored server-side, then
 * Sumsub KYB runs in the embedded WebSDK widget. A human reviewer approves
 * admission; approval registers the wallet in IssuerRegistry on-chain.
 */
export default function Waitlist() {
  usePageMeta('Issue notes', 'Join the issuer waitlist: KYB, then per-cargo notes through CargoFactory.')
  const [form, setForm] = useState({ company: '', contact: '', email: '', jurisdiction: '', wallet: '', volume: '', commodity: '' })
  const { state, submit } = useWaitlistSubmit()

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void submit({
      kind: 'issuer',
      wallet: form.wallet.trim(),
      company: form.company.trim(),
      contact: form.contact.trim(),
      email: form.email.trim(),
      jurisdiction: form.jurisdiction.trim(),
      volume: form.volume,
      commodity: form.commodity.trim(),
    })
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
            <li><strong>KYB verification.</strong> Verify the company, directors, and sanctions status in the widget below. Typically 3–5 business days for the full review.</li>
            <li><strong>Human review.</strong> A reviewer checks jurisdiction, sanctions, and eligibility — identity verification alone does not admit anyone.</li>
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
            {state.phase === 'kyc' ? (
              <SumsubKyc token={state.token} onNeedToken={() => refreshKycToken(state.id)} />
            ) : state.phase === 'saved' ? (
              <div className="card success">
                <p><strong>Application received.</strong></p>
                <p className="muted">
                  {state.sumsub === 'not_configured'
                    ? 'Identity verification opens soon — your application is saved and we\'ll email you when KYB starts.'
                    : 'Verification is temporarily unavailable — your application is saved and we\'ll email you to complete KYB.'}
                  {' '}Approval registers your wallet in the on-chain issuer registry.
                </p>
                {state.statusToken ? (
                  <>
                    <p className="muted small">Your status token — save it, it's shown only once:</p>
                    <p className="mono small" style={{ wordBreak: 'break-all', userSelect: 'all' }}>{state.statusToken}</p>
                    <p><Link className="btn sm" to="/status">Track your application →</Link></p>
                  </>
                ) : (
                  <p className="muted small">You can also <Link to="/status">track your application</Link> once the review queue is live.</p>
                )}
                <p><Link to="/marketplace">Browse the marketplace →</Link></p>
              </div>
            ) : (
              <form className="form" onSubmit={onSubmit}>
                {state.phase === 'error' && (
                  <div className="card"><p><strong>Something went wrong.</strong></p><p className="muted">{state.message}</p></div>
                )}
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
                <label>Ethereum wallet (for on-chain registration)
                  <input required value={form.wallet} onChange={set('wallet')} placeholder="0x…" pattern="0x[0-9a-fA-F]{40}" title="A 0x Ethereum address" />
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
                <button className="btn primary" type="submit" disabled={state.phase === 'submitting'}>
                  {state.phase === 'submitting' ? 'Submitting…' : 'Apply as issuer'}
                </button>
                <p className="muted small">Institutions only. Individuals and sole traders are not eligible to issue.</p>
                <p className="muted small">Operator? <Link to="/review">Open the reviewer dashboard →</Link></p>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </main>
  )
}
