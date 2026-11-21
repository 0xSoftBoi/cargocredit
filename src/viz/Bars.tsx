import { useState } from 'react'
import { Tip } from './Figure'
import { fmtCompact, ticks, useWidth } from './util'

export interface BarItem { label: string; value: number; color: string; from?: number; sub?: string }

/**
 * Horizontal bars on one zero baseline: ≤ 20px thick, 4px rounded data-end, square at the baseline, value at the tip,
 * per-bar hover. Negative bars reserve room on the left so their tip labels never touch the category column; under
 * 560px the category label moves above its bar and the axis keeps three ticks.
 */
export default function Bars({ items, fmt, labelWidth = 150, zeroLabel }: { items: BarItem[]; fmt: (v: number) => string; labelWidth?: number; zeroLabel?: string }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hi, setHi] = useState<number | null>(null)
  const compact = width < 560
  const ext = items.flatMap((it) => [it.from ?? 0, (it.from ?? 0) + it.value])
  const lo = Math.min(0, ...ext), hiV = Math.max(0, ...ext)
  const hasNeg = items.some((it) => it.value < 0)
  const tipPad = 96 // room for a tip label outside the bar end
  const row = compact ? 46 : 34, bh = 18
  const m = { l: compact ? 8 + (hasNeg ? tipPad : 0) : labelWidth + (hasNeg ? tipPad : 0), r: tipPad, t: compact ? 4 : 8, b: 24 }
  const W = width, pw = Math.max(10, W - m.l - m.r), H = m.t + items.length * row + m.b
  const xT = compact ? [lo, 0, hiV].filter((v, i, a) => a.indexOf(v) === i) : ticks(lo, hiV, 4)
  const dLo = Math.min(lo, xT[0]), dHi = Math.max(hiV, xT[xT.length - 1])
  const sx = (v: number) => m.l + ((v - dLo) / (dHi - dLo || 1)) * pw
  const tickFmt = (t: number) => (t === 0 ? zeroLabel ?? fmt(0) : compact ? (t < 0 ? '−' : '') + fmtCompact(Math.abs(t)) : fmt(t))
  const barPath = (a: number, b: number, y: number) => {
    const x0 = sx(Math.min(a, b)), x1 = sx(Math.max(a, b)), r = Math.min(4, Math.abs(x1 - x0) / 2), right = b >= a
    return right
      ? `M${x0} ${y} H${x1 - r} a${r} ${r} 0 0 1 ${r} ${r} V${y + bh - r} a${r} ${r} 0 0 1 -${r} ${r} H${x0} Z`
      : `M${x1} ${y} H${x0 + r} a${r} ${r} 0 0 0 -${r} ${r} V${y + bh - r} a${r} ${r} 0 0 0 ${r} ${r} H${x1} Z`
  }
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Bar chart">
        {xT.map((t) => <g key={t}><line x1={sx(t)} x2={sx(t)} y1={m.t} y2={m.t + items.length * row} stroke={t === 0 ? 'var(--viz-axis)' : 'var(--viz-grid)'} strokeWidth={1} /><text className="tick" x={sx(t)} y={H - 6} textAnchor={t === dLo && compact ? 'start' : t === dHi && compact ? 'end' : 'middle'}>{tickFmt(t)}</text></g>)}
        {items.map((it, i) => {
          const rowTop = m.t + i * row, y = compact ? rowTop + 22 : rowTop + (row - bh) / 2, a = it.from ?? 0, b = a + it.value, right = b >= a
          return (
            <g key={it.label} tabIndex={0} onPointerEnter={() => setHi(i)} onPointerLeave={() => setHi(null)} onFocus={() => setHi(i)} onBlur={() => setHi(null)} style={{ cursor: 'default', outline: 'none' }}>
              <rect x={0} y={rowTop} width={W} height={row} fill="transparent" />
              {compact
                ? <text className="lbl" x={8} y={rowTop + 14}>{it.label}</text>
                : <text className="lbl" x={labelWidth - 12} y={y + bh / 2 + 4} textAnchor="end">{it.label}</text>}
              <path d={barPath(a, b, y)} fill={it.color} opacity={hi == null || hi === i ? 1 : 0.55} />
              <text className="lbl-strong" x={right ? sx(b) + 8 : sx(b) - 8} y={y + bh / 2 + 4} textAnchor={right ? 'start' : 'end'}>{fmt(it.value)}</text>
            </g>
          )
        })}
      </svg>
      {hi != null && <Tip x={sx((items[hi].from ?? 0) + items[hi].value)} y={m.t + hi * row} width={W} title={items[hi].label} rows={[{ label: items[hi].sub ?? '', value: fmt(items[hi].value), color: items[hi].color, kind: 'rect' }]} />}
    </div>
  )
}
