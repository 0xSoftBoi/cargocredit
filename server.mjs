// Production server for the built site (dist/) AND the waitlist onboarding API.
// Two runtimes:
//   - Standalone (`node server.mjs [dist]`): serves precompressed (brotli/gzip)
//     static files with SPA fallback + /healthz, and hosts /api/... backed by
//     the DB adapter (Turso when TURSO_DATABASE_URL is set, else local sqlite).
//   - Vercel serverless (`api/index.js`): imports handleApiRequest() below;
//     static serving is Vercel-native, only /api/* goes through the adapter.
// Sumsub calls are optional: without SUMSUB_* env the API still stores
// applications and reports {sumsub: "not_configured"}.
import { createServer } from 'node:http'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname, resolve } from 'node:path'
import { brotliCompressSync, gzipSync, constants } from 'node:zlib'
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { recoverAddress, hashMessage } from 'viem'
import { createApplicant, createSdkToken, verifyWebhook, configured as sumsubConfigured, LEVELS } from './server/sumsub.mjs'
import { openDatabase } from './server/db.mjs'
import { handleReserves } from './server/reserves.mjs'

const PORT = Number(process.env.PORT ?? 8080)
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml',
}
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.json', '.txt', '.md', '.webmanifest', '.xml'])

/** @type {Map<string, {raw: Buffer, gz?: Buffer, br?: Buffer, type: string, cache: string}>} */
const files = new Map()
function walk(dir, prefix = '') {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name), rel = `${prefix}/${name}`
    if (statSync(p).isDirectory()) { walk(p, rel); continue }
    const ext = extname(name).toLowerCase()
    const raw = readFileSync(p)
    const entry = {
      raw, type: TYPES[ext] ?? 'application/octet-stream',
      cache: rel.startsWith('/assets/') || ext === '.woff2' ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'no-cache' : 'public, max-age=3600',
    }
    if (COMPRESSIBLE.has(ext) && raw.length > 1024) {
      entry.gz = gzipSync(raw, { level: 9 })
      entry.br = brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
    }
    files.set(rel, entry)
  }
}

const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
}

const SUMSUB_PERMISSIONS = 'camera=(self "https://api.sumsub.com"), microphone=(self "https://api.sumsub.com"), geolocation=()'

function send(req, res, entry, status = 200, extraHeaders = {}) {
  const accept = String(req.headers['accept-encoding'] ?? '')
  let body = entry.raw, enc
  if (entry.br && /\bbr\b/.test(accept)) { body = entry.br; enc = 'br' }
  else if (entry.gz && /\bgzip\b/.test(accept)) { body = entry.gz; enc = 'gzip' }
  const headers = { 'content-type': entry.type, 'content-length': body.length, 'cache-control': entry.cache, vary: 'accept-encoding', ...SECURITY, ...extraHeaders }
  if (enc) headers['content-encoding'] = enc
  res.writeHead(status, headers)
  if (req.method === 'HEAD') return res.end()
  res.end(body)
}

// ---------------------------------------------------------------------------
// Waitlist onboarding API — DB via server/db.mjs (async adapter).
// Turso (libsql) when TURSO_DATABASE_URL is set — the production backend on
// Vercel serverless (Railway is gone); else local node:sqlite file, for dev
// and tests. The DB is opened lazily so importing this module (e.g. from the
// Vercel adapter) has no side effects.
// ---------------------------------------------------------------------------

/** @type {import('./server/db.mjs').Database | null} */
let db = null
let dbPromise = null

async function initDb() {
  // Production must never run against the ephemeral local default: on
  // Vercel serverless the container filesystem does not persist, and the
  // applications table is the Rule 506(c)/Reg S verification paper trail.
  if (process.env.NODE_ENV === 'production' && !process.env.TURSO_DATABASE_URL) {
    throw new Error(
      'cargocredit: REFUSING TO BOOT — NODE_ENV=production but TURSO_DATABASE_URL is unset.\n' +
      'cargocredit: the waitlist API needs a Turso database; the applications table is the 506(c)/Reg S verification paper trail and must not live on an ephemeral filesystem.\n' +
      'cargocredit: Railway is gone — the API runs on Vercel serverless. Create a Turso database and set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN.'
    )
  }
  db = await openDatabase()
  return db
}

/** Open the DB on first use; memoized. Throws on production misconfiguration. */
export function ensureDb() {
  if (!dbPromise) dbPromise = initDb()
  return dbPromise
}

// Trust architecture: signature-per-request reviewer auth, CORS, rate limits
// ---------------------------------------------------------------------------

// REVIEWERS = comma-separated 0x addresses (the approver wallets). Every
// privileged route requires three headers:
//   x-sig-address:   0x reviewer address (must be in REVIEWERS)
//   x-sig-timestamp: unix seconds when the message was signed
//   x-sig:          EIP-191 personal_sign of "{METHOD}\n{path}\n{sha256hex(body)}\n{timestamp}"
// The server recovers the signer and checks membership + a 300s replay
// window. No API keys, no sessions, no shared secret to leak. With no
// REVIEWERS configured, all privileged routes fail closed.
const REVIEWERS = new Set(
  String(process.env.REVIEWERS ?? '').split(',').map((s) => s.trim().toLowerCase()).filter((s) => /^0x[0-9a-f]{40}$/.test(s))
)
const SIG_WINDOW_S = 300

/** Request path as sent on the wire (pathname, no query string) — this exact string is what the signer signs. */
const canonicalPath = (req) => String(req.url ?? '/').split('?')[0]

/**
 * Verify reviewer signature auth. Returns the reviewer address, or null
 * after writing a 401 (no information leakage: the response never says
 * which check failed).
 */
async function requireReviewerAuth(req, res, body) {
  const fail = (reason) => {
    console.error(`auth: reviewer auth failed (${canonicalPath(req)}): ${reason}`)
    json(res, 401, { error: 'unauthorized' })
    return null
  }
  const address = String(req.headers['x-sig-address'] ?? '').toLowerCase()
  const tsRaw = String(req.headers['x-sig-timestamp'] ?? '')
  const sig = String(req.headers['x-sig'] ?? '')
  if (!/^0x[0-9a-f]{40}$/.test(address)) return fail('bad address header')
  if (!/^\d+$/.test(tsRaw)) return fail('bad timestamp header')
  if (!/^0x[0-9a-fA-F]+$/.test(sig)) return fail('bad signature header')
  if (!REVIEWERS.has(address)) return fail('address not in REVIEWERS')
  const ts = Number(tsRaw)
  if (Math.abs(Math.floor(Date.now() / 1000) - ts) > SIG_WINDOW_S) return fail('timestamp outside window')
  const bodyHex = createHash('sha256').update(body ?? Buffer.alloc(0)).digest('hex')
  const message = `${req.method}\n${canonicalPath(req)}\n${bodyHex}\n${tsRaw}`
  let recovered
  try {
    recovered = (await recoverAddress({ hash: hashMessage(message), signature: sig })).toLowerCase()
  } catch {
    return fail('signature recovery failed')
  }
  if (recovered !== address) return fail('signature does not match address')
  return address
}

// FRONTEND_ORIGIN = comma-separated allowed origins (e.g. the Vercel app
// URL). Empty = same-origin only: no Access-Control-Allow-Origin is ever
// sent. Origins are matched exactly; there is no wildcard-with-credentials.
const FRONTEND_ORIGINS = new Set(
  String(process.env.FRONTEND_ORIGIN ?? '').split(',').map((s) => s.trim()).filter(Boolean)
)

function corsHeaders(req) {
  const origin = req.headers.origin
  if (typeof origin === 'string' && FRONTEND_ORIGINS.has(origin)) {
    return { 'access-control-allow-origin': origin, 'vary': 'Origin' }
  }
  return { 'vary': 'Origin' }
}

// In-memory per-IP fixed window (the server is single-process). POST
// /api/waitlist is the only spammable route that can burn billable Sumsub
// applicants, so it gets 10/hour/IP; the waitlist form retries are human.
const RL_WINDOW_MS = 60 * 60 * 1000
const RL_MAX = 10
/** @type {Map<string, {count: number, reset: number}>} */
const rateBuckets = new Map()

function clientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim()
  return fwd || req.socket?.remoteAddress || 'unknown'
}

function checkRateLimit(req, res) {
  const ip = clientIp(req)
  const nowMs = Date.now()
  let b = rateBuckets.get(ip)
  if (!b || nowMs >= b.reset) {
    if (rateBuckets.size > 10000) for (const [k, v] of rateBuckets) if (nowMs >= v.reset) rateBuckets.delete(k)
    b = { count: 0, reset: nowMs + RL_WINDOW_MS }
    rateBuckets.set(ip, b)
  }
  b.count += 1
  if (b.count > RL_MAX) {
    const retryAfter = Math.ceil((b.reset - nowMs) / 1000)
    res.writeHead(429, {
      'content-type': 'application/json; charset=utf-8',
      'retry-after': String(retryAfter),
      ...SECURITY, ...corsHeaders(req),
    })
    res.end(JSON.stringify({ error: 'rate limit exceeded — try again later' }))
    return false
  }
  return true
}

const nowIso = () => new Date().toISOString()
const newId = () => 'app_' + randomBytes(12).toString('hex')
const isAddr = (s) => /^0x[0-9a-fA-F]{40}$/.test(s ?? '')
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s ?? '')

/**
 * Applicant self-status tokens (parity gap #6: waitlist is fire-and-forget).
 * The raw token is returned ONCE at submit time; only its sha256 is stored,
 * so a DB read never reveals a working status link. Tokens are 128-bit —
 * not enumerable, not guessable.
 */
const newStatusToken = () => 'st_' + randomBytes(16).toString('hex')
const hashToken = (t) => createHash('sha256').update(String(t), 'utf8').digest('hex')

/** Append a notification for a wallet. Returns the notification id, or null. */
async function notifyWallet(wallet, type, title, body) {
  if (!wallet || !isAddr(wallet)) return null
  const id = 'ntf_' + randomBytes(8).toString('hex')
  await db.run(`INSERT INTO notifications (id, wallet, type, title, body, read, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)`,
    id, wallet.toLowerCase(), type, title, body ?? null, nowIso())
  return id
}

/**
 * Lifecycle event stub (parity gap #11). Post attestation-landed /
 * redemption-triggered / claim-available / ZK-rate-expiring events here.
 * NOT exposed over HTTP: there is no chain indexer yet, and accepting
 * lifecycle events through a public route would fabricate chain data.
 * A future indexer (cron or websocket feed of on-chain events) calls this
 * function directly in-process.
 */
// oxlint-disable-next-line no-unused-vars -- intentional seam for the future chain indexer; see comment above
async function postLifecycleEvent({ wallet, type, title, body }) {
  return await notifyWallet(wallet, type, title, body)
}

/** What the applicant sees at each status; no internal detail leaks. */
const STATUS_NEXT_STEPS = {
  pending: 'Received — your application is under review. We will email you when there is an update.',
  kyc_in_progress: 'Identity verification is in progress. Finish it in the verification widget on the waitlist page.',
  approved: 'Approved — watch your inbox for the onboarding email with next steps.',
  relayed: 'Approved and registered on-chain. You can subscribe to cargoes from the marketplace.',
  declined: 'Your application was not approved this time. Reply to our email if you have questions.',
}

function json(res, status, obj, extra = {}) {
  const body = Buffer.from(JSON.stringify(obj))
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': body.length, ...SECURITY, ...extra })
  res.end(body)
}

function readBody(req, limit = 1 << 20) {
  // Vercel pre-parses JSON bodies; the adapter stashes the re-materialized
  // bytes here so signature/HMAC verification still sees exact body bytes.
  if (req._preparsedBody) return Promise.resolve(req._preparsedBody)
  return new Promise((resolve, reject) => {
    const chunks = []
    let n = 0
    req.on('data', (c) => { n += c.length; if (n > limit) { reject(new Error('body too large')); req.destroy() } else chunks.push(c) })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function rowToCase(r) {
  if (!r) return null
  const { status_token_hash: _omit, ...rest } = r
  return { ...rest, sumsub_review: rest.sumsub_review ? JSON.parse(rest.sumsub_review) : null }
}

/**
 * Suggest the offering tranche from the applicant's jurisdiction string.
 * Suggestion ONLY — the reviewer always confirms `tranche` explicitly at
 * decision time; nothing here auto-applies.
 */
function suggestTranche(jurisdiction) {
  const j = String(jurisdiction ?? '').toLowerCase()
  const looksUS = j.includes('united states') || /\busa\b/.test(j) || j.includes('u.s.') || j.includes('america')
  return looksUS ? '506c' : 'regs'
}

/**
 * POST /api/waitlist — validate, store, and (if Sumsub is configured) create
 * the Sumsub applicant + mint a WebSDK token. Never loses the application:
 * a Sumsub failure stores the row as pending and returns 502 with the id.
 */
async function handleWaitlist(req, res) {
  let data
  try { data = JSON.parse((await readBody(req)).toString('utf8')) }
  catch { return json(res, 400, { error: 'invalid JSON' }) }

  const kind = data.kind
  if (kind !== 'issuer' && kind !== 'lp') return json(res, 400, { error: "kind must be 'issuer' or 'lp'" })
  const contact = String(data.contact ?? '').trim()
  const email = String(data.email ?? '').trim().toLowerCase()
  if (!contact) return json(res, 400, { error: 'contact is required' })
  if (!isEmail(email)) return json(res, 400, { error: 'valid email is required' })
  const wallet = String(data.wallet ?? '').trim()
  if (wallet && !isAddr(wallet)) return json(res, 400, { error: 'wallet must be a 0x Ethereum address' })
  const jurisdiction = String(data.jurisdiction ?? '').trim()
  if (!jurisdiction) return json(res, 400, { error: 'jurisdiction is required' })
  const tier = kind === 'lp' ? String(data.tier ?? '').trim() : null
  if (kind === 'lp' && tier !== 'individual' && tier !== 'institution')
    return json(res, 400, { error: "tier must be 'individual' or 'institution'" })
  // Optional self-reported accredited-investor basis (LP only); the reviewer
  // confirms the specific Rule 501(a) category at decision time.
  const accreditedBasis = kind === 'lp' ? String(data.accredited_basis ?? '').trim().slice(0, 40) || null : null

  const id = newId()
  const ts = nowIso()
  // Self-status token: the raw token leaves this function only in the HTTP
  // response below; the DB keeps just the hash.
  const statusToken = newStatusToken()
  await db.run(`INSERT INTO applications
    (id, kind, wallet, company, contact, email, jurisdiction, volume, commodity, tier, accredited_basis, status_token_hash, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    id, kind, wallet || null, String(data.company ?? '').trim() || null, contact, email, jurisdiction,
    String(data.volume ?? '').trim() || null, String(data.commodity ?? '').trim() || null, tier, accreditedBasis, hashToken(statusToken), ts, ts,
  )

  if (!sumsubConfigured) {
    return json(res, 200, { id, status: 'pending', status_token: statusToken, sumsub: 'not_configured' })
  }

  // Sumsub applicant: KYB (company) for issuers and institutional LPs, KYC (individual) for accredited individuals.
  const sumsubType = kind === 'issuer' || tier === 'institution' ? 'company' : 'individual'
  const level = sumsubType === 'company'
    ? (kind === 'issuer' ? LEVELS.issuer : LEVELS.lpInstitution)
    : LEVELS.lpIndividual
  try {
    const applicant = await createApplicant({
      externalUserId: id,
      type: sumsubType,
      level,
      email,
      companyName: sumsubType === 'company' ? String(data.company ?? '').trim() || undefined : undefined,
    })
    const sdk = await createSdkToken({ externalUserId: id, level, email })
    await db.run(`UPDATE applications SET sumsub_applicant_id = ?, status = 'kyc_in_progress', updated_at = ? WHERE id = ?`,
      applicant.id, nowIso(), id)
    return json(res, 200, {
      id, status: 'kyc_in_progress', status_token: statusToken,
      sumsub: { applicantId: applicant.id, token: sdk.token, level },
    })
  } catch (err) {
    console.error(`waitlist: sumsub failed for ${id}: ${err.message}`)
    return json(res, 502, { id, status: 'pending', status_token: statusToken, sumsub: 'error', error: 'verification temporarily unavailable — application saved' })
  }
}

/**
 * POST /api/sumsub/webhook — Sumsub applicantReviewed (and other) events.
 * Verifies HMAC over the raw body; 401 on bad/missing signature.
 * Records the review summary; NEVER auto-approves admission — a human
 * reviewer decides via POST /api/review/cases/:id/decision.
 */
const CONTACT_ROLES = new Set(['issuer', 'lp', 'attestor', 'venue', 'press', 'other'])

/** POST /api/contact: the "Get in touch" form. Stored for the desk; a filled honeypot is accepted and dropped. */
async function handleContact(req, res) {
  let data
  try { data = JSON.parse((await readBody(req, 64 * 1024)).toString('utf8')) }
  catch { return json(res, 400, { error: 'invalid JSON' }) }
  const id = 'msg_' + randomBytes(12).toString('hex')
  if (String(data.website ?? '').trim()) return json(res, 200, { id })
  const name = String(data.name ?? '').trim().slice(0, 200)
  const email = String(data.email ?? '').trim().toLowerCase().slice(0, 320)
  const role = String(data.role ?? '').trim()
  const message = String(data.message ?? '').trim().slice(0, 4000)
  if (!name) return json(res, 400, { error: 'name is required' })
  if (!isEmail(email)) return json(res, 400, { error: 'valid email is required' })
  if (!CONTACT_ROLES.has(role)) return json(res, 400, { error: 'choose who you are' })
  if (message.length < 5) return json(res, 400, { error: 'message is required' })
  await db.run(`INSERT INTO contact_messages (id, name, email, company, role, jurisdiction, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id, name, email, String(data.company ?? '').trim().slice(0, 200) || null, role, String(data.jurisdiction ?? '').trim().slice(0, 100) || null, message, nowIso())
  return json(res, 200, { id })
}

async function handleSumsubWebhook(req, res) {
  const raw = await readBody(req)
  if (!verifyWebhook(raw, req.headers)) {
    return json(res, 401, { error: 'bad webhook signature' })
  }
  let payload
  try { payload = JSON.parse(raw.toString('utf8')) }
  catch { return json(res, 400, { error: 'invalid JSON' }) }

  const type = payload.type
  const applicantId = payload.applicantId
  const externalUserId = payload.externalUserId
  if (type === 'applicantReviewed' && (applicantId || externalUserId)) {
    const review = {
      answer: payload.reviewResult?.reviewAnswer ?? payload.reviewStatus?.reviewAnswer ?? null,
      rejectType: payload.reviewResult?.reviewRejectType ?? null,
      moderationComment: payload.reviewStatus?.moderationComment ?? null,
      clientComment: payload.reviewStatus?.clientComment ?? null,
      at: payload.createdAt ?? nowIso(),
    }
    const row = await db.get(
      `SELECT * FROM applications WHERE sumsub_applicant_id = ? OR id = ? LIMIT 1`,
      applicantId ?? null, externalUserId ?? null)
    if (row) {
      await db.run(`UPDATE applications SET sumsub_review = ?, updated_at = ? WHERE id = ?`,
        JSON.stringify(review), nowIso(), row.id)
      console.log(`waitlist: sumsub review for ${row.id}: ${review.answer}`)
    } else {
      console.log(`waitlist: sumsub review for unknown applicant ${applicantId ?? externalUserId}`)
    }
  }
  return json(res, 200, { ok: true })
}

/** GET /api/review/cases — internal reviewer dashboard data (newest first). */
async function handleReviewList(_req, res) {
  const rows = await db.all(`SELECT * FROM applications ORDER BY created_at DESC`)
  return json(res, 200, { cases: rows.map(rowToCase) })
}

/** GET /api/review/cases/:id — single case plus a tranche suggestion (suggestion only). */
async function handleReviewDetail(_req, res, id) {
  const row = await db.get(`SELECT * FROM applications WHERE id = ?`, id)
  if (!row) return json(res, 404, { error: 'unknown application' })
  const c = rowToCase(row)
  c.suggested_tranche = suggestTranche(row.jurisdiction)
  return json(res, 200, { case: c })
}

/**
 * POST /api/waitlist/:id/token — mint a fresh WebSDK token for an existing
 * application (WebSDK tokens are short-lived; the widget calls this via
 * onNeedToken when its token expires mid-flow).
 */
async function handleTokenRefresh(req, res, id) {
  const row = await db.get(`SELECT * FROM applications WHERE id = ?`, id)
  if (!row) return json(res, 404, { error: 'unknown application' })
  // Applicants aren't reviewers: they prove ownership of their application
  // with their own status_token (128-bit, unguessable) as a Bearer token.
  // Compared in constant time against the stored hash.
  const bearer = String(req.headers.authorization ?? '').match(/^Bearer\s+(\S+)$/i)
  let ok = false
  if (bearer?.[1] && row.status_token_hash) {
    const a = Buffer.from(hashToken(bearer[1]), 'hex')
    const b = Buffer.from(row.status_token_hash, 'hex')
    ok = a.length === b.length && timingSafeEqual(a, b)
  }
  if (!ok) {
    console.error(`auth: token refresh denied for ${id}: bad bearer token`)
    return json(res, 401, { error: 'unauthorized' })
  }
  if (!sumsubConfigured) return json(res, 503, { error: 'verification not configured' })
  if (!row.sumsub_applicant_id) return json(res, 409, { error: 'no verification started for this application' })
  const level = row.kind === 'issuer' ? LEVELS.issuer
    : row.tier === 'institution' ? LEVELS.lpInstitution : LEVELS.lpIndividual
  try {
    const sdk = await createSdkToken({ externalUserId: id, level, email: row.email })
    return json(res, 200, { token: sdk.token })
  } catch (err) {
    console.error(`waitlist: token refresh failed for ${id}: ${err.message}`)
    return json(res, 502, { error: 'could not mint a verification token' })
  }
}

/**
 * POST /api/review/cases/:id/decision {decision: 'approve'|'decline', tranche, accredited_basis, us_person}
 * Manual admission gate (reviewer signature auth, see requireReviewerAuth).
 * Approve requires a wallet (needed for the on-chain relay) AND the full
 * compliance record: reviewer-confirmed `tranche` ('506c'|'regs'), the
 * specific Rule 501(a) `accredited_basis`, and an explicit `us_person`
 * boolean. A null tranche/basis/us_person is a missing verification record,
 * not a default — declines keep the looser behavior.
 */
async function handleReviewDecision(req, res, id, rawBody, reviewer) {
  let data
  try { data = JSON.parse(rawBody.toString('utf8')) }
  catch { return json(res, 400, { error: 'invalid JSON' }) }
  const decision = data.decision
  if (decision !== 'approve' && decision !== 'decline') {
    return json(res, 400, { error: "decision must be 'approve' or 'decline'" })
  }
  const row = await db.get(`SELECT * FROM applications WHERE id = ?`, id)
  if (!row) return json(res, 404, { error: 'unknown application' })
  if (row.status === 'approved' || row.status === 'declined' || row.status === 'relayed') {
    return json(res, 409, { error: `already ${row.status}` })
  }
  if (decision === 'approve' && !row.wallet) {
    return json(res, 400, { error: 'wallet address required before approval (needed for on-chain registration)' })
  }
  const status = decision === 'approve' ? 'approved' : 'declined'
  const sets = ['status = ?', 'updated_at = ?']
  const args = [status, nowIso()]
  if (decision === 'approve') {
    if (data.tranche !== '506c' && data.tranche !== 'regs') {
      return json(res, 400, { error: "tranche is required and must be '506c' or 'regs'" })
    }
    if (typeof data.accredited_basis !== 'string' || !data.accredited_basis.trim()) {
      return json(res, 400, { error: 'accredited_basis is required (specific Rule 501(a) category)' })
    }
    if (data.us_person !== true && data.us_person !== false) {
      return json(res, 400, { error: 'us_person is required and must be true or false' })
    }
    sets.push('tranche = ?'); args.push(data.tranche)
    sets.push('accredited_basis = ?'); args.push(data.accredited_basis.trim().slice(0, 40))
    sets.push('us_person = ?'); args.push(data.us_person ? 1 : 0)
  } else {
    if (data.tranche !== undefined) {
      if (data.tranche !== '506c' && data.tranche !== 'regs')
        return json(res, 400, { error: "tranche must be '506c' or 'regs'" })
      sets.push('tranche = ?'); args.push(data.tranche)
    }
    if (data.accredited_basis !== undefined) {
      sets.push('accredited_basis = ?')
      args.push(String(data.accredited_basis ?? '').trim().slice(0, 40) || null)
    }
    if (data.us_person !== undefined) {
      const up = data.us_person
      const v = up === true || up === 1 ? 1 : up === false || up === 0 ? 0 : up === null ? null : -1
      if (v === -1) return json(res, 400, { error: 'us_person must be 0 or 1' })
      sets.push('us_person = ?'); args.push(v)
    }
  }
  args.push(id)
  await db.run(`UPDATE applications SET ${sets.join(', ')} WHERE id = ?`, ...args)
  console.log(`waitlist: reviewer ${reviewer} ${decision}d ${id} (${row.kind})`)
  const updated = rowToCase(await db.get(`SELECT * FROM applications WHERE id = ?`, id))
  // Seed the notification log: the applicant learns the outcome from their
  // own status page / notification feed, not just email.
  if (row.wallet) {
    if (status === 'approved') {
      await notifyWallet(row.wallet, 'application_approved', "You're approved",
        `Your ${row.kind} application was approved${updated.tranche ? ` under the ${updated.tranche === '506c' ? 'Rule 506(c)' : 'Reg S'} tranche` : ''}. Watch your inbox for the onboarding email.`)
    } else {
      await notifyWallet(row.wallet, 'application_declined', 'Update on your application',
        'Your application was not approved this time. Reply to our email if you have questions.')
    }
  }
  return json(res, 200, { id, status, tranche: updated.tranche ?? null, accredited_basis: updated.accredited_basis ?? null, us_person: updated.us_person ?? null })
}

/**
 * GET /api/status/:token — applicant self-status (parity gap #6).
 * Privacy: the token is 128-bit and the DB stores only its sha256, so the
 * link is unguessable and unrecoverable from a DB read. A hit reveals ONLY
 * that applicant's own status and next steps — never names, emails, other
 * applicants, or anything the applicant didn't submit. Unknown or malformed
 * tokens get a bare 404 with no distinguishing detail.
 */
async function handleApplicantStatus(_req, res, token) {
  const row = await db.get(
    `SELECT status, kind, tier, tranche, created_at FROM applications WHERE status_token_hash = ?`,
    hashToken(token))
  if (!row) return json(res, 404, { error: 'unknown status link' })
  return json(res, 200, {
    status: row.status,
    kind: row.kind,
    tier: row.tier,
    tranche: row.tranche,
    next_steps: STATUS_NEXT_STEPS[row.status] ?? 'Contact us for an update on your application.',
  })
}

/**
 * GET /api/lp/:wallet — LP compliance profile for the dashboard (parity
 * gap #1): "your tranche", transfer-eligibility display. Prefers the latest
 * decided application (approved/relayed), else the latest application
 * overall. 404 for unknown wallets — no information about whether an
 * address merely applied.
 */
async function handleLpProfile(_req, res, wallet) {
  const rows = await db.all(
    `SELECT wallet, status, tier, tranche, accredited_basis, us_person, created_at
     FROM applications WHERE kind = 'lp' AND lower(wallet) = ? ORDER BY created_at DESC`,
    wallet.toLowerCase())
  if (!rows.length) return json(res, 404, { error: 'unknown wallet' })
  const decided = rows.find((r) => r.status === 'approved' || r.status === 'relayed')
  const row = decided ?? rows[0]
  return json(res, 200, {
    wallet: row.wallet,
    status: row.status,
    tier: row.tier,
    tranche: row.tranche,
    accredited_basis: row.accredited_basis,
    us_person: row.us_person,
  })
}

/** GET /api/notifications/:wallet — newest first. Empty list for unknown wallets (a fresh LP has none — that's normal, not an error). */
async function handleNotifications(_req, res, wallet) {
  const rows = await db.all(
    `SELECT id, wallet, type, title, body, read, created_at FROM notifications
     WHERE wallet = ? ORDER BY created_at DESC`,
    wallet.toLowerCase())
  return json(res, 200, { notifications: rows.map((r) => ({ ...r, read: !!r.read })) })
}

/** POST /api/notifications/:wallet/read {ids: [...]} | {all: true} — mark read (reviewer signature auth). */
async function handleNotificationsRead(req, res, wallet, rawBody) {
  let data
  try { data = JSON.parse(rawBody.toString('utf8')) }
  catch { return json(res, 400, { error: 'invalid JSON' }) }
  const w = wallet.toLowerCase()
  if (data.all === true) {
    await db.run(`UPDATE notifications SET read = 1 WHERE wallet = ?`, w)
  } else if (Array.isArray(data.ids)) {
    const ids = data.ids.filter((id) => typeof id === 'string').slice(0, 100)
    for (const id of ids) await db.run(`UPDATE notifications SET read = 1 WHERE wallet = ? AND id = ?`, w, id)
  } else {
    return json(res, 400, { error: 'provide {ids: [...]} or {all: true}' })
  }
  return json(res, 200, { ok: true })
}

/**
 * The full API dispatcher, importable without side effects (no listen, no
 * static serving, DB opened lazily). Used by the standalone server below and
 * by the Vercel adapter in api/index.js. req/res are node:http-compatible.
 */
export async function handleApiRequest(req, res) {
  let path
  try { path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname) } catch { return json(res, 400, { error: 'bad url' }) }
  // Liveness probe that works even when the DB is down (Vercel pings this).
  if (req.method === 'GET' && path === '/api/healthz') {
    res.writeHead(200, { 'content-type': 'text/plain', ...SECURITY })
    return res.end('ok')
  }
  // Public proof-of-reserves feed: chain reads only, no DB, readable from any origin.
  if (req.method === 'GET' && path === '/api/reserves') {
    res.setHeader('access-control-allow-origin', '*')
    return handleReserves(req, res, json)
  }
  try { await ensureDb() } catch (err) {
    console.error(`waitlist: db init failed: ${err.message}`)
    return json(res, 503, { error: 'waitlist API unavailable' })
  }
  if (!db) return json(res, 503, { error: 'waitlist API unavailable' })
  // CORS: every API response carries Vary: Origin, and Access-Control-Allow-Origin
  // only when the request Origin exactly matches FRONTEND_ORIGIN. Setting them
  // here (rather than in each handler) covers every json()/writeHead response.
  for (const [k, v] of Object.entries(corsHeaders(req))) res.setHeader(k, v)
  // Preflight: previously 404'd, which browser-blocked every cross-origin
  // application/json POST from the frontend. 204 with the x-sig-* headers
  // allowed; a non-matching Origin gets no ACAO and the browser blocks.
  if (req.method === 'OPTIONS' && path.startsWith('/api/')) {
    res.writeHead(204, {
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type, authorization, x-sig-address, x-sig-timestamp, x-sig',
      'access-control-max-age': '86400',
      ...SECURITY, ...corsHeaders(req),
    })
    return res.end()
  }
  try {
    if (req.method === 'POST' && path === '/api/waitlist') {
      if (!checkRateLimit(req, res)) return
      return await handleWaitlist(req, res)
    }
    if (req.method === 'POST' && path === '/api/contact') {
      if (!checkRateLimit(req, res)) return
      return await handleContact(req, res)
    }
    if (req.method === 'POST' && path === '/api/sumsub/webhook') return await handleSumsubWebhook(req, res)
    if (req.method === 'GET' && path === '/api/review/cases') {
      if (!await requireReviewerAuth(req, res, Buffer.alloc(0))) return
      return await handleReviewList(req, res)
    }
    const det = req.method === 'GET' && path.match(/^\/api\/review\/cases\/([A-Za-z0-9_]+)$/)
    if (det) {
      if (!await requireReviewerAuth(req, res, Buffer.alloc(0))) return
      return await handleReviewDetail(req, res, det[1])
    }
    const tok = req.method === 'POST' && path.match(/^\/api\/waitlist\/([A-Za-z0-9_]+)\/token$/)
    if (tok) return await handleTokenRefresh(req, res, tok[1])
    const m = req.method === 'POST' && path.match(/^\/api\/review\/cases\/([A-Za-z0-9_]+)\/decision$/)
    if (m) {
      const raw = await readBody(req)
      const reviewer = await requireReviewerAuth(req, res, raw)
      if (!reviewer) return
      return await handleReviewDecision(req, res, m[1], raw, reviewer)
    }
    const st = req.method === 'GET' && path.match(/^\/api\/status\/([A-Za-z0-9_]+)$/)
    if (st) return await handleApplicantStatus(req, res, st[1])
    // Wallet regex validates format; unknown wallets get a 404, never an error dump.
    const lp = req.method === 'GET' && path.match(/^\/api\/lp\/(0x[0-9a-fA-F]{40})$/)
    if (lp) return await handleLpProfile(req, res, lp[1])
    const ntf = req.method === 'GET' && path.match(/^\/api\/notifications\/(0x[0-9a-fA-F]{40})$/)
    if (ntf) {
      if (!await requireReviewerAuth(req, res, Buffer.alloc(0))) return
      return await handleNotifications(req, res, ntf[1])
    }
    const ntfRead = req.method === 'POST' && path.match(/^\/api\/notifications\/(0x[0-9a-fA-F]{40})\/read$/)
    if (ntfRead) {
      const raw = await readBody(req)
      if (!await requireReviewerAuth(req, res, raw)) return
      return await handleNotificationsRead(req, res, ntfRead[1], raw)
    }
    return json(res, 404, { error: 'unknown API route' })
  } catch (err) {
    console.error(`waitlist: api error on ${path}: ${err.message}`)
    return json(res, 500, { error: 'internal error' })
  }
}

// ---------------------------------------------------------------------------
// Standalone boot: static site + API on one port (`node server.mjs [dist]`).
// Only runs when this file is the entry point — importing it (Vercel adapter,
// tests) has no side effects.
// ---------------------------------------------------------------------------

async function startStandalone() {
  const ROOT = resolve(process.argv[2] ?? 'dist')
  walk(ROOT)
  const index = files.get('/index.html')
  if (!index) throw new Error(`no index.html under ${ROOT}`)
  try {
    await ensureDb()
  } catch (err) {
    if (process.env.NODE_ENV === 'production') { console.error(err.message); process.exit(1) }
    console.error(`waitlist: db unavailable: ${err.message} — API disabled, static site unaffected`)
  }
  createServer((req, res) => {
    let path
    try { path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname) } catch { res.writeHead(400); return res.end() }
    if (path.startsWith('/api/')) return void handleApiRequest(req, res)
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { allow: 'GET, HEAD' }); return res.end() }
    if (path === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok') }
    if (path.endsWith('/')) path += 'index.html'
    const entry = files.get(path)
    // HTML pages may host the Sumsub WebSDK, which needs camera/mic; other
    // assets keep the stricter default policy.
    const htmlHeaders = entry?.type === 'text/html; charset=utf-8' ? { 'permissions-policy': SUMSUB_PERMISSIONS } : {}
    if (entry) return send(req, res, entry, 200, htmlHeaders)
    if (path.startsWith('/assets/') || extname(path)) { res.writeHead(404, { 'content-type': 'text/plain', 'cache-control': 'no-cache', ...SECURITY }); return res.end('not found') }
    return send(req, res, index, 200, { 'permissions-policy': SUMSUB_PERMISSIONS }) // SPA route
  }).listen(PORT, '0.0.0.0', () => {
    const total = [...files.values()].reduce((n, f) => n + f.raw.length, 0)
    console.log(`cargocredit: serving ${files.size} files (${(total / 1024).toFixed(0)} KB) from ${ROOT} on :${PORT}`)
    console.log(`cargocredit: waitlist API ${db ? `on ${db.describe}` : 'DISABLED (no db)'}, sumsub ${sumsubConfigured ? 'configured' : 'not configured'}`)
  })
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  startStandalone().catch((err) => { console.error(err); process.exit(1) })
}
