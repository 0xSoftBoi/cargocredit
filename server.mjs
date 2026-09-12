// Zero-dependency production server for the built site (dist/).
// - Serves precompressed (brotli/gzip) responses for text assets, computed once at start.
// - Hashed files under /assets are immutable for a year; index.html is never cached.
// - Unknown paths fall back to index.html (SPA routes); unknown /assets paths are a real 404.
// - Sends the security headers a static site should send.
import { createServer } from 'node:http'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname, resolve } from 'node:path'
import { brotliCompressSync, gzipSync, constants } from 'node:zlib'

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

function send(req, res, entry, status = 200) {
  const accept = String(req.headers['accept-encoding'] ?? '')
  let body = entry.raw, enc
  if (entry.br && /\bbr\b/.test(accept)) { body = entry.br; enc = 'br' }
  else if (entry.gz && /\bgzip\b/.test(accept)) { body = entry.gz; enc = 'gzip' }
  const headers = { 'content-type': entry.type, 'content-length': body.length, 'cache-control': entry.cache, vary: 'accept-encoding', ...SECURITY }
  if (enc) headers['content-encoding'] = enc
  res.writeHead(status, headers)
  if (req.method === 'HEAD') return res.end()
  res.end(body)
}

createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { allow: 'GET, HEAD' }); return res.end() }
  let path
  try { path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname) } catch { res.writeHead(400); return res.end() }
  if (path === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok') }
  if (path.endsWith('/')) path += 'index.html'
  const entry = files.get(path)
  if (entry) return send(req, res, entry)
  if (path.startsWith('/assets/') || extname(path)) { res.writeHead(404, { 'content-type': 'text/plain', 'cache-control': 'no-cache', ...SECURITY }); return res.end('not found') }
  return send(req, res, index) // SPA route
}).listen(PORT, '0.0.0.0', () => {
  const total = [...files.values()].reduce((n, f) => n + f.raw.length, 0)
  console.log(`cargocredit: serving ${files.size} files (${(total / 1024).toFixed(0)} KB) from ${ROOT} on :${PORT}`)
})
