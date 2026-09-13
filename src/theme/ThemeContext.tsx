import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import './themes.css'

/** One identity, two copies of the document: the original on paper, or the carbon copy. */
export type CopyId = 'original' | 'carbon'

const KEY = 'cc.copy.v2'
const isCopy = (v: unknown): v is CopyId => v === 'original' || v === 'carbon'

function readCopy(): CopyId {
  try { const v = localStorage.getItem(KEY); if (isCopy(v)) return v } catch { /* private mode */ }
  return 'original'
}

interface Ctx { copy: CopyId; setCopy: (c: CopyId) => void; toggle: () => void }
const ThemeCtx = createContext<Ctx | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [copy, setCopyState] = useState<CopyId>(readCopy)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', copy)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', copy === 'carbon' ? '#161615' : '#f2eee6')
  }, [copy])

  const setCopy = useCallback((c: CopyId) => {
    const html = document.documentElement
    html.classList.add('theme-fade')
    window.setTimeout(() => html.classList.remove('theme-fade'), 400)
    setCopyState(c)
    try { localStorage.setItem(KEY, c) } catch { /* private mode */ }
  }, [])
  const toggle = useCallback(() => setCopy(copy === 'carbon' ? 'original' : 'carbon'), [copy, setCopy])

  const value = useMemo<Ctx>(() => ({ copy, setCopy, toggle }), [copy, setCopy, toggle])
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}

export function useTheme(): Ctx {
  const ctx = useContext(ThemeCtx)
  if (!ctx) throw new Error('useTheme outside ThemeProvider')
  return ctx
}
