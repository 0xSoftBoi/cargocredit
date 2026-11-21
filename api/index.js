// Vercel serverless entry for the waitlist onboarding API.
// Only /api/* routes reach this function (see vercel.json); static serving
// is Vercel-native. The API and the frontend share one origin, so no CORS
// configuration is needed.
import { handleApiRequest } from '../server.mjs'

// Body parsing is OFF on purpose: the dispatcher hashes the raw request
// bytes for reviewer-signature (x-sig-*) and Sumsub-webhook HMAC
// verification, so it must see the sender's exact bytes — not a
// parse/stringify round-trip. With bodyParser disabled, Vercel leaves the
// stream untouched and readBody() consumes it directly.
export const config = { api: { bodyParser: false } }

export default async function handler(req, res) {
  // Safety net only: if body parsing ever gets re-enabled, re-materialize
  // the exact bytes here so signature/HMAC verification keeps working.
  if (req.body !== undefined && req.body !== null && !req._preparsedBody) {
    req._preparsedBody = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body), 'utf8')
  }
  return handleApiRequest(req, res)
}
