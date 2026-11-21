import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CHROME, COPY_KEY, isCopy, ThemeCtx, type CopyId, type ThemeValue } from './useTheme'
import './themes.css'

function readCopy(): CopyId {
  try { const v = localStorage.getItem(COPY_KEY); if (isCopy(v)) return v } catch { /* private mode */ }
  return 'original'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [copy, setCopyState] = useState<CopyId>(readCopy)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', copy)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CHROME[copy])
  }, [copy])

  const setCopy = useCallback((c: CopyId) => {
    const html = document.documentElement
    html.classList.add('theme-fade')
    window.setTimeout(() => html.classList.remove('theme-fade'), 400)
    setCopyState(c)
    try { localStorage.setItem(COPY_KEY, c) } catch { /* private mode */ }
  }, [])
  const toggle = useCallback(() => setCopy(copy === 'carbon' ? 'original' : 'carbon'), [copy, setCopy])

  const value = useMemo<ThemeValue>(() => ({ copy, setCopy, toggle }), [copy, setCopy, toggle])
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}
