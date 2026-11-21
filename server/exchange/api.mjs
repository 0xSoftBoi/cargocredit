// CargoCredit Exchange — REST, WebSocket and MCP surfaces over the engine.
//
//   REST       /api/exchange/v1/...        (JSON; Bearer <key_id>.<secret> for private routes)
//   WebSocket  /api/exchange/v1/ws         (market data, private streams, order entry)
//   MCP        /api/exchange/mcp           (Streamable HTTP, JSON-RPC 2.0; same order entry + data)
//
// Market data and order entry are free. Public routes send
// Access-Control-Allow-Origin: * (no cookies are ever used; private routes
// authenticate with an explicit bearer header, so wildcard CORS is safe).

import { resolve } from 'node:path'
import { recoverMessageAddress } from 'viem'
import * as spec from '../../shared/exchange-spec.mjs'
import { Exchange, ExchangeError } from './engine.mjs'
import { acceptUpgrade } from './ws.mjs'
import { startSimulator } from './sim.mjs'

const PREFIX = '/api/exchange/v1'
const MCP_PATH = '/api/exchange/mcp'
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
}
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization, mcp-session-id, mcp-protocol-version, x-sig-address, x-sig-timestamp, x-sig',
  'access-control-expose-headers': 'mcp-session-id, x-ratelimit-remaining',
  'access-control-max-age': '86400',
}

function readBody(req, limit = 256 * 1024) {
  return new Promise((res, rej) => {
    const chunks = []
    let n = 0
    req.on('data', (c) => { n += c.length; if (n > limit) { rej(new ExchangeError('body_too_large', 'request body too large', 413)); req.destroy() } else chunks.push(c) })
    req.on('end', () => res(Buffer.concat(chunks)))
    req.on('error', rej)
  })
}

/**
 * @param {{
 *   dbPath?: string, mode?: 'paper'|'live', simulate?: boolean,
 *   isApprovedWallet?: (wallet: string) => boolean,
 *   verifyReviewer?: (req: any, res: any, body: Buffer) => Promise<string|null>,
 * }} opts
 */
export function createExchangeService(opts = {}) {
  const mode = opts.mode ?? (process.env.EXCHANGE_MODE === 'live' ? 'live' : 'paper')
  const dbPath = opts.dbPath ?? resolve(process.env.EXCHANGE_DB ?? 'data/exchange.sqlite')
  const ex = new Exchange({ dbPath, mode })
  const simulate = opts.simulate ?? (mode === 'paper' && process.env.EXCHANGE_SIM !== '0')
  const stopSim = simulate ? startSimulator(ex) : () => {}
  const hub = new Hub(ex)
  const housekeeping = setInterval(() => {
    try { ex.tick() } catch (e) { console.error(`exchange: tick failed: ${e.stack ?? e.message}`) }
  }, 1000)
  housekeeping.unref?.()

  // -------------------------------------------------------------------------
  // rate limiting
  // -------------------------------------------------------------------------
  const buckets = new Map()
  function rateOk(key, max, windowMs) {
    const now = Date.now()
    let b = buckets.get(key)
    if (!b || now >= b.reset) {
      if (buckets.size > 50_000) for (const [k, v] of buckets) if (now >= v.reset) buckets.delete(k)
      b = { n: 0, reset: now + windowMs }
      buckets.set(key, b)
    }
    b.n += 1
    return { ok: b.n <= max, remaining: Math.max(0, max - b.n), retry: Math.ceil((b.reset - now) / 1000) }
  }
  const ipOf = (req) => String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown'

  // -------------------------------------------------------------------------
  // helpers
  // -------------------------------------------------------------------------
  function send(res, status, obj, extra = {}) {
    const body = Buffer.from(JSON.stringify(obj))
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': body.length, 'cache-control': 'no-store', ...SECURITY, ...CORS, ...extra })
    res.end(body)
  }
  const ok = (res, data, status = 200) => send(res, status, { ok: true, mode, data })
  const err = (res, e) => {
    if (e instanceof ExchangeError) return send(res, e.status, { ok: false, mode, error: { code: e.code, message: e.message } })
    console.error(`exchange: ${e.stack ?? e.message}`)
    return send(res, 500, { ok: false, mode, error: { code: 'internal', message: 'internal error' } })
  }
  const bearer = (req) => String(req.headers.authorization ?? '').match(/^Bearer\s+(\S+)$/i)?.[1] ?? null
  function auth(req, { trade = false } = {}) {
    const a = ex.authenticate(bearer(req))
    if (!a) throw new ExchangeError('unauthorized', 'missing or invalid API key (Authorization: Bearer <key_id>.<secret>)', 401)
    if (trade && a.perms !== 'trade') throw new ExchangeError('forbidden', 'this API key is read-only', 403)
    return a
  }
  const parseJson = (buf) => {
    if (!buf.length) return {}
    try { return JSON.parse(buf.toString('utf8')) } catch { throw new ExchangeError('bad_json', 'invalid JSON body') }
  }
  const int = (v, d, max) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? Math.min(n, max) : d }

  function productView(p) {
    return {
      ...p, settlement: 'physical', maker_fee: 0, fee_bps: Number(spec.feeBps(p).toFixed(3)),
      contracts: ex.listInstruments().filter((i) => i.root === p.root),
    }
  }

  async function createAccount(req, body) {
    const lim = rateOk(`signup:${ipOf(req)}`, 10, 3600_000)
    if (!lim.ok) throw new ExchangeError('rate_limited', 'too many accounts from this address; try later', 429)
    const name = body.name ? String(body.name).slice(0, 60) : null
    if (mode === 'paper') {
      const a = ex.createAccount({ name, kind: 'paper', cash: spec.EXCHANGE_PARAMS.paperStartingBalance })
      const key = ex.issueKey(a.id, { label: 'default' })
      return { account: ex.accountSummary(a), api_key: key }
    }
    // live: wallet must be an approved CargoCredit applicant, proven by signature.
    const wallet = String(body.wallet ?? '').toLowerCase()
    const ts = Number(body.timestamp)
    if (!/^0x[0-9a-f]{40}$/.test(wallet)) throw new ExchangeError('bad_wallet', 'wallet must be a 0x address')
    if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) throw new ExchangeError('bad_timestamp', 'timestamp must be unix seconds within 5 minutes')
    const message = accountMessage(wallet, ts)
    let signer
    try { signer = (await recoverMessageAddress({ message, signature: body.signature })).toLowerCase() } catch { throw new ExchangeError('bad_signature', 'signature could not be verified', 401) }
    if (signer !== wallet) throw new ExchangeError('bad_signature', 'signature does not match wallet', 401)
    if (!opts.isApprovedWallet?.(wallet)) throw new ExchangeError('not_approved', 'wallet is not an approved CargoCredit applicant — complete onboarding at /waitlist/lp first', 403)
    const existing = [...ex.accounts.values()].find((x) => x.wallet === wallet && x.kind === 'live')
    const a = existing ?? ex.createAccount({ name, kind: 'live', wallet })
    const key = ex.issueKey(a.id, { label: existing ? 'additional' : 'default' })
    return { account: ex.accountSummary(a), api_key: key }
  }

  // -------------------------------------------------------------------------
  // REST router
  // -------------------------------------------------------------------------
  async function rest(req, res, path, url) {
    const m = req.method
    const qs = url.searchParams
    const lim = rateOk(`rest:${bearer(req)?.slice(0, 20) ?? ipOf(req)}`, spec.EXCHANGE_PARAMS.restRateLimitPerSec, 1000)
    if (!lim.ok) return send(res, 429, { ok: false, mode, error: { code: 'rate_limited', message: 'rate limit exceeded' } }, { 'retry-after': String(lim.retry) })
    const raw = m === 'GET' || m === 'DELETE' ? Buffer.alloc(0) : await readBody(req)
    const sub = path.slice(PREFIX.length) || '/'
    let r

    // ---- public market data ----
    if (m === 'GET' && sub === '/status') return ok(res, { mode, time: new Date().toISOString(), uptime_s: Math.round((Date.now() - ex.startedAt) / 1000), instruments: ex.listInstruments().length, simulated: simulate, ws: `${PREFIX}/ws`, mcp: MCP_PATH })
    if (m === 'GET' && sub === '/products') return ok(res, spec.PRODUCTS.map(productView))
    if (m === 'GET' && (r = sub.match(/^\/products\/([A-Z]{2})$/))) {
      const p = spec.PRODUCT_BY_ROOT[r[1]]
      if (!p) throw new ExchangeError('unknown_product', 'unknown product', 404)
      return ok(res, productView(p))
    }
    if (m === 'GET' && sub === '/instruments') return ok(res, ex.listInstruments({ includeExpired: qs.get('include_expired') === 'true' }))
    if (m === 'GET' && (r = sub.match(/^\/instruments\/([A-Z0-9]+)$/))) return ok(res, ex.instrumentView(ex.instrument(r[1])))
    if (m === 'GET' && sub === '/tickers') return ok(res, ex.listInstruments().map((i) => ex.ticker(i.symbol)))
    if (m === 'GET' && (r = sub.match(/^\/tickers\/([A-Z0-9]+)$/))) return ok(res, ex.ticker(r[1]))
    if (m === 'GET' && (r = sub.match(/^\/book\/([A-Z0-9]+)$/))) {
      return ok(res, qs.get('level') === '3' ? ex.l3(r[1], int(qs.get('depth'), 500, 5000)) : ex.l2(r[1], int(qs.get('depth'), 50, 500)))
    }
    if (m === 'GET' && (r = sub.match(/^\/trades\/([A-Z0-9]+)$/))) return ok(res, ex.trades(r[1], int(qs.get('limit'), 100, 1000)))
    if (m === 'GET' && (r = sub.match(/^\/candles\/([A-Z0-9]+)$/))) return ok(res, ex.candlesFor(r[1], qs.get('interval') ?? '1m', int(qs.get('limit'), 300, 2000)))
    if (m === 'GET' && (r = sub.match(/^\/settlements\/([A-Z0-9]+)$/))) return ok(res, ex.settlements(r[1]))
    if (m === 'GET' && sub === '/quote') {
      const a = ex.authenticate(bearer(req))
      return ok(res, ex.quote(qs.get('symbol') ?? '', qs.get('side') ?? '', qs.get('qty') ?? '', a?.account.id ?? null))
    }
    if (m === 'GET' && sub === '/fees') {
      return ok(res, spec.PRODUCTS.map((p) => ({ root: p.root, name: p.name, maker_fee: 0, taker_fee: p.takerFee, delivery_fee_per_lot: p.deliveryFee, fee_bps_at_reference: Number(spec.feeBps(p).toFixed(3)), market_data: 0, api: 0 })))
    }

    // ---- accounts ----
    if (m === 'POST' && sub === '/accounts') return ok(res, await createAccount(req, parseJson(raw)), 201)
    if (m === 'GET' && sub === '/accounts/challenge') {
      const wallet = String(qs.get('wallet') ?? '').toLowerCase()
      const ts = Math.floor(Date.now() / 1000)
      return ok(res, { message: accountMessage(wallet, ts), timestamp: ts })
    }

    // ---- admin (reviewer signature) ----
    if (sub.startsWith('/admin/')) {
      if (!opts.verifyReviewer) throw new ExchangeError('forbidden', 'admin disabled', 403)
      const reviewer = await opts.verifyReviewer(req, res, raw)
      if (!reviewer) return
      const body = parseJson(raw)
      if (m === 'GET' && sub === '/admin/accounts') return ok(res, [...ex.accounts.values()].filter((a) => !a.ephemeral).map((a) => ex.accountSummary(a)))
      if (m === 'POST' && (r = sub.match(/^\/admin\/accounts\/([a-z0-9_]+)\/credit$/))) return ok(res, ex.credit(r[1], Number(body.amount), `credit by ${reviewer}: ${String(body.memo ?? '').slice(0, 120)}`))
      if (m === 'POST' && (r = sub.match(/^\/admin\/deliveries\/([a-z0-9_]+)\/resolve$/))) {
        if (body.outcome !== 'complete' && body.outcome !== 'fail') throw new ExchangeError('bad_outcome', "outcome must be 'complete' or 'fail'")
        return ok(res, ex.resolveDelivery(r[1], body.outcome, `${reviewer}: ${String(body.note ?? '').slice(0, 200)}`))
      }
      if (m === 'POST' && (r = sub.match(/^\/admin\/instruments\/([A-Z0-9]+)\/expire$/))) {
        ex.expire(r[1])
        return ok(res, ex.instrumentView(ex.instrument(r[1])))
      }
      throw new ExchangeError('not_found', 'unknown admin route', 404)
    }

    // ---- private ----
    const body = parseJson(raw)
    if (m === 'GET' && sub === '/account') { const a = auth(req); return ok(res, ex.accountSummary(a.account)) }
    if (m === 'GET' && sub === '/account/ledger') { const a = auth(req); return ok(res, ex.ledgerEntries(a.account.id, int(qs.get('limit'), 200, 1000))) }
    if (m === 'POST' && sub === '/account/faucet') {
      const a = auth(req, { trade: true })
      if (mode !== 'paper') throw new ExchangeError('forbidden', 'faucet is paper-only', 403)
      const amount = Math.min(1_000_000, Math.max(1, Number(body.amount ?? 100_000)))
      return ok(res, ex.credit(a.account.id, amount, 'paper faucet'))
    }
    if (m === 'GET' && sub === '/keys') { const a = auth(req); return ok(res, ex.listKeys(a.account.id)) }
    if (m === 'POST' && sub === '/keys') {
      const a = auth(req, { trade: true })
      return ok(res, ex.issueKey(a.account.id, { label: body.label ? String(body.label).slice(0, 40) : null, perms: body.perms === 'read' ? 'read' : 'trade' }), 201)
    }
    if (m === 'DELETE' && (r = sub.match(/^\/keys\/(ccx_[0-9a-f]{16})$/))) {
      const a = auth(req, { trade: true })
      if (r[1] === a.keyId) throw new ExchangeError('forbidden', 'cannot revoke the key making this request', 403)
      return ok(res, { revoked: ex.revokeKey(a.account.id, r[1]) })
    }
    if (m === 'GET' && sub === '/positions') { const a = auth(req); return ok(res, ex.positions(a.account)) }
    if (m === 'GET' && sub === '/orders') {
      const a = auth(req)
      const status = qs.get('status') ?? 'open'
      return ok(res, status === 'open' ? ex.openOrders(a.account.id, qs.get('symbol')) : ex.orderHistory(a.account.id, { symbol: qs.get('symbol'), limit: int(qs.get('limit'), 100, 500), status: status === 'all' ? null : status }))
    }
    if (m === 'POST' && sub === '/orders') { const a = auth(req, { trade: true }); hub.touch(a.account.id); return ok(res, ex.placeOrder(a.account.id, { ...body, source: body.source ?? 'rest' }), 201) }
    if (m === 'POST' && sub === '/orders/batch') {
      const a = auth(req, { trade: true })
      if (!Array.isArray(body.orders) || body.orders.length > 20) throw new ExchangeError('bad_batch', 'orders must be an array of at most 20')
      return ok(res, body.orders.map((o) => { try { return { ok: true, ...ex.placeOrder(a.account.id, { ...o, source: 'rest' }) } } catch (e) { return { ok: false, error: { code: e.code ?? 'internal', message: e.message } } } }))
    }
    if (m === 'DELETE' && sub === '/orders') { const a = auth(req, { trade: true }); return ok(res, { canceled: ex.cancelAll(a.account.id, qs.get('symbol'), qs.get('side')) }) }
    if (m === 'GET' && (r = sub.match(/^\/orders\/([A-Za-z0-9_.:-]+)$/))) { const a = auth(req); return ok(res, ex.getOrder(a.account.id, r[1])) }
    if (m === 'DELETE' && (r = sub.match(/^\/orders\/([A-Za-z0-9_.:-]+)$/))) { const a = auth(req, { trade: true }); return ok(res, ex.cancelOrder(a.account.id, r[1])) }
    if ((m === 'PATCH' && (r = sub.match(/^\/orders\/([A-Za-z0-9_.:-]+)$/))) || (m === 'POST' && (r = sub.match(/^\/orders\/([A-Za-z0-9_.:-]+)\/replace$/)))) {
      const a = auth(req, { trade: true })
      return ok(res, ex.replaceOrder(a.account.id, r[1], body))
    }
    if (m === 'GET' && sub === '/fills') { const a = auth(req); return ok(res, ex.fills(a.account.id, { symbol: qs.get('symbol'), limit: int(qs.get('limit'), 100, 1000) })) }

    if (m === 'GET' && sub === '/blocks') { const a = auth(req); return ok(res, ex.listBlocks(a.account.id, qs.get('status'))) }
    if (m === 'POST' && sub === '/blocks') { const a = auth(req, { trade: true }); return ok(res, ex.submitBlock(a.account.id, { ...body, kind: 'block' }), 201) }
    if (m === 'POST' && sub === '/otc') { const a = auth(req, { trade: true }); return ok(res, ex.submitBlock(a.account.id, { ...body, kind: 'otc' }), 201) }
    if (m === 'POST' && (r = sub.match(/^\/blocks\/(blk_[0-9a-f]+)\/affirm$/))) { const a = auth(req, { trade: true }); return ok(res, ex.affirmBlock(a.account.id, r[1])) }
    if (m === 'POST' && (r = sub.match(/^\/blocks\/(blk_[0-9a-f]+)\/reject$/))) { const a = auth(req, { trade: true }); return ok(res, ex.rejectBlock(a.account.id, r[1], body.reason)) }

    if (m === 'GET' && sub === '/deliveries') { const a = auth(req); return ok(res, ex.listDeliveries(a.account.id)) }
    if (m === 'POST' && (r = sub.match(/^\/deliveries\/(dlv_[0-9a-f]+)\/tender$/))) {
      const a = auth(req, { trade: true })
      const attestor = await verifyAttestation(r[1], body)
      return ok(res, ex.tender(a.account.id, r[1], { location: body.location, documents: body.documents, attestor }))
    }
    if (m === 'POST' && (r = sub.match(/^\/deliveries\/(dlv_[0-9a-f]+)\/accept$/))) { const a = auth(req, { trade: true }); return ok(res, ex.acceptDelivery(a.account.id, r[1])) }
    if (m === 'POST' && (r = sub.match(/^\/deliveries\/(dlv_[0-9a-f]+)\/dispute$/))) { const a = auth(req, { trade: true }); return ok(res, ex.disputeDelivery(a.account.id, r[1], body.reason)) }

    throw new ExchangeError('not_found', `no route ${m} ${sub}`, 404)
  }

  /**
   * Optional attestation over the tendered document set: an EIP-191 signature
   * by the inspector/terminal over "cargocredit-delivery:{id}:{sorted hashes}".
   * If ATTESTORS is configured, the signer must be on it.
   */
  async function verifyAttestation(deliveryId, body) {
    if (!body.attestation_signature) return null
    const hashes = (Array.isArray(body.documents) ? body.documents : []).map((d) => String(d?.hash ?? '').toLowerCase()).sort()
    const message = `cargocredit-delivery:${deliveryId}:${hashes.join(',')}`
    let signer
    try { signer = (await recoverMessageAddress({ message, signature: body.attestation_signature })).toLowerCase() } catch { throw new ExchangeError('bad_attestation', 'attestation signature could not be verified') }
    const allow = new Set(String(process.env.ATTESTORS ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
    if (allow.size && !allow.has(signer)) throw new ExchangeError('bad_attestation', `attestor ${signer} is not a registered attestor`)
    return signer
  }

  // -------------------------------------------------------------------------
  // MCP (Streamable HTTP transport, JSON responses)
  // -------------------------------------------------------------------------
  const TOOLS = mcpTools()
  async function mcp(req, res) {
    if (req.method === 'GET') return send(res, 405, { error: 'SSE stream not offered; POST JSON-RPC messages' }, { allow: 'POST, OPTIONS' })
    if (req.method === 'DELETE') { res.writeHead(204, { ...CORS }); return res.end() }
    if (req.method !== 'POST') return send(res, 405, { error: 'method not allowed' })
    const lim = rateOk(`mcp:${bearer(req)?.slice(0, 20) ?? ipOf(req)}`, 30, 1000)
    if (!lim.ok) return send(res, 429, { jsonrpc: '2.0', id: null, error: { code: -32000, message: 'rate limited' } })
    let msg
    try { msg = JSON.parse((await readBody(req)).toString('utf8')) } catch { return send(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }) }
    const batch = Array.isArray(msg)
    const msgs = batch ? msg : [msg]
    const out = []
    for (const m of msgs) {
      const r = await mcpOne(req, m)
      if (r) out.push(r)
    }
    if (!out.length) { res.writeHead(202, { ...CORS }); return res.end() }
    return send(res, 200, batch ? out : out[0], { 'mcp-session-id': String(req.headers['mcp-session-id'] ?? `mcp_${Date.now().toString(36)}`) })
  }

  async function mcpOne(req, m) {
    const id = m?.id ?? null
    const reply = (result) => ({ jsonrpc: '2.0', id, result })
    const rpcErr = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } })
    if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return rpcErr(-32600, 'invalid request')
    if (id === null && m.method.startsWith('notifications/')) return null
    switch (m.method) {
      case 'initialize':
        return reply({
          protocolVersion: typeof m.params?.protocolVersion === 'string' ? m.params.protocolVersion : '2025-06-18',
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'cargocredit-exchange', title: 'CargoCredit Exchange', version: '1.0.0' },
          instructions: `CargoCredit Exchange (${mode} mode): physically-delivered commodity futures on a central limit order book. ` +
            'Public tools (products, books, trades, tickers, candles, quotes) need no credentials. Trading tools need an API key sent as ' +
            'Authorization: Bearer <key_id>.<secret>. Prices are in the product price unit (e.g. USD/t); qty is whole contracts. ' +
            'Always call get_contract_spec before trading an unfamiliar product: delivery lots go to physical delivery at expiry.',
        })
      case 'ping': return reply({})
      case 'tools/list': return reply({ tools: TOOLS.map(({ handler: _h, ...t }) => t) })
      case 'resources/list': return reply({ resources: [] })
      case 'prompts/list': return reply({ prompts: [] })
      case 'tools/call': {
        const tool = TOOLS.find((t) => t.name === m.params?.name)
        if (!tool) return rpcErr(-32602, `unknown tool ${m.params?.name}`)
        try {
          const result = await tool.handler(m.params?.arguments ?? {}, req)
          return reply({ content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], structuredContent: { result }, isError: false })
        } catch (e) {
          const message = e instanceof ExchangeError ? `${e.code}: ${e.message}` : 'internal error'
          if (!(e instanceof ExchangeError)) console.error(`exchange mcp: ${e.stack ?? e.message}`)
          return reply({ content: [{ type: 'text', text: message }], isError: true })
        }
      }
      default:
        return rpcErr(-32601, `method not found: ${m.method}`)
    }
  }

  function mcpTools() {
    const sym = { type: 'string', description: 'Instrument symbol, e.g. CUZ26 (root + month code + 2-digit year)' }
    const acct = (req, trade) => auth(req, { trade }).account
    return [
      { name: 'list_products', title: 'List products', description: 'All commodity futures products with contract specs and currently listed contracts.', inputSchema: { type: 'object', properties: { category: { type: 'string', enum: spec.CATEGORIES.map((c) => c.id) } } },
        handler: (a) => spec.PRODUCTS.filter((p) => !a.category || p.category === a.category).map((p) => ({ root: p.root, name: p.name, category: p.category, contract: `${p.contractSize} ${p.unit}`, tick: p.tick, price_unit: p.priceUnit, contracts: ex.listInstruments().filter((i) => i.root === p.root).map((i) => i.symbol) })) },
      { name: 'get_contract_spec', title: 'Contract specification', description: 'Full specification for one instrument: size, tick, margin, price band, fees, expiry, delivery lot, locations and required documents.', inputSchema: { type: 'object', properties: { symbol: sym }, required: ['symbol'] },
        handler: (a) => ex.instrumentView(ex.instrument(a.symbol)) },
      { name: 'get_ticker', title: 'Ticker', description: 'Best bid/ask, last, mark, 24h stats and open interest. Omit symbol for all instruments.', inputSchema: { type: 'object', properties: { symbol: sym } },
        handler: (a) => (a.symbol ? ex.ticker(a.symbol) : ex.listInstruments().map((i) => ex.ticker(i.symbol))) },
      { name: 'get_order_book', title: 'Order book', description: 'Level 2 (aggregated) or level 3 (order-by-order) book.', inputSchema: { type: 'object', properties: { symbol: sym, level: { type: 'integer', enum: [2, 3], default: 2 }, depth: { type: 'integer', default: 20, maximum: 500 } }, required: ['symbol'] },
        handler: (a) => (Number(a.level) === 3 ? ex.l3(a.symbol, int(a.depth, 100, 500)) : ex.l2(a.symbol, int(a.depth, 20, 500))) },
      { name: 'get_trades', title: 'Recent trades', description: 'Most recent public trades, newest first.', inputSchema: { type: 'object', properties: { symbol: sym, limit: { type: 'integer', default: 50, maximum: 1000 } }, required: ['symbol'] },
        handler: (a) => ex.trades(a.symbol, int(a.limit, 50, 1000)) },
      { name: 'get_candles', title: 'Candles', description: 'OHLCV candles.', inputSchema: { type: 'object', properties: { symbol: sym, interval: { type: 'string', enum: Object.keys(spec.CANDLE_INTERVALS), default: '1h' }, limit: { type: 'integer', default: 100, maximum: 2000 } }, required: ['symbol'] },
        handler: (a) => ex.candlesFor(a.symbol, a.interval ?? '1h', int(a.limit, 100, 2000)) },
      { name: 'quote', title: 'Quote an order', description: 'Simulate a market order against the live book: average price, slippage vs mark, fee, margin impact (account-specific if authenticated). Does not trade.', inputSchema: { type: 'object', properties: { symbol: sym, side: { type: 'string', enum: ['buy', 'sell'] }, qty: { type: 'integer', minimum: 1 } }, required: ['symbol', 'side', 'qty'] },
        handler: (a, req) => ex.quote(a.symbol, a.side, a.qty, ex.authenticate(bearer(req))?.account.id ?? null) },
      { name: 'place_order', title: 'Place order', description: 'Submit an order. type: limit | market | stop_market | stop_limit. time_in_force: GTC | IOC | FOK | DAY | GTD.', annotations: { destructiveHint: true },
        inputSchema: { type: 'object', properties: { symbol: sym, side: { type: 'string', enum: ['buy', 'sell'] }, type: { type: 'string', enum: spec.ORDER_TYPES, default: 'limit' }, qty: { type: 'integer', minimum: 1 }, price: { type: 'number' }, stop_price: { type: 'number' }, time_in_force: { type: 'string', enum: spec.TIME_IN_FORCE }, expire_at: { type: 'string', description: 'ISO 8601, GTD only' }, post_only: { type: 'boolean' }, reduce_only: { type: 'boolean' }, client_order_id: { type: 'string' } }, required: ['symbol', 'side', 'qty'] },
        handler: (a, req) => ex.placeOrder(acct(req, true).id, { ...a, source: 'mcp' }) },
      { name: 'replace_order', title: 'Replace order', description: 'Amend price and/or qty of an open order. Size-down at the same price keeps queue priority.', annotations: { destructiveHint: true },
        inputSchema: { type: 'object', properties: { order_id: { type: 'string', description: 'order id or client_order_id' }, price: { type: 'number' }, qty: { type: 'integer' }, stop_price: { type: 'number' } }, required: ['order_id'] },
        handler: (a, req) => ex.replaceOrder(acct(req, true).id, a.order_id, a) },
      { name: 'cancel_order', title: 'Cancel order', description: 'Cancel one open order by id or client_order_id.', annotations: { destructiveHint: true }, inputSchema: { type: 'object', properties: { order_id: { type: 'string' } }, required: ['order_id'] },
        handler: (a, req) => ex.cancelOrder(acct(req, true).id, a.order_id) },
      { name: 'cancel_all_orders', title: 'Cancel all orders', description: 'Cancel all open orders, optionally for one symbol.', annotations: { destructiveHint: true }, inputSchema: { type: 'object', properties: { symbol: sym } },
        handler: (a, req) => ({ canceled: ex.cancelAll(acct(req, true).id, a.symbol ?? null) }) },
      { name: 'get_open_orders', title: 'Open orders', description: 'Open and pending-trigger orders.', inputSchema: { type: 'object', properties: { symbol: sym } },
        handler: (a, req) => ex.openOrders(acct(req, false).id, a.symbol ?? null) },
      { name: 'get_positions', title: 'Positions', description: 'Open positions with mark, P&L, margin and delivery lots.', inputSchema: { type: 'object', properties: {} },
        handler: (_a, req) => ex.positions(acct(req, false)) },
      { name: 'get_account', title: 'Account', description: 'Cash, equity, margin usage and available balance.', inputSchema: { type: 'object', properties: {} },
        handler: (_a, req) => ex.accountSummary(acct(req, false)) },
      { name: 'get_fills', title: 'Fills', description: 'Your recent executions.', inputSchema: { type: 'object', properties: { symbol: sym, limit: { type: 'integer', default: 50 } } },
        handler: (a, req) => ex.fills(acct(req, false).id, { symbol: a.symbol ?? null, limit: int(a.limit, 50, 1000) }) },
      { name: 'submit_block_trade', title: 'Submit block trade', description: 'Report a privately negotiated block (≥ product block minimum) for clearing. The counterparty must affirm within 15 minutes.', annotations: { destructiveHint: true },
        inputSchema: { type: 'object', properties: { symbol: sym, side: { type: 'string', enum: ['buy', 'sell'] }, qty: { type: 'integer' }, price: { type: 'number' }, counterparty: { type: 'string', description: 'counterparty account id' }, reference: { type: 'string' } }, required: ['symbol', 'side', 'qty', 'price', 'counterparty'] },
        handler: (a, req) => ex.submitBlock(acct(req, true).id, { ...a, kind: 'block' }) },
      { name: 'affirm_block_trade', title: 'Affirm block trade', description: 'Affirm a pending block or OTC trade where you are a principal.', annotations: { destructiveHint: true }, inputSchema: { type: 'object', properties: { block_id: { type: 'string' } }, required: ['block_id'] },
        handler: (a, req) => ex.affirmBlock(acct(req, true).id, a.block_id) },
      { name: 'list_deliveries', title: 'Deliveries', description: 'Physical delivery obligations from expired positions (as buyer or seller).', inputSchema: { type: 'object', properties: {} },
        handler: (_a, req) => ex.listDeliveries(acct(req, false).id) },
    ]
  }

  // -------------------------------------------------------------------------
  // entry points
  // -------------------------------------------------------------------------
  async function handle(req, res) {
    let url
    try { url = new URL(req.url ?? '/', 'http://x') } catch { return send(res, 400, { error: 'bad url' }) }
    const path = url.pathname
    if (req.method === 'OPTIONS') { res.writeHead(204, { ...SECURITY, ...CORS }); return res.end() }
    try {
      if (path === MCP_PATH) return await mcp(req, res)
      if (path.startsWith(PREFIX)) return await rest(req, res, path, url)
      return send(res, 404, { ok: false, error: { code: 'not_found', message: 'unknown exchange route' } })
    } catch (e) { return err(res, e) }
  }

  function upgrade(req, socket) {
    const path = String(req.url ?? '').split('?')[0]
    if (path !== `${PREFIX}/ws`) { socket.end('HTTP/1.1 404 Not Found\r\n\r\n'); return }
    const conn = acceptUpgrade(req, socket)
    if (conn) hub.add(conn)
  }

  return { handle, upgrade, exchange: ex, hub, mode, close: () => { stopSim(); clearInterval(housekeeping); hub.close(); ex.db.close() } }
}

export const accountMessage = (wallet, ts) => `CargoCredit Exchange — open trading account\nwallet: ${wallet}\ntimestamp: ${ts}`

// ---------------------------------------------------------------------------
// WebSocket hub: subscriptions, fan-out, private streams, order entry
// ---------------------------------------------------------------------------

class Hub {
  constructor(ex) {
    this.ex = ex
    /** @type {Set<any>} */ this.conns = new Set()
    /** @type {Map<string, Set<any>>} */ this.subs = new Map()
    /** @type {Map<string, Set<any>>} */ this.byAccount = new Map()
    this.accountDirty = new Set()
    ex.on('trade', (t) => {
      this.pub(`trades:${t.symbol}`, 'update', t)
      for (const iv of Object.keys(spec.CANDLE_INTERVALS)) {
        const ch = `candles:${t.symbol}:${iv}`
        if (this.subs.get(ch)?.size) { const c = ex.candlesFor(t.symbol, iv, 1)[0]; if (c) this.pub(ch, 'update', c) }
      }
    })
    ex.on('l3', (e) => this.pub(`book3:${e.symbol}`, 'update', e))
    for (const ev of ['order', 'fill', 'position', 'block', 'delivery']) {
      ex.on(ev, (e) => this.priv(e.account, ev, e[ev]))
    }
    ex.on('account', (e) => this.accountDirty.add(e.account))
    ex.on('liquidation', (e) => this.priv(e.account, 'liquidation', e))
    ex.on('expiry', (e) => this.pub(`ticker:${e.symbol}`, 'expiry', e))
    this.bookTimer = setInterval(() => {
      for (const d of ex.drainBookDeltas()) this.pub(`book:${d.symbol}`, 'update', d)
    }, 100)
    this.tickerTimer = setInterval(() => {
      for (const ch of this.subs.keys()) {
        if (!this.subs.get(ch)?.size) continue
        if (ch === 'tickers') this.pub(ch, 'update', ex.listInstruments().map((i) => ex.ticker(i.symbol)))
        else if (ch.startsWith('ticker:')) { try { this.pub(ch, 'update', ex.ticker(ch.slice(7))) } catch { /* expired */ } }
      }
    }, 1000)
    this.accountTimer = setInterval(() => {
      for (const id of this.accountDirty) {
        const a = ex.accounts.get(id)
        if (a && this.byAccount.get(id)?.size) this.priv(id, 'account', ex.accountSummary(a))
      }
      this.accountDirty.clear()
    }, 500)
    this.pingTimer = setInterval(() => {
      const now = Date.now()
      for (const c of this.conns) { if (now - c.lastSeen > 90_000) c.terminate(); else c.ping() }
    }, 30_000)
    for (const t of [this.bookTimer, this.tickerTimer, this.accountTimer, this.pingTimer]) t.unref?.()
  }

  touch() { /* reserved: per-account activity hooks */ }

  close() {
    for (const t of [this.bookTimer, this.tickerTimer, this.accountTimer, this.pingTimer]) clearInterval(t)
    for (const c of this.conns) c.terminate()
  }

  add(conn) {
    conn.channels = new Set()
    conn.account = null
    conn.msgs = { n: 0, reset: Date.now() + 1000 }
    this.conns.add(conn)
    conn.send({ type: 'welcome', mode: this.ex.mode, server_time: new Date().toISOString(), channels: ['tickers', 'ticker:<symbol>', 'book:<symbol>', 'book3:<symbol>', 'trades:<symbol>', 'candles:<symbol>:<interval>'], private: ['orders', 'fills', 'positions', 'account', 'blocks', 'deliveries'] })
    conn.on('message', (raw) => this.onMessage(conn, raw))
    conn.on('close', () => {
      this.conns.delete(conn)
      for (const ch of conn.channels) this.subs.get(ch)?.delete(conn)
      if (conn.account) this.byAccount.get(conn.account)?.delete(conn)
    })
  }

  pub(channel, type, data) {
    const s = this.subs.get(channel)
    if (!s?.size) return
    const msg = JSON.stringify({ channel, type, data })
    for (const c of s) c.send(msg)
  }

  priv(accountId, kind, data) {
    const s = this.byAccount.get(accountId)
    if (!s?.size) return
    const channel = kind === 'order' ? 'orders' : kind === 'fill' ? 'fills' : kind === 'position' ? 'positions' : kind === 'block' ? 'blocks' : kind === 'delivery' ? 'deliveries' : kind
    const msg = JSON.stringify({ channel, type: 'update', data })
    for (const c of s) c.send(msg)
  }

  snapshot(conn, ch) {
    const ex = this.ex
    const [kind, sym, iv] = ch.split(':')
    if (kind === 'tickers') return ex.listInstruments().map((i) => ex.ticker(i.symbol))
    if (kind === 'ticker') return ex.ticker(sym)
    if (kind === 'book') return ex.l2(sym, 100)
    if (kind === 'book3') return ex.l3(sym, 1000)
    if (kind === 'trades') return ex.trades(sym, 100)
    if (kind === 'candles') return ex.candlesFor(sym, iv ?? '1m', 500)
    throw new ExchangeError('bad_channel', `unknown channel ${ch}`)
  }

  onMessage(conn, raw) {
    const now = Date.now()
    if (now >= conn.msgs.reset) conn.msgs = { n: 0, reset: now + 1000 }
    if (++conn.msgs.n > 100) return conn.send({ type: 'error', error: { code: 'rate_limited', message: 'max 100 messages/s' } })
    let m
    try { m = JSON.parse(raw) } catch { return conn.send({ type: 'error', error: { code: 'bad_json', message: 'invalid JSON' } }) }
    const id = m.id ?? null
    const reply = (result) => conn.send({ type: 'response', id, ok: true, result })
    const fail = (e) => conn.send({ type: 'response', id, ok: false, error: { code: e.code ?? 'internal', message: e instanceof ExchangeError ? e.message : 'internal error' } })
    try {
      switch (m.op) {
        case 'ping': return reply({ pong: new Date().toISOString() })
        case 'subscribe': {
          const chans = Array.isArray(m.channels) ? m.channels : [m.channel]
          const done = []
          for (const ch of chans) {
            if (typeof ch !== 'string' || conn.channels.size >= 200) continue
            const data = this.snapshot(conn, ch)
            if (!this.subs.has(ch)) this.subs.set(ch, new Set())
            this.subs.get(ch).add(conn)
            conn.channels.add(ch)
            conn.send({ channel: ch, type: 'snapshot', data })
            done.push(ch)
          }
          return reply({ subscribed: done })
        }
        case 'unsubscribe': {
          const chans = Array.isArray(m.channels) ? m.channels : [m.channel]
          for (const ch of chans) { this.subs.get(ch)?.delete(conn); conn.channels.delete(ch) }
          return reply({ unsubscribed: chans })
        }
        case 'auth': {
          const a = this.ex.authenticate(m.token)
          if (!a) throw new ExchangeError('unauthorized', 'invalid API key')
          if (conn.account) this.byAccount.get(conn.account)?.delete(conn)
          conn.account = a.account.id
          conn.perms = a.perms
          if (!this.byAccount.has(conn.account)) this.byAccount.set(conn.account, new Set())
          this.byAccount.get(conn.account).add(conn)
          reply({ account: this.ex.accountSummary(a.account) })
          conn.send({ channel: 'positions', type: 'snapshot', data: this.ex.positions(a.account) })
          conn.send({ channel: 'orders', type: 'snapshot', data: this.ex.openOrders(a.account.id) })
          return
        }
      }
      // order entry
      if (!conn.account) throw new ExchangeError('unauthorized', 'send {op:"auth", token} first')
      if (conn.perms !== 'trade') throw new ExchangeError('forbidden', 'read-only key')
      const args = m.args ?? {}
      switch (m.op) {
        case 'place': return reply(this.ex.placeOrder(conn.account, { ...args, source: 'ws' }))
        case 'cancel': return reply(this.ex.cancelOrder(conn.account, args.order_id))
        case 'replace': return reply(this.ex.replaceOrder(conn.account, args.order_id, args))
        case 'cancel_all': return reply({ canceled: this.ex.cancelAll(conn.account, args.symbol ?? null, args.side ?? null) })
        default: throw new ExchangeError('bad_op', `unknown op ${m.op}`)
      }
    } catch (e) {
      if (!(e instanceof ExchangeError)) console.error(`exchange ws: ${e.stack ?? e.message}`)
      fail(e)
    }
  }
}
