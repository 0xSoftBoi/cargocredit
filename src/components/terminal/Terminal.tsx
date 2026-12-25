import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  FEES, INSTRUMENTS, INTERVALS, download, fmtPx, fmtSz, fmtUsd, sma, toCsv, useMarket, vwap,
  type Candle, type IntervalKey, type Level, type OrderType, type Side, type Tif,
} from '../../lib/market'
import './terminal.css'

/**
 * The trading terminal preview: instrument header, candles with indicators, depth of market, the tape, an order
 * ticket and a blotter of positions, orders and fills with downloadable reports. Driven by the simulated market in
 * lib/market.ts. `compact` renders the chart and book only, for the overview page.
 */
export default function Terminal({ compact = false }: { compact?: boolean }) {
  const [symbol, setSymbol] = useState(INSTRUMENTS[0].symbol)
  const [interval, setIntervalKey] = useState<IntervalKey>('5m')
  const m = useMarket(symbol, interval)
  const [ticketPx, setTicketPx] = useState<number | null>(null)
  const up = m.stats.change >= 0

  return (
    <div className={'term' + (compact ? ' compact' : '')} role="region" aria-label="Trading terminal (simulated)">
      <header className="term-head">
        <div className="term-inst">
          <select aria-label="Instrument" value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            {INSTRUMENTS.map((i) => <option key={i.symbol} value={i.symbol}>{i.symbol}</option>)}
          </select>
          <span className="term-name">{m.inst.name}</span>
        </div>
        <dl className="term-stats">
          <div><dt>Last</dt><dd className={up ? 'up' : 'dn'}>{fmtPx(m.stats.last)}</dd></div>
          <div><dt>Change</dt><dd className={up ? 'up' : 'dn'}>{up ? '+' : ''}{m.stats.change.toFixed(2)} ({up ? '+' : ''}{m.stats.changePct.toFixed(2)}%)</dd></div>
          <div><dt>Bid / Ask</dt><dd>{fmtPx(m.stats.bid)} / {fmtPx(m.stats.ask)}</dd></div>
          <div className="hide-c"><dt>High / Low</dt><dd>{fmtPx(m.stats.high)} / {fmtPx(m.stats.low)}</dd></div>
          <div className="hide-c"><dt>Volume (face)</dt><dd>{fmtSz(m.stats.volume)}</dd></div>
          <div className="hide-c"><dt>Yield to final</dt><dd>{m.stats.ytf.toFixed(2)}%</dd></div>
        </dl>
        <span className="term-sim" title="Prices, liquidity and fills are generated in your browser. No order reaches a chain or a counterparty.">Simulated</span>
      </header>

      <div className="term-grid">
        <section className="term-chart" aria-label="Price chart">
          <div className="term-bar">
            <div className="seg" role="group" aria-label="Interval">
              {(Object.keys(INTERVALS) as IntervalKey[]).map((k) => (
                <button key={k} className={k === interval ? 'on' : ''} onClick={() => setIntervalKey(k)}>{k}</button>
              ))}
            </div>
          </div>
          <CandleChart candles={m.candles} />
        </section>

        <section className="term-book" aria-label="Order book">
          <OrderBook bids={m.book.bids} asks={m.book.asks} last={m.stats.last} onPick={setTicketPx} rows={compact ? 7 : 9} />
        </section>

        {!compact && (
          <>
            <section className="term-depth" aria-label="Market depth">
              <div className="term-k">Depth of market</div>
              <DepthChart bids={m.book.bids} asks={m.book.asks} />
            </section>
            <section className="term-tape" aria-label="Recent trades">
              <div className="term-k">Time and sales</div>
              <ol className="tape">
                {m.tape.length === 0 && <li className="muted">waiting for prints…</li>}
                {m.tape.slice(0, 18).map((t) => (
                  <li key={t.id} className={t.side === 'buy' ? 'up' : 'dn'}>
                    <span>{new Date(t.t).toLocaleTimeString('en-GB')}</span><span>{fmtPx(t.px)}</span><span>{fmtSz(t.sz)}{t.mine ? ' •' : ''}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section className="term-ticket" aria-label="Order ticket">
              <Ticket key={symbol} m={m} pickPx={ticketPx} />
            </section>
            <section className="term-blotter" aria-label="Positions and orders">
              <Blotter m={m} />
            </section>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------------- chart ---------------- */

function CandleChart({ candles }: { candles: Candle[] }) {
  const [ind, setInd] = useState({ sma20: true, sma50: false, vwap: true, volume: true })
  const [hover, setHover] = useState<number | null>(null)
  const ref = useRef<SVGSVGElement>(null)
  const W = 760, H = 400, PAD_R = 54, PAD_B = 22, VOL_H = ind.volume ? 60 : 0
  const view = candles.slice(-110)
  const lo = Math.min(...view.map((c) => c.l)), hi = Math.max(...view.map((c) => c.h))
  const pad = (hi - lo) * 0.08 || 0.1
  const y = (p: number) => 10 + (1 - (p - (lo - pad)) / (hi - lo + 2 * pad)) * (H - PAD_B - VOL_H - 16)
  const cw = (W - PAD_R) / view.length
  const x = (i: number) => i * cw + cw / 2
  const vmax = Math.max(...view.map((c) => c.v))
  const s20 = sma(candles, 20).slice(-view.length)
  const s50 = sma(candles, 50).slice(-view.length)
  const vw = vwap(view)
  const path = (vals: (number | null)[]) => vals.map((v, i) => (v === null ? '' : `${i && vals[i - 1] !== null ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`)).join('')
  const ticks = Array.from({ length: 5 }, (_, i) => lo - pad + ((hi - lo + 2 * pad) * (i + 0.5)) / 5)
  const h = hover !== null ? view[hover] : view[view.length - 1]
  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const i = Math.floor(((e.clientX - r.left) / r.width) * W / cw)
    setHover(i >= 0 && i < view.length ? i : null)
  }
  return (
    <div className="cchart">
      <div className="cchart-legend">
        <span>O <b>{fmtPx(h.o)}</b></span><span>H <b>{fmtPx(h.h)}</b></span><span>L <b>{fmtPx(h.l)}</b></span><span>C <b>{fmtPx(h.c)}</b></span>
        <span>V <b>{fmtSz(h.v)}</b></span>
        <span className="cchart-t">{new Date(h.t).toLocaleString('en-GB', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
        <span className="cchart-ind">
          {([['sma20', 'SMA 20'], ['sma50', 'SMA 50'], ['vwap', 'VWAP'], ['volume', 'Vol']] as const).map(([k, l]) => (
            <button key={k} className={ind[k] ? 'on ' + k : k} onClick={() => setInd((s) => ({ ...s, [k]: !s[k] }))}>{l}</button>
          ))}
        </span>
      </div>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="cchart-svg" onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={`Candlestick chart, last ${fmtPx(view[view.length - 1].c)}`}>
        {ticks.map((t) => (
          <g key={t}><line x1={0} x2={W - PAD_R} y1={y(t)} y2={y(t)} className="grid" /><text x={W - PAD_R + 6} y={y(t) + 3} className="ax">{t.toFixed(2)}</text></g>
        ))}
        {ind.volume && view.map((c, i) => (
          <rect key={'v' + c.t} x={x(i) - cw * 0.35} width={cw * 0.7} y={H - PAD_B - (c.v / vmax) * VOL_H} height={(c.v / vmax) * VOL_H} className={c.c >= c.o ? 'vol up' : 'vol dn'} />
        ))}
        {view.map((c, i) => {
          const upc = c.c >= c.o
          return (
            <g key={c.t} className={upc ? 'cd up' : 'cd dn'}>
              <line x1={x(i)} x2={x(i)} y1={y(c.h)} y2={y(c.l)} />
              <rect x={x(i) - cw * 0.34} width={cw * 0.68} y={y(Math.max(c.o, c.c))} height={Math.max(1, Math.abs(y(c.o) - y(c.c)))} />
            </g>
          )
        })}
        {ind.sma20 && <path d={path(s20)} className="ln sma20" />}
        {ind.sma50 && <path d={path(s50)} className="ln sma50" />}
        {ind.vwap && <path d={path(vw)} className="ln vwap" />}
        <line x1={0} x2={W - PAD_R} y1={y(view[view.length - 1].c)} y2={y(view[view.length - 1].c)} className="lastln" />
        <rect x={W - PAD_R} y={y(view[view.length - 1].c) - 8} width={PAD_R} height={16} className="lasttag" />
        <text x={W - PAD_R + 6} y={y(view[view.length - 1].c) + 4} className="lasttxt">{fmtPx(view[view.length - 1].c)}</text>
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={H - PAD_B} className="cross" />}
        {[0, Math.floor(view.length / 3), Math.floor((2 * view.length) / 3), view.length - 1].map((i) => (
          <text key={'t' + i} x={x(i)} y={H - 6} className="ax mid">{new Date(view[i].t).toLocaleString('en-GB', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</text>
        ))}
      </svg>
    </div>
  )
}

function DepthChart({ bids, asks }: { bids: Level[]; asks: Level[] }) {
  const W = 360, H = 130
  const cum = (ls: Level[]) => { let s = 0; return ls.map((l) => ({ px: l.px, s: (s += l.sz) })) }
  const b = cum(bids), a = cum(asks)
  if (!b.length || !a.length) return null
  const lo = b[b.length - 1].px, hi = a[a.length - 1].px
  const max = Math.max(b[b.length - 1].s, a[a.length - 1].s)
  const x = (p: number) => ((p - lo) / (hi - lo || 1)) * W
  const y = (s: number) => H - (s / max) * (H - 6)
  const stepPath = (pts: { px: number; s: number }[]) => pts.reduce((d, p, i) => d + (i ? `H${x(p.px).toFixed(1)}V${y(p.s).toFixed(1)}` : `M${x(p.px).toFixed(1)},${y(0)}V${y(p.s).toFixed(1)}`), '')
  const bp = stepPath(b), ap = stepPath(a)
  return (
    <div className="depth">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Cumulative depth chart">
        <path d={`${bp}V${y(0)}Z`} className="bidf" /><path d={bp} className="bidl" vectorEffect="non-scaling-stroke" />
        <path d={`${ap}V${y(0)}Z`} className="askf" /><path d={ap} className="askl" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="depth-ax"><span>{lo.toFixed(2)}</span><span>{fmtSz(max)} face</span><span>{hi.toFixed(2)}</span></div>
    </div>
  )
}

/* ---------------- book ---------------- */

function groupLevels(ls: Level[], side: Side, group: number, rows: number): Level[] {
  const m = new Map<number, Level>()
  for (const l of ls) {
    const k = Number((side === 'buy' ? Math.floor(l.px / group + 1e-9) * group : Math.ceil(l.px / group - 1e-9) * group).toFixed(2))
    const c = m.get(k) ?? { px: k, sz: 0, mine: 0 }
    c.sz += l.sz; c.mine = (c.mine ?? 0) + (l.mine ?? 0)
    m.set(k, c)
  }
  return [...m.values()].sort((a, b) => (side === 'buy' ? b.px - a.px : a.px - b.px)).slice(0, rows)
}

function OrderBook({ bids, asks, last, onPick, rows }: { bids: Level[]; asks: Level[]; last: number; onPick: (p: number) => void; rows: number }) {
  const [group, setGroup] = useState(0.01)
  const B = useMemo(() => groupLevels(bids, 'buy', group, rows), [bids, group, rows])
  const A = useMemo(() => groupLevels(asks, 'sell', group, rows), [asks, group, rows])
  const max = Math.max(...B.map((l) => l.sz), ...A.map((l) => l.sz), 1)
  const spread = A[0] && B[0] ? A[0].px - B[0].px : null
  const Row = ({ l, side }: { l: Level; side: Side }) => (
    <button className={'ob-row ' + side} onClick={() => onPick(l.px)} title="Use this price in the ticket">
      <span className="ob-bar" style={{ width: `${(l.sz / max) * 100}%` }} />
      <span className="ob-px">{fmtPx(l.px)}</span><span>{fmtSz(l.sz)}</span><span className="ob-mine">{l.mine ? fmtSz(l.mine) : ''}</span>
    </button>
  )
  return (
    <div className="ob">
      <div className="ob-top">
        <span className="term-k">Order book</span>
        <select aria-label="Price grouping" value={group} onChange={(e) => setGroup(Number(e.target.value))}>
          {[0.01, 0.05, 0.1, 0.25].map((g) => <option key={g} value={g}>{g.toFixed(2)}</option>)}
        </select>
      </div>
      <div className="ob-h"><span>Price</span><span>Size</span><span>Mine</span></div>
      <div className="ob-asks">{[...A].reverse().map((l) => <Row key={'a' + l.px} l={l} side="sell" />)}</div>
      <div className="ob-mid"><b>{fmtPx(last)}</b><span>spread {spread === null ? '—' : spread.toFixed(2)}</span></div>
      <div className="ob-bids">{B.map((l) => <Row key={'b' + l.px} l={l} side="buy" />)}</div>
    </div>
  )
}

/* ---------------- ticket ---------------- */

type M = ReturnType<typeof useMarket>

function Ticket({ m, pickPx }: { m: M; pickPx: number | null }) {
  const [side, setSide] = useState<Side>('buy')
  const [type, setType] = useState<OrderType>('limit')
  const [tif, setTif] = useState<Tif>('GTC')
  const [pxStr, setPxStr] = useState('')
  const [sz, setSz] = useState('100000')
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [lastPick, setLastPick] = useState<number | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)
  if (pickPx !== null && pickPx !== lastPick) { setLastPick(pickPx); setPxStr(pickPx.toFixed(2)) }
  const sizeRef = useRef<HTMLInputElement>(null)

  // Keyboard: B / S pick the side, L / M the order type, F focuses size, Esc dismisses a confirmation.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) { if (e.key === 'Escape') setConfirm(null); return }
      const k = e.key.toLowerCase()
      if (k === 'b') setSide('buy'); else if (k === 's') setSide('sell')
      else if (k === 'l') setType('limit'); else if (k === 'm') setType('market')
      else if (k === 'f') { e.preventDefault(); sizeRef.current?.focus() }
      else if (k === 'escape') setConfirm(null)
      else return
      setConfirm(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const defaultPx = side === 'buy' ? m.stats.bid : m.stats.ask
  const limitPx = pxStr.trim() ? Number(pxStr) : defaultPx
  const px = type === 'market' ? (side === 'buy' ? m.stats.ask : m.stats.bid) : limitPx || null
  const size = Number(sz.replace(/[, _]/g, '')) || 0
  const notional = px ? (px / 100) * size : 0
  const fee = notional * (type === 'post-only' ? FEES.makerBps : FEES.takerBps) / 1e4
  const pos = m.positions[m.inst.symbol]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (type !== 'market' && limitPx && Math.abs(limitPx - m.stats.last) / m.stats.last > 0.05) {
      setMsg({ ok: false, t: `Rejected: price collar, ${fmtPx(limitPx)} is more than 5% from last ${fmtPx(m.stats.last)}` }); return
    }
    const why = notional >= 1_000_000 ? `Notional ${fmtUsd(notional)} is above $1,000,000.` : type !== 'market' && limitPx && Math.abs(limitPx - m.stats.last) / m.stats.last > 0.02 ? `Price is ${(((limitPx - m.stats.last) / m.stats.last) * 100).toFixed(1)}% from last.` : null
    if (why && !confirm) { setConfirm(why); return }
    setConfirm(null)
    const o = m.place({ side, type, tif: type === 'ioc' ? 'IOC' : tif, px: type === 'market' ? null : limitPx, sz: size })
    if (o.status === 'rejected') setMsg({ ok: false, t: `Rejected: ${o.reason}` })
    else if (o.status === 'cancelled') setMsg({ ok: false, t: `Not filled: ${o.reason}` })
    else setMsg({ ok: true, t: `${o.side === 'buy' ? 'Bought' : 'Sold'} ${fmtSz(o.filled)} of ${fmtSz(o.sz)}${o.filled ? ' @ ' + fmtPx(o.avgPx) : ''} · ${o.status}` })
  }

  return (
    <form className="ticket" onSubmit={submit}>
      <div className="seg two" role="group" aria-label="Side">
        <button type="button" className={side === 'buy' ? 'on buy' : ''} onClick={() => setSide('buy')}>Buy</button>
        <button type="button" className={side === 'sell' ? 'on sell' : ''} onClick={() => setSide('sell')}>Sell</button>
      </div>
      <label className="tk-f"><span>Order type</span>
        <select value={type} onChange={(e) => setType(e.target.value as OrderType)}>
          <option value="limit">Limit</option><option value="market">Market</option><option value="post-only">Post-only (maker)</option><option value="ioc">Immediate-or-cancel</option>
        </select>
      </label>
      {type !== 'market' && (
        <label className="tk-f"><span>Limit price (per 100)</span>
          <input inputMode="decimal" value={pxStr} placeholder={fmtPx(side === 'buy' ? m.stats.bid : m.stats.ask)} onChange={(e) => setPxStr(e.target.value)} />
        </label>
      )}
      <label className="tk-f"><span>Size (face, USDT)</span>
        <input ref={sizeRef} inputMode="numeric" value={sz} onChange={(e) => { setSz(e.target.value); setConfirm(null) }} />
      </label>
      <div className="tk-quick">{[25_000, 100_000, 250_000, 1_000_000].map((v) => <button type="button" key={v} onClick={() => setSz(String(v))}>{fmtSz(v)}</button>)}</div>
      {type === 'limit' && (
        <label className="tk-f"><span>Time in force</span>
          <select value={tif} onChange={(e) => setTif(e.target.value as Tif)}><option>GTC</option><option>DAY</option><option>IOC</option></select>
        </label>
      )}
      <dl className="tk-sum">
        <div><dt>Notional</dt><dd>{fmtUsd(notional, 2)}</dd></div>
        <div><dt>Est. fee ({type === 'post-only' ? FEES.makerBps : FEES.takerBps} bps)</dt><dd>{fmtUsd(fee, 2)}</dd></div>
        <div><dt>Position after</dt><dd>{fmtSz(Math.abs((pos?.qty ?? 0) + (side === 'buy' ? size : -size)))} {((pos?.qty ?? 0) + (side === 'buy' ? size : -size)) < 0 ? 'short' : 'long'}</dd></div>
      </dl>
      {confirm && <p className="tk-confirm" role="alert">{confirm} Press again to confirm, Esc to cancel.</p>}
      <button className={'btn primary tk-go ' + side} type="submit">{confirm ? 'Confirm ' : ''}{side === 'buy' ? 'Buy' : 'Sell'} {m.inst.symbol}</button>
      {msg && <p className={'tk-msg ' + (msg.ok ? 'ok' : 'bad')} role="status">{msg.t}</p>}
      <p className="tk-keys"><kbd>B</kbd> buy <kbd>S</kbd> sell <kbd>L</kbd> limit <kbd>M</kbd> market <kbd>F</kbd> size</p>
      <p className="tk-note">Pre-trade checks in production: approved-LP status and tranche profile from NoteTransferHook, position limits, and price collars of ±5% from last.</p>
    </form>
  )
}

/* ---------------- blotter ---------------- */

function Blotter({ m }: { m: M }) {
  const [tab, setTab] = useState<'positions' | 'open' | 'history' | 'fills'>('positions')
  const open = m.orders.filter((o) => o.status === 'open' || o.status === 'partially filled')
  const positions = Object.values(m.positions).filter((p) => p.qty !== 0 || p.realized !== 0)
  const markOf = (s: string) => (s === m.inst.symbol ? m.stats.last : INSTRUMENTS.find((i) => i.symbol === s)!.par)
  const exportFills = () => download(`cargocredit-fills-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(m.fills.map((f) => ({ time: new Date(f.t).toISOString(), order: f.orderId, symbol: f.symbol, side: f.side, price: f.px, size: f.sz, notional: ((f.px / 100) * f.sz).toFixed(2), fee: f.fee }))))
  const exportOrders = () => download(`cargocredit-orders-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(m.orders.map((o) => ({ time: new Date(o.t).toISOString(), id: o.id, symbol: o.symbol, side: o.side, type: o.type, tif: o.tif, price: o.px ?? 'MKT', size: o.sz, filled: o.filled, avg_price: o.avgPx, status: o.status, reason: o.reason ?? '' }))))
  const exportAudit = () => {
    const report = {
      kind: 'cargocredit.audit-report', simulated: true, generated_at: new Date().toISOString(),
      positions: Object.values(m.positions).map((p) => ({ ...p, mark: markOf(p.symbol), unrealized: (p.qty * (markOf(p.symbol) - p.avgPx)) / 100 })),
      orders: m.orders, fills: m.fills,
      totals: { fills: m.fills.length, fees: m.fills.reduce((s, f) => s + f.fee, 0), notional: m.fills.reduce((s, f) => s + (f.px / 100) * f.sz, 0) },
    }
    download(`cargocredit-audit-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(report, null, 2), 'application/json')
  }
  return (
    <div className="blot">
      <div className="blot-top">
        <div className="seg" role="tablist">
          {([['positions', `Positions (${positions.length})`], ['open', `Open orders (${open.length})`], ['history', `Order history (${m.orders.length})`], ['fills', `Fills (${m.fills.length})`]] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        <div className="blot-x">
          {tab === 'open' && open.length > 0 && <button onClick={m.cancelAll}>Cancel all</button>}
          <button onClick={exportOrders} disabled={!m.orders.length}>Orders CSV</button>
          <button onClick={exportFills} disabled={!m.fills.length}>Fills CSV</button>
          <button onClick={exportAudit}>Audit report</button>
          <button onClick={() => { if (window.confirm('Clear this simulated session: positions, orders and fills?')) m.reset() }} disabled={!m.orders.length}>Reset</button>
        </div>
      </div>
      <div className="blot-body">
        {tab === 'positions' && (
          <table className="bt"><thead><tr><th>Instrument</th><th>Quantity</th><th>Avg price</th><th>Mark</th><th>Unrealized</th><th>Realized</th></tr></thead>
            <tbody>{positions.length === 0 ? <tr><td colSpan={6} className="empty">No positions. Place an order in the ticket.</td></tr> : positions.map((p) => {
              const mk = markOf(p.symbol), u = (p.qty * (mk - p.avgPx)) / 100
              return <tr key={p.symbol}><td>{p.symbol}</td><td className={p.qty >= 0 ? 'up' : 'dn'}>{p.qty >= 0 ? '+' : ''}{p.qty.toLocaleString()}</td><td>{fmtPx(p.avgPx)}</td><td>{fmtPx(mk)}</td><td className={u >= 0 ? 'up' : 'dn'}>{fmtUsd(u, 2)}</td><td className={p.realized >= 0 ? 'up' : 'dn'}>{fmtUsd(p.realized, 2)}</td></tr>
            })}</tbody></table>
        )}
        {tab === 'open' && (
          <table className="bt"><thead><tr><th>Time</th><th>Instrument</th><th>Side</th><th>Type</th><th>Price</th><th>Size</th><th>Filled</th><th /></tr></thead>
            <tbody>{open.length === 0 ? <tr><td colSpan={8} className="empty">No resting orders.</td></tr> : open.map((o) => (
              <tr key={o.id}><td>{new Date(o.t).toLocaleTimeString('en-GB')}</td><td>{o.symbol}</td><td className={o.side === 'buy' ? 'up' : 'dn'}>{o.side}</td><td>{o.type} · {o.tif}</td><td>{fmtPx(o.px)}</td><td>{fmtSz(o.sz)}</td><td>{fmtSz(o.filled)}</td><td><button className="lnk" onClick={() => m.cancel(o.id)}>Cancel</button></td></tr>
            ))}</tbody></table>
        )}
        {tab === 'history' && (
          <table className="bt"><thead><tr><th>Time</th><th>Instrument</th><th>Side</th><th>Type</th><th>Price</th><th>Size</th><th>Avg fill</th><th>Status</th></tr></thead>
            <tbody>{m.orders.length === 0 ? <tr><td colSpan={8} className="empty">No orders yet.</td></tr> : m.orders.map((o) => (
              <tr key={o.id}><td>{new Date(o.t).toLocaleTimeString('en-GB')}</td><td>{o.symbol}</td><td className={o.side === 'buy' ? 'up' : 'dn'}>{o.side}</td><td>{o.type}</td><td>{o.px === null ? 'MKT' : fmtPx(o.px)}</td><td>{fmtSz(o.sz)}</td><td>{o.filled ? fmtPx(o.avgPx) : '—'}</td><td title={o.reason}>{o.status}</td></tr>
            ))}</tbody></table>
        )}
        {tab === 'fills' && (
          <table className="bt"><thead><tr><th>Time</th><th>Instrument</th><th>Side</th><th>Price</th><th>Size</th><th>Notional</th><th>Fee</th></tr></thead>
            <tbody>{m.fills.length === 0 ? <tr><td colSpan={7} className="empty">No fills yet.</td></tr> : m.fills.map((f) => (
              <tr key={f.id}><td>{new Date(f.t).toLocaleTimeString('en-GB')}</td><td>{f.symbol}</td><td className={f.side === 'buy' ? 'up' : 'dn'}>{f.side}</td><td>{fmtPx(f.px)}</td><td>{fmtSz(f.sz)}</td><td>{fmtUsd((f.px / 100) * f.sz, 2)}</td><td>{fmtUsd(f.fee, 2)}</td></tr>
            ))}</tbody></table>
        )}
      </div>
    </div>
  )
}
