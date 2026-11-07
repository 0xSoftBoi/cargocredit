import { useEffect, useRef, useState } from 'react'

/** Measures the rendered width of a block so charts draw in real pixels (text stays crisp at any width). */
export function useWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T | null>(null)
  const [w, setW] = useState(fallback)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver((entries) => { for (const e of entries) setW(Math.max(240, Math.round(e.contentRect.width))) })
    ro.observe(el)
    setW(Math.max(240, Math.round(el.getBoundingClientRect().width)))
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** Clean tick values: 4–6 round steps covering [lo, hi]. Always finite: a degenerate or non-finite domain yields one tick. */
export function ticks(lo: number, hi: number, n = 5): number[] {
  if (!isFinite(lo) || !isFinite(hi)) return [isFinite(lo) ? lo : isFinite(hi) ? hi : 0]
  if (hi === lo) return [lo]
  const span = hi - lo, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw)), norm = raw / mag
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag
  const out: number[] = []
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Number(v.toFixed(10)))
  return out
}
export const fmtNum = (v: number, d = 0) => v.toLocaleString('en-CH', { maximumFractionDigits: d, minimumFractionDigits: d })
export const fmtCompact = (v: number) => Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.abs(v) >= 1e3 ? (v / 1e3).toFixed(Math.abs(v) >= 1e4 ? 0 : 1) + 'k' : fmtNum(v)
