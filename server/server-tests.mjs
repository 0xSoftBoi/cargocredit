// Integration tests for the tier-1 server trust architecture (server.mjs).
// Spawns real server processes against temp SQLite DBs and exercises:
//   - signature-per-request reviewer auth (401 paths + happy path)
//   - required approval fields on approve (400 paths)
//   - CORS preflight (204, exact-origin ACAO)
//   - per-IP rate limiting on POST /api/waitlist (429 + Retry-After)
//   - production boot refusal when WAITLIST_DB is unset
//   - applicant token-refresh gating via status_token Bearer
// Run: node --test server/server.test.mjs
import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts'

const REPO = new URL('..', import.meta.url).pathname
const tmpRoot = mkdtempSync(join(tmpdir(), 'cc-server-test-'))
writeFileSync(join(tmpRoot, 'index.html'), '<html><body>test</body></html>')

const reviewer = privateKeyToAccount(generatePrivateKey())
const stranger = privateKeyToAccount(generatePrivateKey())
const APPLICANT_WALLET = '0x' + '11'.repeat(20)

function spawnServer(env) {
  return new Promise((resolve, reject) => {
    let attempts = 0
    const attempt = () => {
      attempts += 1
      const port = 20000 + Math.floor(Math.random() * 10000)
      const child = spawn('node', ['server.mjs', tmpRoot], {
        cwd: REPO,
        env: { ...process.env, PORT: String(port), WAITLIST_DB: join(tmpRoot, `w-${port}.sqlite`), ...env },
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      let out = '', err = ''
      const done = (result) => { child.stdout.off('data', onOut); child.stderr.off('data', onErr); child.off('exit', onExit); resolve(result) }
      const onOut = (d) => { out += d; if (out.includes('cargocredit: serving')) done({ child, port, out: () => out, err: () => err }) }
      const onErr = (d) => { err += d }
      const onExit = (code) => {
        if (attempts < 5 && /EADDRINUSE/.test(err)) return attempt()
        reject(new Error(`server exited ${code}: ${err.slice(0, 500)}`))
      }
      child.stdout.on('data', onOut)
      child.stderr.on('data', onErr)
      child.on('exit', onExit)
    }
    attempt()
  })
}

let srv
before(async () => { srv = await spawnServer({ REVIEWERS: reviewer.address, FRONTEND_ORIGIN: 'https://app.example' }) })
after(() => { srv?.child.kill() })

const base = () => `http://127.0.0.1:${srv.port}`

/** EIP-191 personal_sign headers for the exact request being sent. */
async function signedHeaders(account, method, path, bodyBuf) {
  const ts = String(Math.floor(Date.now() / 1000))
  const bodyHex = createHash('sha256').update(bodyBuf ?? Buffer.alloc(0)).digest('hex')
  const message = `${method}\n${path}\n${bodyHex}\n${ts}`
  const sig = await account.signMessage({ message })
  return { 'x-sig-address': account.address, 'x-sig-timestamp': ts, 'x-sig': sig }
}

async function postWaitlist(body, ip) {
  const headers = { 'content-type': 'application/json' }
  if (ip) headers['x-forwarded-for'] = ip
  return fetch(`${base()}/api/waitlist`, { method: 'POST', headers, body: JSON.stringify(body) })
}

const validApp = (extra = {}) => ({
  kind: 'issuer', contact: 'Test Person', email: 'test@example.com',
  jurisdiction: 'United States', wallet: APPLICANT_WALLET, ...extra,
})

test('review endpoints reject unsigned requests', async () => {
  for (const [method, path] of [
    ['GET', '/api/review/cases'],
    ['GET', `/api/review/cases/app_nope`],
    ['GET', `/api/notifications/${APPLICANT_WALLET}`],
  ]) {
    const res = await fetch(base() + path, { method })
    assert.equal(res.status, 401, `${method} ${path} should be 401`)
    assert.deepEqual(await res.json(), { error: 'unauthorized' })
  }
})

test('review auth rejects wrong address, stale timestamp, tampered body', async () => {
  const path = '/api/review/cases'
  // stranger is not in REVIEWERS
  let h = await signedHeaders(stranger, 'GET', path)
  let res = await fetch(base() + path, { headers: h })
  assert.equal(res.status, 401)
  // stale timestamp
  const staleTs = String(Math.floor(Date.now() / 1000) - 600)
  const staleMsg = `GET\n${path}\n${createHash('sha256').update(Buffer.alloc(0)).digest('hex')}\n${staleTs}`
  h = { 'x-sig-address': reviewer.address, 'x-sig-timestamp': staleTs, 'x-sig': await reviewer.signMessage({ message: staleMsg }) }
  res = await fetch(base() + path, { headers: h })
  assert.equal(res.status, 401)
  // tampered signature bytes
  h = await signedHeaders(reviewer, 'GET', path)
  h['x-sig'] = h['x-sig'].slice(0, -2) + 'ff'
  res = await fetch(base() + path, { headers: h })
  assert.equal(res.status, 401)
})

test('valid reviewer signature is accepted', async () => {
  const path = '/api/review/cases'
  const res = await fetch(base() + path, { headers: await signedHeaders(reviewer, 'GET', path) })
  assert.equal(res.status, 200)
  assert.ok(Array.isArray((await res.json()).cases))
})

test('no REVIEWERS configured fails closed', async () => {
  const s2 = await spawnServer({ FRONTEND_ORIGIN: 'https://app.example' })
  try {
    const path = '/api/review/cases'
    const res = await fetch(`http://127.0.0.1:${s2.port}${path}`, { headers: await signedHeaders(reviewer, 'GET', path) })
    assert.equal(res.status, 401)
  } finally { s2.child.kill() }
})

test('approve requires tranche, accredited_basis, and us_person', async () => {
  const created = await (await postWaitlist(validApp(), '10.1.1.1')).json()
  const path = `/api/review/cases/${created.id}/decision`
  const decide = async (body) => {
    const raw = Buffer.from(JSON.stringify(body))
    const res = await fetch(base() + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(await signedHeaders(reviewer, 'POST', path, raw)) },
      body: raw,
    })
    return { status: res.status, json: await res.json() }
  }
  let r = await decide({ decision: 'approve' })
  assert.equal(r.status, 400); assert.match(r.json.error, /tranche/)
  r = await decide({ decision: 'approve', tranche: '506c' })
  assert.equal(r.status, 400); assert.match(r.json.error, /accredited_basis/)
  r = await decide({ decision: 'approve', tranche: '506c', accredited_basis: '501(a)(5)' })
  assert.equal(r.status, 400); assert.match(r.json.error, /us_person/)
  r = await decide({ decision: 'approve', tranche: 'bogus', accredited_basis: '501(a)(5)', us_person: true })
  assert.equal(r.status, 400)
  r = await decide({ decision: 'approve', tranche: '506c', accredited_basis: '501(a)(5)', us_person: true })
  assert.equal(r.status, 200)
  assert.equal(r.json.tranche, '506c')
  assert.equal(r.json.accredited_basis, '501(a)(5)')
  assert.equal(r.json.us_person, 1)
})

test('CORS preflight returns 204 with exact-origin allow', async () => {
  const preflight = (origin) => fetch(`${base()}/api/waitlist`, {
    method: 'OPTIONS',
    headers: { origin, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type, x-sig-address' },
  })
  let res = await preflight('https://app.example')
  assert.equal(res.status, 204)
  assert.equal(res.headers.get('access-control-allow-origin'), 'https://app.example')
  assert.match(res.headers.get('access-control-allow-headers') ?? '', /x-sig-address/)
  assert.equal(res.headers.get('vary'), 'Origin')
  res = await preflight('https://evil.example')
  assert.equal(res.status, 204)
  assert.equal(res.headers.get('access-control-allow-origin'), null)
})

test('rate limit: 10/hour/IP on POST /api/waitlist, then 429', async () => {
  const ip = '10.9.9.9'
  const statuses = []
  for (let i = 0; i < 11; i++) {
    const res = await postWaitlist(validApp({ email: `rl${i}@example.com` }), ip)
    statuses.push(res.status)
    await res.text() // drain
  }
  assert.deepEqual(statuses.slice(0, 10), Array(10).fill(200))
  assert.equal(statuses[10], 429)
  const retry = await (await postWaitlist(validApp({ email: 'rlx@example.com' }), ip)).headers.get('retry-after')
  assert.ok(Number(retry) > 0, 'Retry-After present')
})

test('token refresh requires the applicant status_token as Bearer', async () => {
  const created = await (await postWaitlist(validApp({ email: 'tok@example.com' }), '10.2.2.2')).json()
  const url = `${base()}/api/waitlist/${created.id}/token`
  let res = await fetch(url, { method: 'POST' })
  assert.equal(res.status, 401)
  res = await fetch(url, { method: 'POST', headers: { authorization: 'Bearer wrong' } })
  assert.equal(res.status, 401)
  // valid bearer but Sumsub unconfigured -> 503 (kept behavior)
  res = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${created.status_token}` } })
  assert.equal(res.status, 503)
})

test('applicant self-status link still works token-gated', async () => {
  const created = await (await postWaitlist(validApp({ email: 'st@example.com' }), '10.3.3.3')).json()
  let res = await fetch(`${base()}/api/status/${created.status_token}`)
  assert.equal(res.status, 200)
  assert.equal((await res.json()).status, 'pending')
  res = await fetch(`${base()}/api/status/st_bogus`)
  assert.equal(res.status, 404)
})

test('notifications read requires reviewer auth', async () => {
  const path = `/api/notifications/${APPLICANT_WALLET}/read`
  const raw = Buffer.from(JSON.stringify({ all: true }))
  let res = await fetch(base() + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: raw })
  assert.equal(res.status, 401)
  res = await fetch(base() + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(await signedHeaders(reviewer, 'POST', path, raw)) },
    body: raw,
  })
  assert.equal(res.status, 200)
})

test('production boot refuses when TURSO_DATABASE_URL is unset', async () => {
  const prodEnv = { ...process.env, NODE_ENV: 'production', PORT: '29999' }
  delete prodEnv.WAITLIST_DB
  delete prodEnv.TURSO_DATABASE_URL
  delete prodEnv.TURSO_AUTH_TOKEN
  const child = spawn('node', ['server.mjs', tmpRoot], {
    cwd: REPO,
    env: prodEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const err = await new Promise((resolve) => {
    let e = ''
    child.stderr.on('data', (d) => { e += d })
    child.on('exit', () => resolve(e))
    setTimeout(() => { child.kill(); resolve(e + 'TIMEOUT') }, 8000)
  })
  assert.match(err, /REFUSING TO BOOT/)
  assert.match(err, /TURSO_DATABASE_URL/)
  assert.doesNotMatch(err, /TIMEOUT/)
})
