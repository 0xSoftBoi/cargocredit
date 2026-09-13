import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import './themes.css'

export type ThemeId = 'bonded' | 'manifest' | 'harbour' | 'slate' | 'ledger'
export type SceneStyle = 'line' | 'flat' | 'blueprint'

export interface ThemeMeta { id: ThemeId; name: string; register: string; blurb: string; dark: boolean; swatch: [string, string, string, string] }

export const THEMES: ThemeMeta[] = [
  { id: 'bonded', name: 'Bonded', register: 'The house register', blurb: 'Near-black, champagne gold, a blue franc. Canton-style line art on ink. Reads as a trading desk after hours.', dark: true, swatch: ['#121212', '#e3c77c', '#a9bbdc', '#ffffff'] },
  { id: 'manifest', name: 'Manifest', register: 'The institutional register', blurb: 'Ivory ledger paper, navy ink, an oxblood seal. The palette of a term sheet. Reads like Blue Owl or Apollo, with a serif they do not have.', dark: false, swatch: ['#f6f2e9', '#8a1c2b', '#1f3a6b', '#141826'] },
  { id: 'harbour', name: 'Harbour', register: 'The port register', blurb: 'Marine blue at dusk, brass, a signal-cyan line. The colour of a bonded terminal at 5am. Built for the journey scene.', dark: true, swatch: ['#0a1420', '#d9a441', '#7cc4ff', '#f2f6fa'] },
  { id: 'slate', name: 'Slate', register: 'The logistics register', blurb: 'Cool steel grey, near-black type, container orange. Maersk and Flexport territory, tightened for a credit product.', dark: false, swatch: ['#eef0f2', '#e2531d', '#1c4e80', '#10141a'] },
  { id: 'ledger', name: 'Ledger', register: 'The bank-paper register', blurb: 'Warm bill-of-lading paper, ink, verdigris for the go states and a Swiss red kept strictly for francs and risk. Avoids the navy every incumbent swims in.', dark: false, swatch: ['#f4f1ea', '#2e6b5e', '#c8102e', '#101418'] },
]

export const SCENE_STYLES: { id: SceneStyle; name: string; blurb: string }[] = [
  { id: 'line', name: 'Line art', blurb: 'Thin monochrome strokes with one accent, matching the existing illustrations. The container is the only filled shape.' },
  { id: 'flat', name: 'Flat poster', blurb: 'Filled silhouettes in the theme\'s land, sea and hull colours. Reads from across the room; the most illustrative of the three.' },
  { id: 'blueprint', name: 'Blueprint', blurb: 'Engineering drawing: grid, dimension ticks, dashed construction lines, franc-blue strokes. The most technical.' },
]

const KEY = 'cc.theme.v1', SCENE_KEY = 'cc.scene.v1'
const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v)
const isScene = (v: unknown): v is SceneStyle => SCENE_STYLES.some((s) => s.id === v)

function readTheme(): ThemeId {
  try { const v = localStorage.getItem(KEY); if (isTheme(v)) return v } catch { /* private mode */ }
  return 'bonded'
}
function readScene(): SceneStyle {
  try { const v = localStorage.getItem(SCENE_KEY); if (isScene(v)) return v } catch { /* private mode */ }
  return 'line'
}

interface Ctx { theme: ThemeId; setTheme: (t: ThemeId) => void; meta: ThemeMeta; scene: SceneStyle; setScene: (s: SceneStyle) => void }
const ThemeCtx = createContext<Ctx | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(readTheme)
  const [scene, setSceneState] = useState<SceneStyle>(readScene)

  useEffect(() => {
    const html = document.documentElement
    html.setAttribute('data-theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    const t = THEMES.find((x) => x.id === theme)!
    meta?.setAttribute('content', t.swatch[0])
  }, [theme])

  const setTheme = useCallback((t: ThemeId) => {
    const html = document.documentElement
    html.classList.add('theme-fade')
    window.setTimeout(() => html.classList.remove('theme-fade'), 450)
    setThemeState(t)
    try { localStorage.setItem(KEY, t) } catch { /* private mode */ }
  }, [])
  const setScene = useCallback((s: SceneStyle) => {
    setSceneState(s)
    try { localStorage.setItem(SCENE_KEY, s) } catch { /* private mode */ }
  }, [])

  const value = useMemo<Ctx>(() => ({ theme, setTheme, meta: THEMES.find((x) => x.id === theme)!, scene, setScene }), [theme, setTheme, scene, setScene])
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}

export function useTheme(): Ctx {
  const ctx = useContext(ThemeCtx)
  if (!ctx) throw new Error('useTheme outside ThemeProvider')
  return ctx
}
