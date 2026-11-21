import type { Address } from 'viem'

/**
 * Signature-per-request auth for the server's privileged routes
 * (/api/review/*, /api/notifications/*). The server (`requireReviewerAuth`
 * in server.mjs) expects three headers:
 *   x-sig-address:   reviewer 0x address (must be in the server's REVIEWERS allowlist)
 *   x-sig-timestamp: unix seconds when the message was signed
 *   x-sig:           EIP-191 personal_sign of "{METHOD}\n{path}\n{sha256hex(body)}\n{timestamp}"
 * `path` is the URL pathname (no query string) and `body` is the exact raw
 * bytes sent (empty string for GET). The server enforces a 300s replay window.
 * No API keys, no sessions — the connected wallet signs every request.
 */

type EthProvider = {
  request: (r: { method: string; params?: unknown[] }) => Promise<unknown>
}

function provider(): EthProvider | null {
  const eth = (window as unknown as { ethereum?: unknown }).ethereum as EthProvider | undefined
  return eth && typeof eth.request === 'function' ? eth : null
}

async function sha256hex(data: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data))
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Build the x-sig-* headers for one privileged request, prompting the
 * connected wallet to personal_sign. Throws when no wallet is available.
 */
export async function reviewerAuthHeaders(opts: {
  method: 'GET' | 'POST'
  /** Full URL or path — only the pathname is signed, matching the server. */
  url: string
  /** Exact raw body string that will be sent ('' for GET). */
  body?: string
  address: Address
}): Promise<Record<string, string>> {
  const eth = provider()
  if (!eth) throw new Error('No wallet detected. Connect a reviewer wallet first.')
  const path = new URL(opts.url, window.location.origin).pathname
  const timestamp = String(Math.floor(Date.now() / 1000))
  const message = `${opts.method}\n${path}\n${await sha256hex(opts.body ?? '')}\n${timestamp}`
  const sig = (await eth.request({
    method: 'personal_sign',
    params: [message, opts.address],
  })) as string
  if (typeof sig !== 'string' || !sig.startsWith('0x')) throw new Error('Wallet did not return a signature.')
  return {
    'x-sig-address': opts.address,
    'x-sig-timestamp': timestamp,
    'x-sig': sig,
  }
}
