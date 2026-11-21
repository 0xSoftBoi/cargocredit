// Paper-market liquidity simulator. Runs only in EXCHANGE_MODE=paper.
//
// - A market-maker account quotes a 10-level ladder around a per-instrument
//   fair value that follows a geometric random walk at the product's
//   annualized volatility (scaled up so a demo session visibly moves).
// - A noise-taker account lifts/hits the book every few seconds so the tape,
//   candles and stop triggers are exercised.
// - On first boot, 48h of 1-minute synthetic prints are backfilled so charts
//   are not empty. Every simulated print is stored with sim=1 and every API
//   response from a paper exchange carries mode: "paper".

import { randomBytes } from 'node:crypto'

const MM_ID = 'acc_sys_mm'
const TAKER_ID = 'acc_sys_taker'
const VOL_SCALE = 2.5         // demo liveliness multiplier on annual vol
const YEAR_S = 365 * 86400

function gauss() {
  let u = 0, v = 0
  while (!u) u = Math.random()
  while (!v) v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function startSimulator(ex, { quoteMs = 1500, takerMs = 2500 } = {}) {
  for (const [id, name] of [[MM_ID, 'Simulated market maker'], [TAKER_ID, 'Simulated flow']]) {
    if (!ex.accounts.has(id)) {
      const a = ex.newAccountObj({ id, name, kind: 'system', role: 'mm', wallet: null, cash: 1e12, locked: 0, status: 'active', created_at: new Date().toISOString() })
      ex.accounts.set(id, a)
    }
  }
  /** @type {Map<string, {fair: number, orders: string[], last: number}>} */
  const state = new Map()

  const fairFor = (ins) => {
    let s = state.get(ins.symbol)
    if (!s) {
      s = { fair: ex.stats.get(ins.symbol)?.last ?? ins.refPx, orders: [], last: Date.now() }
      state.set(ins.symbol, s)
    }
    return s
  }

  backfill(ex)

  const quote = (ins) => {
    const s = fairFor(ins)
    const now = Date.now()
    const dt = Math.max(0.2, (now - s.last) / 1000)
    s.last = now
    const p = ins.product
    const sigma = p.volAnnual * VOL_SCALE
    s.fair *= Math.exp(sigma * Math.sqrt(dt / YEAR_S) * gauss())
    // mean-revert gently toward the reference so bands are never hit in a demo
    s.fair += (ins.refPx - s.fair) * 0.002
    const band = ex.bandTicks(ins)
    const fairT = Math.min(band.hi - 12, Math.max(band.lo + 12, Math.round(s.fair / p.tick)))
    const halfT = Math.max(1, Math.round((s.fair * 0.00015) / p.tick))
    const stepT = Math.max(1, Math.round((s.fair * 0.0002) / p.tick))
    const mm = ex.accounts.get(MM_ID)
    ex.tx(() => {
      for (const id of s.orders) { const o = ex.orders.get(id); if (o) ex.cancelResting(o) }
      s.orders = []
      const baseSize = Math.max(1, Math.round(p.deliveryLot / 3))
      for (let i = 0; i < 10; i++) {
        for (const side of ['buy', 'sell']) {
          const pxT = side === 'buy' ? fairT - halfT - i * stepT : fairT + halfT + i * stepT
          if (pxT < band.lo || pxT > band.hi) continue
          const qty = Math.max(1, Math.round(baseSize * (0.4 + Math.random() * 1.6) * (1 + i * 0.35)))
          try {
            const o = ex.buildOrder(mm, { symbol: ins.symbol, side, type: 'limit', price: ex.fromTicks(ins, pxT), qty, post_only: true, source: 'sim' })
            ex.execute(mm, o)
            if (ex.orders.has(o.id)) s.orders.push(o.id)
          } catch { /* post-only cross after a sweep; skip the level */ }
        }
      }
    })
  }

  const take = (ins) => {
    const taker = ex.accounts.get(TAKER_ID)
    const p = ins.product
    const side = Math.random() < 0.5 ? 'buy' : 'sell'
    const qty = Math.max(1, Math.round((p.deliveryLot / 4) * Math.random() * Math.random() * 4))
    try { ex.placeOrder(taker.id, { symbol: ins.symbol, side, type: 'market', qty, source: 'sim' }) } catch { /* empty book side */ }
  }

  let qi = 0
  const quoteTimer = setInterval(() => {
    const list = [...ex.instruments.values()].filter((i) => i.status === 'trading')
    if (!list.length) return
    // stagger: refresh a third of the instruments each tick
    const n = Math.ceil(list.length / 3)
    for (let k = 0; k < n; k++) quote(list[(qi + k) % list.length])
    qi = (qi + n) % list.length
  }, quoteMs)
  const takerTimer = setInterval(() => {
    const list = [...ex.instruments.values()].filter((i) => i.status === 'trading')
    if (!list.length) return
    // front months trade more
    const front = list.filter((i) => list.filter((j) => j.root === i.root && j.expiryMs < i.expiryMs).length === 0)
    const pool = Math.random() < 0.75 ? front : list
    take(pool[Math.floor(Math.random() * pool.length)])
    if (Math.random() < 0.5) take(pool[Math.floor(Math.random() * pool.length)])
  }, takerMs)
  // initial quotes immediately
  for (const ins of ex.instruments.values()) if (ins.status === 'trading') quote(ins)
  return () => { clearInterval(quoteTimer); clearInterval(takerTimer) }
}

/** 48h of 1-minute synthetic prints per listed instrument, only when an instrument has none. */
function backfill(ex) {
  const now = Date.now()
  const start = now - 48 * 3600_000
  const stmt = ex.db.prepare(`SELECT COUNT(*) AS n FROM ex_trades WHERE symbol = ?`)
  for (const ins of ex.instruments.values()) {
    if (ins.status !== 'trading') continue
    if (stmt.get(ins.symbol).n > 0) continue
    const p = ins.product
    const sigma = p.volAnnual * VOL_SCALE
    // walk backwards from the reference so the series ends at today's price
    const pts = []
    let px = ins.refPx
    for (let t = now; t > start; t -= 60_000) {
      pts.push([t, px])
      px *= Math.exp(sigma * Math.sqrt(60 / YEAR_S) * gauss())
      px += (ins.refPx - px) * 0.004
    }
    pts.reverse()
    ex.tx(() => {
      for (const [t, raw] of pts) {
        {
          const price = Number((Math.round((raw * (1 + (Math.random() - 0.5) * 0.0006)) / p.tick) * p.tick).toFixed(String(p.tick).split('.')[1]?.length ?? 0))
          const qty = Math.max(1, Math.round((p.deliveryLot / 5) * Math.random() * 2))
          ex.print({ id: `trd_${randomBytes(8).toString('hex')}`, seq: ++ex.tradeSeq, symbol: ins.symbol, price, qty, side: Math.random() < 0.5 ? 'buy' : 'sell', kind: 'book', ts: t - Math.floor(Math.random() * 59_000), sim: true })
        }
      }
    })
  }
}
