import { useEffect, useState, type ReactNode } from 'react'

const MQ = '(max-width: 700px)'
const isPhone = () => typeof window !== 'undefined' && window.matchMedia(MQ).matches

/**
 * On phones, long reference blocks (tables, registers) start folded behind a summary so the page stays scannable;
 * on wider screens the children render as they are. Uses a native <details>, so it works without JavaScript too.
 */
export default function Fold({ summary, hint, children }: { summary: string; hint?: string; children: ReactNode }) {
  const [phone, setPhone] = useState(isPhone)
  useEffect(() => {
    const mq = window.matchMedia(MQ)
    const on = () => setPhone(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  if (!phone) return <>{children}</>
  return (
    <details className="fold">
      <summary><span>{summary}{hint && <small>{hint}</small>}</span></summary>
      <div className="fold-body">{children}</div>
    </details>
  )
}
