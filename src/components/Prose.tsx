import { useEffect, useRef, type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Rendered Markdown with in-app navigation: a click on a same-origin link routes through the router instead of
 * reloading the page; external links open in a new tab. Headings get ids so a table of contents can link to them.
 */
export default function Prose({ html, className = 'prose', onHeadings }: { html: string; className?: string; onHeadings?: (h: { id: string; text: string }[]) => void }) {
  const ref = useRef<HTMLElement>(null)
  const nav = useNavigate()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const hs: { id: string; text: string }[] = []
    el.querySelectorAll('h2').forEach((h) => {
      const text = h.textContent ?? ''
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      h.id = id
      hs.push({ id, text })
    })
    el.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
      if (new URL(a.href).origin !== window.location.origin) { a.target = '_blank'; a.rel = 'noreferrer' }
    })
    onHeadings?.(hs)
  }, [html, onHeadings])

  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a')
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return
    const href = a.getAttribute('href') ?? ''
    if (href.startsWith('/') && !href.startsWith('//')) { e.preventDefault(); nav(href) }
  }

  return <article ref={ref} className={className} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
}
