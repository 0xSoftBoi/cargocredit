// Zero-dependency production server for the built site (dist/).
// - Serves precompressed (brotli/gzip) responses for text assets, computed once at start.
// - Hashed files under /assets are immutable for a year; index.html is never cached.
// - Unknown paths fall back to index.html (SPA routes); unknown /assets paths are a real 404.
// - Sends the security headers a static site should send.
// - Also hosts the waitlist onboarding API (/api/...) backed by node:sqlite.
//   Sumsub calls are optional: without SUMSUB_* env the API still stores
//   applications and reports {sumsub: "not_configured"}.
import { createServer } from 'node:http'
import { readdirSync, readFileSync, statSync, mkdirSync } from 'node:fs'
import { join, extname, resolve, dirname } from 'node:path'
import { brotliCompressSync, gzipSync, constants } from 'node:zlib'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, createHash } from 'node:crypto'
import { createApplicant, createSdkToken, verifyWebhook, configured as sumsubConfigured, LEVELS } from './server/sumsub.mjs'

const ROOT = resolve(process.argv[2] ?? 'dist')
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
walk(ROOT)
const index = files.get('/index.html')
if (!index) throw new Error(`no index.html under ${ROOT}`)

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
// Waitlist onboarding API (SQLite via node:sqlite, zero extra deps)
// ---------------------------------------------------------------------------

const DB_PATH = resolve(process.env.WAITLIST_DB ?? 'data/waitlist.sqlite')
let db = null
try {
  mkdirSync(dirname(DB_PATH), { recursive: true })
  db = new DatabaseSync(DB_PATH)
  db.exec(`CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,               -- 'issuer' | 'lp'
    wallet TEXT,                      -- applicant EOA, for on-chain registration
    company TEXT,
    contact TEXT,
    email TEXT,
    jurisdiction TEXT,
    volume TEXT,
    commodity TEXT,
    tier TEXT,                        -- lp: 'individual' | 'institution'
    sumsub_applicant_id TEXT,
    sumsub_review TEXT,               -- JSON: latest applicantReviewed summary
    status TEXT NOT NULL DEFAULT 'pending',  -- pending|kyc_in_progress|approved|declined|relayed
    tx_hash TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status)`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_applications_sumsub ON applications(sumsub_applicant_id)`)
  // Append-only notification event log (parity gap #11). Chain-indexing will
  // feed lifecycle events (attestation landed, redemption triggered, claim
  // available) through postLifecycleEvent(); only review-decision events are
  // live until then — no chain data is invented.
  db.exec(`CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    wallet TEXT NOT NULL,              -- lowercased 0x address the event is for
    type TEXT NOT NULL,                -- 'application_approved' | 'application_declined' | lifecycle types later
    title TEXT NOT NULL,
    body TEXT,
    read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`)
  db.exec(`CREATE INDEX IF NOT EXISTS idx_notifications_wallet ON notifications(wallet)`)
  // Compliance record-keeping columns (Rule 506(c) / Reg S exemption path).
  // SQLite has no ADD COLUMN IF NOT EXISTS: run each ALTER in a try/catch
  // and swallow duplicate-column errors so pre-existing DBs migrate in place.
  for (const ddl of [
    `ALTER TABLE applications ADD COLUMN accredited_basis TEXT`,  // specific Rule 501(a) category, e.g. '501(a)(5)'
    `ALTER TABLE applications ADD COLUMN tranche TEXT`,           // '506c' | 'regs', reviewer-confirmed
    `ALTER TABLE applications ADD COLUMN us_person INTEGER`,      // reviewer-confirmed 0/1, nullable
    `ALTER TABLE applications ADD COLUMN status_token_hash TEXT`, // sha256 of the applicant's self-status token (hash only, never the token)
  ]) {
    try { db.exec(ddl) } catch (err) {
      if (!/duplicate column name/i.test(err.message)) throw err
    }
  }
} catch (err) {
  console.error(`waitlist: sqlite unavailable at ${DB_PATH}: ${err.message} — API disabled, static site unaffected`)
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
function notifyWallet(wallet, type, title, body) {
  if (!wallet || !isAddr(wallet)) return null
  const id = 'ntf_' + randomBytes(8).toString('hex')
  db.prepare(`INSERT INTO notifications (id, wallet, type, title, body, read, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)`)
    .run(id, wallet.toLowerCase(), type, title, body ?? null, nowIso())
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
function postLifecycleEvent({ wallet, type, title, body }) {
  return notifyWallet(wallet, type, title, body)
}

/** What the applicant sees at each status; no internal detail leaks. */
const STATUS_NEXT_STEPS = {
  pending: 'Received — your application is under review. We will email you when there is an update.',
  kyc_in_progress: 'Identity verification is in progress. Finish it in the verification widget on the waitlist page.',
  approved: 'Approved — watch your inbox for the onboarding email with next steps.',
  relayed: 'Approved and registered on-chain. You can subscribe to cargoes from the marketplace.',
  declined: 'Your application was not approved this time. Reply to our email if you have questions.',
}

function json(res, status, obj) {
  const body = Buffer.from(JSON.stringify(obj))
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': body.length, ...SECURITY })
  res.end(body)
}

function readBody(req, limit = 1 << 20) {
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
  db.prepare(`INSERT INTO applications
    (id, kind, wallet, company, contact, email, jurisdiction, volume, commodity, tier, accredited_basis, status_token_hash, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`).run(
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
    db.prepare(`UPDATE applications SET sumsub_applicant_id = ?, status = 'kyc_in_progress', updated_at = ? WHERE id = ?`)
      .run(applicant.id, nowIso(), id)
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
    const row = db.prepare(
      `SELECT * FROM applications WHERE sumsub_applicant_id = ? OR id = ? LIMIT 1`
    ).get(applicantId ?? null, externalUserId ?? null)
    if (row) {
      db.prepare(`UPDATE applications SET sumsub_review = ?, updated_at = ? WHERE id = ?`)
        .run(JSON.stringify(review), nowIso(), row.id)
      console.log(`waitlist: sumsub review for ${row.id}: ${review.answer}`)
    } else {
      console.log(`waitlist: sumsub review for unknown applicant ${applicantId ?? externalUserId}`)
    }
  }
  return json(res, 200, { ok: true })
}

/** GET /api/review/cases — internal reviewer dashboard data (newest first). */
function handleReviewList(_req, res) {
  const rows = db.prepare(`SELECT * FROM applications ORDER BY created_at DESC`).all()
  return json(res, 200, { cases: rows.map(rowToCase) })
}

/** GET /api/review/cases/:id — single case plus a tranche suggestion (suggestion only). */
function handleReviewDetail(_req, res, id) {
  const row = db.prepare(`SELECT * FROM applications WHERE id = ?`).get(id)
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
  if (!sumsubConfigured) return json(res, 503, { error: 'verification not configured' })
  const row = db.prepare(`SELECT * FROM applications WHERE id = ?`).get(id)
  if (!row) return json(res, 404, { error: 'unknown application' })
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
 * POST /api/review/cases/:id/decision {decision: 'approve'|'decline', tranche?, accredited_basis?, us_person?}
 * Manual admission gate. Approve requires a wallet (needed for the on-chain
 * relay) and moves the case to 'approved'; the relayer script then submits
 * the EIP-712 approval and marks it 'relayed'.
 * Compliance fields are reviewer-confirmed and optional: `tranche`
 * ('506c'|'regs'), `accredited_basis` (specific Rule 501(a) category),
 * `us_person` (0|1). Nothing is auto-applied from the suggestion.
 */
async function handleReviewDecision(req, res, id) {
  let data
  try { data = JSON.parse((await readBody(req)).toString('utf8')) }
  catch { return json(res, 400, { error: 'invalid JSON' }) }
  const decision = data.decision
  if (decision !== 'approve' && decision !== 'decline') {
    return json(res, 400, { error: "decision must be 'approve' or 'decline'" })
  }
  const row = db.prepare(`SELECT * FROM applications WHERE id = ?`).get(id)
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
  args.push(id)
  db.prepare(`UPDATE applications SET ${sets.join(', ')} WHERE id = ?`).run(...args)
  console.log(`waitlist: reviewer ${decision}d ${id} (${row.kind})`)
  const updated = rowToCase(db.prepare(`SELECT * FROM applications WHERE id = ?`).get(id))
  // Seed the notification log: the applicant learns the outcome from their
  // own status page / notification feed, not just email.
  if (row.wallet) {
    if (status === 'approved') {
      notifyWallet(row.wallet, 'application_approved', "You're approved",
        `Your ${row.kind} application was approved${updated.tranche ? ` under the ${updated.tranche === '506c' ? 'Rule 506(c)' : 'Reg S'} tranche` : ''}. Watch your inbox for the onboarding email.`)
    } else {
      notifyWallet(row.wallet, 'application_declined', 'Update on your application',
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
function handleApplicantStatus(_req, res, token) {
  const row = db.prepare(
    `SELECT status, kind, tier, tranche, created_at FROM applications WHERE status_token_hash = ?`
  ).get(hashToken(token))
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
function handleLpProfile(_req, res, wallet) {
  const rows = db.prepare(
    `SELECT wallet, status, tier, tranche, accredited_basis, us_person, created_at
     FROM applications WHERE kind = 'lp' AND lower(wallet) = ? ORDER BY created_at DESC`
  ).all(wallet.toLowerCase())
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
function handleNotifications(_req, res, wallet) {
  const rows = db.prepare(
    `SELECT id, wallet, type, title, body, read, created_at FROM notifications
     WHERE wallet = ? ORDER BY created_at DESC`
  ).all(wallet.toLowerCase())
  return json(res, 200, { notifications: rows.map((r) => ({ ...r, read: !!r.read })) })
}

/** POST /api/notifications/:wallet/read {ids: [...]} | {all: true} — mark read. */
async function handleNotificationsRead(req, res, wallet) {
  let data
  try { data = JSON.parse((await readBody(req)).toString('utf8')) }
  catch { return json(res, 400, { error: 'invalid JSON' }) }
  const w = wallet.toLowerCase()
  if (data.all === true) {
    db.prepare(`UPDATE notifications SET read = 1 WHERE wallet = ?`).run(w)
  } else if (Array.isArray(data.ids)) {
    const ids = data.ids.filter((id) => typeof id === 'string').slice(0, 100)
    const stmt = db.prepare(`UPDATE notifications SET read = 1 WHERE wallet = ? AND id = ?`)
    for (const id of ids) stmt.run(w, id)
  } else {
    return json(res, 400, { error: 'provide {ids: [...]} or {all: true}' })
  }
  return json(res, 200, { ok: true })
}

async function handleApi(req, res) {
  let path
  try { path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname) } catch { return json(res, 400, { error: 'bad url' }) }
  if (!db) return json(res, 503, { error: 'waitlist API unavailable' })
  try {
    if (req.method === 'POST' && path === '/api/waitlist') return await handleWaitlist(req, res)
    if (req.method === 'POST' && path === '/api/sumsub/webhook') return await handleSumsubWebhook(req, res)
    if (req.method === 'GET' && path === '/api/review/cases') return handleReviewList(req, res)
    const det = req.method === 'GET' && path.match(/^\/api\/review\/cases\/([A-Za-z0-9_]+)$/)
    if (det) return handleReviewDetail(req, res, det[1])
    const tok = req.method === 'POST' && path.match(/^\/api\/waitlist\/([A-Za-z0-9_]+)\/token$/)
    if (tok) return await handleTokenRefresh(req, res, tok[1])
    const m = req.method === 'POST' && path.match(/^\/api\/review\/cases\/([A-Za-z0-9_]+)\/decision$/)
    if (m) return await handleReviewDecision(req, res, m[1])
    const st = req.method === 'GET' && path.match(/^\/api\/status\/([A-Za-z0-9_]+)$/)
    if (st) return handleApplicantStatus(req, res, st[1])
    // Wallet regex validates format; unknown wallets get a 404, never an error dump.
    const lp = req.method === 'GET' && path.match(/^\/api\/lp\/(0x[0-9a-fA-F]{40})$/)
    if (lp) return handleLpProfile(req, res, lp[1])
    const ntf = req.method === 'GET' && path.match(/^\/api\/notifications\/(0x[0-9a-fA-F]{40})$/)
    if (ntf) return handleNotifications(req, res, ntf[1])
    const ntfRead = req.method === 'POST' && path.match(/^\/api\/notifications\/(0x[0-9a-fA-F]{40})\/read$/)
    if (ntfRead) return await handleNotificationsRead(req, res, ntfRead[1])
    return json(res, 404, { error: 'unknown API route' })
  } catch (err) {
    console.error(`waitlist: api error on ${path}: ${err.message}`)
    return json(res, 500, { error: 'internal error' })
  }
}

createServer((req, res) => {
  let path
  try { path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname) } catch { res.writeHead(400); return res.end() }
  if (path.startsWith('/api/')) return void handleApi(req, res)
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
  console.log(`cargocredit: waitlist API ${db ? `on sqlite ${DB_PATH}` : 'DISABLED (no sqlite)'}, sumsub ${sumsubConfigured ? 'configured' : 'not configured'}`)
})
