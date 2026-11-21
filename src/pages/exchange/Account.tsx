import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, openPaperAccount, serverMode, setToken, usd, usePrivate, useToken, type Account as Acct, type ApiKey } from '../../exchange/api'
import { ExchangeSubnav } from '../../exchange/components'

interface KeyRow { key_id: string; label: string | null; perms: string; created_at: string; revoked_at: string | null }
interface Ledger { id: string; kind: string; amount: number; ref: string | null; memo: string | null; ts: string }

export default function Account() {
  const token = useToken()
  const priv = usePrivate()
  const [paste, setPaste] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [keys, setKeys] = useState<KeyRow[]>([])
  const [ledger, setLedger] = useState<Ledger[]>([])
  const [fresh, setFresh] = useState<ApiKey | null>(null)
  const [showTok, setShowTok] = useState(false)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (!token) return
    let live = true
    Promise.all([api<KeyRow[]>('GET', '/keys'), api<Ledger[]>('GET', '/account/ledger?limit=100')]).then(([k, l]) => { if (live) { setKeys(k); setLedger(l) } }, () => {})
    return () => { live = false }
  }, [token, nonce])

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setMsg(null)
    try { await fn(); if (ok) setMsg({ ok: true, text: ok }); setNonce((n) => n + 1); priv.reload() } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : 'failed' }) }
  }

  const a: Acct | null = priv.account
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Account</div>
          <h1 className="h1">Your exchange account</h1>
          {msg && <div className={`msg ${msg.ok ? 'ok' : 'err'}`} style={{ marginTop: 16, maxWidth: 640 }}>{msg.text}</div>}
        </div>
      </section>

      {!token ? (
        <section className="section tight" style={{ paddingTop: 0 }}>
          <div className="wrap grid cols-2">
            <div className="card pad-lg">
              <div className="eyebrow">New</div>
              <h3>Open a paper account</h3>
              <p>$1,000,000 paper balance, an API key, and access to every product. The key is stored in this browser and shown to you once.</p>
              <button className="btn primary" style={{ marginTop: 16 }} onClick={() => run(async () => { const r = await openPaperAccount(); setFresh(r.api_key) }, 'Account opened.')}>Open paper account</button>
            </div>
            <div className="card pad-lg">
              <div className="eyebrow">Existing</div>
              <h3>Use an API key</h3>
              <p>Paste a key (<code>ccx_….secret</code>) to sign this browser in.</p>
              <div className="field" style={{ marginTop: 14 }}><input value={paste} onChange={(e) => setPaste(e.target.value.trim())} placeholder="ccx_0123456789abcdef.secret" /></div>
              <button className="btn" style={{ marginTop: 12 }} disabled={!paste} onClick={() => run(async () => { setToken(paste); await api('GET', '/account') }, 'Signed in.')}>Sign in</button>
            </div>
            {serverMode === 'live' && (
              <div className="card pad-lg" style={{ gridColumn: '1 / -1' }}>
                <div className="eyebrow">Live</div>
                <h3>Open a live account with your approved wallet</h3>
                <LiveSignup onDone={(k) => { setFresh(k); setNonce((n) => n + 1) }} onError={(t) => setMsg({ ok: false, text: t })} />
              </div>
            )}
          </div>
        </section>
      ) : (
        <>
          {fresh && (
            <section className="section tight" style={{ paddingTop: 0 }}>
              <div className="wrap">
                <div className="card" style={{ borderColor: 'rgba(242,184,75,.5)' }}>
                  <div className="eyebrow amber">Save this now</div>
                  <p>This is the only time the secret is shown. Use it as <code>Authorization: Bearer …</code> for REST and MCP, or in the WebSocket <code>auth</code> op.</p>
                  <div className="code" style={{ marginTop: 10 }}>{fresh.token}</div>
                  <button className="btn sm" style={{ marginTop: 10 }} onClick={() => { navigator.clipboard?.writeText(fresh.token); setMsg({ ok: true, text: 'Copied.' }) }}>Copy</button>
                </div>
              </div>
            </section>
          )}
          <section className="section tight" style={{ paddingTop: fresh ? undefined : 0 }}>
            <div className="wrap split top">
              <div>
                <div className="eyebrow">Balances</div>
                {a ? (
                  <table className="kv"><tbody>
                    <tr><td>Account</td><td className="mono">{a.id} · {a.kind}{a.name ? ` · ${a.name}` : ''}</td></tr>
                    <tr><td>Cash</td><td>{usd(a.cash)}</td></tr>
                    <tr><td>Unrealized P&amp;L</td><td className={a.unrealized_pnl >= 0 ? 'up' : 'down'}>{usd(a.unrealized_pnl)}</td></tr>
                    <tr><td>Equity</td><td>{usd(a.equity)}</td></tr>
                    <tr><td>Initial margin</td><td>{usd(a.initial_margin)}</td></tr>
                    <tr><td>Maintenance margin</td><td>{usd(a.maintenance_margin)}</td></tr>
                    <tr><td>Locked for delivery</td><td>{usd(a.locked)}</td></tr>
                    <tr><td>Available</td><td><b>{usd(a.available)}</b></td></tr>
                    <tr><td>Open orders / positions</td><td>{a.open_orders} / {a.positions}</td></tr>
                  </tbody></table>
                ) : <p className="muted">loading…</p>}
                <div className="btn-row" style={{ marginTop: 18 }}>
                  <Link to="/exchange/trade" className="btn sm primary">Trade</Link>
                  {a?.kind === 'paper' && <button className="btn sm" onClick={() => run(() => api('POST', '/account/faucet', { amount: 100000 }), 'Added $100,000 paper.')}>+ $100k paper</button>}
                  <button className="btn sm" onClick={() => setShowTok((s) => !s)}>{showTok ? 'Hide' : 'Show'} this browser's key</button>
                  <button className="btn sm" onClick={() => { setToken(null); setMsg({ ok: true, text: 'Signed out. The key still works elsewhere until revoked.' }) }}>Sign out</button>
                </div>
                {showTok && <div className="code" style={{ marginTop: 12 }}>{token}</div>}
              </div>
              <div>
                <div className="eyebrow">API keys</div>
                <div className="table-wrap">
                  <table className="xtable"><thead><tr><th>Key</th><th>Label</th><th>Perms</th><th>Created</th><th /></tr></thead>
                    <tbody>{keys.map((k) => (
                      <tr key={k.key_id} style={k.revoked_at ? { opacity: 0.45 } : undefined}>
                        <td>{k.key_id}{token?.startsWith(k.key_id) ? ' (this browser)' : ''}</td><td>{k.label ?? '—'}</td><td>{k.perms}</td><td>{k.created_at.slice(0, 10)}</td>
                        <td>{!k.revoked_at && !token?.startsWith(k.key_id) && <button className="x" onClick={() => run(() => api('DELETE', `/keys/${k.key_id}`), 'Key revoked.')}>Revoke</button>}{k.revoked_at ? 'revoked' : ''}</td>
                      </tr>
                    ))}</tbody></table>
                </div>
                <div className="btn-row" style={{ marginTop: 12 }}>
                  <button className="btn sm" onClick={() => run(async () => setFresh(await api<ApiKey>('POST', '/keys', { label: 'bot', perms: 'trade' })))}>New trading key</button>
                  <button className="btn sm" onClick={() => run(async () => setFresh(await api<ApiKey>('POST', '/keys', { label: 'agent (read)', perms: 'read' })))}>New read-only key</button>
                </div>
                <p className="small muted" style={{ marginTop: 10 }}>Read-only keys suit agents that should watch markets and your positions without trading.</p>
              </div>
            </div>
          </section>
          <section className="section tight">
            <div className="wrap">
              <div className="eyebrow">Ledger</div>
              <div className="table-wrap scroll-x">
                <table className="xtable"><thead><tr><th>Time</th><th>Type</th><th className="r">Amount</th><th>Reference</th><th>Memo</th></tr></thead>
                  <tbody>{ledger.map((l) => (
                    <tr key={l.id}><td>{l.ts.slice(0, 19).replace('T', ' ')}</td><td>{l.kind.replace(/_/g, ' ')}</td><td className={`r ${l.amount >= 0 ? 'up' : 'down'}`}>{usd(l.amount)}</td><td>{l.ref?.slice(0, 16) ?? ''}</td><td className="muted">{l.memo ?? ''}</td></tr>
                  ))}</tbody></table>
                {!ledger.length && <div className="empty">No entries yet.</div>}
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  )
}

function LiveSignup({ onDone, onError }: { onDone: (k: ApiKey) => void; onError: (t: string) => void }) {
  const [busy, setBusy] = useState(false)
  return (
    <>
      <p>Your wallet must be approved through CargoCredit onboarding (<Link to="/waitlist/lp" style={{ color: 'var(--lime)' }}>waitlist</Link>). You sign one message; no transaction, no gas.</p>
      <button className="btn primary" style={{ marginTop: 14 }} disabled={busy} onClick={async () => {
        setBusy(true)
        try {
          const eth = (window as unknown as { ethereum?: { request: (r: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum
          if (!eth) throw new Error('No injected wallet found')
          const [wallet] = (await eth.request({ method: 'eth_requestAccounts' })) as string[]
          const ch = await api<{ message: string; timestamp: number }>('GET', `/accounts/challenge?wallet=${wallet.toLowerCase()}`, undefined, false)
          const signature = await eth.request({ method: 'personal_sign', params: [ch.message, wallet] })
          const r = await api<{ account: Acct; api_key: ApiKey }>('POST', '/accounts', { wallet: wallet.toLowerCase(), timestamp: ch.timestamp, signature }, false)
          setToken(r.api_key.token)
          onDone(r.api_key)
        } catch (e) { onError(e instanceof Error ? e.message : 'failed') } finally { setBusy(false) }
      }}>{busy ? 'Waiting for wallet…' : 'Connect wallet & sign'}</button>
    </>
  )
}
