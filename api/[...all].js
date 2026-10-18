// Vercel serverless entry for the waitlist onboarding API.
// Only /api/* routes reach this function (see vercel.json); static serving
// is Vercel-native. The API and the frontend share one origin, so no CORS
// configuration is needed.
import { handleApiRequest } from '../server.mjs'

export default async function handler(req, res) {
  // Vercel pre-parses JSON bodies; the dispatcher expects the raw bytes
  // (it hashes them for reviewer-signature and webhook-HMAC verification),
  // so re-materialize them here. JSON round-trips are byte-stable — key
  // order is preserved through parse/stringify — so signatures computed
  // over the sender's exact bytes still verify.
  if (req.body !== undefined && req.body !== null) {
    req._preparsedBody = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body), 'utf8')
  }
  return handleApiRequest(req, res)
}
