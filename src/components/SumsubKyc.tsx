import { useEffect, useRef, useState } from 'react'

/**
 * Sumsub WebSDK launcher. Loads the official snippet on demand and runs the
 * identity verification flow inside the page. The final decision always comes
 * back server-side via the Sumsub webhook — finishing the widget only means
 * the applicant submitted their documents.
 */
// Official CDN snippet from the Sumsub WebSDK docs (checked 2026-10-16;
// the /websdk/v2/sns_websdk_init.js path circulating in older examples 404s).
const SDK_URL = 'https://static.sumsub.com/idensic/static/sns-websdk-builder.js'

declare global {
  interface Window { snsWebSdk?: any }
}

let sdkPromise: Promise<void> | null = null
function loadSdk(): Promise<void> {
  if (typeof window.snsWebSdk !== 'undefined') return Promise.resolve()
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = SDK_URL
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => reject(new Error('could not load the verification widget'))
      document.head.appendChild(s)
    })
  }
  return sdkPromise
}

export default function SumsubKyc({ token, onNeedToken }: { token: string; onNeedToken: () => Promise<string> }) {
  const container = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'submitted' | 'error'>('loading')
  const [error, setError] = useState('')
  // onNeedToken is passed inline by callers; keep it in a ref so the widget
  // effect below doesn't tear down and rebuild on every parent render.
  const needToken = useRef(onNeedToken)
  useEffect(() => { needToken.current = onNeedToken })

  useEffect(() => {
    let cancelled = false
    let instance: any = null
    loadSdk()
      .then(() => {
        if (cancelled || !container.current) return
        instance = window.snsWebSdk
          .init(token, () => needToken.current())
          .withConf({ lang: 'en' })
          .withOptions({ addViewportTag: false, adaptIframeHeight: true })
          .on('idCheck.onStepCompleted', () => { if (!cancelled) setState('submitted') })
          .on('idCheck.onError', (p: any) => {
            if (!cancelled) { setError(p?.message ?? 'verification failed'); setState('error') }
          })
          .build()
        instance.launch(container.current)
        setState('ready')
      })
      .catch((e: Error) => { if (!cancelled) { setError(e.message); setState('error') } })
    return () => { cancelled = true; try { instance?.destroy?.() } catch { /* noop */ } }
  }, [token])

  if (state === 'submitted') {
    return (
      <div className="card success">
        <p><strong>Documents submitted.</strong></p>
        <p className="muted">
          Sumsub is reviewing your verification. A human reviewer then checks jurisdiction,
          sanctions, and tier before any on-chain registration — we'll be in touch by email.
        </p>
      </div>
    )
  }
  if (state === 'error') {
    return (
      <div className="card">
        <p><strong>Verification widget failed to load.</strong></p>
        <p className="muted">{error}. Your application is saved — you can retry this step later.</p>
      </div>
    )
  }
  return (
    <div>
      {state === 'loading' && <p className="muted mono small">loading verification widget…</p>}
      <div ref={container} id="sumsub-websdk-container" />
    </div>
  )
}
