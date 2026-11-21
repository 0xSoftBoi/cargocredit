import { usePageMeta } from '../lib/seo'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { submitErrorMessage } from '../lib/api'

const ROLES = [
  ['issuer', 'Commodity trader or producer (issuer)'],
  ['lp', 'Investor or institution (liquidity)'],
  ['attestor', 'Inspector, terminal, carrier or bank (attestor)'],
  ['venue', 'Venue, custodian or prime broker'],
  ['press', 'Press'],
  ['other', 'Something else'],
] as const

type State = { phase: 'form' } | { phase: 'sending' } | { phase: 'sent'; id: string } | { phase: 'error'; message: string }

export default function Contact() {
  usePageMeta('Contact', 'Get in touch with the Cargo Credit desk: issuers, investors, attestors and venue partners.')
  const [state, setState] = useState<State>({ phase: 'form' })
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body = Object.fromEntries(f.entries())
    setState({ phase: 'sending' })
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      const j = await r.json().catch(() => null)
      if (!r.ok) { setState({ phase: 'error', message: submitErrorMessage(r.status, j, 'The contact form') }); return }
      setState({ phase: 'sent', id: j.id })
    } catch {
      setState({ phase: 'error', message: 'Could not reach the server. Check your connection and try again.' })
    }
  }

  return (
    <main className="pg">
      <section className="section pg-hero">
        <div className="wrap split top">
          <div>
            <p className="kicker">Contact</p>
            <h1>Get in touch.</h1>
            <p className="lede">Issuers, investors, attestors and venue partners: tell us who you are and what you need, and the desk will reply by email.</p>
            <dl className="kvl" style={{ marginTop: 32 }}>
              <div><dt>Issue notes</dt><dd><Link to="/waitlist">Issuer waitlist (KYB)</Link></dd></div>
              <div><dt>Provide liquidity</dt><dd><Link to="/waitlist/lp">LP waitlist (KYC)</Link></dd></div>
              <div><dt>Application status</dt><dd><Link to="/status">Check an application</Link></dd></div>
              <div><dt>Offices</dt><dd>Singapore · Hong Kong · Zürich</dd></div>
            </dl>
          </div>
          <div>
            {state.phase === 'sent' ? (
              <div className="card success">
                <div className="eyebrow">Received</div>
                <h3>Thank you. Your message is with the desk.</h3>
                <p className="muted small">Reference <span className="mono">{state.id}</span>. We reply from a named person, by email, and never ask for keys or seed phrases.</p>
                <button className="btn sm" onClick={() => setState({ phase: 'form' })}>Send another</button>
              </div>
            ) : (
              <form className="form" onSubmit={submit}>
                <label>Name<input name="name" required autoComplete="name" /></label>
                <label>Work email<input name="email" type="email" required autoComplete="email" /></label>
                <label>Organisation<input name="company" autoComplete="organization" /></label>
                <label>You are<select name="role" required defaultValue="">
                  <option value="" disabled>Choose one</option>
                  {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select></label>
                <label>Jurisdiction<input name="jurisdiction" placeholder="e.g. Singapore" /></label>
                <label>Message<textarea name="message" required rows={6} maxLength={4000} placeholder="Commodity, corridor and size; or ticket size and tranche; or what you would attest." /></label>
                <label className="hp" aria-hidden="true">Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
                <p className="small muted">We use these details only to reply. No cookies, no analytics. See the <Link to="/legal" style={{ textDecoration: 'underline' }}>legal notice</Link>.</p>
                {state.phase === 'error' && <p className="small" style={{ color: 'var(--claret)' }} role="alert">{state.message}</p>}
                <button className="btn primary" type="submit" disabled={state.phase === 'sending'}>{state.phase === 'sending' ? 'Sending…' : 'Send message'}</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
