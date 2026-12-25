import { useCallback, useState } from 'react'
import { submitErrorMessage } from './api'

export type WaitlistKind = 'issuer' | 'lp'

export interface WaitlistPayload {
  kind: WaitlistKind
  wallet?: string
  company?: string
  contact: string
  email: string
  jurisdiction: string
  volume?: string
  commodity?: string
  tier?: 'individual' | 'institution'
}

export type SubmitState =
  | { phase: 'form' }
  | { phase: 'submitting' }
  | { phase: 'error'; message: string }
  | { phase: 'kyc'; id: string; token: string; statusToken: string | null }
  | { phase: 'saved'; id: string; sumsub: 'not_configured' | 'error'; statusToken: string | null }

/**
 * POST /api/waitlist, then route by what the server returns:
 * - a Sumsub WebSDK token → run the verification widget
 * - "not_configured"/"error" → application is saved, verification comes later
 * A fresh token for an existing application comes from
 * POST /api/waitlist/:id/token (used by the widget's token-refresh callback).
 */
export function useWaitlistSubmit() {
  const [state, setState] = useState<SubmitState>({ phase: 'form' })

  const submit = useCallback(async (payload: WaitlistPayload) => {
    setState({ phase: 'submitting' })
    let res: Response
    try {
      res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } catch {
      setState({ phase: 'error', message: 'Could not reach the server. Check your connection and try again.' })
      return
    }
    let body: any = null
    try { body = await res.json() } catch { /* non-JSON */ }
    if (!res.ok) {
      setState({ phase: 'error', message: submitErrorMessage(res.status, body, 'The application service') })
      return
    }
    if (body?.sumsub?.token) {
      setState({ phase: 'kyc', id: body.id, token: body.sumsub.token, statusToken: body.status_token ?? null })
    } else {
      setState({ phase: 'saved', id: body.id, sumsub: body?.sumsub === 'error' ? 'error' : 'not_configured', statusToken: body.status_token ?? null })
    }
  }, [])

  return { state, submit, reset: () => setState({ phase: 'form' }) }
}

/** Mint a fresh WebSDK token for an existing application (token refresh). */
export async function refreshKycToken(applicationId: string): Promise<string> {
  const res = await fetch(`/api/waitlist/${applicationId}/token`, { method: 'POST' })
  const body = await res.json().catch(() => null)
  if (!res.ok || !body?.token) throw new Error(body?.error ?? 'could not refresh the verification token')
  return body.token
}
