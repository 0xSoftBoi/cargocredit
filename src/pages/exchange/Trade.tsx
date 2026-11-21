import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PRODUCTS, PRODUCT_BY_ROOT, listedInstruments, tickDecimals, formatPrice, MONTH_NAMES } from '../../../shared/exchange-spec.mjs'
import {
  cancelAll, cancelOrder, compact, hhmmss, num, openPaperAccount, pct, placeOrder, replaceOrder, timeLeft, usd,
  useBook, useCandles, usePrivate, useTicker, useTrades, type Order, type Position,
} from '../../exchange/api'
import { CandleChart, ExchangeSubnav } from '../../exchange/components'

const INTERVALS = ['1m', '5m', '15m', '1h', '4h', '1d']

export default function Trade() {
  const { symbol: param } = useParams()
  const nav = useNavigate()
  const fallback = listedInstruments('CU')[0].symbol
  const symbol = param && /^[A-Z]{2}[FGHJKMNQUVXZ]\d{2}$/.test(param) ? param : fallback
  const root = symbol.slice(0, 2)
  const product = PRODUCT_BY_ROOT[root] ?? PRODUCTS[0]
  const months = listedInstruments(product.root)
  const dec = tickDecimals(product.tick)
  const [interval, setInterval_] = useState('5m')
  const [pick, setPick] = useState<{ sym: string; px: string }>({ sym: '', px: '' })
  const price = pick.sym === symbol ? pick.px : ''
  const setPrice = (px: string) => setPick({ sym: symbol, px })
  const ticker = useTicker(symbol)
  const book = useBook(symbol, 16)
  const trades = useTrades(symbol, 40)
  const candles = useCandles(symbol, interval)
  const priv = usePrivate()

  useEffect(() => { document.title = `${symbol} · CargoCredit Exchange` }, [symbol])

  return (
    <main>
      <ExchangeSubnav />
      <div className="term">
        {/* header */}
        <div className="t-head">
          <div className="sym">
            <select aria-label="Product" value={product.root} onChange={(e) => nav(`/exchange/trade/${listedInstruments(e.target.value)[0].symbol}`)}>
              {PRODUCTS.map((p) => <option key={p.root} value={p.root}>{p.root} · {p.name}</option>)}
            </select>
            <div className="months">
              {months.map((m) => (
                <button key={m.symbol} className={m.symbol === symbol ? 'on' : ''} onClick={() => nav(`/exchange/trade/${m.symbol}`)}>
                  {MONTH_NAMES[m.month]} {String(m.year).slice(2)}
                </button>
              ))}
            </div>
          </div>
          <div className="kv1"><span>{symbol} last</span><b className={`big ${(ticker?.change_24h ?? 0) >= 0 ? 'up' : 'down'}`}>{formatPrice(ticker?.last, product.tick)}</b></div>
          <div className="kv1"><span>24h change</span><b className={(ticker?.change_24h ?? 0) >= 0 ? 'up' : 'down'}>{pct(ticker?.change_pct_24h)}</b></div>
          <div className="kv1"><span>Mark</span><b>{formatPrice(ticker?.mark, product.tick)}</b></div>
          <div className="kv1"><span>24h high / low</span><b>{formatPrice(ticker?.high_24h, product.tick)} / {formatPrice(ticker?.low_24h, product.tick)}</b></div>
          <div className="kv1"><span>24h volume</span><b>{num(ticker?.volume_24h)} <span style={{ color: 'var(--faint)' }}>({compact(ticker?.notional_24h)} USD)</span></b></div>
          <div className="kv1"><span>Open interest</span><b>{num(ticker?.open_interest)}</b></div>
          <div className="kv1"><span>Expiry</span><b>{months.find((m) => m.symbol === symbol) ? timeLeft(months.find((m) => m.symbol === symbol)!.expiry) : '—'}</b></div>
          <div className="kv1"><span>Contract</span><b>{product.contractSize} {product.unit} · tick {product.tick}</b></div>
          <Link to={`/exchange/products/${product.root}`} className="btn sm" style={{ marginLeft: 'auto' }}>Spec</Link>
        </div>

        {/* chart */}
        <div className="t-chart">
          <div className="panel-h">
            <span>{product.name} · {product.priceUnit}</span>
            <div className="tabs">{INTERVALS.map((i) => <button key={i} className={i === interval ? 'on' : ''} onClick={() => setInterval_(i)}>{i}</button>)}</div>
          </div>
          <CandleChart candles={candles} tickDecimals={dec} />
        </div>

        {/* book + tape */}
        <div className="t-book">
          <div className="panel-h"><span>Order book</span><span style={{ textTransform: 'none', letterSpacing: 0 }}>contracts</span></div>
          <OrderBook book={book} tick={product.tick} last={ticker?.last ?? null} onPick={(p) => setPrice(String(p))} />
          <div className="panel-h" style={{ borderTop: '1px solid var(--line)' }}><span>Trades</span></div>
          <div className="tape">
            {trades.slice(0, 24).map((t) => (
              <div className="row" key={t.id}>
                <span className={t.side === 'buy' ? 'up' : 'down'}>{formatPrice(t.price, product.tick)}{t.kind !== 'book' ? <span className="chip" style={{ marginLeft: 6, padding: '0 5px', fontSize: 10 }}>{t.kind}</span> : null}</span>
                <span>{t.qty}</span>
                <span>{hhmmss(t.ts)}</span>
              </div>
            ))}
            {!trades.length && <div className="empty">no prints yet</div>}
          </div>
        </div>

        {/* ticket + account */}
        <div className="t-ticket">
          <Ticket key={symbol} symbol={symbol} price={price} setPrice={setPrice} best={{ bid: book.bids[0]?.[0] ?? null, ask: book.asks[0]?.[0] ?? null }} mark={ticker?.mark ?? null} priv={priv} />
        </div>

        {/* bottom tabs */}
        <div className="t-bottom">
          <Bottom priv={priv} symbol={symbol} />
        </div>
      </div>
    </main>
  )
}

function OrderBook({ book, tick, last, onPick }: { book: ReturnType<typeof useBook>; tick: number; last: number | null; onPick: (p: number) => void }) {
  const max = Math.max(1, ...book.bids.map((b) => b[1]), ...book.asks.map((a) => a[1]))
  const cumulative = (rows: [number, number][]) => {
    const out: [number, number, number][] = []
    for (const [p, q] of rows) out.push([p, q, (out.length ? out[out.length - 1][2] : 0) + q])
    return out
  }
  const asks = cumulative(book.asks)
  const bids = cumulative(book.bids)
  const spread = book.asks[0] && book.bids[0] ? book.asks[0][0] - book.bids[0][0] : null
  const mid = book.asks[0] && book.bids[0] ? (book.asks[0][0] + book.bids[0][0]) / 2 : null
  return (
    <div className="book">
      <div className="row hdr"><span>Price</span><span>Size</span><span>Total</span></div>
      <div className="asks">
        {asks.map(([p, q, c]) => (
          <div className="row" key={p} onClick={() => onPick(p)}>
            <span className="down">{formatPrice(p, tick)}</span><span>{q}</span><span style={{ color: 'var(--faint)' }}>{c}</span>
            <i className="bar bg-down" style={{ width: `${(q / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="mid">
        <b className="tnum">{formatPrice(last, tick)}</b>
        <span style={{ color: 'var(--faint)', fontSize: 11 }}>spread {spread != null ? formatPrice(spread, tick) : '—'}{spread != null && mid ? ` · ${((spread / mid) * 1e4).toFixed(1)} bp` : ''}</span>
      </div>
      <div className="bids">
        {bids.map(([p, q, c]) => (
          <div className="row" key={p} onClick={() => onPick(p)}>
            <span className="up">{formatPrice(p, tick)}</span><span>{q}</span><span style={{ color: 'var(--faint)' }}>{c}</span>
            <i className="bar bg-up" style={{ width: `${(q / max) * 100}%` }} />
          </div>
        ))}
      </div>
      {!book.ready && <div className="empty">loading book…</div>}
    </div>
  )
}

type Priv = ReturnType<typeof usePrivate>

function Ticket({ symbol, price, setPrice, best, mark, priv }: { symbol: string; price: string; setPrice: (p: string) => void; best: { bid: number | null; ask: number | null }; mark: number | null; priv: Priv }) {
  const product = PRODUCT_BY_ROOT[symbol.slice(0, 2)]
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [type, setType] = useState<'limit' | 'market' | 'stop_market' | 'stop_limit'>('limit')
  const [stop, setStop] = useState('')
  const [qty, setQty] = useState('1')
  const [tif, setTif] = useState('GTC')
  const [postOnly, setPostOnly] = useState(false)
  const [reduceOnly, setReduceOnly] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [opening, setOpening] = useState(false)


  const q = Number(qty) || 0
  const refPx = type === 'limit' || type === 'stop_limit' ? Number(price) || mark || 0 : (side === 'buy' ? best.ask : best.bid) ?? mark ?? 0
  const notional = q * product.contractSize * refPx
  const im = notional * product.imPct
  const fee = type === 'limit' && postOnly ? 0 : q * product.takerFee
  const lots = Math.floor(q / product.deliveryLot)

  async function submit() {
    setBusy(true); setMsg(null)
    try {
      const args: Record<string, unknown> = { symbol, side, type, qty: q }
      if (type === 'limit' || type === 'stop_limit') { args.price = Number(price); args.time_in_force = tif; if (postOnly) args.post_only = true }
      if (type === 'stop_market' || type === 'stop_limit') args.stop_price = Number(stop)
      if (reduceOnly) args.reduce_only = true
      const r = await placeOrder(args)
      const o = r.order
      setMsg({ ok: true, text: `${o.side.toUpperCase()} ${o.qty} ${o.symbol} · ${o.status}${o.filled_qty ? ` · filled ${o.filled_qty} @ ${formatPrice(o.avg_fill_price, product.tick)}` : ''}` })
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'order failed' })
    } finally { setBusy(false) }
  }

  if (!priv.token) {
    return (
      <div className="ticket">
        <div className="panel-h" style={{ margin: '-14px -14px 0', borderBottom: '1px solid var(--line)' }}><span>Order entry</span></div>
        <p className="small muted">Open a paper account to trade. You get a $1,000,000 paper balance and an API key (stored in this browser) that also works over REST, WebSocket and MCP.</p>
        <button className="go buy" disabled={opening} onClick={async () => { setOpening(true); try { await openPaperAccount() } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : 'failed' }) } finally { setOpening(false) } }}>
          {opening ? 'Opening…' : 'Open paper account'}
        </button>
        {msg && <div className={`msg ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
        <Link to="/exchange/account" className="small" style={{ color: 'var(--lime)' }}>Already have a key? Paste it on the account page →</Link>
      </div>
    )
  }

  const a = priv.account
  const used = a && a.equity > 0 ? Math.min(1, (a.initial_margin + a.locked) / a.equity) : 0
  return (
    <>
      <div className="ticket">
        <div className="sides">
          <button className={`buy ${side === 'buy' ? 'on' : ''}`} onClick={() => setSide('buy')}>Buy / Long</button>
          <button className={`sell ${side === 'sell' ? 'on' : ''}`} onClick={() => setSide('sell')}>Sell / Short</button>
        </div>
        <div className="seg">
          {(['limit', 'market', 'stop_market', 'stop_limit'] as const).map((t) => (
            <button key={t} className={type === t ? 'on' : ''} onClick={() => { setType(t); if (t !== 'limit') setPostOnly(false) }}>{t.replace('_', ' ')}</button>
          ))}
        </div>
        {(type === 'stop_market' || type === 'stop_limit') && (
          <label>Stop price ({product.priceUnit})<input inputMode="decimal" value={stop} onChange={(e) => setStop(e.target.value)} placeholder={mark != null ? formatPrice(mark, product.tick) : ''} /></label>
        )}
        {(type === 'limit' || type === 'stop_limit') && (
          <label>
            <span style={{ display: 'flex', justifyContent: 'space-between' }}>Limit price ({product.priceUnit})
              <span style={{ display: 'flex', gap: 8 }}>
                <a onClick={() => best.bid != null && setPrice(String(best.bid))} style={{ cursor: 'pointer', color: 'var(--buy)' }}>bid</a>
                <a onClick={() => best.ask != null && setPrice(String(best.ask))} style={{ cursor: 'pointer', color: 'var(--sell)' }}>ask</a>
              </span>
            </span>
            <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder={mark != null ? formatPrice(mark, product.tick) : ''} />
          </label>
        )}
        <div className="row2">
          <label>Qty (contracts)<input inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ''))} /></label>
          {(type === 'limit' || type === 'stop_limit') ? (
            <label>Time in force
              <select value={tif} onChange={(e) => setTif(e.target.value)}>
                {['GTC', 'DAY', 'IOC', 'FOK'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          ) : <label>Size<input disabled value={`${num(q * product.contractSize, 2)} ${product.unit}`} /></label>}
        </div>
        <div className="chk">
          {type === 'limit' && <label><input type="checkbox" checked={postOnly} onChange={(e) => setPostOnly(e.target.checked)} /> Post-only</label>}
          <label><input type="checkbox" checked={reduceOnly} onChange={(e) => setReduceOnly(e.target.checked)} /> Reduce-only</label>
        </div>
        <div className="sum">
          <div><span>Quantity</span><b>{num(q * product.contractSize, 2)} {product.unit}</b></div>
          <div><span>Notional</span><b>{usd(notional)}</b></div>
          <div><span>Initial margin ({(product.imPct * 100).toFixed(0)}%)</span><b>{usd(im)}</b></div>
          <div><span>Fee (max)</span><b>{usd(fee)}</b></div>
          <div><span>Delivery lots at expiry</span><b>{lots} × {product.deliveryLot}{q % product.deliveryLot ? ` + ${q % product.deliveryLot} cash-settled` : ''}</b></div>
        </div>
        <button className={`go ${side}`} disabled={busy || !q || ((type === 'limit' || type === 'stop_limit') && !price) || ((type === 'stop_market' || type === 'stop_limit') && !stop)} onClick={submit}>
          {busy ? 'Sending…' : `${side === 'buy' ? 'Buy' : 'Sell'} ${q || ''} ${symbol}`}
        </button>
        {msg && <div className={`msg ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
      </div>
      {a && (
        <div className="acct">
          <div><span>Account</span><b>{a.name ?? a.id} <span style={{ color: 'var(--amber)' }}>{a.kind}</span></b></div>
          <div><span>Equity</span><b>{usd(a.equity)}</b></div>
          <div><span>Unrealized P&amp;L</span><b className={a.unrealized_pnl >= 0 ? 'up' : 'down'}>{usd(a.unrealized_pnl)}</b></div>
          <div><span>Initial margin</span><b>{usd(a.initial_margin)}</b></div>
          <div><span>Maintenance margin</span><b>{usd(a.maintenance_margin)}</b></div>
          {a.locked > 0 && <div><span>Locked (delivery)</span><b>{usd(a.locked)}</b></div>}
          <div><span>Available</span><b>{usd(a.available)}</b></div>
          <div className="meter"><i style={{ width: `${used * 100}%`, background: used > 0.8 ? 'var(--sell)' : used > 0.5 ? 'var(--amber)' : 'var(--buy)' }} /></div>
          <div><span>Margin used</span><b>{(used * 100).toFixed(1)}%</b></div>
        </div>
      )}
    </>
  )
}

function Bottom({ priv, symbol }: { priv: Priv; symbol: string }) {
  const [tab, setTab] = useState<'positions' | 'open' | 'history' | 'fills' | 'deliveries'>('positions')
  const [err, setErr] = useState<string | null>(null)
  const openCount = priv.orders.length
  const nav = useNavigate()
  const flatten = async (p: Position) => {
    setErr(null)
    try { await placeOrder({ symbol: p.symbol, side: p.qty > 0 ? 'sell' : 'buy', type: 'market', qty: Math.abs(p.qty), reduce_only: true }) } catch (e) { setErr(e instanceof Error ? e.message : 'failed') }
  }
  const sorted = useMemo(() => priv.orders.slice().sort((a, b) => (a.created_at < b.created_at ? 1 : -1)), [priv.orders])
  return (
    <>
      <div className="panel-h">
        <div className="tabs">
          <button className={tab === 'positions' ? 'on' : ''} onClick={() => setTab('positions')}>Positions<span className="ct">{priv.positions.length || ''}</span></button>
          <button className={tab === 'open' ? 'on' : ''} onClick={() => setTab('open')}>Open orders<span className="ct">{openCount || ''}</span></button>
          <button className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>Order history</button>
          <button className={tab === 'fills' ? 'on' : ''} onClick={() => setTab('fills')}>Fills</button>
          <button className={tab === 'deliveries' ? 'on' : ''} onClick={() => setTab('deliveries')}>Deliveries<span className="ct">{priv.deliveries.filter((d) => d.status === 'awaiting_tender' || d.status === 'tendered').length || ''}</span></button>
        </div>
        {tab === 'open' && openCount > 0 && <button className="x" style={{ background: 'none', border: '1px solid var(--line-2)', color: 'var(--ink-2)', borderRadius: 5, font: '11px var(--mono)', padding: '3px 8px', cursor: 'pointer' }} onClick={() => cancelAll().catch((e) => setErr(e.message))}>Cancel all</button>}
      </div>
      {err && <div className="msg err" style={{ margin: 10 }}>{err}</div>}
      {!priv.token ? <div className="empty">Open a paper account to see positions and orders.</div> : (
        <div className="scroll-x">
          {tab === 'positions' && (
            priv.positions.length ? (
              <table className="xtable"><thead><tr><th>Symbol</th><th className="r">Qty</th><th className="r">Avg</th><th className="r">Mark</th><th className="r">Notional</th><th className="r">uPnL</th><th className="r">rPnL</th><th className="r">IM</th><th className="r">Delivery lots</th><th>Expiry</th><th /></tr></thead>
                <tbody>{priv.positions.map((p) => {
                  const pr = PRODUCT_BY_ROOT[p.symbol.slice(0, 2)]
                  return (
                    <tr key={p.symbol}>
                      <td><a onClick={() => nav(`/exchange/trade/${p.symbol}`)} style={{ cursor: 'pointer' }}>{p.symbol}</a></td>
                      <td className={`r ${p.qty > 0 ? 'up' : 'down'}`}>{p.qty > 0 ? '+' : ''}{p.qty}</td>
                      <td className="r">{formatPrice(p.avg_price, pr.tick / 10)}</td><td className="r">{formatPrice(p.mark_price, pr.tick)}</td>
                      <td className="r">{usd(p.notional, 0)}</td>
                      <td className={`r ${p.unrealized_pnl >= 0 ? 'up' : 'down'}`}>{usd(p.unrealized_pnl)}</td>
                      <td className={`r ${p.realized_pnl >= 0 ? 'up' : 'down'}`}>{usd(p.realized_pnl)}</td>
                      <td className="r">{usd(p.initial_margin, 0)}</td>
                      <td className="r">{p.delivery_lots} × {pr.deliveryLot}</td>
                      <td>{p.expiry ? timeLeft(p.expiry) : '—'}</td>
                      <td><button className="x" onClick={() => flatten(p)}>Close</button></td>
                    </tr>
                  )
                })}</tbody></table>
            ) : <div className="empty">No open positions.</div>
          )}
          {tab === 'open' && (sorted.length ? <OrdersTable orders={sorted} live onError={setErr} /> : <div className="empty">No open orders.</div>)}
          {tab === 'history' && (priv.history.length ? <OrdersTable orders={priv.history} /> : <div className="empty">No orders yet.</div>)}
          {tab === 'fills' && (
            priv.fills.length ? (
              <table className="xtable"><thead><tr><th>Time</th><th>Symbol</th><th>Side</th><th className="r">Price</th><th className="r">Qty</th><th>Liquidity</th><th className="r">Fee</th><th className="r">Realized</th></tr></thead>
                <tbody>{priv.fills.slice(0, 100).map((f) => (
                  <tr key={f.id}><td>{f.ts.slice(5, 19).replace('T', ' ')}</td><td>{f.symbol}</td><td className={f.side === 'buy' ? 'up' : 'down'}>{f.side}</td>
                    <td className="r">{formatPrice(f.price, PRODUCT_BY_ROOT[f.symbol.slice(0, 2)].tick)}</td><td className="r">{f.qty}</td><td>{f.liquidity}</td>
                    <td className="r">{usd(f.fee)}</td><td className={`r ${f.realized_pnl >= 0 ? 'up' : 'down'}`}>{usd(f.realized_pnl)}</td></tr>
                ))}</tbody></table>
            ) : <div className="empty">No fills yet.</div>
          )}
          {tab === 'deliveries' && (
            priv.deliveries.length ? (
              <table className="xtable"><thead><tr><th>Delivery</th><th>Symbol</th><th>Role</th><th className="r">Quantity</th><th className="r">Price</th><th className="r">Invoice</th><th>Status</th><th>Deadline</th></tr></thead>
                <tbody>{priv.deliveries.map((d) => (
                  <tr key={d.id}><td><Link to="/exchange/delivery">{d.id.slice(0, 12)}</Link></td><td>{d.symbol}</td><td className={d.role === 'buyer' ? 'up' : 'down'}>{d.role}</td>
                    <td className="r">{num(d.quantity, 2)} {d.unit}</td><td className="r">{d.price}</td><td className="r">{usd(d.invoice, 0)}</td><td>{d.status.replace('_', ' ')}</td>
                    <td>{d.status === 'awaiting_tender' ? timeLeft(d.tender_deadline) : d.accept_deadline && d.status === 'tendered' ? timeLeft(d.accept_deadline) : '—'}</td></tr>
                ))}</tbody></table>
            ) : <div className="empty">No delivery obligations. Positions held through expiry in whole delivery lots go to physical delivery.</div>
          )}
        </div>
      )}
      {priv.token && <div className="small mono" style={{ padding: '8px 14px', color: 'var(--faint)' }}>Viewing {symbol}. Orders route over the WebSocket when connected, REST otherwise.</div>}
    </>
  )
}

function OrdersTable({ orders, live = false, onError }: { orders: Order[]; live?: boolean; onError?: (e: string) => void }) {
  const [edit, setEdit] = useState<string | null>(null)
  const [ep, setEp] = useState('')
  const [eq, setEq] = useState('')
  return (
    <table className="xtable"><thead><tr><th>Time</th><th>Symbol</th><th>Side</th><th>Type</th><th className="r">Price</th><th className="r">Stop</th><th className="r">Filled / Qty</th><th className="r">Avg</th><th>TIF</th><th>Status</th>{live && <th />}</tr></thead>
      <tbody>{orders.map((o) => {
        const tick = PRODUCT_BY_ROOT[o.symbol.slice(0, 2)]?.tick ?? 0.01
        const editing = edit === o.id
        return (
          <tr key={o.id}>
            <td>{o.created_at.slice(5, 19).replace('T', ' ')}</td><td>{o.symbol}</td><td className={o.side === 'buy' ? 'up' : 'down'}>{o.side}</td>
            <td>{o.type.replace('_', ' ')}{o.post_only ? ' · PO' : ''}{o.reduce_only ? ' · RO' : ''}</td>
            <td className="r">{editing ? <input value={ep} onChange={(e) => setEp(e.target.value)} style={{ width: 90, background: 'var(--bg-2)', color: 'var(--ink)', border: '1px solid var(--line-2)', borderRadius: 4, font: '12px var(--mono)', padding: '2px 5px' }} /> : formatPrice(o.price, tick)}</td>
            <td className="r">{formatPrice(o.stop_price, tick)}</td>
            <td className="r">{o.filled_qty} / {editing ? <input value={eq} onChange={(e) => setEq(e.target.value)} style={{ width: 60, background: 'var(--bg-2)', color: 'var(--ink)', border: '1px solid var(--line-2)', borderRadius: 4, font: '12px var(--mono)', padding: '2px 5px' }} /> : o.qty}</td>
            <td className="r">{o.avg_fill_price != null ? formatPrice(o.avg_fill_price, tick / 10) : '—'}</td><td>{o.time_in_force}</td>
            <td title={o.reject_reason ?? undefined}>{o.status.replace('_', ' ')}{o.reject_reason ? ' *' : ''}</td>
            {live && (
              <td><div className="acts">
                {editing ? (
                  <>
                    <button className="x" onClick={async () => { try { await replaceOrder(o.id, { price: ep ? Number(ep) : undefined, qty: eq ? Number(eq) : undefined }); setEdit(null) } catch (e) { onError?.(e instanceof Error ? e.message : 'failed') } }}>Save</button>
                    <button className="x" onClick={() => setEdit(null)}>×</button>
                  </>
                ) : (
                  <>
                    {o.type === 'limit' && <button className="x" onClick={() => { setEdit(o.id); setEp(String(o.price ?? '')); setEq(String(o.qty)) }}>Edit</button>}
                    <button className="x" onClick={() => cancelOrder(o.id).catch((e) => onError?.(e.message))}>Cancel</button>
                  </>
                )}
              </div></td>
            )}
          </tr>
        )
      })}</tbody></table>
  )
}
