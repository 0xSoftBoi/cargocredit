// Sumsub REST client for CargoCredit waitlist onboarding.
//
// Two call paths, both behind env config:
//   - createApplicant: registers an applicant in Sumsub (company = KYB, individual = KYC)
//   - createSdkToken:  mints a short-lived WebSDK access token for the browser
//
// If SUMSUB_APP_TOKEN / SUMSUB_SECRET_KEY are not set, every function degrades
// gracefully: the server still stores the application and the frontend shows
// "verification not configured yet". Never crash, never fake a verification.
//
// Request signing follows the Sumsub API scheme:
//   X-App-Token: <app token>
//   X-App-Access-Ts: <unix seconds>
//   X-App-Access-Sig: HMAC_SHA256(secret, ts + METHOD + pathAndQuery + body)
import { createHmac, timingSafeEqual } from 'node:crypto'

export const BASE_URL = (process.env.SUMSUB_BASE_URL ?? 'https://api.sumsub.com').replace(/\/$/, '')
const APP_TOKEN = process.env.SUMSUB_APP_TOKEN
const SECRET_KEY = process.env.SUMSUB_SECRET_KEY
// Webhook verification: a dedicated per-webhook secret if set, else the API secret.
export const WEBHOOK_SECRET = process.env.SUMSUB_WEBHOOK_SECRET ?? SECRET_KEY

// Level names configured in the Sumsub dashboard. Override via env.
export const LEVELS = {
  issuer: process.env.SUMSUB_LEVEL_ISSUER ?? 'cargo-kyb',
  lpIndividual: process.env.SUMSUB_LEVEL_LP_INDIVIDUAL ?? 'cargo-kyc',
  lpInstitution: process.env.SUMSUB_LEVEL_LP_INSTITUTION ?? 'cargo-kyb',
}

export const configured = Boolean(APP_TOKEN && SECRET_KEY)

function sign(ts, method, pathAndQuery, body) {
  return createHmac('sha256', SECRET_KEY).update(ts + method.toUpperCase() + pathAndQuery + body).digest('hex')
}

async function request(method, pathAndQuery, body) {
  const bodyStr = body === undefined ? '' : JSON.stringify(body)
  const ts = String(Math.floor(Date.now() / 1000))
  const res = await fetch(BASE_URL + pathAndQuery, {
    method,
    headers: {
      'content-type': 'application/json',
      'X-App-Token': APP_TOKEN,
      'X-App-Access-Ts': ts,
      'X-App-Access-Sig': sign(ts, method, pathAndQuery, bodyStr),
    },
    body: body === undefined ? undefined : bodyStr,
  })
  const text = await res.text()
  let json = null
  try { json = text ? JSON.parse(text) : null } catch { /* non-JSON error body */ }
  if (!res.ok) {
    const err = new Error(`sumsub ${method} ${pathAndQuery}: ${res.status} ${json?.description ?? text.slice(0, 200)}`)
    err.status = res.status
    err.body = json
    throw err
  }
  return json
}

/**
 * Create an applicant. Returns the Sumsub applicant object ({id, ...}).
 * externalUserId is our application id (stable link back to the DB row).
 * Prefill uses fixedInfo; the widget/level collects the rest (including the
 * Alpha-3 country — the waitlist form takes free-text jurisdiction, which is
 * not a valid Sumsub country code, so we intentionally do not prefill it).
 */
export async function createApplicant({ externalUserId, type, level, email, phone, companyName }) {
  const fixedInfo = type === 'company' && companyName ? { companyInfo: { companyName } } : null
  const body = { externalUserId, type, email, phone, ...(fixedInfo ? { fixedInfo } : {}) }
  return request('POST', `/resources/applicants?levelName=${encodeURIComponent(level)}`, body)
}

/**
 * Mint a short-lived WebSDK access token for an existing applicant.
 * Follows the official accessTokens/sdk shape: parameters in the JSON body,
 * not the query string (query params are not accepted for this endpoint).
 */
export async function createSdkToken({ externalUserId, level, email, phone }) {
  const body = {
    userId: externalUserId,
    levelName: level,
    ttlInSecs: 600,
    ...(email || phone ? { applicantIdentifiers: { ...(email ? { email } : {}), ...(phone ? { phone } : {}) } } : {}),
  }
  return request('POST', '/resources/accessTokens/sdk', body)
}

/**
 * Verify a Sumsub webhook: HMAC over the RAW body bytes, compared in
 * constant time against the x-payload-digest header. The algorithm comes
 * from x-payload-digest-alg (default HMAC_SHA256_HEX per Sumsub docs).
 * Returns false when no webhook secret is configured or verification fails.
 */
export function verifyWebhook(rawBody, headers) {
  if (!WEBHOOK_SECRET) return false
  const digest = headers['x-payload-digest']
  if (!digest) return false
  const alg = (headers['x-payload-digest-alg'] ?? 'HMAC_SHA256_HEX').toUpperCase()
  const nodeAlg = alg === 'HMAC_SHA512_HEX' ? 'sha512' : alg === 'HMAC_SHA1_HEX' ? 'sha1' : 'sha256'
  let expected, actual
  try {
    expected = Buffer.from(digest, 'hex')
    actual = createHmac(nodeAlg, WEBHOOK_SECRET).update(rawBody).digest()
  } catch {
    return false
  }
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
