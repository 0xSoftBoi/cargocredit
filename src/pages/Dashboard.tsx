import { usePageMeta } from '../lib/seo'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useWallet } from '../lib/wallet'
import { reviewerAuthHeaders } from '../lib/reviewerAuth'
import {
  API_BASE,
  controllerAbi,
  fetchComplianceProfile,
  fetchDeals,
  fetchNotifications,
  fmtDate,
  fmtUSDT,
  isChainConfigured,
  publicClient,
  shortAddr,
  type CargoDeal,
  type ComplianceProfile,
  type Notification,
} from '../lib/chain'

type Position = {
  deal: CargoDeal
  seniorBalance: bigint
  juniorBalance: bigint
  claimableSenior: bigint
  claimableJunior: bigint
  canClaim: boolean
  stage: number
  settled: boolean
}

const STAGE_LABEL = ['Active', 'Redemption triggered', 'Settled']

/**
 * LP portfolio dashboard — per-wallet positions across every cargo deal:
 * holdings, claimable amounts, redemption stage, pending actions, plus
 * the compliance profile and the notification feed.
 */
export default function Dashboard() {
  usePageMeta('Dashboard', 'Your positions across every cargo, claimable amounts, compliance profile and notifications.')
  const { address, connecting, error, connect } = useWallet()
  // Loaded data is tagged with the address it was fetched for; `loading` is
  // derived (no synchronous setState inside the effect) so a wallet switch
  // never flashes the previous wallet's positions.
  const [data, setData] = useState<{
    positions: Position[]
    profile: ComplianceProfile | undefined
    notifications: Notification[] | null | undefined
  } | null>(null)
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<{ for: string; message: string } | null>(null)

  useEffect(() => {
    if (!address) return
    let cancelled = false
    ;(async () => {
      try {
        const [deals, prof, notes] = await Promise.all([
          fetchDeals(),
          fetchComplianceProfile(address),
          fetchNotifications(address, address),
        ])
        if (cancelled) return
        const found: Position[] = []
        for (const deal of deals) {
          const [pos, status, settled] = await Promise.all([
            publicClient.readContract({ address: deal.controller, abi: controllerAbi, functionName: 'lpPosition', args: [address] }),
            publicClient.readContract({ address: deal.controller, abi: controllerAbi, functionName: 'redemptionStatus' }),
            publicClient.readContract({ address: deal.controller, abi: controllerAbi, functionName: 'settled' }),
          ])
          const p = pos as { seniorBalance: bigint; juniorBalance: bigint; claimableSenior: bigint; claimableJunior: bigint; canClaim: boolean }
          if (p.seniorBalance > 0n || p.juniorBalance > 0n) {
            found.push({
              deal,
              seniorBalance: p.seniorBalance,
              juniorBalance: p.juniorBalance,
              claimableSenior: p.claimableSenior,
              claimableJunior: p.claimableJunior,
              canClaim: p.canClaim,
              stage: (status as { stage: number }).stage,
              settled: settled as boolean,
            })
          }
        }
        if (cancelled) return
        setData({ positions: found, profile: prof, notifications: notes })
        setLoadedFor(address)
        setLoadError(null)
      } catch (e) {
        if (!cancelled) setLoadError({ for: address, message: e instanceof Error ? e.message : 'Failed to load positions.' })
      }
    })()
    return () => { cancelled = true }
  }, [address])

  const fresh = loadedFor === address
  const positions = fresh ? data?.positions ?? null : null
  const profile = fresh ? data?.profile : undefined
  const notifications = fresh ? data?.notifications : undefined
  const loading = !!address && !fresh && loadError?.for !== address
  const errorMessage = loadError?.for === address ? loadError.message : null

  const markRead = async () => {
    if (!address || !notifications?.length) return
    try {
      const url = `${API_BASE}/api/notifications/${address}/read`
      const reqBody = JSON.stringify({ all: true })
      const headers = await reviewerAuthHeaders({ method: 'POST', url, body: reqBody, address })
      await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: reqBody,
      })
      setData((d) => (d && loadedFor === address
        ? { ...d, notifications: (d.notifications ?? []).map((n) => ({ ...n, read: true })) }
        : d))
    } catch { /* best-effort */ }
  }

  const totalClaimable = positions?.reduce((a, p) => a + p.claimableSenior + p.claimableJunior, 0n) ?? 0n

  return (
    <main>
      <section className="section tight">
        <div className="wrap">
          <Reveal>
            <p className="kicker">LP dashboard</p>
            <h1>Your positions</h1>
            <p className="lede">
              Every cargo note this wallet holds, what it can claim, and where each
              cargo sits in the redemption lifecycle — read live from the contracts.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          {!address ? (
            <div className="card" style={{ textAlign: 'center', padding: 'clamp(32px, 6vw, 64px)' }}>
              <div className="eyebrow" style={{ justifyContent: 'center' }}>Wallet required</div>
              <h2 className="h2" style={{ margin: '16px auto 0', maxWidth: '26ch' }}>Connect a wallet to see your positions.</h2>
              <p className="muted" style={{ margin: '14px auto 0', maxWidth: '52ch' }}>
                The dashboard reads <span className="mono">lpPosition()</span> on every cargo's
                controller for the connected address. Only approved LPs can hold notes.
              </p>
              <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
                <button className="btn primary" onClick={connect} disabled={connecting}>
                  {connecting ? 'Connecting…' : 'Connect wallet'}
                </button>
                <Link className="btn" to="/waitlist/lp">Join the LP waitlist</Link>
              </div>
              {error && <p className="small" style={{ color: 'var(--bad)', marginTop: 12 }}>{error}</p>}
            </div>
          ) : !isChainConfigured() ? (
            <div className="card">
              <div className="eyebrow amber">Contracts not deployed yet</div>
              <p className="muted" style={{ marginBottom: 0 }}>
                No <span className="mono">CargoFactory</span> address is configured for this build, so there
                is nothing on-chain to read. Positions will appear here automatically once the first
                issuer deploys a cargo.
              </p>
            </div>
          ) : loading ? (
            <p className="muted mono small">reading positions from mainnet…</p>
          ) : errorMessage ? (
            <div className="card">
              <div className="eyebrow bad">Couldn't load positions</div>
              <p className="muted small mono" style={{ marginBottom: 0 }}>{errorMessage}</p>
            </div>
          ) : positions && positions.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'clamp(32px, 6vw, 64px)' }}>
              <div className="eyebrow" style={{ justifyContent: 'center' }}>No positions</div>
              <h2 className="h2" style={{ margin: '16px auto 0', maxWidth: '26ch' }}>This wallet holds no cargo notes.</h2>
              <p className="muted" style={{ margin: '14px auto 0', maxWidth: '52ch' }}>
                Connected as <span className="mono">{shortAddr(address)}</span>. If you subscribed recently,
                check that you're connected with the approved wallet.
              </p>
              <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
                <Link className="btn primary" to="/marketplace">Browse the marketplace</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 24 }}>
                <div className="card">
                  <div className="eyebrow muted">Cargos held</div>
                  <div className="num">{positions?.length ?? 0}</div>
                </div>
                <div className="card">
                  <div className="eyebrow muted">Claimable now</div>
                  <div className="num ok">{fmtUSDT(totalClaimable)}</div>
                  <p className="muted small" style={{ marginBottom: 0 }}>Settled cargos only</p>
                </div>
                {profile && (
                  <div className="card">
                    <div className="eyebrow muted">Your tranche</div>
                    <div className="num" style={{ fontSize: 22 }}>{profile.tranche ?? '—'}</div>
                    <p className="muted small" style={{ marginBottom: 0 }}>
                      {profile.tier ? `${profile.tier} · ` : ''}{profile.accredited_basis ?? 'basis on file'} · status: {profile.status}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid">
                {positions?.map((p) => (
                  <div className="card" key={p.deal.controller}>
                    <span className="idx mono">{shortAddr(p.deal.controller)}</span>
                    <div className="eyebrow" style={{ marginBottom: 8 }}>
                      <span className={p.stage === 2 ? 'amber' : ''}>{STAGE_LABEL[p.stage]}</span>
                    </div>
                    <h3 style={{ marginBottom: 4 }}>Cargo {shortAddr(p.deal.cargo)}</h3>
                    <p className="muted small">Issuer <span className="mono">{shortAddr(p.deal.issuer)}</span> · created {fmtDate(p.deal.createdAt)}</p>
                    <table className="kv">
                      <tbody>
                        <tr><td>Senior notes</td><td className="mono" style={{ textAlign: 'right' }}>{p.seniorBalance.toLocaleString('en-US')}</td></tr>
                        <tr><td>Junior notes</td><td className="mono" style={{ textAlign: 'right' }}>{p.juniorBalance.toLocaleString('en-US')}</td></tr>
                        {p.settled && (
                          <tr><td><strong>Claimable</strong></td><td className="mono num ok" style={{ textAlign: 'right' }}>{fmtUSDT(p.claimableSenior + p.claimableJunior)}</td></tr>
                        )}
                      </tbody>
                    </table>
                    <div className="btn-row" style={{ marginTop: 12 }}>
                      <Link className="btn sm" to={`/marketplace/${p.deal.controller}`}>
                        {p.canClaim ? 'Claim payout →' : 'Cargo detail →'}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {address && notifications !== undefined && notifications !== null && notifications.length > 0 && (
            <div className="card" style={{ marginTop: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Notifications</h3>
                <button className="btn sm noarrow" onClick={markRead}>Mark all read</button>
              </div>
              <ul className="notes">
                {notifications.map((n) => (
                  <li key={n.id} className={n.read ? 'read' : ''}>
                    <strong>{n.title}</strong>
                    <span className="muted small">{n.body}</span>
                    <span className="muted small mono">{new Date(n.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <p className="muted small" style={{ maxWidth: '70ch' }}>
            Positions are read from <span className="mono">AdvanceController.lpPosition()</span> on Ethereum
            mainnet — claimable math replicates <span className="mono">claim()</span> exactly. The notes are
            unregistered, restricted securities; figures are on-chain state, not a promise of return.
          </p>
        </div>
      </section>
    </main>
  )
}
