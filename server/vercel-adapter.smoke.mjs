// Smoke test for the Vercel adapter (api/[...all].js).
// Imports the adapter with the LOCAL sqlite backend (no Turso creds) and
// exercises it through node:http-compatible mock req/res objects:
//   - GET /api/healthz -> 200 'ok' (works even with the DB down)
//   - POST /api/waitlist with a Vercel-style PRE-PARSED object body -> 200
//     (proves the adapter's body re-materialization path)
//   - GET /api/review/cases unsigned -> 401 (privileged routes stay gated)
//   - GET /api/status/st_bogus -> 404
// Run: node server/vercel-adapter.smoke.mjs
// (Not part of `npm run test:server`; that stays the 11 spawned-process tests.)
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.WAITLIST_DB = join(mkdtempSync(join(tmpdir(), 'cc-adapter-smoke-')), 'w.sqlite')
delete process.env.TURSO_DATABASE_URL

const { default: handler } = await import('../api/[...all].js')

function mockReq(method, url, { headers = {}, body } = {}) {
  const req = { method, url, headers, socket: {} }
  if (body !== undefined) req.body = body // Vercel pre-parses JSON bodies
  return req
}

function mockRes() {
  const chunks = []
  const res = {
    statusCode: 0,
    headers: {},
    setHeader(k, v) { this.headers[String(k).toLowerCase()] = v },
    writeHead(s, h = {}) {
      this.statusCode = s
      for (const [k, v] of Object.entries(h)) this.headers[String(k).toLowerCase()] = v
    },
    end(d) {
      if (d !== undefined) chunks.push(Buffer.isBuffer(d) ? d : Buffer.from(String(d)))
      this.body = Buffer.concat(chunks).toString()
      this.finished = true
    },
  }
  return res
}

async function call(method, url, opts) {
  const req = mockReq(method, url, opts)
  const res = mockRes()
  await handler(req, res)
  assert.ok(res.finished, `${method} ${url}: response never ended`)
  return res
}

// 1. healthz
{
  const res = await call('GET', '/api/healthz')
  assert.equal(res.statusCode, 200)
  assert.equal(res.body, 'ok')
  console.log('ok - GET /api/healthz -> 200 ok')
}

// 2. waitlist with pre-parsed object body (what Vercel hands the function)
{
  const res = await call('POST', '/api/waitlist', {
    headers: { 'content-type': 'application/json' },
    body: { kind: 'issuer', contact: 'Smoke Test', email: 'smoke@example.com', jurisdiction: 'United States' },
  })
  assert.equal(res.statusCode, 200, `waitlist: ${res.body}`)
  const json = JSON.parse(res.body)
  assert.ok(json.id?.startsWith('app_'))
  assert.ok(json.status_token?.startsWith('st_'))
  console.log('ok - POST /api/waitlist (pre-parsed body) -> 200 with id + status_token')
}

// 3. privileged route without signature -> 401 through the adapter
{
  const res = await call('GET', '/api/review/cases')
  assert.equal(res.statusCode, 401)
  assert.deepEqual(JSON.parse(res.body), { error: 'unauthorized' })
  console.log('ok - GET /api/review/cases unsigned -> 401')
}

// 4. unknown status token -> 404
{
  const res = await call('GET', '/api/status/st_bogus')
  assert.equal(res.statusCode, 404)
  console.log('ok - GET /api/status/st_bogus -> 404')
}

console.log('adapter smoke: all green')
