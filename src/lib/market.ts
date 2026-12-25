import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/**
 * A simulated secondary market for cargo notes, run entirely in the browser.
 *
 * Cargo notes are transfer-restricted ERC-20s: they may move between approved LPs (the NoteTransferHook checks every
 * transfer), but no venue matches orders for them yet. This module drives the terminal preview on /trade so the
 * interface can be used end to end: a seeded random walk produces candles and a book, the viewer's own orders rest in
 * that book, and market orders walk it. Nothing here touches a chain or a server, and every surface that renders it
 * says SIMULATED.
 *
 * Prices are quoted per 100 of face value, as notes are. Sizes are face value in USDT.
 */

export type Side = 'buy' | 'sell'
export type OrderType = 'limit' | 'market' | 'post-only' | 'ioc'
export type Tif = 'GTC' | 'IOC' | 'DAY'

export interface Instrument {
  symbol: string
  name: string
  tranche: 'Senior' | 'Junior'
  coupon: number
  legalFinal: string
  par: number
  tick: number
  vol: number
  seed: number
}

export const INSTRUMENTS: Instrument[] = [
  { symbol: 'CC-DEMO-SR', name: 'Demo cargo · senior note', tranche: 'Senior', coupon: 9.0, legalFinal: '2027-03-31', par: 99.6, tick: 0.01, vol: 0.035, seed: 11 },
  { symbol: 'CC-DEMO-JR', name: 'Demo cargo · junior note', tranche: 'Junior', coupon: 0, legalFinal: '2027-03-31', par: 96.2, tick: 0.01, vol: 0.11, seed: 29 },
]

export interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
export interface Level { px: number; sz: number; mine?: number }
export interface Trade { id: string; t: number; px: number; sz: number; side: Side; mine?: boolean }
export interface Order {
  id: string; t: number; symbol: string; side: Side; type: OrderType; tif: Tif
  px: number | null; sz: number; filled: number; avgPx: number
  status: 'open' | 'filled' | 'cancelled' | 'partially filled' | 'rejected'
  reason?: string
}
export interface Fill { id: string; orderId: string; t: number; symbol: string; side: Side; px: number; sz: number; fee: number }
export interface Position { symbol: string; qty: number; avgPx: number; realized: number }

export const INTERVALS = { '1m': 60, '5m': 300, '1h': 3600, '1d': 86400 } as const
export type IntervalKey = keyof typeof INTERVALS

/** Taker fee and maker rebate in basis points of notional, as a preview of the schedule on /trade. */
export const FEES = { takerBps: 5, makerBps: 0 }

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round = (x: number, tick: number) => Math.round(x / tick) * tick
const fix = (x: number) => Number(x.toFixed(4))
let seq = 0
const uid = (p: string) => `${p}_${Date.now().toString(36)}${(seq++).toString(36)}`

/** A mean-reverting walk around par: a note's price drifts toward par as it approaches redemption. */
export function genCandles(inst: Instrument, interval: IntervalKey, n = 160, end = Date.now()): Candle[] {
  const step = INTERVALS[interval]
  const rnd = mulberry32(inst.seed * 7919 + step)
  const scale = Math.sqrt(step / 60)
  const out: Candle[] = []
  let px = inst.par - inst.vol * 6 * scale
  const t0 = Math.floor(end / 1000 / step) * step - (n - 1) * step
  for (let i = 0; i < n; i++) {
    const o = px
    let h = o, l = o, c = o
    for (let k = 0; k < 6; k++) {
      c += (rnd() - 0.5) * inst.vol * scale + (inst.par - c) * 0.02
      h = Math.max(h, c); l = Math.min(l, c)
    }
    px = c
    const v = Math.round((50_000 + rnd() * 400_000) * Math.sqrt(scale) / 1000) * 1000
    out.push({ t: (t0 + i * step) * 1000, o: fix(round(o, inst.tick)), h: fix(round(h, inst.tick)), l: fix(round(l, inst.tick)), c: fix(round(c, inst.tick)), v })
  }
  return out
}

export function genBook(inst: Instrument, mid: number, rnd: () => number, depth = 16): { bids: Level[]; asks: Level[] } {
  const spread = Math.max(inst.tick * 2, inst.vol * 0.4)
  const bids: Level[] = [], asks: Level[] = []
  for (let i = 0; i < depth; i++) {
    const gap = spread / 2 + i * inst.tick * (1 + Math.floor(rnd() * 3))
    const size = () => Math.round((25_000 + rnd() * 250_000 * (1 + i / 6)) / 5000) * 5000
    bids.push({ px: fix(round(mid - gap, inst.tick)), sz: size() })
    asks.push({ px: fix(round(mid + gap, inst.tick)), sz: size() })
  }
  const dedupe = (ls: Level[]) => ls.filter((l, i) => i === 0 || l.px !== ls[i - 1].px)
  return { bids: dedupe(bids.sort((a, b) => b.px - a.px)), asks: dedupe(asks.sort((a, b) => a.px - b.px)) }
}

export function sma(cs: Candle[], n: number): (number | null)[] {
  let sum = 0
  return cs.map((c, i) => {
    sum += c.c
    if (i >= n) sum -= cs[i - n].c
    return i >= n - 1 ? sum / n : null
  })
}

export function vwap(cs: Candle[]): number[] {
  let pv = 0, v = 0
  return cs.map((c) => { const tp = (c.h + c.l + c.c) / 3; pv += tp * c.v; v += c.v; return v ? pv / v : c.c })
}

/** Yield to legal final on a price per 100, assuming par redemption and a simple annual coupon. */
export function yieldToFinal(px: number, coupon: number, legalFinal: string, now = Date.now()): number {
  const years = Math.max((new Date(legalFinal).getTime() - now) / (365.25 * 864e5), 1 / 365)
  return ((100 - px) / years + coupon) / ((100 + px) / 2) * 100
}

/**
 * Text a spreadsheet would run as a formula: = + - @ (or their full-width forms) first, also behind spaces or
 * invisible characters, or a leading tab or line break. Note symbols come from the issuer's contract, so a cell is
 * never trusted.
 */
const FORMULA = /^(?:[\t\r\n]|[\s\p{C}]*[=+\-@＝＋－＠])/u

/** One CSV cell. Text that reads as a formula gets a leading apostrophe; numbers, negative ones included, are left alone. */
function csvCell(v: unknown): string {
  let s = String(v ?? '')
  if (typeof v !== 'number' && typeof v !== 'bigint' && FORMULA.test(s)) s = `'${s}`
  return /[",;\t\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return ''
  const keys = Object.keys(rows[0])
  return [keys.map(csvCell).join(','), ...rows.map((r) => keys.map((k) => csvCell(r[k])).join(','))].join('\n')
}

export function download(name: string, text: string, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const SESSION_KEY = 'cc.term.v1'
interface Session { orders: Order[]; fills: Fill[]; positions: Record<string, Position> }
let sessionCache: Session | null = null
function loadSession(): Session {
  if (sessionCache) return sessionCache
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    const s = raw ? JSON.parse(raw) as Session : null
    sessionCache = s && Array.isArray(s.orders) && Array.isArray(s.fills) && s.positions ? s : { orders: [], fills: [], positions: {} }
  } catch { sessionCache = { orders: [], fills: [], positions: {} } }
  return sessionCache
}
function saveSession(s: Session) {
  sessionCache = s
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)) } catch { /* private mode: session stays in memory */ }
}

/** One-line quotes for every instrument, for the ticker: the seeded model's latest close and its change over the session. */
export function quotes(interval: IntervalKey = '5m') {
  return INSTRUMENTS.map((i) => {
    // Same series the terminal opens on, so the board and the terminal agree.
    const cs = genCandles(i, interval)
    const last = cs[cs.length - 1].c, first = cs[0].o
    return { symbol: i.symbol, tranche: i.tranche, last, chg: ((last - first) / first) * 100, ytf: yieldToFinal(last, i.coupon, i.legalFinal), spark: cs.map((c) => c.c) }
  })
}

export interface PlaceArgs { side: Side; type: OrderType; tif: Tif; px: number | null; sz: number }

/**
 * The market hook. Owns candles, book and tape for the selected instrument, ticks them on a timer, and keeps the
 * viewer's simulated orders, fills and positions across instruments for the session.
 */
export function useMarket(symbol: string, interval: IntervalKey, opts: { live?: boolean } = {}) {
  const live = opts.live ?? true
  const inst = INSTRUMENTS.find((i) => i.symbol === symbol) ?? INSTRUMENTS[0]
  const seedKey = `${inst.symbol}|${interval}`
  const seedOf = () => mulberry32(inst.seed * 31 + INTERVALS[interval])
  const [feedKey, setFeedKey] = useState(seedKey)
  const [rnd, setRnd] = useState(seedOf)
  const [candles, setCandles] = useState<Candle[]>(() => genCandles(inst, interval))
  const [book, setBook] = useState(() => genBook(inst, candles[candles.length - 1].c, rnd))
  const [tape, setTape] = useState<Trade[]>([])
  const [orders, setOrders] = useState<Order[]>(() => loadSession().orders)
  const [fills, setFills] = useState<Fill[]>(() => loadSession().fills)
  const [positions, setPositions] = useState<Record<string, Position>>(() => loadSession().positions)
  // The session survives a reload; it lives only in this browser.
  useEffect(() => { saveSession({ orders, fills, positions }) }, [orders, fills, positions])
  const reset = useCallback(() => { setOrders([]); setFills([]); setPositions({}) }, [])
  const ordersRef = useRef(orders)
  useEffect(() => { ordersRef.current = orders }, [orders])

  // Re-seed on instrument or interval change (derived state, reset during render rather than in an effect).
  if (feedKey !== seedKey) {
    const r = seedOf()
    const cs = genCandles(inst, interval)
    setFeedKey(seedKey)
    setRnd(() => r)
    setCandles(cs)
    setBook(genBook(inst, cs[cs.length - 1].c, r))
    setTape([])
  }

  const applyFill = useCallback((o: Order, px: number, sz: number, maker: boolean) => {
    const fee = maker ? (px / 100) * sz * FEES.makerBps / 1e4 : (px / 100) * sz * FEES.takerBps / 1e4
    const f: Fill = { id: uid('fill'), orderId: o.id, t: Date.now(), symbol: o.symbol, side: o.side, px, sz, fee: fix(fee) }
    setFills((fs) => [f, ...fs].slice(0, 500))
    setPositions((ps) => {
      const p = ps[o.symbol] ?? { symbol: o.symbol, qty: 0, avgPx: 0, realized: 0 }
      const signed = o.side === 'buy' ? sz : -sz
      let { qty, avgPx, realized } = p
      if (qty === 0 || Math.sign(qty) === Math.sign(signed)) {
        avgPx = (avgPx * Math.abs(qty) + px * sz) / (Math.abs(qty) + sz)
        qty += signed
      } else {
        const closing = Math.min(Math.abs(qty), sz)
        realized += closing * (px - avgPx) / 100 * Math.sign(qty)
        qty += signed
        if (Math.sign(qty) !== Math.sign(p.qty) && qty !== 0) avgPx = px
        if (qty === 0) avgPx = 0
      }
      realized -= fee
      return { ...ps, [o.symbol]: { symbol: o.symbol, qty, avgPx: fix(avgPx), realized } }
    })
    setTape((t) => [{ id: f.id, t: f.t, px, sz, side: o.side, mine: true }, ...t].slice(0, 60))
  }, [])

  // The clock: drift the mid, print a trade, refresh the book, fill resting orders the price crossed.
  useEffect(() => {
    if (!live) return
    const step = INTERVALS[interval] * 1000
    const id = setInterval(() => {
      setCandles((cs) => {
        const last = cs[cs.length - 1]
        const c = fix(round(last.c + (rnd() - 0.5) * inst.vol * 0.6 + (inst.par - last.c) * 0.01, inst.tick))
        const sz = Math.round((5_000 + rnd() * 120_000) / 5000) * 5000
        const side: Side = c >= last.c ? 'buy' : 'sell'
        setTape((t) => [{ id: uid('t'), t: Date.now(), px: c, sz, side }, ...t].slice(0, 60))
        setBook(genBook(inst, c, rnd))
        // resting limit orders cross
        for (const o of ordersRef.current) {
          if (o.symbol !== inst.symbol || (o.status !== 'open' && o.status !== 'partially filled') || o.px === null) continue
          const crossed = o.side === 'buy' ? c <= o.px : c >= o.px
          if (!crossed) continue
          const rem = o.sz - o.filled
          applyFill(o, o.px, rem, true)
          setOrders((os) => os.map((x) => x.id === o.id ? { ...x, filled: x.sz, avgPx: x.filled ? (x.avgPx * x.filled + o.px! * rem) / x.sz : o.px!, status: 'filled' } : x))
        }
        const now = Date.now()
        if (now - last.t >= step) {
          return [...cs.slice(1), { t: last.t + step, o: last.c, h: Math.max(last.c, c), l: Math.min(last.c, c), c, v: sz }]
        }
        return [...cs.slice(0, -1), { ...last, h: Math.max(last.h, c), l: Math.min(last.l, c), c, v: last.v + sz }]
      })
    }, 1400)
    return () => clearInterval(id)
  }, [inst, interval, live, applyFill, rnd])

  const place = useCallback((a: PlaceArgs): Order => {
    const o: Order = { id: uid('ord'), t: Date.now(), symbol: inst.symbol, side: a.side, type: a.type, tif: a.tif, px: a.type === 'market' ? null : a.px, sz: a.sz, filled: 0, avgPx: 0, status: 'open' }
    if (!(a.sz > 0)) return { ...o, status: 'rejected', reason: 'size must be positive' }
    if (a.sz < 5_000) { const r = { ...o, status: 'rejected' as const, reason: 'minimum order is 5,000 face' }; setOrders((os) => [r, ...os]); return r }
    if (a.type !== 'market' && (a.px === null || !(a.px > 0))) { const r = { ...o, status: 'rejected' as const, reason: 'limit price required' }; setOrders((os) => [r, ...os]); return r }
    const opp = a.side === 'buy' ? book.asks : book.bids
    const crosses = (lvl: Level) => a.type === 'market' || (a.side === 'buy' ? lvl.px <= a.px! : lvl.px >= a.px!)
    if (a.type === 'post-only' && opp.length && crosses(opp[0])) {
      const r = { ...o, status: 'rejected' as const, reason: 'post-only order would take liquidity' }
      setOrders((os) => [r, ...os]); return r
    }
    let rem = a.sz, notional = 0
    const nextOpp = opp.map((l) => ({ ...l }))
    for (const lvl of nextOpp) {
      if (rem <= 0 || !crosses(lvl)) break
      const take = Math.min(rem, lvl.sz)
      applyFill(o, lvl.px, take, false)
      notional += take * lvl.px
      lvl.sz -= take
      rem -= take
    }
    const filled = a.sz - rem
    const avgPx = filled ? notional / filled : 0
    setBook((b) => a.side === 'buy' ? { ...b, asks: nextOpp.filter((l) => l.sz > 0) } : { ...b, bids: nextOpp.filter((l) => l.sz > 0) })
    let status: Order['status'] = rem === 0 ? 'filled' : filled > 0 ? 'partially filled' : 'open'
    if (rem > 0 && (a.type === 'market' || a.type === 'ioc' || a.tif === 'IOC')) status = filled > 0 ? 'filled' : 'cancelled'
    const final: Order = { ...o, filled, avgPx: fix(avgPx), status, sz: (a.type === 'market' || a.type === 'ioc' || a.tif === 'IOC') && rem > 0 ? filled || a.sz : a.sz, reason: status === 'cancelled' ? 'no liquidity at that price' : undefined }
    setOrders((os) => [final, ...os].slice(0, 300))
    return final
  }, [book, inst, applyFill])

  const cancel = useCallback((id: string) => {
    setOrders((os) => os.map((o) => o.id === id && (o.status === 'open' || o.status === 'partially filled') ? { ...o, status: 'cancelled' } : o))
  }, [])
  const cancelAll = useCallback(() => {
    setOrders((os) => os.map((o) => (o.status === 'open' || o.status === 'partially filled') ? { ...o, status: 'cancelled' } : o))
  }, [])

  // The viewer's resting orders, merged into the displayed book.
  const shown = useMemo(() => {
    const mine = orders.filter((o) => o.symbol === inst.symbol && (o.status === 'open' || o.status === 'partially filled') && o.px !== null)
    const merge = (ls: Level[], side: Side) => {
      const m = new Map(ls.map((l) => [l.px, { ...l }]))
      for (const o of mine.filter((x) => x.side === side)) {
        const cur = m.get(o.px!) ?? { px: o.px!, sz: 0 }
        cur.sz += o.sz - o.filled
        cur.mine = (cur.mine ?? 0) + o.sz - o.filled
        m.set(o.px!, cur)
      }
      return [...m.values()].sort((a, b) => side === 'buy' ? b.px - a.px : a.px - b.px)
    }
    return { bids: merge(book.bids, 'buy'), asks: merge(book.asks, 'sell') }
  }, [book, orders, inst])

  const last = candles[candles.length - 1]
  const first = candles[0]
  const stats = {
    last: last.c,
    change: last.c - first.o,
    changePct: ((last.c - first.o) / first.o) * 100,
    high: Math.max(...candles.map((c) => c.h)),
    low: Math.min(...candles.map((c) => c.l)),
    volume: candles.reduce((s, c) => s + c.v, 0),
    bid: shown.bids[0]?.px ?? null,
    ask: shown.asks[0]?.px ?? null,
    ytf: yieldToFinal(last.c, inst.coupon, inst.legalFinal),
  }

  return { inst, candles, book: shown, tape, orders, fills, positions, stats, place, cancel, cancelAll, reset }
}

export const fmtPx = (x: number | null | undefined) => (x === null || x === undefined || !isFinite(x) ? '—' : x.toFixed(2))
export const fmtSz = (x: number) => x >= 1e6 ? `${(x / 1e6).toFixed(2)}M` : x >= 1e3 ? `${(x / 1e3).toFixed(0)}k` : String(Math.round(x))
export const fmtUsd = (x: number, d = 0) => (x < 0 ? '-' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
