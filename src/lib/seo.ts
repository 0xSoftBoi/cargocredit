import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE = 'Cargo Credit'
const ORIGIN = typeof window !== 'undefined' ? window.location.origin : ''

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', value)
}

/**
 * Per-route document title, description, Open Graph and canonical URL. An SPA has one index.html; without this every
 * tab, bookmark and share preview reads the same title.
 */
export function usePageMeta(title: string, description: string) {
  const { pathname } = useLocation()
  useEffect(() => {
    const full = title === SITE ? `${SITE} · the open market for cargo-backed credit` : `${title} · ${SITE}`
    document.title = full
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', ORIGIN + pathname)
    setMeta('name', 'twitter:card', 'summary')
    setMeta('name', 'twitter:title', full)
    setMeta('name', 'twitter:description', description)
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = ORIGIN + pathname
  }, [title, description, pathname])
}
