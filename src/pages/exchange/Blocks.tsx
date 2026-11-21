import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EXCHANGE_PARAMS as P, PRODUCTS, allListedInstruments, PRODUCT_BY_ROOT } from '../../../shared/exchange-spec.mjs'
import { api, timeLeft, usd, usePrivate, useTickers } from '../../exchange/api'
import { ExchangeSubnav } from '../../exchange/components'

export default function Blocks() {
  const priv = usePrivate()
  const tickers = useTickers()
  const instruments = allListedInstruments()
  const [kind, setKind] = useState<'block' | 'otc'>('block')
  const [symbol, setSymbol] = useState(instruments[0].symbol)
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [qty, setQty] = useState(String(PRODUCT_BY_ROOT[instruments[0].root].blockMin))
  const [price, setPrice] = useState('')
  const [cp, setCp] = useState('')
  const [buyer, setBuyer] = useState('')
  const [seller, setSeller] = useState('')
  const [ref, setRef] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const p = PRODUCT_BY_ROOT[symbol.slice(0, 2)]
  const mark = tickers[symbol]?.mark
  const act = async (fn: () => Promise<unknown>, ok: string) => {
    setMsg(null)
    try { await fn(); setMsg({ ok: true, text: ok }); priv.reload() } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : 'failed' }) }
  }
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap split top">
          <div>
            <div className="eyebrow">Block trading &amp; OTC clearing</div>
            <h1 className="h1">Negotiate privately. <em style={{ color: 'var(--lime)' }}>Clear centrally.</em></h1>
            <p className="lede" style={{ marginTop: 14 }}>
              Agree size and price off-book — by phone, chat or an interdealer broker — then print it on the exchange. Once both principals affirm, the
              trade clears against the same margin and delivery rules as the order book, and the bilateral credit line disappears.
            </p>
            <table className="kv" style={{ marginTop: 20 }}><tbody>
              <tr><td>Affirmation window</td><td>{P.blockAffirmMinutes} minutes</td></tr>
              <tr><td>Price constraint</td><td>within ±{(P.blockBandPct * 100).toFixed(0)}% of mark</td></tr>
              <tr><td>Block minimums</td><td>{PRODUCTS.slice(0, 4).map((x) => `${x.root} ${x.blockMin}`).join(' · ')} · … (per <Link to="/exchange/products" style={{ color: 'var(--lime)' }}>spec</Link>)</td></tr>
              <tr><td>OTC (broker-submitted)</td><td>no minimum; both principals named and both must affirm</td></tr>
              <tr><td>Fees</td><td>taker fee on both sides</td></tr>
              <tr><td>Tape</td><td>printed with <code>kind: block</code> or <code>otc</code>; excluded from final-settlement VWAP</td></tr>
            </tbody></table>
          </div>
          <div className="card pad-lg">
            {!priv.token ? <p className="muted">Sign in on the <Link to="/exchange/account" style={{ color: 'var(--lime)' }}>account page</Link> to submit blocks. Your account id is what counterparties need.</p> : (
              <div className="ticket" style={{ padding: 0 }}>
                <div className="small muted">Your account id: <code style={{ color: 'var(--ink)' }}>{priv.account?.id}</code></div>
                <div className="seg">
                  <button className={kind === 'block' ? 'on' : ''} onClick={() => setKind('block')}>Block (principal)</button>
                  <button className={kind === 'otc' ? 'on' : ''} onClick={() => setKind('otc')}>OTC (broker)</button>
                </div>
                <label>Contract
                  <select value={symbol} onChange={(e) => { setSymbol(e.target.value); setQty(String(PRODUCT_BY_ROOT[e.target.value.slice(0, 2)].blockMin)) }}>
                    {instruments.map((i) => <option key={i.symbol} value={i.symbol}>{i.symbol} · {i.label}</option>)}
                  </select>
                </label>
                {kind === 'block' && (
                  <div className="sides">
                    <button className={`buy ${side === 'buy' ? 'on' : ''}`} onClick={() => setSide('buy')}>I buy</button>
                    <button className={`sell ${side === 'sell' ? 'on' : ''}`} onClick={() => setSide('sell')}>I sell</button>
                  </div>
                )}
                <div className="row2">
                  <label>Qty (min {kind === 'block' ? p.blockMin : 1})<input value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ''))} /></label>
                  <label>Price ({p.priceUnit})<input value={price} onChange={(e) => setPrice(e.target.value)} placeholder={mark != null ? String(mark) : ''} /></label>
                </div>
                {kind === 'block' ? (
                  <label>Counterparty account id<input value={cp} onChange={(e) => setCp(e.target.value.trim())} placeholder="acc_…" /></label>
                ) : (
                  <div className="row2">
                    <label>Buyer account<input value={buyer} onChange={(e) => setBuyer(e.target.value.trim())} placeholder="acc_…" /></label>
                    <label>Seller account<input value={seller} onChange={(e) => setSeller(e.target.value.trim())} placeholder="acc_…" /></label>
                  </div>
                )}
                <label>Your reference (optional)<input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="desk ticket / chat id" /></label>
                <div className="sum">
                  <div><span>Notional</span><b>{usd((Number(qty) || 0) * p.contractSize * (Number(price) || mark || 0), 0)}</b></div>
                  <div><span>Fee per side</span><b>{usd((Number(qty) || 0) * p.takerFee)}</b></div>
                </div>
                <button className="go buy" onClick={() => act(() => kind === 'block'
                  ? api('POST', '/blocks', { symbol, side, qty: Number(qty), price: Number(price), counterparty: cp, reference: ref || undefined })
                  : api('POST', '/otc', { symbol, qty: Number(qty), price: Number(price), buyer, seller, reference: ref || undefined }), 'Submitted — waiting for affirmation.')}>
                  Submit for clearing
                </button>
                {msg && <div className={`msg ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
              </div>
            )}
          </div>
        </div>
      </section>

      {priv.token && (
        <section className="section tight">
          <div className="wrap">
            <div className="eyebrow">Your blocks &amp; OTC trades</div>
            <div className="table-wrap scroll-x">
              <table className="xtable"><thead><tr><th>Submitted</th><th>Kind</th><th>Contract</th><th>Your side</th><th className="r">Qty</th><th className="r">Price</th><th>Buyer ✓</th><th>Seller ✓</th><th>Status</th><th>Window</th><th /></tr></thead>
                <tbody>{priv.blocks.map((b) => {
                  const mine = b.your_side ?? (b.buyer === priv.account?.id ? 'buy' : b.seller === priv.account?.id ? 'sell' : 'broker')
                  const needMine = b.status === 'pending' && ((mine === 'buy' && !b.buyer_affirmed) || (mine === 'sell' && !b.seller_affirmed))
                  return (
                    <tr key={b.id}>
                      <td>{b.created_at.slice(5, 19).replace('T', ' ')}</td><td>{b.kind}</td><td>{b.symbol}</td><td className={mine === 'buy' ? 'up' : mine === 'sell' ? 'down' : ''}>{mine}</td>
                      <td className="r">{b.qty}</td><td className="r">{b.price}</td><td>{b.buyer_affirmed ? '✓' : '·'}</td><td>{b.seller_affirmed ? '✓' : '·'}</td>
                      <td title={b.reason ?? undefined}>{b.status}</td><td>{b.status === 'pending' ? timeLeft(b.expires_at) : '—'}</td>
                      <td><div className="acts">
                        {needMine && <button className="x" onClick={() => act(() => api('POST', `/blocks/${b.id}/affirm`, {}), 'Affirmed.')}>Affirm</button>}
                        {b.status === 'pending' && <button className="x" onClick={() => act(() => api('POST', `/blocks/${b.id}/reject`, { reason: 'declined' }), 'Rejected.')}>{mine === 'broker' ? 'Withdraw' : 'Reject'}</button>}
                      </div></td>
                    </tr>
                  )
                })}</tbody></table>
              {!priv.blocks.length && <div className="empty">None yet.</div>}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
