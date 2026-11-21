// Client for the CargoCredit Exchange: REST helpers, a shared reconnecting
// WebSocket, and React hooks for live market data and private streams.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

const BASE = (import.meta.env.VITE_EXCHANGE_URL as string | undefined)?.replace(/\/$/, '') ?? ''
export const REST = `${BASE}/api/exchange/v1`
export const MCP_URL = `${BASE}/api/exchange/mcp`
export function wsUrl() {
  if (BASE) return BASE.replace(/^http/, 'ws') + '/api/exchange/v1/ws'
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${location.host}/api/exchange/v1/ws`
}
export function absoluteUrl(path: string) {
  return BASE ? BASE + path : `${location.origin}${path}`
}

// ---------------------------------------------------------------------------
// types
// ---------------------------------------------------------------------------
export interface Ticker {
  symbol: string; root: string; status: string
  bid: number | null; bid_qty: number | null; ask: number | null; ask_qty: number | null
  last: number | null; mark: number | null; reference: number; final_settlement: number | null
  open_24h: number | null; high_24h: number | null; low_24h: number | null
  volume_24h: number; notional_24h: number; trades_24h: number
  change_24h: number | null; change_pct_24h: number | null; open_interest: number; expiry: string; ts: string
}
export interface InstrumentView {
  symbol: string; root: string; name: string; label: string; category: string; status: string
  contract_size: number; unit: string; price_unit: string; tick_size: number; tick_value: number
  expiry: string; delivery_end: string; delivery_lot: number; block_min: number
  initial_margin_pct: number; maintenance_margin_pct: number; price_band_pct: number
  reference_price: number; band_low: number; band_high: number; final_settlement: number | null
  taker_fee: number; maker_fee: number; delivery_fee: number
  delivery_locations: string[]; delivery_documents: string[]; quality: string
}
export type Level = [number, number, number?]
export interface BookSnapshot { symbol: string; seq: number; bids: Level[]; asks: Level[] }
export interface Trade { id: string; price: number; qty: number; side: 'buy' | 'sell'; kind: string; ts: string; symbol?: string }
export interface Candle { ts: string; open: number; high: number; low: number; close: number; volume: number; trades: number }
export interface Order {
  id: string; client_order_id: string | null; account_id: string; symbol: string; side: 'buy' | 'sell'; type: string
  time_in_force: string; price: number | null; stop_price: number | null; qty: number; filled_qty: number; remaining_qty: number
  avg_fill_price: number | null; status: string; post_only: boolean; reduce_only: boolean; self_trade_prevention: string
  expire_at: string | null; reject_reason: string | null; source: string | null; created_at: string; updated_at: string
}
export interface Position {
  symbol: string; qty: number; side: string; avg_price: number; mark_price: number; notional: number
  unrealized_pnl: number; realized_pnl: number; initial_margin: number; maintenance_margin: number; delivery_lots: number; expiry: string | null
}
export interface Account {
  id: string; name: string | null; kind: string; role: string; wallet: string | null; status: string
  cash: number; locked: number; unrealized_pnl: number; equity: number; initial_margin: number; maintenance_margin: number
  available: number; margin_ratio: number | null; open_orders: number; positions: number; created_at: string
}
export interface Fill {
  id: string; trade_id: string; order_id: string | null; account_id: string; symbol: string; side: string; price: number; qty: number
  liquidity: string; fee: number; realized_pnl: number; kind: string; ts: string
}
export interface Block {
  id: string; kind: string; symbol: string; price: number; qty: number; status: string; reference: string | null
  buyer: string; seller: string; submitted_by: string; buyer_affirmed: boolean; seller_affirmed: boolean
  your_side?: string | null; reason: string | null; trade_id: string | null; expires_at: string; created_at: string
}
export interface DeliveryDoc { type: string; reference: string; hash: string }
export interface Delivery {
  id: string; symbol: string; product: string; role: 'seller' | 'buyer' | null; seller: string; buyer: string
  contracts: number; lots: number; quantity: number; unit: string; price: number; invoice: number; status: string
  tender_deadline: string; accept_deadline: string | null; location: string | null; documents: DeliveryDoc[]
  required_documents: string[]; eligible_locations: string[]; attestor: string | null
  dispute_reason: string | null; resolution: string | null; created_at: string
}
export interface ApiKey { key_id: string; secret: string; token: string; perms: string; label: string | null }

export class ApiError extends Error {
  code: string; status: number
  constructor(code: string, message: string, status: number) { super(message); this.code = code; this.status = status }
}

// ---------------------------------------------------------------------------
// credentials (paper keys live in this browser only)
// ---------------------------------------------------------------------------
const TOKEN_KEY = 'ccx_token'
const tokenListeners = new Set<() => void>()
function readToken(): string | null { try { return localStorage.getItem(TOKEN_KEY) } catch { return null } }
let token: string | null = typeof window !== 'undefined' ? readToken() : null
export function getToken() { return token }
export function setToken(t: string | null) {
  token = t
  try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY) } catch { /* private mode */ }
  tokenListeners.forEach((l) => l())
  socket.reauth()
}
export function useToken() {
  return useSyncExternalStore((l) => { tokenListeners.add(l); return () => { tokenListeners.delete(l) } }, () => token, () => null)
}

// ---------------------------------------------------------------------------
// REST
// ---------------------------------------------------------------------------
export let serverMode: 'paper' | 'live' | null = null

export async function api<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['content-type'] = 'application/json'
  if (auth && token) headers.authorization = `Bearer ${token}`
  let res: Response
  try {
    res = await fetch(REST + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError('offline', 'Exchange API unreachable', 0)
  }
  let j: { ok: boolean; mode?: 'paper' | 'live'; data?: T; error?: { code: string; message: string } }
  try { j = await res.json() } catch { throw new ApiError('bad_response', `HTTP ${res.status}`, res.status) }
  if (j.mode) serverMode = j.mode
  if (!j.ok) {
    if (res.status === 401 && auth && token) setToken(null)
    throw new ApiError(j.error?.code ?? 'error', j.error?.message ?? `HTTP ${res.status}`, res.status)
  }
  return j.data as T
}

/** One-shot fetch hook; refetches when deps change. */
export function useApi<T>(path: string | null, deps: unknown[] = [], auth = false) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: !!path })
  const [nonce, setNonce] = useState(0)
  useEffect(() => {
    if (!path) return
    let live = true
    api<T>('GET', path, undefined, auth).then(
      (data) => { if (live) setState({ data, error: null, loading: false }) },
      (e: Error) => { if (live) setState({ data: null, error: e.message, loading: false }) },
    )
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, nonce, ...deps])
  return { ...state, reload: () => setNonce((n) => n + 1) }
}

// ---------------------------------------------------------------------------
// WebSocket: one shared connection, ref-counted channel subscriptions
// ---------------------------------------------------------------------------
type Msg = { channel?: string; type: string; data?: unknown; id?: number; ok?: boolean; result?: unknown; error?: { code: string; message: string }; mode?: 'paper' | 'live' }
type Listener = (type: string, data: unknown) => void

class ExchangeSocket {
  ws: WebSocket | null = null
  listeners = new Map<string, Set<Listener>>()
  pending = new Map<number, { res: (v: unknown) => void; rej: (e: Error) => void }>()
  nextId = 1
  backoff = 500
  status: 'idle' | 'connecting' | 'open' | 'closed' = 'idle'
  statusListeners = new Set<() => void>()
  authed = false
  closeTimer: ReturnType<typeof setTimeout> | null = null

  setStatus(s: ExchangeSocket['status']) { this.status = s; this.statusListeners.forEach((l) => l()) }

  ensure() {
    if (this.closeTimer) { clearTimeout(this.closeTimer); this.closeTimer = null }
    if (this.ws || typeof window === 'undefined') return
    this.setStatus('connecting')
    const ws = new WebSocket(wsUrl())
    this.ws = ws
    ws.onopen = () => {
      this.backoff = 500
      this.setStatus('open')
      const chans = [...this.listeners.keys()].filter((c) => !PRIVATE.has(c))
      if (chans.length) this.raw({ op: 'subscribe', channels: chans })
      this.authed = false
      if (token) this.request('auth', { token }).then(() => { this.authed = true }, () => { /* bad token */ })
    }
    ws.onmessage = (e) => {
      let m: Msg
      try { m = JSON.parse(e.data) } catch { return }
      if (m.type === 'welcome' && m.mode) serverMode = m.mode
      if (m.type === 'response' && m.id != null) {
        const p = this.pending.get(m.id)
        if (p) { this.pending.delete(m.id); if (m.ok) p.res(m.result); else p.rej(new ApiError(m.error?.code ?? 'error', m.error?.message ?? 'error', 400)) }
        return
      }
      if (m.channel) this.listeners.get(m.channel)?.forEach((l) => l(m.type, m.data))
    }
    ws.onclose = () => {
      this.ws = null
      this.authed = false
      this.setStatus('closed')
      for (const p of this.pending.values()) p.rej(new ApiError('disconnected', 'connection lost', 0))
      this.pending.clear()
      if (this.listeners.size) {
        setTimeout(() => this.ensure(), this.backoff)
        this.backoff = Math.min(15_000, this.backoff * 2)
      }
    }
  }

  raw(obj: unknown) { if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(obj)) }

  request(op: string, extra: Record<string, unknown>) {
    return new Promise<unknown>((res, rej) => {
      if (this.ws?.readyState !== WebSocket.OPEN) return rej(new ApiError('disconnected', 'not connected', 0))
      const id = this.nextId++
      this.pending.set(id, { res, rej })
      this.ws.send(JSON.stringify({ op, id, ...extra }))
    })
  }

  reauth() {
    if (this.ws?.readyState !== WebSocket.OPEN) return
    // simplest correct path: reconnect so private state resets cleanly
    this.ws.close()
  }

  subscribe(channel: string, l: Listener) {
    let set = this.listeners.get(channel)
    const fresh = !set
    if (!set) { set = new Set(); this.listeners.set(channel, set) }
    set.add(l)
    this.ensure()
    if (fresh && !PRIVATE.has(channel)) this.raw({ op: 'subscribe', channels: [channel] })
    else if (!PRIVATE.has(channel) && this.ws?.readyState === WebSocket.OPEN) {
      // late joiner on an existing channel: needs its own snapshot — resubscribe (server resends snapshot to this conn)
      this.raw({ op: 'subscribe', channels: [channel] })
    }
    return () => {
      set!.delete(l)
      if (!set!.size) {
        this.listeners.delete(channel)
        if (!PRIVATE.has(channel)) this.raw({ op: 'unsubscribe', channels: [channel] })
        if (!this.listeners.size) this.closeTimer = setTimeout(() => { this.ws?.close() }, 10_000)
      }
    }
  }
}
const PRIVATE = new Set(['orders', 'fills', 'positions', 'account', 'blocks', 'deliveries', 'liquidation'])
export const socket = new ExchangeSocket()

export function useSocketStatus() {
  return useSyncExternalStore((l) => { socket.statusListeners.add(l); return () => { socket.statusListeners.delete(l) } }, () => socket.status, () => 'idle' as const)
}

export function useChannel(channel: string | null, onMsg: Listener) {
  const ref = useRef(onMsg)
  useEffect(() => { ref.current = onMsg })
  useEffect(() => {
    if (!channel) return
    return socket.subscribe(channel, (t, d) => ref.current(t, d))
  }, [channel])
}

// ---------------------------------------------------------------------------
// market-data hooks
// ---------------------------------------------------------------------------
export function useTickers() {
  const [map, setMap] = useState<Record<string, Ticker>>({})
  useChannel('tickers', (_t, d) => {
    const list = d as Ticker[]
    setMap(Object.fromEntries(list.map((x) => [x.symbol, x])))
  })
  return map
}

export function useTicker(symbol: string | null) {
  const [t, setT] = useState<Ticker | null>(null)
  useChannel(symbol ? `ticker:${symbol}` : null, (type, d) => { if (type !== 'expiry') setT(d as Ticker) })
  return symbol && t?.symbol === symbol ? t : null
}

export function useBook(symbol: string | null, depth = 18) {
  const bids = useRef(new Map<number, number>())
  const asks = useRef(new Map<number, number>())
  const seq = useRef(0)
  const [ver, setVer] = useState(0)
  const [sym, setSym] = useState<string | null>(null)
  useChannel(symbol ? `book:${symbol}` : null, (type, d) => {
    const b = d as BookSnapshot
    if (type === 'snapshot') {
      bids.current = new Map(b.bids.map(([p, q]) => [p, q]))
      asks.current = new Map(b.asks.map(([p, q]) => [p, q]))
      seq.current = b.seq
      setSym(b.symbol)
    } else {
      if (b.seq <= seq.current) return
      seq.current = b.seq
      for (const [p, q] of b.bids) { if (q > 0) bids.current.set(p, q); else bids.current.delete(p) }
      for (const [p, q] of b.asks) { if (q > 0) asks.current.set(p, q); else asks.current.delete(p) }
    }
    setVer((v) => v + 1)
  })
  return useMemo(() => {
    if (sym !== symbol) return { bids: [] as [number, number][], asks: [] as [number, number][], ready: false }
    const b = [...bids.current.entries()].sort((x, y) => y[0] - x[0]).slice(0, depth)
    const a = [...asks.current.entries()].sort((x, y) => x[0] - y[0]).slice(0, depth)
    return { bids: b, asks: a, ready: true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ver, depth, sym, symbol])
}

export function useTrades(symbol: string | null, max = 60) {
  const [state, setState] = useState<{ sym: string | null; list: Trade[] }>({ sym: null, list: [] })
  useChannel(symbol ? `trades:${symbol}` : null, (type, d) => {
    if (type === 'snapshot') setState({ sym: symbol, list: (d as Trade[]).slice(0, max) })
    else setState((s) => ({ sym: s.sym, list: [d as Trade, ...s.list].slice(0, max) }))
  })
  return state.sym === symbol ? state.list : []
}

export function useCandles(symbol: string | null, interval: string) {
  const [state, setState] = useState<{ key: string | null; list: Candle[] }>({ key: null, list: [] })
  const ch = symbol ? `candles:${symbol}:${interval}` : null
  useChannel(ch, (type, d) => {
    if (type === 'snapshot') setState({ key: ch, list: d as Candle[] })
    else setState((s) => {
      const c = d as Candle
      const list = s.list.slice()
      if (list.length && list[list.length - 1].ts === c.ts) list[list.length - 1] = c
      else list.push(c)
      return { key: s.key, list: list.slice(-600) }
    })
  })
  return state.key === ch ? state.list : []
}

// ---------------------------------------------------------------------------
// private streams
// ---------------------------------------------------------------------------
export function usePrivate() {
  const tok = useToken()
  const [account, setAccount] = useState<Account | null>(null)
  const [orders, setOrders] = useState<Record<string, Order>>({})
  const [positions, setPositions] = useState<Record<string, Position>>({})
  const [fills, setFills] = useState<Fill[]>([])
  const [blocks, setBlocks] = useState<Record<string, Block>>({})
  const [deliveries, setDeliveries] = useState<Record<string, Delivery>>({})
  const [history, setHistory] = useState<Order[]>([])
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (!tok) return
    let live = true
    Promise.all([
      api<Account>('GET', '/account'), api<Order[]>('GET', '/orders'), api<Position[]>('GET', '/positions'),
      api<Fill[]>('GET', '/fills?limit=100'), api<Block[]>('GET', '/blocks'), api<Delivery[]>('GET', '/deliveries'),
      api<Order[]>('GET', '/orders?status=all&limit=100'),
    ]).then(([a, o, p, f, b, d, h]) => {
      if (!live) return
      setAccount(a); setOrders(Object.fromEntries(o.map((x) => [x.id, x]))); setPositions(Object.fromEntries(p.map((x) => [x.symbol, x])))
      setFills(f); setBlocks(Object.fromEntries(b.map((x) => [x.id, x]))); setDeliveries(Object.fromEntries(d.map((x) => [x.id, x]))); setHistory(h)
      setError(null)
    }, (e: Error) => { if (live) setError(e.message) })
    return () => { live = false }
  }, [tok, nonce])

  const on = !!tok
  useChannel(on ? 'account' : null, (_t, d) => setAccount(d as Account))
  useChannel(on ? 'orders' : null, (type, d) => {
    if (type === 'snapshot') { setOrders(Object.fromEntries((d as Order[]).map((x) => [x.id, x]))); return }
    const o = d as Order
    setOrders((m) => {
      const n = { ...m }
      if (['open', 'partially_filled', 'pending_trigger'].includes(o.status)) n[o.id] = o
      else delete n[o.id]
      return n
    })
    setHistory((h) => [o, ...h.filter((x) => x.id !== o.id)].slice(0, 200))
  })
  useChannel(on ? 'positions' : null, (type, d) => {
    if (type === 'snapshot') { setPositions(Object.fromEntries((d as Position[]).map((x) => [x.symbol, x]))); return }
    const p = d as Position
    setPositions((m) => { const n = { ...m }; if (p.qty !== 0) n[p.symbol] = p; else delete n[p.symbol]; return n })
  })
  useChannel(on ? 'fills' : null, (_t, d) => setFills((f) => [d as Fill, ...f].slice(0, 300)))
  useChannel(on ? 'blocks' : null, (_t, d) => { const b = d as Block; setBlocks((m) => ({ ...m, [b.id]: b })) })
  useChannel(on ? 'deliveries' : null, (_t, d) => { const x = d as Delivery; setDeliveries((m) => ({ ...m, [x.id]: x })) })

  return {
    token: tok, account: tok ? account : null, orders: tok ? Object.values(orders) : [], positions: tok ? Object.values(positions) : [],
    fills: tok ? fills : [], blocks: tok ? Object.values(blocks).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)) : [],
    deliveries: tok ? Object.values(deliveries).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)) : [],
    history: tok ? history : [], error, reload: () => setNonce((n) => n + 1),
  }
}

export async function openPaperAccount(name?: string) {
  const r = await api<{ account: Account; api_key: ApiKey }>('POST', '/accounts', { name: name ?? null }, false)
  setToken(r.api_key.token)
  return r
}

/** Order entry over the socket when connected (lower latency), REST otherwise. */
export async function placeOrder(args: Record<string, unknown>) {
  if (socket.status === 'open' && socket.authed) {
    return socket.request('place', { args }) as Promise<{ order: Order; fills: Fill[] }>
  }
  return api<{ order: Order; fills: Fill[] }>('POST', '/orders', args)
}
export const cancelOrder = (id: string) => api<Order>('DELETE', `/orders/${encodeURIComponent(id)}`)
export const cancelAll = (symbol?: string) => api<{ canceled: string[] }>('DELETE', `/orders${symbol ? `?symbol=${symbol}` : ''}`)
export const replaceOrder = (id: string, changes: { price?: number; qty?: number }) => api<{ order: Order }>('PATCH', `/orders/${encodeURIComponent(id)}`, changes)

// ---------------------------------------------------------------------------
// formatting
// ---------------------------------------------------------------------------
export const usd = (n: number | null | undefined, d = 2) =>
  n == null || !Number.isFinite(n) ? '—' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d })
export const num = (n: number | null | undefined, d = 0) =>
  n == null || !Number.isFinite(n) ? '—' : n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
export const compact = (n: number | null | undefined) =>
  n == null || !Number.isFinite(n) ? '—' : Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
export const pct = (n: number | null | undefined, d = 2) =>
  n == null || !Number.isFinite(n) ? '—' : `${n >= 0 ? '+' : ''}${(n * 100).toFixed(d)}%`
export function timeLeft(iso: string) {
  const ms = Date.parse(iso) - Date.now()
  if (ms <= 0) return 'expired'
  const d = Math.floor(ms / 86400_000), h = Math.floor((ms % 86400_000) / 3600_000), m = Math.floor((ms % 3600_000) / 60_000)
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`
}
export const hhmmss = (iso: string) => new Date(iso).toISOString().slice(11, 19)
