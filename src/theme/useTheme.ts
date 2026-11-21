import { createContext, useContext } from 'react'

/** One identity, two copies of the document: the original on paper, or the carbon copy. */
export type CopyId = 'original' | 'carbon'

export const COPY_KEY = 'cc.copy.v2'
export const isCopy = (v: unknown): v is CopyId => v === 'original' || v === 'carbon'

/** The browser chrome follows the page ground of the active copy (--paper in themes.css). */
export const CHROME: Record<CopyId, string> = { original: '#f8f7f3', carbon: '#0e1726' }

export interface ThemeValue { copy: CopyId; setCopy: (c: CopyId) => void; toggle: () => void }
export const ThemeCtx = createContext<ThemeValue | null>(null)

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeCtx)
  if (!ctx) throw new Error('useTheme outside ThemeProvider')
  return ctx
}
