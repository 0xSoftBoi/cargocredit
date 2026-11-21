// CargoCredit Exchange — matching engine, pre-trade risk, clearing,
// expiry, final settlement and physical delivery.
//
// Single-process, in-memory books with write-through journaling to SQLite
// (node:sqlite). Every command (place / cancel / replace / block / tender …)
// runs synchronously to completion, so there is no interleaving: the engine
// is its own sequencer. System (simulator) accounts are ephemeral and never
// journaled, which keeps the paper market's quote churn off the disk.

import { EventEmitter } from 'node:events'
import { randomBytes, createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import * as spec from '../../shared/exchange-spec.mjs'
import { Book } from './book.mjs'

const P = spec.EXCHANGE_PARAMS
const rid = (p, n = 8) => `${p}_${randomBytes(n).toString('hex')}`
const r2 = (x) => Math.round(x * 100) / 100
const r6 = (x) => Math.round(x * 1e6) / 1e6
const nowMs = () => Date.now()
const iso = (ms = Date.now()) => new Date(ms).toISOString()

export class ExchangeError extends Error {
  constructor(code, message, status = 400) { super(message); this.code = code; this.status = status }
}
const fail = (code, msg, status) => { throw new ExchangeError(code, msg, status) }

export class Exchange extends EventEmitter {
  /**
   * @param {{dbPath: string, mode?: 'paper'|'live', clock?: () => number}} opts
   */
  constructor({ dbPath, mode = 'paper', clock }) {
    super()
    this.setMaxListeners(0)
    this.mode = mode
    this.clock = clock ?? nowMs
    this.startedAt = this.clock()
    /** @type {Map<string, any>} */ this.instruments = new Map()
    /** @type {Map<string, Book>} */ this.books = new Map()
    /** @type {Map<string, any>} */ this.accounts = new Map()
    /** @type {Map<string, any>} */ this.orders = new Map()       // open + stop orders only
    /** @type {Map<string, any[]>} */ this.stops = new Map()      // symbol -> stop orders
    /** @type {Map<string, any>} */ this.blocks = new Map()
    /** @type {Map<string, any>} */ this.deliveries = new Map()
    /** @type {Map<string, any[]>} */ this.tape = new Map()        // symbol -> recent trades (newest last)
    /** @type {Map<string, Map<string, Map<number, any>>>} */ this.candles = new Map()
    /** @type {Map<string, {bid: number|null, ask: number|null, last: number|null, open24: number|null, high24: number|null, low24: number|null, vol24: number, oi: number}>} */
    this.stats = new Map()
    this.dirtyLevels = new Map()   // symbol -> Map<"b:px"|"a:px", true>
    this.seq = 0                    // global priority sequence
    this.bookSeq = new Map()        // symbol -> L2/L3 sequence
    this.tradeSeq = 0
    this.lastDay = Math.floor(this.clock() / 86400_000)
    this.openDb(dbPath)
    this.refreshListings()
    this.restore()
  }

  // -------------------------------------------------------------------------
  // Persistence
  // -------------------------------------------------------------------------

  openDb(dbPath) {
    mkdirSync(dirname(dbPath), { recursive: true })
    const db = this.db = new DatabaseSync(dbPath)
    db.exec(`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;`)
    db.exec(`
      CREATE TABLE IF NOT EXISTS ex_accounts (
        id TEXT PRIMARY KEY, name TEXT, kind TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'trader',
        wallet TEXT, cash REAL NOT NULL DEFAULT 0, locked REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ex_api_keys (
        key_id TEXT PRIMARY KEY, account_id TEXT NOT NULL, secret_hash TEXT NOT NULL,
        label TEXT, perms TEXT NOT NULL DEFAULT 'trade', created_at TEXT NOT NULL, revoked_at TEXT
      );
      CREATE TABLE IF NOT EXISTS ex_orders (
        id TEXT PRIMARY KEY, client_order_id TEXT, account_id TEXT NOT NULL, symbol TEXT NOT NULL,
        side TEXT NOT NULL, type TEXT NOT NULL, tif TEXT NOT NULL, px INTEGER, stop_px INTEGER,
        qty INTEGER NOT NULL, filled INTEGER NOT NULL DEFAULT 0, avg_fill_px REAL,
        status TEXT NOT NULL, post_only INTEGER NOT NULL DEFAULT 0, reduce_only INTEGER NOT NULL DEFAULT 0,
        stp TEXT NOT NULL DEFAULT 'cancel_newest', expire_at INTEGER, seq INTEGER NOT NULL,
        reject_reason TEXT, source TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_ex_orders_acct ON ex_orders(account_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_ex_orders_open ON ex_orders(status);
      CREATE TABLE IF NOT EXISTS ex_trades (
        id TEXT PRIMARY KEY, seq INTEGER NOT NULL, symbol TEXT NOT NULL, price REAL NOT NULL, qty INTEGER NOT NULL,
        taker_side TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'book', sim INTEGER NOT NULL DEFAULT 0, ts INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_ex_trades_sym ON ex_trades(symbol, ts);
      CREATE TABLE IF NOT EXISTS ex_fills (
        id TEXT PRIMARY KEY, trade_id TEXT NOT NULL, order_id TEXT, account_id TEXT NOT NULL, symbol TEXT NOT NULL,
        side TEXT NOT NULL, price REAL NOT NULL, qty INTEGER NOT NULL, liquidity TEXT NOT NULL,
        fee REAL NOT NULL, realized_pnl REAL NOT NULL, kind TEXT NOT NULL DEFAULT 'book', ts INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_ex_fills_acct ON ex_fills(account_id, ts);
      CREATE TABLE IF NOT EXISTS ex_positions (
        account_id TEXT NOT NULL, symbol TEXT NOT NULL, qty INTEGER NOT NULL, avg_px REAL NOT NULL,
        realized REAL NOT NULL DEFAULT 0, updated_at TEXT NOT NULL, PRIMARY KEY (account_id, symbol)
      );
      CREATE TABLE IF NOT EXISTS ex_settlements (
        symbol TEXT NOT NULL, kind TEXT NOT NULL, price REAL NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (symbol, kind, ts)
      );
      CREATE TABLE IF NOT EXISTS ex_instruments (
        symbol TEXT PRIMARY KEY, status TEXT NOT NULL, ref_px REAL NOT NULL, final_px REAL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ex_blocks (
        id TEXT PRIMARY KEY, kind TEXT NOT NULL, symbol TEXT NOT NULL, price REAL NOT NULL, qty INTEGER NOT NULL,
        buyer TEXT NOT NULL, seller TEXT NOT NULL, submitted_by TEXT NOT NULL, buyer_affirmed INTEGER NOT NULL DEFAULT 0,
        seller_affirmed INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL, reference TEXT, reason TEXT,
        trade_id TEXT, expires_at INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ex_deliveries (
        id TEXT PRIMARY KEY, symbol TEXT NOT NULL, seller TEXT NOT NULL, buyer TEXT NOT NULL,
        contracts INTEGER NOT NULL, lots INTEGER NOT NULL, quantity REAL NOT NULL, unit TEXT NOT NULL,
        price REAL NOT NULL, invoice REAL NOT NULL, status TEXT NOT NULL,
        tender_deadline INTEGER NOT NULL, accept_deadline INTEGER, location TEXT, documents TEXT,
        attestor TEXT, dispute_reason TEXT, resolution TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ex_ledger (
        id TEXT PRIMARY KEY, account_id TEXT NOT NULL, kind TEXT NOT NULL, amount REAL NOT NULL,
        ref TEXT, memo TEXT, ts INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_ex_ledger_acct ON ex_ledger(account_id, ts);
    `)
    this.q = {
      upsertAccount: db.prepare(`INSERT INTO ex_accounts (id, name, kind, role, wallet, cash, locked, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET cash = excluded.cash, locked = excluded.locked, status = excluded.status, name = excluded.name`),
      upsertOrder: db.prepare(`INSERT INTO ex_orders (id, client_order_id, account_id, symbol, side, type, tif, px, stop_px, qty, filled, avg_fill_px, status, post_only, reduce_only, stp, expire_at, seq, reject_reason, source, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET px = excluded.px, stop_px = excluded.stop_px, qty = excluded.qty, filled = excluded.filled, avg_fill_px = excluded.avg_fill_px,
          status = excluded.status, type = excluded.type, seq = excluded.seq, reject_reason = excluded.reject_reason, updated_at = excluded.updated_at`),
      insertTrade: db.prepare(`INSERT INTO ex_trades (id, seq, symbol, price, qty, taker_side, kind, sim, ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`),
      insertFill: db.prepare(`INSERT INTO ex_fills (id, trade_id, order_id, account_id, symbol, side, price, qty, liquidity, fee, realized_pnl, kind, ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
      upsertPosition: db.prepare(`INSERT INTO ex_positions (account_id, symbol, qty, avg_px, realized, updated_at) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(account_id, symbol) DO UPDATE SET qty = excluded.qty, avg_px = excluded.avg_px, realized = excluded.realized, updated_at = excluded.updated_at`),
      insertSettlement: db.prepare(`INSERT OR REPLACE INTO ex_settlements (symbol, kind, price, ts) VALUES (?, ?, ?, ?)`),
      upsertInstrument: db.prepare(`INSERT INTO ex_instruments (symbol, status, ref_px, final_px, updated_at) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(symbol) DO UPDATE SET status = excluded.status, ref_px = excluded.ref_px, final_px = excluded.final_px, updated_at = excluded.updated_at`),
      upsertBlock: db.prepare(`INSERT INTO ex_blocks (id, kind, symbol, price, qty, buyer, seller, submitted_by, buyer_affirmed, seller_affirmed, status, reference, reason, trade_id, expires_at, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET buyer_affirmed = excluded.buyer_affirmed, seller_affirmed = excluded.seller_affirmed, status = excluded.status, reason = excluded.reason, trade_id = excluded.trade_id, updated_at = excluded.updated_at`),
      upsertDelivery: db.prepare(`INSERT INTO ex_deliveries (id, symbol, seller, buyer, contracts, lots, quantity, unit, price, invoice, status, tender_deadline, accept_deadline, location, documents, attestor, dispute_reason, resolution, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET status = excluded.status, accept_deadline = excluded.accept_deadline, location = excluded.location, documents = excluded.documents,
          attestor = excluded.attestor, dispute_reason = excluded.dispute_reason, resolution = excluded.resolution, updated_at = excluded.updated_at`),
      insertLedger: db.prepare(`INSERT INTO ex_ledger (id, account_id, kind, amount, ref, memo, ts) VALUES (?, ?, ?, ?, ?, ?, ?)`),
      insertKey: db.prepare(`INSERT INTO ex_api_keys (key_id, account_id, secret_hash, label, perms, created_at) VALUES (?, ?, ?, ?, ?, ?)`),
      getKey: db.prepare(`SELECT * FROM ex_api_keys WHERE key_id = ? AND revoked_at IS NULL`),
      listKeys: db.prepare(`SELECT key_id, label, perms, created_at, revoked_at FROM ex_api_keys WHERE account_id = ? ORDER BY created_at DESC`),
      revokeKey: db.prepare(`UPDATE ex_api_keys SET revoked_at = ? WHERE key_id = ? AND account_id = ?`),
    }
  }

  /** Run fn inside a SQLite transaction. Nested calls join the outer one. */
  tx(fn) {
    if (this.inTx) return fn()
    this.inTx = true
    this.db.exec('BEGIN')
    try {
      const r = fn()
      this.db.exec('COMMIT')
      return r
    } catch (e) {
      try { this.db.exec('ROLLBACK') } catch { /* already rolled back */ }
      throw e
    } finally {
      this.inTx = false
      this.flushDeferred()
    }
  }

  /** Events are emitted only after the transaction commits. */
  defer(ev, payload) {
    if (!this.deferred) this.deferred = []
    this.deferred.push([ev, payload])
  }
  flushDeferred() {
    const d = this.deferred
    this.deferred = null
    if (d) for (const [ev, payload] of d) this.emit(ev, payload)
  }

  restore() {
    const db = this.db
    for (const r of db.prepare(`SELECT * FROM ex_instruments`).all()) {
      const ins = this.instruments.get(r.symbol)
      if (ins) { ins.refPx = r.ref_px; ins.status = r.status === 'trading' ? 'trading' : r.status; ins.finalPx = r.final_px }
    }
    for (const r of db.prepare(`SELECT * FROM ex_accounts`).all()) {
      this.accounts.set(r.id, this.newAccountObj(r))
    }
    // Contracts that expired while the process was down are no longer in the
    // listing calendar; re-materialize any with live positions or orders so
    // tick() runs their final settlement and delivery allocation.
    const live = db.prepare(`SELECT DISTINCT symbol FROM ex_positions WHERE qty != 0 UNION SELECT DISTINCT symbol FROM ex_orders WHERE status IN ('open', 'partially_filled', 'pending_trigger')`).all()
    for (const { symbol } of live) this.ensureInstrument(symbol)
    for (const r of db.prepare(`SELECT * FROM ex_positions WHERE qty != 0 OR realized != 0`).all()) {
      const a = this.accounts.get(r.account_id)
      if (a) a.positions.set(r.symbol, { symbol: r.symbol, qty: r.qty, avgPx: r.avg_px, realized: r.realized })
    }
    const open = db.prepare(`SELECT * FROM ex_orders WHERE status IN ('open', 'partially_filled', 'pending_trigger') ORDER BY seq`).all()
    for (const r of open) {
      const ins = this.instruments.get(r.symbol)
      const acct = this.accounts.get(r.account_id)
      if (!ins || !acct || ins.status !== 'trading') {
        db.prepare(`UPDATE ex_orders SET status = 'canceled', updated_at = ? WHERE id = ?`).run(iso(this.clock()), r.id)
        continue
      }
      const o = {
        id: r.id, clientOrderId: r.client_order_id, account: r.account_id, symbol: r.symbol, side: r.side, type: r.type, tif: r.tif,
        px: r.px, stopPx: r.stop_px, qty: r.qty, filled: r.filled, avgFillPx: r.avg_fill_px, status: r.status,
        postOnly: !!r.post_only, reduceOnly: !!r.reduce_only, stp: r.stp, expireAt: r.expire_at, seq: r.seq,
        source: r.source, createdAt: r.created_at, updatedAt: r.updated_at,
      }
      this.seq = Math.max(this.seq, r.seq)
      this.orders.set(o.id, o)
      acct.openOrders.add(o.id)
      if (o.status === 'pending_trigger') this.stopsFor(o.symbol).push(o)
      else this.books.get(o.symbol).side(o.side).add(o)
    }
    for (const r of db.prepare(`SELECT * FROM ex_blocks WHERE status = 'pending'`).all()) this.blocks.set(r.id, this.blockFromRow(r))
    for (const r of db.prepare(`SELECT * FROM ex_deliveries ORDER BY created_at`).all()) this.deliveries.set(r.id, this.deliveryFromRow(r))
    // Rebuild tape + candles from the last 3 days of prints.
    const since = this.clock() - 3 * 86400_000
    const trades = db.prepare(`SELECT * FROM ex_trades WHERE ts >= ? ORDER BY ts, seq`).all(since)
    for (const t of trades) {
      this.tradeSeq = Math.max(this.tradeSeq, t.seq)
      if (!this.instruments.has(t.symbol)) continue
      this.recordPrint({ id: t.id, seq: t.seq, symbol: t.symbol, price: t.price, qty: t.qty, side: t.taker_side, kind: t.kind, ts: t.ts, sim: !!t.sim }, false)
    }
    const maxSeq = db.prepare(`SELECT MAX(seq) AS s FROM ex_trades`).get()
    this.tradeSeq = Math.max(this.tradeSeq, maxSeq?.s ?? 0)
    const maxOrd = db.prepare(`SELECT MAX(seq) AS s FROM ex_orders`).get()
    this.seq = Math.max(this.seq, maxOrd?.s ?? 0)
    this.recomputeOpenInterest()
  }

  newAccountObj(r) {
    return {
      id: r.id, name: r.name, kind: r.kind, role: r.role ?? 'trader', wallet: r.wallet, cash: r.cash, locked: r.locked ?? 0,
      status: r.status ?? 'active', createdAt: r.created_at, ephemeral: r.kind === 'system',
      positions: new Map(), openOrders: new Set(),
    }
  }

  saveAccount(a) {
    if (a.ephemeral) return
    this.q.upsertAccount.run(a.id, a.name ?? null, a.kind, a.role, a.wallet ?? null, r6(a.cash), r6(a.locked), a.status, a.createdAt)
  }

  saveOrder(o) {
    const a = this.accounts.get(o.account)
    if (!a || a.ephemeral) return
    this.q.upsertOrder.run(o.id, o.clientOrderId ?? null, o.account, o.symbol, o.side, o.type, o.tif, o.px ?? null, o.stopPx ?? null,
      o.qty, o.filled, o.avgFillPx ?? null, o.status, o.postOnly ? 1 : 0, o.reduceOnly ? 1 : 0, o.stp, o.expireAt ?? null, o.seq,
      o.rejectReason ?? null, o.source ?? null, o.createdAt, o.updatedAt)
  }

  savePosition(a, pos) {
    if (a.ephemeral) return
    this.q.upsertPosition.run(a.id, pos.symbol, pos.qty, r6(pos.avgPx), r6(pos.realized), iso(this.clock()))
  }

  ledger(a, kind, amount, ref, memo) {
    if (a.ephemeral || !amount) return
    this.q.insertLedger.run(rid('led'), a.id, kind, r6(amount), ref ?? null, memo ?? null, this.clock())
  }

  // -------------------------------------------------------------------------
  // Listings, reference prices and status
  // -------------------------------------------------------------------------

  refreshListings() {
    const now = new Date(this.clock())
    for (const p of spec.PRODUCTS) {
      const listed = spec.listedInstruments(p.root, now)
      listed.forEach((ins, idx) => {
        if (this.instruments.has(ins.symbol)) return
        // Seed a reference price: previous contract's mark rolled forward with a
        // small carry, else the product reference with a carry curve.
        const prior = [...this.instruments.values()].filter((i) => i.root === p.root && i.status === 'trading').sort((a, b) => a.expiryMs - b.expiryMs)
        const anchor = prior.length ? this.markPrice(prior[prior.length - 1].symbol) : p.referencePrice * (1 + 0.0035 * idx)
        const refPx = Math.max(p.tick, Math.round((prior.length ? anchor * 1.0035 : anchor) / p.tick) * p.tick)
        this.instruments.set(ins.symbol, {
          ...ins, product: p, expiryMs: Date.parse(ins.expiry), deliveryEndMs: Date.parse(ins.deliveryEnd),
          status: 'trading', refPx: r6(refPx), finalPx: null,
        })
        this.books.set(ins.symbol, new Book())
        this.stats.set(ins.symbol, { bid: null, ask: null, last: null, open24: null, high24: null, low24: null, vol24: 0, oi: 0 })
        this.bookSeq.set(ins.symbol, 0)
        this.emit('listing', { symbol: ins.symbol })
      })
    }
  }

  ensureInstrument(symbol) {
    if (this.instruments.has(symbol)) return
    const ps = spec.parseSymbol(symbol)
    if (!ps) return
    const p = spec.PRODUCT_BY_ROOT[ps.root]
    const row = this.db.prepare(`SELECT * FROM ex_instruments WHERE symbol = ?`).get(symbol)
    if (row && row.status === 'expired') return
    const exp = spec.expiryOf(ps.root, ps.year, ps.month)
    this.instruments.set(symbol, {
      symbol, root: ps.root, year: ps.year, month: ps.month, label: `${p.name} ${spec.MONTH_NAMES[ps.month]} ${ps.year}`,
      expiry: exp.toISOString(), deliveryEnd: new Date(exp.getTime() + p.deliveryDays * 86400_000).toISOString(),
      product: p, expiryMs: exp.getTime(), deliveryEndMs: exp.getTime() + p.deliveryDays * 86400_000,
      status: 'trading', refPx: row?.ref_px ?? p.referencePrice, finalPx: null,
    })
    this.books.set(symbol, new Book())
    this.stats.set(symbol, { bid: null, ask: null, last: null, open24: null, high24: null, low24: null, vol24: 0, oi: 0 })
    this.bookSeq.set(symbol, 0)
  }

  instrument(symbol) {
    const ins = this.instruments.get(symbol)
    if (!ins) fail('unknown_symbol', `unknown instrument ${symbol}`, 404)
    return ins
  }

  toTicks(ins, price) {
    const t = Math.round(Number(price) / ins.product.tick)
    if (!Number.isFinite(t) || t <= 0) fail('bad_price', 'price must be a positive number')
    if (Math.abs(t * ins.product.tick - Number(price)) > ins.product.tick * 1e-6) fail('bad_tick', `price must be a multiple of the tick size ${ins.product.tick}`)
    return t
  }
  fromTicks(ins, t) {
    if (t == null) return null
    return Number((t * ins.product.tick).toFixed(spec.tickDecimals(ins.product.tick)))
  }

  bandTicks(ins) {
    const ref = ins.refPx
    const band = ins.product.bandPct
    return {
      lo: Math.max(1, Math.ceil((ref * (1 - band)) / ins.product.tick)),
      hi: Math.floor((ref * (1 + band)) / ins.product.tick),
    }
  }

  /** Mark: median(best bid, best ask, last) when all exist, else what exists, clamped to the band. */
  markPrice(symbol) {
    const ins = this.instruments.get(symbol)
    if (!ins) return null
    if (ins.finalPx != null) return ins.finalPx
    const book = this.books.get(symbol)
    const st = this.stats.get(symbol)
    const bid = book.bids.bestPx(), ask = book.asks.bestPx()
    const b = bid != null ? bid * ins.product.tick : null
    const a = ask != null ? ask * ins.product.tick : null
    const l = st?.last ?? null
    let m
    if (b != null && a != null && l != null) m = [b, a, l].sort((x, y) => x - y)[1]
    else if (b != null && a != null) m = (a + b) / 2
    else if (l != null) m = l
    else if (b != null) m = Math.max(b, ins.refPx)
    else if (a != null) m = Math.min(a, ins.refPx)
    else m = ins.refPx
    const lo = ins.refPx * (1 - ins.product.bandPct), hi = ins.refPx * (1 + ins.product.bandPct)
    return r6(Math.min(hi, Math.max(lo, m)))
  }

  // -------------------------------------------------------------------------
  // Accounts and credentials
  // -------------------------------------------------------------------------

  createAccount({ name, kind = this.mode, role = 'trader', wallet = null, cash = 0, id = null } = {}) {
    const a = this.newAccountObj({ id: id ?? rid('acc', 6), name: name ?? null, kind, role, wallet, cash, locked: 0, status: 'active', created_at: iso(this.clock()) })
    this.accounts.set(a.id, a)
    this.tx(() => {
      this.saveAccount(a)
      if (cash) this.ledger(a, 'deposit', cash, null, kind === 'paper' ? 'paper starting balance' : 'initial credit')
    })
    return a
  }

  account(id) {
    const a = this.accounts.get(id)
    if (!a) fail('unknown_account', `unknown account ${id}`, 404)
    return a
  }

  /** Issue an API key. Returns the secret once; only its sha256 is stored. */
  issueKey(accountId, { label = null, perms = 'trade' } = {}) {
    this.account(accountId)
    const keyId = 'ccx_' + randomBytes(8).toString('hex')
    const secret = randomBytes(24).toString('base64url')
    this.q.insertKey.run(keyId, accountId, createHash('sha256').update(secret).digest('hex'), label, perms, iso(this.clock()))
    return { key_id: keyId, secret, token: `${keyId}.${secret}`, perms, label }
  }

  /** Resolve "keyId.secret" → {account, perms} or null. */
  authenticate(token) {
    const m = /^(ccx_[0-9a-f]{16})\.([A-Za-z0-9_-]{20,64})$/.exec(String(token ?? ''))
    if (!m) return null
    const row = this.q.getKey.get(m[1])
    if (!row) return null
    const h = createHash('sha256').update(m[2]).digest('hex')
    if (h.length !== row.secret_hash.length || h !== row.secret_hash) return null
    const a = this.accounts.get(row.account_id)
    if (!a || a.status !== 'active') return null
    return { account: a, perms: row.perms, keyId: row.key_id }
  }

  listKeys(accountId) { return this.q.listKeys.all(accountId) }
  revokeKey(accountId, keyId) { return this.q.revokeKey.run(iso(this.clock()), keyId, accountId).changes > 0 }

  credit(accountId, amount, memo) {
    const a = this.account(accountId)
    if (!Number.isFinite(amount) || amount === 0) fail('bad_amount', 'amount must be a non-zero number')
    if (amount < 0 && this.available(a) + amount < 0) fail('insufficient_funds', 'withdrawal exceeds available balance')
    this.tx(() => {
      a.cash = r6(a.cash + amount)
      this.ledger(a, amount > 0 ? 'deposit' : 'withdrawal', amount, null, memo)
      this.saveAccount(a)
    })
    this.defer('account', { account: a.id })
    this.flushDeferred()
    return this.accountSummary(a)
  }

  // -------------------------------------------------------------------------
  // Risk
  // -------------------------------------------------------------------------

  /** Per-instrument exposure for margin: position plus worst-case open orders. */
  exposure(a, symbol, extra = null) {
    const pos = a.positions.get(symbol)?.qty ?? 0
    let buys = 0, sells = 0
    for (const id of a.openOrders) {
      const o = this.orders.get(id)
      if (!o || o.symbol !== symbol || o.reduceOnly) continue
      const rem = o.qty - o.filled
      if (o.side === 'buy') buys += rem; else sells += rem
    }
    if (extra && !extra.reduceOnly) { if (extra.side === 'buy') buys += extra.qty; else sells += extra.qty }
    return { pos, buys, sells, worst: Math.max(Math.abs(pos + buys), Math.abs(pos - sells)) }
  }

  margin(a, extra = null) {
    let im = 0, mm = 0, upnl = 0
    const syms = new Set([...a.positions.keys()])
    for (const id of a.openOrders) { const o = this.orders.get(id); if (o) syms.add(o.symbol) }
    if (extra) syms.add(extra.symbol)
    for (const s of syms) {
      const ins = this.instruments.get(s)
      if (!ins) continue
      const mark = this.markPrice(s)
      const ex = this.exposure(a, s, extra && extra.symbol === s ? extra : null)
      const pos = a.positions.get(s)
      const size = ins.product.contractSize
      im += ex.worst * size * mark * ins.product.imPct
      mm += Math.abs(ex.pos) * size * mark * ins.product.mmPct
      if (pos && pos.qty) upnl += pos.qty * (mark - pos.avgPx) * size
    }
    const equity = a.cash + upnl
    return { im: r2(im), mm: r2(mm), upnl: r2(upnl), equity: r2(equity) }
  }

  available(a) {
    const m = this.margin(a)
    return r2(m.equity - m.im - a.locked)
  }

  accountSummary(a) {
    const m = this.margin(a)
    return {
      id: a.id, name: a.name, kind: a.kind, role: a.role, wallet: a.wallet, status: a.status,
      cash: r2(a.cash), locked: r2(a.locked), unrealized_pnl: m.upnl, equity: m.equity,
      initial_margin: m.im, maintenance_margin: m.mm, available: r2(m.equity - m.im - a.locked),
      margin_ratio: m.equity > 0 ? r6(m.mm / m.equity) : (m.mm > 0 ? null : 0),
      open_orders: a.openOrders.size, positions: [...a.positions.values()].filter((p) => p.qty !== 0).length,
      created_at: a.createdAt,
    }
  }

  positionView(a, pos) {
    const ins = this.instruments.get(pos.symbol)
    const mark = this.markPrice(pos.symbol) ?? pos.avgPx
    const size = ins?.product.contractSize ?? 1
    return {
      symbol: pos.symbol, qty: pos.qty, side: pos.qty > 0 ? 'long' : pos.qty < 0 ? 'short' : 'flat',
      avg_price: r6(pos.avgPx), mark_price: mark, notional: r2(Math.abs(pos.qty) * size * mark),
      unrealized_pnl: r2(pos.qty * (mark - pos.avgPx) * size), realized_pnl: r2(pos.realized),
      initial_margin: r2(Math.abs(pos.qty) * size * mark * (ins?.product.imPct ?? 0)),
      maintenance_margin: r2(Math.abs(pos.qty) * size * mark * (ins?.product.mmPct ?? 0)),
      delivery_lots: ins ? Math.floor(Math.abs(pos.qty) / ins.product.deliveryLot) : 0,
      expiry: ins?.expiry ?? null,
    }
  }

  positions(a) { return [...a.positions.values()].filter((p) => p.qty !== 0).map((p) => this.positionView(a, p)) }

  // -------------------------------------------------------------------------
  // Orders
  // -------------------------------------------------------------------------

  stopsFor(symbol) {
    let s = this.stops.get(symbol)
    if (!s) { s = []; this.stops.set(symbol, s) }
    return s
  }

  orderView(o) {
    const ins = this.instruments.get(o.symbol)
    return {
      id: o.id, client_order_id: o.clientOrderId ?? null, account_id: o.account, symbol: o.symbol, side: o.side, type: o.type,
      time_in_force: o.tif, price: ins ? this.fromTicks(ins, o.px) : null, stop_price: ins ? this.fromTicks(ins, o.stopPx) : null,
      qty: o.qty, filled_qty: o.filled, remaining_qty: o.qty - o.filled, avg_fill_price: o.avgFillPx != null ? r6(o.avgFillPx) : null,
      status: o.status, post_only: !!o.postOnly, reduce_only: !!o.reduceOnly, self_trade_prevention: o.stp,
      expire_at: o.expireAt ? iso(o.expireAt) : null, reject_reason: o.rejectReason ?? null, source: o.source ?? null,
      created_at: o.createdAt, updated_at: o.updatedAt,
    }
  }

  /**
   * Validate and normalize an order request into an order object (not yet live).
   */
  buildOrder(a, req) {
    if (a.status !== 'active') fail('account_inactive', 'account is not active', 403)
    const ins = this.instrument(String(req.symbol ?? ''))
    if (ins.status !== 'trading') fail('not_trading', `${ins.symbol} is ${ins.status}`)
    if (this.clock() >= ins.expiryMs) fail('not_trading', `${ins.symbol} has passed its last trading time`)
    const side = req.side
    if (side !== 'buy' && side !== 'sell') fail('bad_side', "side must be 'buy' or 'sell'")
    const type = req.type ?? 'limit'
    if (!spec.ORDER_TYPES.includes(type)) fail('bad_type', `type must be one of ${spec.ORDER_TYPES.join(', ')}`)
    const qty = Number(req.qty)
    if (!Number.isInteger(qty) || qty <= 0) fail('bad_qty', 'qty must be a positive whole number of contracts')
    if (qty > P.maxOrderQty) fail('bad_qty', `qty exceeds the per-order maximum of ${P.maxOrderQty} contracts`)
    let tif = req.time_in_force ?? req.tif ?? (type === 'market' || type === 'stop_market' ? 'IOC' : 'GTC')
    if (!spec.TIME_IN_FORCE.includes(tif)) fail('bad_tif', `time_in_force must be one of ${spec.TIME_IN_FORCE.join(', ')}`)
    if ((type === 'market' || type === 'stop_market') && tif !== 'IOC' && tif !== 'FOK') tif = 'IOC'
    const stp = req.self_trade_prevention ?? req.stp ?? 'cancel_newest'
    if (!spec.STP_MODES.includes(stp)) fail('bad_stp', `self_trade_prevention must be one of ${spec.STP_MODES.join(', ')}`)
    const postOnly = !!req.post_only
    if (postOnly && (type !== 'limit' || tif === 'IOC' || tif === 'FOK')) fail('bad_post_only', 'post_only requires a resting limit order (GTC, DAY or GTD)')
    let px = null, stopPx = null
    const band = this.bandTicks(ins)
    if (type === 'limit' || type === 'stop_limit') {
      if (req.price == null) fail('bad_price', `${type} orders need a price`)
      px = this.toTicks(ins, req.price)
      if (px < band.lo || px > band.hi) fail('price_band', `price outside the daily band ${this.fromTicks(ins, band.lo)}–${this.fromTicks(ins, band.hi)}`)
    }
    if (type === 'stop_market' || type === 'stop_limit') {
      if (req.stop_price == null) fail('bad_stop', `${type} orders need a stop_price`)
      stopPx = this.toTicks(ins, req.stop_price)
    }
    let expireAt = null
    if (tif === 'GTD') {
      expireAt = Date.parse(req.expire_at)
      if (!Number.isFinite(expireAt) || expireAt <= this.clock()) fail('bad_expire', 'GTD orders need a future expire_at (ISO 8601)')
    }
    if (a.openOrders.size >= P.maxOpenOrdersPerAccount && !a.ephemeral) fail('too_many_orders', `max ${P.maxOpenOrdersPerAccount} open orders per account`)
    const cid = req.client_order_id != null ? String(req.client_order_id).slice(0, 64) : null
    if (cid) for (const id of a.openOrders) if (this.orders.get(id)?.clientOrderId === cid) fail('duplicate_client_order_id', 'an open order already uses this client_order_id', 409)
    const ts = iso(this.clock())
    return {
      id: rid('ord'), clientOrderId: cid, account: a.id, symbol: ins.symbol, side, type, tif, px, stopPx, qty, filled: 0,
      avgFillPx: null, status: 'new', postOnly, reduceOnly: !!req.reduce_only, stp, expireAt, seq: 0,
      source: req.source ?? 'api', createdAt: ts, updatedAt: ts, liquidation: !!req.liquidation,
    }
  }

  /** Clamp a reduce-only order to the position it can reduce. */
  applyReduceOnly(a, o) {
    if (!o.reduceOnly) return true
    const pos = a.positions.get(o.symbol)?.qty ?? 0
    const reducible = o.side === 'sell' ? Math.max(0, pos) : Math.max(0, -pos)
    // subtract other open reduce-only orders on the same side
    let pending = 0
    for (const id of a.openOrders) {
      const x = this.orders.get(id)
      if (x && x.id !== o.id && x.symbol === o.symbol && x.reduceOnly && x.side === o.side) pending += x.qty - x.filled
    }
    const room = reducible - pending
    if (room <= 0) return false
    if (o.qty - o.filled > room) o.qty = o.filled + room
    return true
  }

  checkMargin(a, o) {
    if (a.ephemeral || o.reduceOnly || o.liquidation) return
    const ins = this.instruments.get(o.symbol)
    const m = this.margin(a, { symbol: o.symbol, side: o.side, qty: o.qty - o.filled, reduceOnly: false })
    // Fee headroom: worst-case taker fee on the full order.
    const feeReserve = (o.qty - o.filled) * ins.product.takerFee
    if (m.im + a.locked + feeReserve > m.equity + 1e-9) {
      fail('insufficient_margin', `initial margin ${m.im.toFixed(2)} + locked ${a.locked.toFixed(2)} exceeds equity ${m.equity.toFixed(2)}`)
    }
  }

  /** Place an order. Returns {order, fills}. */
  placeOrder(accountId, req) {
    const a = this.account(accountId)
    const o = this.buildOrder(a, req)
    return this.tx(() => {
      if (!this.applyReduceOnly(a, o)) {
        o.status = 'rejected'; o.rejectReason = 'reduce_only: no position to reduce'
        this.saveOrder(o)
        this.defer('order', { account: a.id, order: this.orderView(o) })
        fail('reduce_only', 'reduce-only order would not reduce a position')
      }
      if (o.type === 'stop_market' || o.type === 'stop_limit') {
        this.checkMargin(a, o)
        o.status = 'pending_trigger'
        o.seq = ++this.seq
        this.orders.set(o.id, o)
        a.openOrders.add(o.id)
        this.stopsFor(o.symbol).push(o)
        this.saveOrder(o)
        this.defer('order', { account: a.id, order: this.orderView(o) })
        // Already through the stop? trigger immediately.
        this.checkStops(o.symbol)
        return { order: this.orderView(o), fills: [] }
      }
      const fills = this.execute(a, o)
      return { order: this.orderView(o), fills }
    })
  }

  /** Core: margin check, post-only / FOK guards, match, rest or cancel the remainder. */
  execute(a, o) {
    const ins = this.instruments.get(o.symbol)
    const book = this.books.get(o.symbol)
    const opp = book.opposite(o.side)
    const band = this.bandTicks(ins)
    // Market orders sweep only to the band edge (price protection).
    const limit = o.px ?? (o.side === 'buy' ? band.hi : band.lo)
    const crosses = (px) => (o.side === 'buy' ? px <= limit : px >= limit)
    try {
      this.checkMargin(a, { ...o, px: limit })
    } catch (e) {
      o.status = 'rejected'; o.rejectReason = e.message; o.updatedAt = iso(this.clock())
      this.saveOrder(o)
      this.defer('order', { account: a.id, order: this.orderView(o) })
      throw e
    }
    if (o.postOnly && opp.bestPx() != null && crosses(opp.bestPx())) {
      o.status = 'rejected'; o.rejectReason = 'post_only: order would take liquidity'
      this.saveOrder(o)
      this.defer('order', { account: a.id, order: this.orderView(o) })
      fail('post_only', 'post-only order would cross the book')
    }
    if (o.tif === 'FOK') {
      let avail = 0
      for (const px of opp.prices) {
        if (!crosses(px)) break
        for (const r of opp.levels.get(px).orders) if (r.account !== a.id || o.stp === 'none') avail += r.qty - r.filled
        if (avail >= o.qty) break
      }
      if (avail < o.qty) {
        o.status = 'canceled'; o.rejectReason = 'FOK: insufficient liquidity'; o.updatedAt = iso(this.clock())
        this.saveOrder(o)
        this.defer('order', { account: a.id, order: this.orderView(o) })
        return []
      }
    }
    o.seq = ++this.seq
    const fills = []
    let stopTaker = false
    outer: while (o.filled < o.qty && opp.prices.length) {
      const bestPx = opp.prices[0]
      if (!crosses(bestPx)) break
      const lvl = opp.levels.get(bestPx)
      while (lvl.orders.length && o.filled < o.qty) {
        const r = lvl.orders[0]
        if (r.account === a.id && o.stp !== 'none') {
          if (o.stp === 'cancel_oldest') { this.cancelResting(r, 'self_trade_prevention'); continue }
          if (o.stp === 'cancel_both') this.cancelResting(r, 'self_trade_prevention')
          stopTaker = true
          break outer
        }
        const qty = Math.min(o.qty - o.filled, r.qty - r.filled)
        for (const f of this.trade(ins, o, r, bestPx, qty)) if (f.account_id === a.id) fills.push(f)
        if (!opp.levels.has(bestPx)) break
      }
    }
    const rem = o.qty - o.filled
    if (rem > 0) {
      if (stopTaker || o.tif === 'IOC' || o.tif === 'FOK' || o.type === 'market' || o.type === 'stop_market') {
        o.status = o.filled > 0 ? 'partially_filled_canceled' : 'canceled'
        if (stopTaker) o.rejectReason = 'self_trade_prevention'
        if (o.status === 'partially_filled_canceled') o.status = 'canceled'
        this.orders.delete(o.id)
        a.openOrders.delete(o.id)
      } else {
        o.status = o.filled > 0 ? 'partially_filled' : 'open'
        this.orders.set(o.id, o)
        a.openOrders.add(o.id)
        book.side(o.side).add(o)
        this.markDirty(o.symbol, o.side, o.px)
        this.defer('l3', { symbol: o.symbol, type: 'add', order: this.l3View(ins, o) })
      }
    } else {
      o.status = 'filled'
      this.orders.delete(o.id)
      a.openOrders.delete(o.id)
    }
    o.updatedAt = iso(this.clock())
    this.saveOrder(o)
    this.defer('order', { account: a.id, order: this.orderView(o) })
    if (fills.length) this.checkStops(o.symbol)
    return fills
  }

  l3View(ins, o) {
    return { id: o.id.slice(4, 16), side: o.side, price: this.fromTicks(ins, o.px), qty: o.qty - o.filled, seq: o.seq }
  }

  markDirty(symbol, side, px) {
    let m = this.dirtyLevels.get(symbol)
    if (!m) { m = new Map(); this.dirtyLevels.set(symbol, m) }
    m.set(`${side === 'buy' ? 'b' : 'a'}:${px}`, true)
  }

  /** Drain coalesced L2 changes: [{symbol, seq, bids: [[price, qty]], asks: [[price, qty]]}] */
  drainBookDeltas() {
    const out = []
    for (const [symbol, m] of this.dirtyLevels) {
      const ins = this.instruments.get(symbol)
      const book = this.books.get(symbol)
      if (!ins || !book) continue
      const bids = [], asks = []
      for (const k of m.keys()) {
        const [s, pxs] = k.split(':')
        const px = Number(pxs)
        if (s === 'b') bids.push([this.fromTicks(ins, px), book.bids.levelQty(px)])
        else asks.push([this.fromTicks(ins, px), book.asks.levelQty(px)])
      }
      const seq = (this.bookSeq.get(symbol) ?? 0) + 1
      this.bookSeq.set(symbol, seq)
      bids.sort((x, y) => y[0] - x[0]); asks.sort((x, y) => x[0] - y[0])
      out.push({ symbol, seq, bids, asks })
    }
    this.dirtyLevels.clear()
    return out
  }

  cancelResting(r, reason = 'canceled') {
    const book = this.books.get(r.symbol)
    if (r.status === 'pending_trigger') {
      const s = this.stopsFor(r.symbol)
      const i = s.indexOf(r)
      if (i >= 0) s.splice(i, 1)
    } else if (book.side(r.side).remove(r)) {
      this.markDirty(r.symbol, r.side, r.px)
      this.defer('l3', { symbol: r.symbol, type: 'remove', order: { id: r.id.slice(4, 16), side: r.side } })
    }
    r.status = 'canceled'
    if (reason !== 'canceled') r.rejectReason = reason
    r.updatedAt = iso(this.clock())
    this.orders.delete(r.id)
    this.accounts.get(r.account)?.openOrders.delete(r.id)
    this.saveOrder(r)
    this.defer('order', { account: r.account, order: this.orderView(r) })
  }

  findOrder(a, idOrCid) {
    let o = this.orders.get(idOrCid)
    if (!o) for (const id of a.openOrders) { const x = this.orders.get(id); if (x?.clientOrderId === idOrCid) { o = x; break } }
    if (!o || o.account !== a.id) return null
    return o
  }

  cancelOrder(accountId, idOrCid) {
    const a = this.account(accountId)
    const o = this.findOrder(a, idOrCid)
    if (!o) fail('unknown_order', 'no open order with that id', 404)
    this.tx(() => this.cancelResting(o))
    return this.orderView(o)
  }

  cancelAll(accountId, symbol = null, side = null) {
    const a = this.account(accountId)
    const out = []
    this.tx(() => {
      for (const id of [...a.openOrders]) {
        const o = this.orders.get(id)
        if (!o) { a.openOrders.delete(id); continue }
        if (symbol && o.symbol !== symbol) continue
        if (side && o.side !== side) continue
        this.cancelResting(o)
        out.push(o.id)
      }
    })
    return out
  }

  /**
   * Cancel/replace. A pure size reduction at the same price keeps queue
   * priority; any price change or size increase loses it (re-sequenced).
   */
  replaceOrder(accountId, idOrCid, changes) {
    const a = this.account(accountId)
    const o = this.findOrder(a, idOrCid)
    if (!o) fail('unknown_order', 'no open order with that id', 404)
    const ins = this.instruments.get(o.symbol)
    const newQty = changes.qty != null ? Number(changes.qty) : o.qty
    if (!Number.isInteger(newQty) || newQty <= o.filled) fail('bad_qty', 'new qty must be a whole number above the filled quantity')
    const newPx = changes.price != null ? this.toTicks(ins, changes.price) : o.px
    const newStop = changes.stop_price != null ? this.toTicks(ins, changes.stop_price) : o.stopPx
    if (o.type === 'limit' || o.type === 'stop_limit') {
      const band = this.bandTicks(ins)
      if (newPx < band.lo || newPx > band.hi) fail('price_band', `price outside the daily band ${this.fromTicks(ins, band.lo)}–${this.fromTicks(ins, band.hi)}`)
    }
    return this.tx(() => {
      if (o.status === 'pending_trigger') {
        const before = { qty: o.qty, px: o.px, stopPx: o.stopPx }
        o.qty = newQty; o.px = newPx; o.stopPx = newStop
        try { this.checkMargin(a, { ...o, qty: newQty - o.filled + 0, filled: 0 }) } catch (e) { Object.assign(o, before); throw e }
        o.updatedAt = iso(this.clock())
        this.saveOrder(o)
        this.defer('order', { account: a.id, order: this.orderView(o) })
        this.checkStops(o.symbol)
        return { order: this.orderView(o), fills: [] }
      }
      const book = this.books.get(o.symbol)
      if (newPx === o.px && newQty <= o.qty) {
        const by = o.qty - newQty
        book.side(o.side).reduce(o, by)
        o.qty = newQty
        o.updatedAt = iso(this.clock())
        this.markDirty(o.symbol, o.side, o.px)
        this.defer('l3', { symbol: o.symbol, type: 'modify', order: this.l3View(ins, o) })
        this.saveOrder(o)
        this.defer('order', { account: a.id, order: this.orderView(o) })
        return { order: this.orderView(o), fills: [] }
      }
      // Lose priority: pull, check margin for the new terms, re-enter (may cross).
      book.side(o.side).remove(o)
      this.markDirty(o.symbol, o.side, o.px)
      this.defer('l3', { symbol: o.symbol, type: 'remove', order: { id: o.id.slice(4, 16), side: o.side } })
      this.orders.delete(o.id)
      a.openOrders.delete(o.id)
      const prev = { qty: o.qty, px: o.px }
      o.qty = newQty; o.px = newPx
      if (o.postOnly) {
        const opp = book.opposite(o.side).bestPx()
        if (opp != null && (o.side === 'buy' ? opp <= o.px : opp >= o.px)) {
          Object.assign(o, prev)
          book.side(o.side).add(o); this.orders.set(o.id, o); a.openOrders.add(o.id); this.markDirty(o.symbol, o.side, o.px)
          fail('post_only', 'replacement would cross the book')
        }
      }
      try {
        const fills = this.execute(a, o)
        return { order: this.orderView(o), fills }
      } catch (e) {
        // margin failure: the original order is gone; report it canceled.
        if (o.status === 'rejected') { o.status = 'canceled'; o.rejectReason = `replace rejected: ${e.message}`; this.saveOrder(o); this.defer('order', { account: a.id, order: this.orderView(o) }) }
        throw e
      }
    })
  }

  /** Fire stop orders whose trigger has been reached by the last trade price. */
  checkStops(symbol) {
    const list = this.stops.get(symbol)
    if (!list?.length) return
    const ins = this.instruments.get(symbol)
    const last = this.stats.get(symbol)?.last
    if (last == null) return
    const lastT = Math.round(last / ins.product.tick)
    const fired = list.filter((o) => (o.side === 'buy' ? lastT >= o.stopPx : lastT <= o.stopPx))
    if (!fired.length) return
    this.stops.set(symbol, list.filter((o) => !fired.includes(o)))
    fired.sort((x, y) => x.seq - y.seq)
    for (const o of fired) {
      const a = this.accounts.get(o.account)
      this.orders.delete(o.id)
      a.openOrders.delete(o.id)
      o.type = o.type === 'stop_market' ? 'market' : 'limit'
      if (o.type === 'market') o.px = null
      o.status = 'new'
      if (!this.applyReduceOnly(a, o)) { o.status = 'canceled'; o.rejectReason = 'reduce_only: no position to reduce'; this.saveOrder(o); this.defer('order', { account: a.id, order: this.orderView(o) }); continue }
      try { this.execute(a, o) } catch { /* rejection already recorded on the order */ }
    }
  }

  /** One match between taker o and resting maker r. Returns the two fills. */
  trade(ins, o, r, px, qty, kind = 'book') {
    const book = this.books.get(ins.symbol)
    const price = this.fromTicks(ins, px)
    const ts = this.clock()
    const tradeId = rid('trd')
    const seq = ++this.tradeSeq
    // maker side bookkeeping
    r.filled += qty
    r.avgFillPx = r.avgFillPx == null ? price : (r.avgFillPx * (r.filled - qty) + price * qty) / r.filled
    book.opposite(o.side).reduce(r, qty)
    if (r.filled >= r.qty) {
      const lvl = book.opposite(o.side).levels.get(px)
      if (lvl) { lvl.orders.shift(); if (!lvl.orders.length) book.opposite(o.side).dropLevel(px) }
      r.status = 'filled'
      this.orders.delete(r.id)
      this.accounts.get(r.account)?.openOrders.delete(r.id)
      this.defer('l3', { symbol: ins.symbol, type: 'remove', order: { id: r.id.slice(4, 16), side: r.side } })
    } else {
      r.status = 'partially_filled'
      this.defer('l3', { symbol: ins.symbol, type: 'modify', order: this.l3View(ins, r) })
    }
    r.updatedAt = iso(ts)
    this.markDirty(ins.symbol, r.side, px)
    this.saveOrder(r)
    this.defer('order', { account: r.account, order: this.orderView(r) })
    // taker
    o.filled += qty
    o.avgFillPx = o.avgFillPx == null ? price : (o.avgFillPx * (o.filled - qty) + price * qty) / o.filled
    const takerFee = r2(qty * ins.product.takerFee)
    const fills = [
      this.applyFill(this.accounts.get(o.account), { tradeId, orderId: o.id, symbol: ins.symbol, side: o.side, price, qty, liquidity: 'taker', fee: takerFee, kind, ts, liquidation: o.liquidation }),
      this.applyFill(this.accounts.get(r.account), { tradeId, orderId: r.id, symbol: ins.symbol, side: r.side, price, qty, liquidity: 'maker', fee: 0, kind, ts }),
    ]
    this.print({ id: tradeId, seq, symbol: ins.symbol, price, qty, side: o.side, kind, ts, sim: !!(this.accounts.get(o.account)?.ephemeral && this.accounts.get(r.account)?.ephemeral) })
    return fills.filter(Boolean)
  }

  /** Position + cash accounting for one side of a trade. */
  applyFill(a, f) {
    const ins = this.instruments.get(f.symbol)
    const size = ins.product.contractSize
    let pos = a.positions.get(f.symbol)
    if (!pos) { pos = { symbol: f.symbol, qty: 0, avgPx: 0, realized: 0 }; a.positions.set(f.symbol, pos) }
    const d = f.side === 'buy' ? f.qty : -f.qty
    let realized = 0
    if (pos.qty === 0 || Math.sign(pos.qty) === Math.sign(d)) {
      pos.avgPx = (pos.avgPx * Math.abs(pos.qty) + f.price * Math.abs(d)) / (Math.abs(pos.qty) + Math.abs(d))
      pos.qty += d
    } else {
      const closing = Math.min(Math.abs(d), Math.abs(pos.qty))
      realized = closing * (f.price - pos.avgPx) * size * Math.sign(pos.qty)
      const flips = Math.abs(d) > Math.abs(pos.qty)
      pos.qty += d
      if (flips) pos.avgPx = f.price
      else if (pos.qty === 0) pos.avgPx = 0
    }
    let fee = f.fee
    if (f.liquidation) fee = r2(fee + f.qty * size * f.price * P.liquidationFeePct)
    realized = r6(realized)
    pos.realized = r6(pos.realized + realized - fee)
    a.cash = r6(a.cash + realized - fee)
    const fill = {
      id: rid('fil'), trade_id: f.tradeId, order_id: f.orderId ?? null, account_id: a.id, symbol: f.symbol, side: f.side,
      price: f.price, qty: f.qty, liquidity: f.liquidity, fee, realized_pnl: realized, kind: f.kind, ts: iso(f.ts),
    }
    if (!a.ephemeral) {
      this.q.insertFill.run(fill.id, fill.trade_id, fill.order_id, a.id, fill.symbol, fill.side, fill.price, fill.qty, fill.liquidity, fill.fee, fill.realized_pnl, fill.kind, f.ts)
      if (realized) this.ledger(a, 'realized_pnl', realized, fill.trade_id, f.symbol)
      if (fee) this.ledger(a, f.liquidation ? 'fee_liquidation' : 'fee', -fee, fill.trade_id, f.symbol)
      this.savePosition(a, pos)
      this.saveAccount(a)
      this.defer('fill', { account: a.id, fill })
      this.defer('position', { account: a.id, position: this.positionView(a, pos) })
      this.defer('account', { account: a.id })
    }
    if (pos.qty === 0 && pos.realized === 0) a.positions.delete(f.symbol)
    return a.ephemeral ? null : fill
  }

  print(t) {
    this.q.insertTrade.run(t.id, t.seq, t.symbol, t.price, t.qty, t.side, t.kind, t.sim ? 1 : 0, t.ts)
    this.recordPrint(t, true)
  }

  /** Update tape, candles, 24h stats; emit the public trade. */
  recordPrint(t, live) {
    let tape = this.tape.get(t.symbol)
    if (!tape) { tape = []; this.tape.set(t.symbol, tape) }
    tape.push(t)
    if (tape.length > 1000) tape.splice(0, tape.length - 1000)
    let byInt = this.candles.get(t.symbol)
    if (!byInt) { byInt = new Map(); this.candles.set(t.symbol, byInt) }
    for (const [name, secs] of Object.entries(spec.CANDLE_INTERVALS)) {
      let m = byInt.get(name)
      if (!m) { m = new Map(); byInt.set(name, m) }
      const b = Math.floor(t.ts / (secs * 1000)) * secs * 1000
      const c = m.get(b)
      if (!c) {
        m.set(b, { t: b, o: t.price, h: t.price, l: t.price, c: t.price, v: t.qty, n: 1 })
        if (m.size > 2000) m.delete(m.keys().next().value)
      } else {
        c.h = Math.max(c.h, t.price); c.l = Math.min(c.l, t.price); c.c = t.price; c.v += t.qty; c.n += 1
      }
    }
    const st = this.stats.get(t.symbol)
    if (st) st.last = t.price
    if (live) {
      const ins = this.instruments.get(t.symbol)
      this.defer('trade', { id: t.id, symbol: t.symbol, price: t.price, qty: t.qty, side: t.side, kind: t.kind, ts: iso(t.ts), seq: t.seq, notional: r2(t.qty * (ins?.product.contractSize ?? 1) * t.price) })
    }
  }

  recomputeOpenInterest() {
    const oi = new Map()
    for (const a of this.accounts.values()) for (const p of a.positions.values()) if (p.qty > 0) oi.set(p.symbol, (oi.get(p.symbol) ?? 0) + p.qty)
    for (const [s, st] of this.stats) st.oi = oi.get(s) ?? 0
  }

  // -------------------------------------------------------------------------
  // Market data views
  // -------------------------------------------------------------------------

  ticker(symbol) {
    const ins = this.instrument(symbol)
    const book = this.books.get(symbol)
    const now = this.clock()
    const dayAgo = now - 86400_000
    // 24h window from 1-minute candles (the tape keeps only the last 1,000 prints).
    let open = null, high = null, low = null, vol = 0, notional = 0, n = 0
    const m1 = this.candles.get(symbol)?.get('1m')
    if (m1) for (const c of m1.values()) {
      if (c.t < dayAgo) continue
      if (open == null) open = c.o
      high = high == null ? c.h : Math.max(high, c.h)
      low = low == null ? c.l : Math.min(low, c.l)
      vol += c.v; notional += c.v * ((c.o + c.c) / 2) * ins.product.contractSize; n += c.n
    }
    const last = this.stats.get(symbol)?.last ?? null
    const bb = book.bids.bestPx(), ba = book.asks.bestPx()
    return {
      symbol, root: ins.root, status: ins.status,
      bid: this.fromTicks(ins, bb), bid_qty: bb != null ? book.bids.levelQty(bb) : null,
      ask: this.fromTicks(ins, ba), ask_qty: ba != null ? book.asks.levelQty(ba) : null,
      last, mark: this.markPrice(symbol), reference: ins.refPx, final_settlement: ins.finalPx,
      open_24h: open, high_24h: high, low_24h: low, volume_24h: vol, notional_24h: r2(notional), trades_24h: n,
      change_24h: open != null && last != null ? r6(last - open) : null,
      change_pct_24h: open != null && last != null ? r6((last - open) / open) : null,
      open_interest: this.stats.get(symbol)?.oi ?? 0, expiry: ins.expiry, ts: iso(now),
    }
  }

  l2(symbol, depth = 50) {
    const ins = this.instrument(symbol)
    const book = this.books.get(symbol)
    const f = (rows) => rows.map(([px, qty, n]) => [this.fromTicks(ins, px), qty, n])
    return { symbol, seq: this.bookSeq.get(symbol) ?? 0, bids: f(book.bids.depth(depth)), asks: f(book.asks.depth(depth)), ts: iso(this.clock()) }
  }

  l3(symbol, n = 500) {
    const ins = this.instrument(symbol)
    const book = this.books.get(symbol)
    const f = (os) => os.map((o) => this.l3View(ins, o))
    return { symbol, seq: this.bookSeq.get(symbol) ?? 0, bids: f(book.bids.orders(n)), asks: f(book.asks.orders(n)), ts: iso(this.clock()) }
  }

  trades(symbol, limit = 100) {
    this.instrument(symbol)
    const tape = this.tape.get(symbol) ?? []
    return tape.slice(-limit).reverse().map((t) => ({ id: t.id, price: t.price, qty: t.qty, side: t.side, kind: t.kind, ts: iso(t.ts) }))
  }

  candlesFor(symbol, interval = '1m', limit = 300) {
    this.instrument(symbol)
    if (!spec.CANDLE_INTERVALS[interval]) fail('bad_interval', `interval must be one of ${Object.keys(spec.CANDLE_INTERVALS).join(', ')}`)
    const m = this.candles.get(symbol)?.get(interval)
    if (!m) return []
    return [...m.values()].slice(-limit).map((c) => ({ ts: iso(c.t), open: c.o, high: c.h, low: c.l, close: c.c, volume: c.v, trades: c.n }))
  }

  /**
   * Quote: walk the book for a hypothetical order and report average price,
   * slippage, fees and margin impact. Read-only.
   */
  quote(symbol, side, qty, accountId = null) {
    const ins = this.instrument(symbol)
    if (side !== 'buy' && side !== 'sell') fail('bad_side', "side must be 'buy' or 'sell'")
    qty = Number(qty)
    if (!Number.isInteger(qty) || qty <= 0) fail('bad_qty', 'qty must be a positive whole number')
    const book = this.books.get(symbol)
    const opp = book.opposite(side)
    const band = this.bandTicks(ins)
    let left = qty, cost = 0, worst = null
    for (const px of opp.prices) {
      if (side === 'buy' ? px > band.hi : px < band.lo) break
      const take = Math.min(left, opp.levels.get(px).qty)
      cost += take * this.fromTicks(ins, px)
      left -= take
      worst = this.fromTicks(ins, px)
      if (!left) break
    }
    const filled = qty - left
    const avg = filled ? cost / filled : null
    const mark = this.markPrice(symbol)
    const out = {
      symbol, side, qty, fillable_qty: filled, avg_price: avg != null ? r6(avg) : null, worst_price: worst, mark,
      slippage_bps: avg != null ? r2(((side === 'buy' ? avg - mark : mark - avg) / mark) * 1e4) : null,
      notional: r2(filled * ins.product.contractSize * (avg ?? mark)), fee: r2(filled * ins.product.takerFee),
      initial_margin: r2(qty * ins.product.contractSize * mark * ins.product.imPct),
    }
    if (accountId) {
      const a = this.account(accountId)
      const after = this.margin(a, { symbol, side, qty, reduceOnly: false })
      out.account_initial_margin_after = after.im
      out.account_available_after = r2(after.equity - after.im - a.locked)
      out.would_pass_margin = after.im + a.locked + qty * ins.product.takerFee <= after.equity
    }
    return out
  }

  // -------------------------------------------------------------------------
  // Block trades and OTC clearing
  // -------------------------------------------------------------------------

  blockFromRow(r) {
    return {
      id: r.id, kind: r.kind, symbol: r.symbol, price: r.price, qty: r.qty, buyer: r.buyer, seller: r.seller, submittedBy: r.submitted_by,
      buyerAffirmed: !!r.buyer_affirmed, sellerAffirmed: !!r.seller_affirmed, status: r.status, reference: r.reference, reason: r.reason,
      tradeId: r.trade_id, expiresAt: r.expires_at, createdAt: r.created_at, updatedAt: r.updated_at,
    }
  }
  blockView(b, viewer = null) {
    return {
      id: b.id, kind: b.kind, symbol: b.symbol, price: b.price, qty: b.qty, status: b.status, reference: b.reference ?? null,
      buyer: b.buyer, seller: b.seller, submitted_by: b.submittedBy, buyer_affirmed: b.buyerAffirmed, seller_affirmed: b.sellerAffirmed,
      your_side: viewer ? (viewer === b.buyer ? 'buy' : viewer === b.seller ? 'sell' : viewer === b.submittedBy ? 'broker' : null) : undefined,
      reason: b.reason ?? null, trade_id: b.tradeId ?? null, expires_at: iso(b.expiresAt), created_at: b.createdAt, updated_at: b.updatedAt,
    }
  }
  saveBlock(b) {
    this.q.upsertBlock.run(b.id, b.kind, b.symbol, b.price, b.qty, b.buyer, b.seller, b.submittedBy, b.buyerAffirmed ? 1 : 0, b.sellerAffirmed ? 1 : 0,
      b.status, b.reference ?? null, b.reason ?? null, b.tradeId ?? null, b.expiresAt, b.createdAt, b.updatedAt)
  }

  /**
   * Submit a privately negotiated trade for clearing.
   *  - kind 'block': submitter is one side ({side, counterparty}); qty ≥ product block minimum.
   *  - kind 'otc':   a broker submits both sides ({buyer, seller}); no minimum.
   * Both principals must affirm within the window; the submitter's side is pre-affirmed.
   */
  submitBlock(submitterId, req) {
    const sub = this.account(submitterId)
    const ins = this.instrument(String(req.symbol ?? ''))
    if (ins.status !== 'trading') fail('not_trading', `${ins.symbol} is ${ins.status}`)
    const kind = req.kind === 'otc' ? 'otc' : 'block'
    const qty = Number(req.qty)
    if (!Number.isInteger(qty) || qty <= 0) fail('bad_qty', 'qty must be a positive whole number of contracts')
    if (kind === 'block' && qty < ins.product.blockMin) fail('below_block_min', `block trades in ${ins.root} need at least ${ins.product.blockMin} contracts`)
    const px = this.toTicks(ins, req.price)
    const price = this.fromTicks(ins, px)
    const mark = this.markPrice(ins.symbol)
    if (Math.abs(price - mark) / mark > P.blockBandPct) fail('block_band', `block price must be within ${(P.blockBandPct * 100).toFixed(0)}% of mark ${mark}`)
    let buyer, seller
    if (kind === 'block') {
      if (req.side !== 'buy' && req.side !== 'sell') fail('bad_side', "side must be 'buy' or 'sell'")
      const cp = this.account(String(req.counterparty ?? ''))
      if (cp.id === sub.id) fail('self_trade', 'counterparty must be a different account')
      buyer = req.side === 'buy' ? sub.id : cp.id
      seller = req.side === 'buy' ? cp.id : sub.id
    } else {
      buyer = this.account(String(req.buyer ?? '')).id
      seller = this.account(String(req.seller ?? '')).id
      if (buyer === seller) fail('self_trade', 'buyer and seller must differ')
    }
    const ts = this.clock()
    const b = {
      id: rid('blk'), kind, symbol: ins.symbol, price, qty, buyer, seller, submittedBy: sub.id,
      buyerAffirmed: buyer === sub.id, sellerAffirmed: seller === sub.id, status: 'pending',
      reference: req.reference ? String(req.reference).slice(0, 80) : null, reason: null, tradeId: null,
      expiresAt: ts + P.blockAffirmMinutes * 60_000, createdAt: iso(ts), updatedAt: iso(ts),
    }
    this.blocks.set(b.id, b)
    this.tx(() => this.saveBlock(b))
    for (const acct of new Set([buyer, seller, sub.id])) this.emit('block', { account: acct, block: this.blockView(b, acct) })
    return this.blockView(b, sub.id)
  }

  affirmBlock(accountId, blockId) {
    const b = this.blocks.get(blockId)
    if (!b || (accountId !== b.buyer && accountId !== b.seller)) fail('unknown_block', 'no such block trade for this account', 404)
    if (b.status !== 'pending') fail('block_closed', `block is ${b.status}`, 409)
    if (this.clock() > b.expiresAt) { this.closeBlock(b, 'expired', 'affirmation window elapsed'); fail('block_closed', 'block expired', 409) }
    if (accountId === b.buyer) b.buyerAffirmed = true
    if (accountId === b.seller) b.sellerAffirmed = true
    b.updatedAt = iso(this.clock())
    if (b.buyerAffirmed && b.sellerAffirmed) {
      try { this.tx(() => this.executeBlock(b)) } catch (e) {
        this.closeBlock(b, 'rejected', e.message)
        throw e
      }
    } else this.tx(() => this.saveBlock(b))
    for (const acct of new Set([b.buyer, b.seller, b.submittedBy])) this.emit('block', { account: acct, block: this.blockView(b, acct) })
    return this.blockView(b, accountId)
  }

  rejectBlock(accountId, blockId, reason = 'rejected by counterparty') {
    const b = this.blocks.get(blockId)
    if (!b || ![b.buyer, b.seller, b.submittedBy].includes(accountId)) fail('unknown_block', 'no such block trade for this account', 404)
    if (b.status !== 'pending') fail('block_closed', `block is ${b.status}`, 409)
    this.closeBlock(b, accountId === b.submittedBy ? 'withdrawn' : 'rejected', String(reason).slice(0, 200))
    return this.blockView(b, accountId)
  }

  closeBlock(b, status, reason) {
    b.status = status; b.reason = reason; b.updatedAt = iso(this.clock())
    this.blocks.delete(b.id)
    this.tx(() => this.saveBlock(b))
    for (const acct of new Set([b.buyer, b.seller, b.submittedBy])) this.emit('block', { account: acct, block: this.blockView(b, acct) })
  }

  executeBlock(b) {
    const ins = this.instrument(b.symbol)
    const buyer = this.account(b.buyer), seller = this.account(b.seller)
    for (const [a, side] of [[buyer, 'buy'], [seller, 'sell']]) {
      if (a.ephemeral) continue
      const m = this.margin(a, { symbol: b.symbol, side, qty: b.qty, reduceOnly: false })
      if (m.im + a.locked > m.equity) fail('insufficient_margin', `${side === 'buy' ? 'buyer' : 'seller'} lacks margin for the block`)
    }
    const ts = this.clock()
    const tradeId = rid('trd')
    const seq = ++this.tradeSeq
    const fee = r2(b.qty * ins.product.takerFee)
    this.applyFill(buyer, { tradeId, symbol: b.symbol, side: 'buy', price: b.price, qty: b.qty, liquidity: 'block', fee, kind: b.kind, ts })
    this.applyFill(seller, { tradeId, symbol: b.symbol, side: 'sell', price: b.price, qty: b.qty, liquidity: 'block', fee, kind: b.kind, ts })
    this.print({ id: tradeId, seq, symbol: b.symbol, price: b.price, qty: b.qty, side: 'buy', kind: b.kind, ts, sim: false })
    b.status = 'executed'; b.tradeId = tradeId; b.updatedAt = iso(ts)
    this.blocks.delete(b.id)
    this.saveBlock(b)
    this.recomputeOpenInterest()
  }

  listBlocks(accountId, status = null) {
    const rows = this.db.prepare(`SELECT * FROM ex_blocks WHERE (buyer = ? OR seller = ? OR submitted_by = ?) ${status ? 'AND status = ?' : ''} ORDER BY created_at DESC LIMIT 200`)
      .all(...[accountId, accountId, accountId, ...(status ? [status] : [])])
    return rows.map((r) => this.blockView(this.blocks.get(r.id) ?? this.blockFromRow(r), accountId))
  }

  // -------------------------------------------------------------------------
  // Expiry, final settlement, physical delivery
  // -------------------------------------------------------------------------

  /** Final settlement price: VWAP of the last 30 minutes of book trades, else mark. */
  finalSettlementPrice(symbol) {
    const ins = this.instruments.get(symbol)
    const tape = this.tape.get(symbol) ?? []
    const since = ins.expiryMs - 30 * 60_000
    let q = 0, n = 0
    for (const t of tape) if (t.ts >= since && t.ts <= ins.expiryMs && t.kind === 'book') { q += t.qty; n += t.qty * t.price }
    const px = q ? n / q : this.markPrice(symbol)
    return Number((Math.round(px / ins.product.tick) * ins.product.tick).toFixed(spec.tickDecimals(ins.product.tick)))
  }

  expire(symbol) {
    const ins = this.instruments.get(symbol)
    if (!ins || ins.status !== 'trading') return
    this.tx(() => {
      // 1. Halt and cancel everything resting.
      ins.status = 'settling'
      for (const o of [...this.orders.values()]) if (o.symbol === symbol) this.cancelResting(o, 'instrument_expired')
      for (const b of [...this.blocks.values()]) if (b.symbol === symbol) this.closeBlock(b, 'expired', 'instrument expired')
      // 2. Final settlement price.
      const fsp = this.finalSettlementPrice(symbol)
      ins.finalPx = fsp
      this.q.insertSettlement.run(symbol, 'final', fsp, this.clock())
      // 3. Split each position into delivery lots and cash-settled odd lots.
      const lot = ins.product.deliveryLot
      const longs = [], shorts = []
      for (const a of this.accounts.values()) {
        const pos = a.positions.get(symbol)
        if (!pos || !pos.qty) continue
        const lots = a.ephemeral ? 0 : Math.floor(Math.abs(pos.qty) / lot)
        if (lots) (pos.qty > 0 ? longs : shorts).push({ a, lots })
      }
      // 4. Balance delivery lots between sides; excess lots on the heavier side cash-settle.
      const sum = (xs) => xs.reduce((n, x) => n + x.lots, 0)
      let excess = sum(longs) - sum(shorts)
      const heavy = excess > 0 ? longs : shorts
      excess = Math.abs(excess)
      heavy.sort((x, y) => y.lots - x.lots)
      while (excess > 0) { for (const x of heavy) { if (!excess) break; if (x.lots) { x.lots -= 1; excess -= 1 } } }
      // 5. Close every position at FSP (realize P&L), as a settlement fill.
      const ts = this.clock()
      const tradeId = rid('stl')
      for (const a of this.accounts.values()) {
        const pos = a.positions.get(symbol)
        if (!pos || !pos.qty) continue
        const side = pos.qty > 0 ? 'sell' : 'buy'
        this.applyFill(a, { tradeId, symbol, side, price: fsp, qty: Math.abs(pos.qty), liquidity: 'settlement', fee: 0, kind: 'settlement', ts })
      }
      // 6. Allocate delivery: pair longs and shorts lot by lot (largest first).
      longs.sort((x, y) => y.lots - x.lots); shorts.sort((x, y) => y.lots - x.lots)
      let li = 0, si = 0
      while (li < longs.length && si < shorts.length) {
        const L = longs[li], S = shorts[si]
        if (!L.lots) { li++; continue }
        if (!S.lots) { si++; continue }
        const n = Math.min(L.lots, S.lots)
        this.createDelivery(ins, S.a, L.a, n, fsp)
        L.lots -= n; S.lots -= n
      }
      this.recomputeOpenInterest()
      ins.status = 'expired'
      this.q.upsertInstrument.run(symbol, ins.status, ins.refPx, ins.finalPx, iso(this.clock()))
    })
    this.emit('expiry', { symbol, final_settlement: ins.finalPx })
  }

  createDelivery(ins, seller, buyer, lots, price) {
    const p = ins.product
    const contracts = lots * p.deliveryLot
    const quantity = r6(contracts * p.contractSize)
    const invoice = r2(quantity * price)
    const ts = this.clock()
    const d = {
      id: rid('dlv'), symbol: ins.symbol, seller: seller.id, buyer: buyer.id, contracts, lots, quantity, unit: p.unit, price, invoice,
      status: 'awaiting_tender', tenderDeadline: ins.deliveryEndMs, acceptDeadline: null, location: null, documents: [],
      attestor: null, disputeReason: null, resolution: null, createdAt: iso(ts), updatedAt: iso(ts),
    }
    // Lock: buyer posts the full invoice; seller posts a performance bond.
    buyer.locked = r6(buyer.locked + invoice)
    seller.locked = r6(seller.locked + invoice * P.sellerPerformanceBondPct)
    this.saveAccount(buyer); this.saveAccount(seller)
    this.deliveries.set(d.id, d)
    this.saveDelivery(d)
    this.defer('delivery', { account: seller.id, delivery: this.deliveryView(d, seller.id) })
    this.defer('delivery', { account: buyer.id, delivery: this.deliveryView(d, buyer.id) })
    return d
  }

  deliveryFromRow(r) {
    return {
      id: r.id, symbol: r.symbol, seller: r.seller, buyer: r.buyer, contracts: r.contracts, lots: r.lots, quantity: r.quantity, unit: r.unit,
      price: r.price, invoice: r.invoice, status: r.status, tenderDeadline: r.tender_deadline, acceptDeadline: r.accept_deadline,
      location: r.location, documents: r.documents ? JSON.parse(r.documents) : [], attestor: r.attestor, disputeReason: r.dispute_reason,
      resolution: r.resolution, createdAt: r.created_at, updatedAt: r.updated_at,
    }
  }
  saveDelivery(d) {
    this.q.upsertDelivery.run(d.id, d.symbol, d.seller, d.buyer, d.contracts, d.lots, d.quantity, d.unit, d.price, d.invoice, d.status,
      d.tenderDeadline, d.acceptDeadline ?? null, d.location ?? null, JSON.stringify(d.documents ?? []), d.attestor ?? null,
      d.disputeReason ?? null, d.resolution ?? null, d.createdAt, d.updatedAt)
  }
  deliveryView(d, viewer = null) {
    const p = spec.PRODUCT_BY_ROOT[d.symbol.slice(0, 2)]
    return {
      id: d.id, symbol: d.symbol, product: p?.name, role: viewer === d.seller ? 'seller' : viewer === d.buyer ? 'buyer' : null,
      seller: d.seller, buyer: d.buyer, contracts: d.contracts, lots: d.lots, quantity: d.quantity, unit: d.unit,
      price: d.price, invoice: d.invoice, status: d.status, tender_deadline: iso(d.tenderDeadline),
      accept_deadline: d.acceptDeadline ? iso(d.acceptDeadline) : null, location: d.location, documents: d.documents,
      required_documents: p?.documents ?? [], eligible_locations: p?.locations ?? [], attestor: d.attestor,
      dispute_reason: d.disputeReason, resolution: d.resolution, created_at: d.createdAt, updated_at: d.updatedAt,
    }
  }

  listDeliveries(accountId) {
    return [...this.deliveries.values()].filter((d) => d.seller === accountId || d.buyer === accountId)
      .sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1)).map((d) => this.deliveryView(d, accountId))
  }

  /**
   * Seller tenders title documents. Each document: {type, reference, hash}.
   * `attestor` is the recovered signer of the inspector's/terminal's
   * attestation over the document set (verified by the API layer).
   */
  tender(accountId, deliveryId, { location, documents, attestor = null }) {
    const d = this.deliveries.get(deliveryId)
    if (!d || d.seller !== accountId) fail('unknown_delivery', 'no such delivery where you are the seller', 404)
    if (d.status !== 'awaiting_tender') fail('bad_state', `delivery is ${d.status}`, 409)
    const p = spec.PRODUCT_BY_ROOT[d.symbol.slice(0, 2)]
    if (!p.locations.includes(location)) fail('bad_location', `location must be one of: ${p.locations.join(', ')}`)
    if (!Array.isArray(documents)) fail('bad_documents', 'documents must be an array')
    const docs = documents.map((x) => ({
      type: String(x?.type ?? ''), reference: String(x?.reference ?? '').slice(0, 120),
      hash: String(x?.hash ?? '').toLowerCase(),
    }))
    for (const x of docs) {
      if (!spec.DOCUMENT_LABELS[x.type]) fail('bad_documents', `unknown document type ${x.type}`)
      if (!/^0x[0-9a-f]{64}$/.test(x.hash)) fail('bad_documents', `document ${x.type} needs a 0x-prefixed sha256/keccak hash`)
    }
    const missing = p.documents.filter((t) => !docs.some((x) => x.type === t))
    if (missing.length) fail('missing_documents', `missing required documents: ${missing.join(', ')}`)
    const ts = this.clock()
    d.location = location; d.documents = docs; d.attestor = attestor; d.status = 'tendered'
    d.acceptDeadline = ts + P.buyerAcceptHours * 3600_000; d.updatedAt = iso(ts)
    this.tx(() => this.saveDelivery(d))
    this.emitDelivery(d)
    return this.deliveryView(d, accountId)
  }

  acceptDelivery(accountId, deliveryId) {
    const d = this.deliveries.get(deliveryId)
    if (!d || d.buyer !== accountId) fail('unknown_delivery', 'no such delivery where you are the buyer', 404)
    if (d.status !== 'tendered') fail('bad_state', `delivery is ${d.status}`, 409)
    this.tx(() => this.completeDelivery(d, 'accepted by buyer'))
    this.emitDelivery(d)
    return this.deliveryView(d, accountId)
  }

  disputeDelivery(accountId, deliveryId, reason) {
    const d = this.deliveries.get(deliveryId)
    if (!d || d.buyer !== accountId) fail('unknown_delivery', 'no such delivery where you are the buyer', 404)
    if (d.status !== 'tendered') fail('bad_state', `delivery is ${d.status}`, 409)
    d.status = 'disputed'; d.disputeReason = String(reason ?? '').slice(0, 500) || 'unspecified'; d.updatedAt = iso(this.clock())
    this.tx(() => this.saveDelivery(d))
    this.emitDelivery(d)
    return this.deliveryView(d, accountId)
  }

  /** Clearing-house resolution of a dispute: 'complete' (pay seller) or 'fail' (penalize seller). */
  resolveDelivery(deliveryId, outcome, note) {
    const d = this.deliveries.get(deliveryId)
    if (!d) fail('unknown_delivery', 'no such delivery', 404)
    if (d.status !== 'disputed' && d.status !== 'tendered' && d.status !== 'awaiting_tender') fail('bad_state', `delivery is ${d.status}`, 409)
    this.tx(() => (outcome === 'complete' ? this.completeDelivery(d, note ?? 'resolved by clearing') : this.failDelivery(d, note ?? 'resolved by clearing')))
    this.emitDelivery(d)
    return this.deliveryView(d)
  }

  completeDelivery(d, resolution) {
    const buyer = this.account(d.buyer), seller = this.account(d.seller)
    const p = spec.PRODUCT_BY_ROOT[d.symbol.slice(0, 2)]
    const fee = r2(d.lots * p.deliveryFee)
    buyer.locked = r6(Math.max(0, buyer.locked - d.invoice))
    buyer.cash = r6(buyer.cash - d.invoice - fee)
    seller.locked = r6(Math.max(0, seller.locked - d.invoice * P.sellerPerformanceBondPct))
    seller.cash = r6(seller.cash + d.invoice - fee)
    this.ledger(buyer, 'delivery_payment', -d.invoice, d.id, `${d.quantity} ${d.unit} ${d.symbol}`)
    this.ledger(seller, 'delivery_proceeds', d.invoice, d.id, `${d.quantity} ${d.unit} ${d.symbol}`)
    this.ledger(buyer, 'fee_delivery', -fee, d.id)
    this.ledger(seller, 'fee_delivery', -fee, d.id)
    this.saveAccount(buyer); this.saveAccount(seller)
    d.status = 'completed'; d.resolution = resolution; d.updatedAt = iso(this.clock())
    this.saveDelivery(d)
  }

  failDelivery(d, resolution) {
    const buyer = this.account(d.buyer), seller = this.account(d.seller)
    const penalty = r2(d.invoice * P.deliveryFailPenaltyPct)
    buyer.locked = r6(Math.max(0, buyer.locked - d.invoice))
    seller.locked = r6(Math.max(0, seller.locked - d.invoice * P.sellerPerformanceBondPct))
    seller.cash = r6(seller.cash - penalty)
    buyer.cash = r6(buyer.cash + penalty)
    this.ledger(seller, 'delivery_default_penalty', -penalty, d.id)
    this.ledger(buyer, 'delivery_default_compensation', penalty, d.id)
    this.saveAccount(buyer); this.saveAccount(seller)
    d.status = 'failed'; d.resolution = resolution; d.updatedAt = iso(this.clock())
    this.saveDelivery(d)
  }

  emitDelivery(d) {
    this.emit('delivery', { account: d.seller, delivery: this.deliveryView(d, d.seller) })
    this.emit('delivery', { account: d.buyer, delivery: this.deliveryView(d, d.buyer) })
    this.emit('account', { account: d.seller })
    this.emit('account', { account: d.buyer })
  }

  // -------------------------------------------------------------------------
  // Housekeeping: expiries, DAY/GTD expiry, daily settlement, liquidation
  // -------------------------------------------------------------------------

  tick() {
    const now = this.clock()
    // Daily settlement at 00:00 UTC: reference = mark (moves the price bands), DAY orders expire.
    const day = Math.floor(now / 86400_000)
    if (day !== this.lastDay) {
      this.lastDay = day
      this.tx(() => {
        for (const ins of this.instruments.values()) {
          if (ins.status !== 'trading') continue
          ins.refPx = this.markPrice(ins.symbol)
          this.q.insertSettlement.run(ins.symbol, 'daily', ins.refPx, now)
          this.q.upsertInstrument.run(ins.symbol, ins.status, ins.refPx, null, iso(now))
        }
        for (const o of [...this.orders.values()]) if (o.tif === 'DAY') this.cancelResting(o, 'day_order_expired')
      })
      this.emit('settlement', { day })
    }
    // GTD expiry
    const gtd = [...this.orders.values()].filter((o) => o.tif === 'GTD' && o.expireAt && o.expireAt <= now)
    if (gtd.length) this.tx(() => { for (const o of gtd) this.cancelResting(o, 'gtd_expired') })
    // Block affirmation windows
    for (const b of [...this.blocks.values()]) if (now > b.expiresAt) this.closeBlock(b, 'expired', 'affirmation window elapsed')
    // Expiries and new listings
    for (const ins of [...this.instruments.values()]) if (ins.status === 'trading' && now >= ins.expiryMs) this.expire(ins.symbol)
    this.refreshListings()
    // Delivery deadlines
    for (const d of this.deliveries.values()) {
      if (d.status === 'awaiting_tender' && now > d.tenderDeadline) { this.tx(() => this.failDelivery(d, 'seller failed to tender by the deadline')); this.emitDelivery(d) }
      else if (d.status === 'tendered' && d.acceptDeadline && now > d.acceptDeadline) { this.tx(() => this.completeDelivery(d, 'deemed accepted: buyer did not dispute in time')); this.emitDelivery(d) }
    }
    this.liquidate()
    this.recomputeOpenInterest()
  }

  /** Accounts below maintenance margin: cancel orders, then close positions at market with a liquidation fee. */
  liquidate() {
    for (const a of this.accounts.values()) {
      if (a.ephemeral || !a.positions.size) continue
      const m = this.margin(a)
      if (m.mm === 0 || m.equity >= m.mm) continue
      this.emit('liquidation', { account: a.id, equity: m.equity, maintenance_margin: m.mm })
      try {
        this.tx(() => {
          for (const id of [...a.openOrders]) { const o = this.orders.get(id); if (o) this.cancelResting(o, 'liquidation') }
          const positions = [...a.positions.values()].filter((p) => p.qty !== 0 && this.instruments.get(p.symbol)?.status === 'trading')
            .sort((x, y) => Math.abs(y.qty) * this.markPrice(y.symbol) - Math.abs(x.qty) * this.markPrice(x.symbol))
          for (const p of positions) {
            const o = this.buildOrder(a, { symbol: p.symbol, side: p.qty > 0 ? 'sell' : 'buy', type: 'market', qty: Math.abs(p.qty), reduce_only: true, source: 'liquidation', liquidation: true })
            o.liquidation = true
            this.execute(a, o)
            if (this.margin(a).equity >= this.margin(a).mm) break
          }
        })
      } catch (e) {
        console.error(`exchange: liquidation of ${a.id} incomplete: ${e.message}`)
      }
    }
  }

  // -------------------------------------------------------------------------
  // History queries
  // -------------------------------------------------------------------------

  orderHistory(accountId, { symbol = null, limit = 100, status = null } = {}) {
    const where = ['account_id = ?'], args = [accountId]
    if (symbol) { where.push('symbol = ?'); args.push(symbol) }
    if (status) { where.push('status = ?'); args.push(status) }
    const rows = this.db.prepare(`SELECT * FROM ex_orders WHERE ${where.join(' AND ')} ORDER BY created_at DESC LIMIT ?`).all(...args, Math.min(500, limit))
    return rows.map((r) => {
      const live = this.orders.get(r.id)
      if (live) return this.orderView(live)
      return this.orderView({
        id: r.id, clientOrderId: r.client_order_id, account: r.account_id, symbol: r.symbol, side: r.side, type: r.type, tif: r.tif,
        px: r.px, stopPx: r.stop_px, qty: r.qty, filled: r.filled, avgFillPx: r.avg_fill_px, status: r.status, postOnly: !!r.post_only,
        reduceOnly: !!r.reduce_only, stp: r.stp, expireAt: r.expire_at, rejectReason: r.reject_reason, source: r.source, createdAt: r.created_at, updatedAt: r.updated_at,
      })
    })
  }

  openOrders(accountId, symbol = null) {
    const a = this.account(accountId)
    return [...a.openOrders].map((id) => this.orders.get(id)).filter((o) => o && (!symbol || o.symbol === symbol)).sort((x, y) => y.seq - x.seq).map((o) => this.orderView(o))
  }

  getOrder(accountId, idOrCid) {
    const a = this.account(accountId)
    const live = this.findOrder(a, idOrCid)
    if (live) return this.orderView(live)
    const r = this.db.prepare(`SELECT * FROM ex_orders WHERE account_id = ? AND (id = ? OR client_order_id = ?) ORDER BY created_at DESC LIMIT 1`).get(accountId, idOrCid, idOrCid)
    if (!r) fail('unknown_order', 'no order with that id', 404)
    return this.orderHistory(accountId, { limit: 500 }).find((o) => o.id === r.id) ?? null
  }

  fills(accountId, { symbol = null, limit = 100 } = {}) {
    const rows = this.db.prepare(`SELECT * FROM ex_fills WHERE account_id = ? ${symbol ? 'AND symbol = ?' : ''} ORDER BY ts DESC LIMIT ?`)
      .all(...[accountId, ...(symbol ? [symbol] : []), Math.min(1000, limit)])
    return rows.map((r) => ({ ...r, ts: iso(r.ts) }))
  }

  ledgerEntries(accountId, limit = 200) {
    return this.db.prepare(`SELECT * FROM ex_ledger WHERE account_id = ? ORDER BY ts DESC LIMIT ?`).all(accountId, Math.min(1000, limit)).map((r) => ({ ...r, ts: iso(r.ts) }))
  }

  settlements(symbol, limit = 60) {
    return this.db.prepare(`SELECT * FROM ex_settlements WHERE symbol = ? ORDER BY ts DESC LIMIT ?`).all(symbol, limit).map((r) => ({ ...r, ts: iso(r.ts) }))
  }

  instrumentView(ins) {
    const p = ins.product
    const band = this.bandTicks(ins)
    return {
      symbol: ins.symbol, root: ins.root, name: p.name, label: ins.label, category: p.category, status: ins.status,
      contract_size: p.contractSize, unit: p.unit, price_unit: p.priceUnit, tick_size: p.tick, tick_value: r6(p.tick * p.contractSize),
      expiry: ins.expiry, delivery_end: ins.deliveryEnd, delivery_lot: p.deliveryLot, block_min: p.blockMin,
      initial_margin_pct: p.imPct, maintenance_margin_pct: p.mmPct, price_band_pct: p.bandPct,
      reference_price: ins.refPx, band_low: this.fromTicks(ins, band.lo), band_high: this.fromTicks(ins, band.hi),
      final_settlement: ins.finalPx, taker_fee: p.takerFee, maker_fee: 0, delivery_fee: p.deliveryFee,
      settlement: 'physical', delivery_locations: p.locations, delivery_documents: p.documents, quality: p.quality,
    }
  }

  listInstruments({ includeExpired = false } = {}) {
    return [...this.instruments.values()].filter((i) => includeExpired || i.status === 'trading').sort((a, b) => (a.root === b.root ? a.expiryMs - b.expiryMs : spec.PRODUCTS.findIndex((p) => p.root === a.root) - spec.PRODUCTS.findIndex((p) => p.root === b.root))).map((i) => this.instrumentView(i))
  }
}
