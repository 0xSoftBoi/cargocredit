import { usePageMeta } from '../lib/seo'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useWallet } from '../lib/wallet'
import { reviewerAuthHeaders } from '../lib/reviewerAuth'
import { API_BASE } from '../lib/chain'

/**
 * Internal reviewer dashboard. NOT linked from the main nav — operators reach
 * it from the waitlist pages. Manual admission gate: Sumsub verifies identity,
 * a human decides jurisdiction / sanctions / tier, then the relayer script
 * (run locally with the approver key) submits the on-chain EIP-712 approval.
 * No keys ever touch the browser.
 */
interface SumsubReview {
  answer: string | null
  rejectType: string | null
  moderationComment: string | null
  clientComment: string | null
  at: string | null
}

interface Case {
  id: string
  kind: 'issuer' | 'lp'
  wallet: string | null
  company: string | null
  contact: string | null
  email: string | null
  jurisdiction: string | null
  volume: string | null
  commodity: string | null
  tier: string | null
  sumsub_applicant_id: string | null
  sumsub_review: SumsubReview | null
  status: 'pending' | 'kyc_in_progress' | 'approved' | 'declined' | 'relayed'
  tx_hash: string | null
  created_at: string
  updated_at: string
}

const PILL: Record<Case['status'], string> = {
  pending: 'amber',
  kyc_in_progress: 'amber',
  approved: '',
  declined: 'bad',
  relayed: 'chf',
}

const STATUS_LABEL: Record<Case['status'], string> = {
  pending: 'pending',
  kyc_in_progress: 'KYC in progress',
  approved: 'approved — awaiting relay',
  declined: 'declined',
  relayed: 'relayed on-chain',
}

export default function Review() {
  usePageMeta('Review', 'Reviewer console for onboarding applications.')
  const [cases, setCases] = useState<Case[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acting, setActing] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('needs_review')
  const { address, connecting, error: walletError, connect } = useWallet()

  /** Signed fetch of the case list. Pure helper: state updates stay with the callers. */
  const fetchCaseList = useCallback(async (reviewer: `0x${string}`) => {
    const url = `${API_BASE}/api/review/cases`
    const headers = await reviewerAuthHeaders({ method: 'GET', url, address: reviewer })
    const res = await fetch(url, { headers })
    if (!res.ok) throw new Error(`server responded ${res.status}`)
    const body = await res.json()
    return (body.cases ?? []) as Case[]
  }, [])

  const load = useCallback(async () => {
    if (!address) {
      setLoading(false)
      setError('Connect a reviewer wallet to load cases.')
      return
    }
    setLoading(true)
    setError('')
    try {
      setCases(await fetchCaseList(address))
    } catch (e: any) {
      setError(e?.message ?? 'could not load cases')
    } finally {
      setLoading(false)
    }
  }, [address, fetchCaseList])

  useEffect(() => {
    let ignore = false
    const run = async () => {
      if (!address) {
        if (!ignore) {
          setLoading(false)
          setError('Connect a reviewer wallet to load cases.')
        }
        return
      }
      if (!ignore) {
        setLoading(true)
        setError('')
      }
      try {
        const cs = await fetchCaseList(address)
        if (!ignore) setCases(cs)
      } catch (e: any) {
        if (!ignore) setError(e?.message ?? 'could not load cases')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    void run()
    return () => { ignore = true }
  }, [address, fetchCaseList])

  const decide = async (c: Case, decision: 'approve' | 'decline') => {
    if (!address) {
      alert('Connect a reviewer wallet first.')
      return
    }
    if (decision === 'decline' && !window.confirm(`Decline ${c.company ?? c.contact} (${c.id})?`)) return
    setActing(c.id)
    try {
      const url = `${API_BASE}/api/review/cases/${c.id}/decision`
      const reqBody = JSON.stringify({ decision })
      const headers = await reviewerAuthHeaders({ method: 'POST', url, body: reqBody, address })
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: reqBody,
      })
      const body = await res.json().catch(() => null)
      if (!res.ok) throw new Error(body?.error ?? `server responded ${res.status}`)
      await load()
    } catch (e: any) {
      alert(`Decision failed: ${e?.message ?? 'unknown error'}`)
    } finally {
      setActing(null)
    }
  }

  const visible = cases.filter(c =>
    filter === 'all' ? true
    : filter === 'needs_review' ? (c.status === 'pending' || c.status === 'kyc_in_progress')
    : c.status === filter,
  )

  return (
    <main>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="kicker">Internal · operator only</p>
            <h1>Reviewer dashboard</h1>
            <p className="lede">
              Manual admission gate. Sumsub answers “is this identity real” — you decide
              jurisdiction, sanctions, and tier. Approving a case queues it for the relayer
              (run locally with the approver hardware wallet); the relayer submits the
              on-chain EIP-712 approval and marks it relayed.
            </p>
            <p className="muted small">
              Nothing here is automatic: a Sumsub GREEN does not approve admission, and a
              RED does not decline it. No keys are stored in this page or on the server.
            </p>
          </Reveal>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '24px 0', flexWrap: 'wrap' }}>
            {address ? (
              <span className="mono small muted" title="Reviewer wallet — every request is signed with this address">
                {address.slice(0, 10)}…{address.slice(-8)}
              </span>
            ) : (
              <button className="btn primary" onClick={() => void connect()} disabled={connecting}>
                {connecting ? 'Connecting…' : 'Connect reviewer wallet'}
              </button>
            )}
            <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter cases">
              <option value="needs_review">Needs review</option>
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="kyc_in_progress">KYC in progress</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
              <option value="relayed">Relayed</option>
            </select>
            <button className="btn" onClick={() => void load()} disabled={loading}>
              {loading ? 'Loading…' : 'Refresh'}
            </button>
            <span className="muted small mono">{visible.length} case{visible.length === 1 ? '' : 's'}</span>
          </div>

          {walletError && <div className="card"><p className="muted">{walletError}</p></div>}
          {error && <div className="card"><p><strong>Could not load cases.</strong></p><p className="muted">{error}</p></div>}

          {!address ? (
            <div className="card">
              <p><strong>Reviewer sign-in required.</strong></p>
              <p className="muted">
                Every request to the review API is signed with your wallet (EIP-191) and the
                server only accepts signatures from its reviewer allowlist. Connect the
                reviewer wallet to continue — no keys leave your device.
              </p>
            </div>
          ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Kind / tier</th>
                  <th>Jurisdiction</th>
                  <th>Sumsub</th>
                  <th>Status</th>
                  <th>Decision</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(c => {
                  const r = c.sumsub_review
                  const reviewable = c.status === 'pending' || c.status === 'kyc_in_progress'
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.company ?? c.contact ?? '—'}</strong>
                        <br /><span className="muted small">{c.email}</span>
                        <br /><span className="mono small">{c.wallet ?? <em className="muted">no wallet yet</em>}</span>
                        <br /><span className="muted small mono">{c.id} · {new Date(c.created_at).toLocaleString()}</span>
                      </td>
                      <td>{c.kind}{c.tier ? ` · ${c.tier}` : ''}{c.volume ? <><br /><span className="muted small">{c.volume}</span></> : null}</td>
                      <td>{c.jurisdiction ?? '—'}</td>
                      <td>
                        {r?.answer
                          ? <span className={r.answer === 'GREEN' ? 'ok' : r.answer === 'RED' ? 'bad' : 'amber'} style={{ fontWeight: 600 }}>{r.answer}</span>
                          : <span className="muted">no review yet</span>}
                        {r?.rejectType && <><br /><span className="muted small">{r.rejectType}</span></>}
                        {(r?.moderationComment || r?.clientComment) && (
                          <><br /><span className="muted small">{r.moderationComment ?? r.clientComment}</span></>
                        )}
                      </td>
                      <td>
                        <span className={`pill ${PILL[c.status]}`}><span className="dot" />{STATUS_LABEL[c.status]}</span>
                        {c.tx_hash && <><br /><span className="mono small muted">{c.tx_hash.slice(0, 18)}…</span></>}
                      </td>
                      <td>
                        {reviewable ? (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn primary" disabled={acting === c.id} onClick={() => void decide(c, 'approve')}>
                              {acting === c.id ? '…' : 'Approve'}
                            </button>
                            <button className="btn" disabled={acting === c.id} onClick={() => void decide(c, 'decline')}>
                              Decline
                            </button>
                          </div>
                        ) : (
                          <span className="muted small">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {visible.length === 0 && !loading && (
                  <tr><td colSpan={6} className="muted">No cases in this view.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          )}

          <p className="muted small" style={{ marginTop: 24 }}>
            <Link to="/waitlist">← back to the issuer waitlist</Link>
          </p>
        </div>
      </section>
    </main>
  )
}
