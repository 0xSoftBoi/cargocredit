// Price-time priority order book. Prices are integer ticks; quantities are
// whole contracts. Each side keeps a best-first sorted array of price levels
// and a Map from price to a FIFO queue of resting orders.

export class BookSide {
  /** @param {boolean} isBid */
  constructor(isBid) {
    this.isBid = isBid
    /** @type {number[]} best-first */
    this.prices = []
    /** @type {Map<number, {px: number, qty: number, orders: any[]}>} */
    this.levels = new Map()
  }

  /** a is strictly better than b for this side */
  better(a, b) { return this.isBid ? a > b : a < b }

  bestPx() { return this.prices.length ? this.prices[0] : null }

  add(order) {
    let lvl = this.levels.get(order.px)
    if (!lvl) {
      lvl = { px: order.px, qty: 0, orders: [] }
      this.levels.set(order.px, lvl)
      // binary search insert, best-first
      let lo = 0, hi = this.prices.length
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (this.better(this.prices[mid], order.px)) lo = mid + 1
        else hi = mid
      }
      this.prices.splice(lo, 0, order.px)
    }
    lvl.orders.push(order)
    lvl.qty += order.qty - order.filled
  }

  remove(order) {
    const lvl = this.levels.get(order.px)
    if (!lvl) return false
    const i = lvl.orders.indexOf(order)
    if (i < 0) return false
    lvl.orders.splice(i, 1)
    lvl.qty -= order.qty - order.filled
    if (lvl.orders.length === 0) this.dropLevel(order.px)
    return true
  }

  /** Reduce a resting order's open quantity in place (keeps queue priority). */
  reduce(order, by) {
    const lvl = this.levels.get(order.px)
    if (lvl) lvl.qty -= by
  }

  dropLevel(px) {
    this.levels.delete(px)
    const i = this.prices.indexOf(px)
    if (i >= 0) this.prices.splice(i, 1)
  }

  /** L2 snapshot: [[px, qty, orderCount], ...] best-first */
  depth(n = 50) {
    const out = []
    for (let i = 0; i < this.prices.length && out.length < n; i++) {
      const lvl = this.levels.get(this.prices[i])
      out.push([lvl.px, lvl.qty, lvl.orders.length])
    }
    return out
  }

  /** L3 snapshot: every resting order, best-first then time priority. */
  orders(n = 500) {
    const out = []
    for (const px of this.prices) {
      for (const o of this.levels.get(px).orders) {
        out.push(o)
        if (out.length >= n) return out
      }
    }
    return out
  }

  levelQty(px) { return this.levels.get(px)?.qty ?? 0 }
}

export class Book {
  constructor() {
    this.bids = new BookSide(true)
    this.asks = new BookSide(false)
  }
  side(s) { return s === 'buy' ? this.bids : this.asks }
  opposite(s) { return s === 'buy' ? this.asks : this.bids }
}
