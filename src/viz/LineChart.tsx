import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Tip } from './Figure'
import { ticks, useWidth } from './util'

export interface Series { name: string; values: (number | null)[]; color: string }

/**
 * Multi-series line chart: 2px lines, ≥8px ring markers on hover, hairline solid grid, crosshair that snaps to the
 * nearest x, one tooltip listing every series, selective end labels (dropped when they would collide), keyboard access.
 */
export default function LineChart({ x, series, height = 240, xFmt, yFmt, yDomain, baseline, endLabels = true, area = false, tipTitle, marker }: {
  x: number[]; series: Series[]; height?: number; xFmt: (v: number) => string; yFmt: (v: number) => string
  yDomain?: [number, number]; baseline?: { y: number; label: string }; endLabels?: boolean; area?: boolean
  tipTitle?: (v: number, i: number) => string; marker?: { xi: number; si: number; label: string }
}) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hi, setHi] = useState<number | null>(null)
  const compact = width < 480
  const m = { l: compact ? 40 : 48, r: endLabels ? (compact ? 58 : 96) : 14, t: 14, b: 28 }
  const W = width, H = compact ? Math.min(height, 210) : height, pw = Math.max(10, W - m.l - m.r), ph = H - m.t - m.b

  const { lo, hi: hiY, yT } = useMemo(() => {
    const all = series.flatMap((s) => s.values.filter((v): v is number => v != null))
    if (baseline) all.push(baseline.y)
    if (!all.length) all.push(0, 1) // every value unavailable: draw an empty, finite frame rather than NaN coordinates
    let lo = yDomain ? yDomain[0] : Math.min(...all), hi = yDomain ? yDomain[1] : Math.max(...all)
    if (!yDomain) { const pad = (hi - lo || Math.abs(hi) || 1) * 0.08; lo -= pad; hi += pad; if (Math.min(...all) >= 0 && lo < 0) lo = 0 }
    const yT = ticks(lo, hi, 4)
    return { lo: Math.min(lo, yT[0]), hi: Math.max(hi, yT[yT.length - 1]), yT }
  }, [series, baseline, yDomain])
  const x0 = x[0], x1 = x[x.length - 1]
  const sx = (v: number) => m.l + ((v - x0) / (x1 - x0 || 1)) * pw
  const sy = (v: number) => m.t + ph - ((v - lo) / (hiY - lo || 1)) * ph
  const xT = useMemo(() => ticks(x0, x1, compact ? 3 : 5).filter((v) => v >= x0 && v <= x1), [x0, x1, compact])

  const paths = series.map((s) => {
    let d = '', pen = false
    s.values.forEach((v, i) => { if (v == null) { pen = false; return } d += `${pen ? 'L' : 'M'}${sx(x[i]).toFixed(1)} ${sy(v).toFixed(1)} `; pen = true })
    return d
  })
  const areaPath = (s: Series, d: string) => {
    const first = s.values.findIndex((v) => v != null), last = s.values.length - 1 - [...s.values].reverse().findIndex((v) => v != null)
    if (first < 0) return ''
    return `${d}L${sx(x[last]).toFixed(1)} ${sy(lo).toFixed(1)} L${sx(x[first]).toFixed(1)} ${sy(lo).toFixed(1)} Z`
  }
  // end labels: only when they will not collide
  const ends = series.map((s) => { const i = s.values.length - 1 - [...s.values].reverse().findIndex((v) => v != null); const v = s.values[i]; return v == null ? null : { y: sy(v), v, i } })
  const collide = ends.some((a, i) => a && ends.some((b, j) => b && j > i && Math.abs(a.y - b.y) < 13))

  const pick = (clientX: number, el: SVGSVGElement) => {
    const r = el.getBoundingClientRect(), px = ((clientX - r.left) / r.width) * W
    let best = 0, bd = Infinity
    x.forEach((v, i) => { const d = Math.abs(sx(v) - px); if (d < bd) { bd = d; best = i } })
    setHi(best)
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'ArrowRight') { setHi((i) => Math.min(x.length - 1, (i ?? -1) + 1)); e.preventDefault() }
    if (e.key === 'ArrowLeft') { setHi((i) => Math.max(0, (i ?? x.length) - 1)); e.preventDefault() }
    if (e.key === 'Escape') setHi(null)
  }
  const onMove = (e: PointerEvent<SVGSVGElement>) => pick(e.clientX, e.currentTarget)

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" tabIndex={0} aria-label="Line chart; use arrow keys to read values" onPointerMove={onMove} onPointerLeave={() => setHi(null)} onKeyDown={onKey} onFocus={() => setHi((i) => i ?? x.length - 1)} onBlur={() => setHi(null)}>
        {yT.map((t) => <g key={t}><line x1={m.l} x2={m.l + pw} y1={sy(t)} y2={sy(t)} stroke="var(--viz-grid)" strokeWidth={1} /><text className="tick" x={m.l - 8} y={sy(t) + 4} textAnchor="end">{yFmt(t)}</text></g>)}
        <line x1={m.l} x2={m.l + pw} y1={m.t + ph} y2={m.t + ph} stroke="var(--viz-axis)" strokeWidth={1} />
        {xT.map((t) => <text key={t} className="tick" x={sx(t)} y={m.t + ph + 18} textAnchor="middle">{xFmt(t)}</text>)}
        {baseline && <g><line x1={m.l} x2={m.l + pw} y1={sy(baseline.y)} y2={sy(baseline.y)} stroke="var(--viz-ink-2)" strokeWidth={1} strokeOpacity={0.6} /><text className="lbl" x={m.l + 6} y={sy(baseline.y) - 5}>{baseline.label}</text></g>}
        {series.map((s, i) => <g key={s.name}>
          {area && <path d={areaPath(s, paths[i])} fill={s.color} fillOpacity={0.1} />}
          <path className="line" d={paths[i]} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        </g>)}
        {endLabels && !collide && ends.map((e, i) => e && (
          <g key={series[i].name}><circle cx={sx(x[e.i])} cy={e.y} r={4} fill={series[i].color} stroke="var(--viz-surface)" strokeWidth={2} />
            <text className="lbl-strong" x={sx(x[e.i]) + 9} y={e.y + 4}>{yFmt(e.v)}</text></g>
        ))}
        {marker && series[marker.si].values[marker.xi] != null && (
          <g><circle cx={sx(x[marker.xi])} cy={sy(series[marker.si].values[marker.xi] as number)} r={6} fill="var(--viz-ink)" stroke="var(--viz-surface)" strokeWidth={2} />
            <text className="lbl-strong" x={sx(x[marker.xi])} y={sy(series[marker.si].values[marker.xi] as number) - 12} textAnchor="middle">{marker.label}</text></g>
        )}
        {hi != null && <g>
          <line x1={sx(x[hi])} x2={sx(x[hi])} y1={m.t} y2={m.t + ph} stroke="var(--viz-ink-2)" strokeWidth={1} strokeOpacity={0.5} />
          {series.map((s) => s.values[hi] != null && <circle key={s.name} cx={sx(x[hi])} cy={sy(s.values[hi] as number)} r={5} fill={s.color} stroke="var(--viz-surface)" strokeWidth={2} />)}
        </g>}
      </svg>
      {hi != null && <Tip x={sx(x[hi])} y={m.t} width={W} title={tipTitle ? tipTitle(x[hi], hi) : xFmt(x[hi])} rows={series.map((s) => ({ label: s.name, value: s.values[hi] == null ? '—' : yFmt(s.values[hi] as number), color: s.color }))} />}
    </div>
  )
}
