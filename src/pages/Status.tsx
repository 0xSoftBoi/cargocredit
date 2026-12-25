import { usePageMeta } from '../lib/seo'
import { useState } from 'react'
import Reveal from '../components/Reveal'
import { API_BASE } from '../lib/chain'

type StatusResult = {
  status: string
  kind: string
  tier: string | null
  tranche: string | null
  next_steps: string
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Under review',
  kyc_in_progress: 'KYC in progress',
  approved: 'Approved',
  relayed: 'Approved — wallet registered on-chain',
  declined: 'Not approved',
}

/**
 * Applicant self-status: paste the token from the waitlist confirmation to
 * see the application status and next steps. The token is the only key —
 * unknown tokens get a bare "not found", no distinguishing detail.
 */
export default function Status() {
  usePageMeta('Application status', 'Check where an issuer or LP application stands.')
  const [token, setToken] = useState('')
  const [result, setResult] = useState<StatusResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault()
    const t = token.trim()
    if (!t) return
    setBusy(true); setError(null); setResult(null)
    try {
      const r = await fetch(`${API_BASE}/api/status/${encodeURIComponent(t)}`)
      if (r.status === 404) { setError('No application found for that link. Check the token and try again.'); return }
      if (!r.ok) { setError('Status lookup is temporarily unavailable.'); return }
      setResult(await r.json())
    } catch {
      setError('Status lookup is temporarily unavailable.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="kicker">Application status</p>
            <h1>Track your application</h1>
            <p className="lede">
              Paste the status token from your waitlist confirmation. You'll see exactly
              where your application stands and what's next — nothing else.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap narrow">
          <Reveal>
            {!result ? (
              <form className="form" onSubmit={lookup}>
                <label>Status token
                  <input
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste your status token"
                    autoComplete="off"
                    spellCheck={false}
                    className="mono"
                  />
                </label>
                <button className="btn primary" type="submit" disabled={busy || !token.trim()}>
                  {busy ? 'Looking up…' : 'Check status'}
                </button>
                {error && <p className="small" style={{ color: 'var(--bad)' }}>{error}</p>}
                <p className="muted small">
                  The token was shown once, on your waitlist confirmation screen. It can't be
                  recovered from our side — if you lost it, contact us with your application email.
                </p>
              </form>
            ) : (
              <div className="card">
                <div className="eyebrow">{result.kind === 'issuer' ? 'Issuer application' : 'LP application'}</div>
                <h2 className="h2" style={{ margin: '12px 0 4px' }}>{STATUS_LABEL[result.status] ?? result.status}</h2>
                {(result.tier || result.tranche) && (
                  <p className="muted">
                    {result.tier ? `Tier: ${result.tier}. ` : ''}
                    {result.tranche ? `Offering tranche: ${result.tranche}.` : ''}
                  </p>
                )}
                <p><strong>Next steps</strong></p>
                <p className="muted" style={{ marginBottom: 0 }}>{result.next_steps}</p>
                <div className="btn-row" style={{ marginTop: 18 }}>
                  <button className="btn sm noarrow" onClick={() => { setResult(null); setToken('') }}>Check another</button>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>
    </main>
  )
}
