import { useState, type PointerEvent } from 'react'
import { Tip } from './Figure'
import { useWidth } from './util'

export interface Leg { name: string; from: number; to: number }
export interface Step { day: number; advance: number }
export interface Ev { day: number; label: string; who: string }

/** Corridor timeline: leg bands (de-emphasis gray), a single-series step line for the outstanding advance, event markers with rings, crosshair by day. */
export default function Timeline({ legs, steps, events, end }: { legs: Leg[]; steps: Step[]; events: Ev[]; end: number }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hd, setHd] = useState<number | null>(null)
  const m = { l: 44, r: 16, t: 10, b: 26 }, bandH = 18, gap = 6
  const W = width, pw = Math.max(10, W - m.l - m.r)
  const bandsH = legs.length * (bandH + gap), plotTop = m.t + bandsH + 18, ph = 150, H = plotTop + ph + m.b
  const sx = (d: number) => m.l + (d / end) * pw
  const sy = (p: number) => plotTop + ph - (p / 100) * ph
  const advAt = (d: number) => { let a = 0; for (const s of steps) if (s.day <= d) a = s.advance; return a }
  // step path
  let d = `M${sx(0)} ${sy(advAt(0))} `
  for (const s of steps) d += `L${sx(s.day)} ${sy(advAt(s.day - 1e-6))} L${sx(s.day)} ${sy(s.advance)} `
  d += `L${sx(end)} ${sy(advAt(end))}`
  const area = `${d} L${sx(end)} ${sy(0)} L${sx(0)} ${sy(0)} Z`
  const onMove = (e: PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; setHd(Math.max(0, Math.min(end, Math.round(((px - m.l) / pw) * end)))) }
  const legAt = (day: number) => legs.find((l) => day >= l.from && day <= l.to)?.name ?? '—'
  const evNear = hd == null ? null : events.find((e) => Math.abs(e.day - hd) <= 1)
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Corridor timeline" onPointerMove={onMove} onPointerLeave={() => setHd(null)}>
        {legs.map((l, i) => { const y = m.t + i * (bandH + gap); const w = sx(l.to) - sx(l.from); const fits = w > l.name.length * 6.8 + 16; return (
          <g key={l.name}><rect x={sx(l.from)} y={y} width={Math.max(2, w - 2)} height={bandH} rx={3} fill="var(--viz-neutral)" />
            <text className="lbl" x={fits ? sx(l.from) + 8 : sx(l.to) + 6} y={y + bandH / 2 + 4} style={{ fill: fits ? 'var(--viz-ink-2)' : 'var(--viz-muted)' }}>{l.name}</text></g>) })}
        {[0, 40, 80].map((p) => <g key={p}><line x1={m.l} x2={m.l + pw} y1={sy(p)} y2={sy(p)} stroke={p === 0 ? 'var(--viz-axis)' : 'var(--viz-grid)'} strokeWidth={1} /><text className="tick" x={m.l - 8} y={sy(p) + 4} textAnchor="end">{p}%</text></g>)}
        {[0, 15, 30, 45, 60, 75, 90].filter((t) => t <= end).map((t) => <text key={t} className="tick" x={sx(t)} y={H - 6} textAnchor="middle">day {t}</text>)}
        <path d={area} fill="var(--viz-s1)" fillOpacity={0.1} />
        <path d={d} fill="none" stroke="var(--viz-s1)" strokeWidth={2} strokeLinejoin="round" />
        {events.map((e) => <g key={e.label}><line x1={sx(e.day)} x2={sx(e.day)} y1={m.t} y2={plotTop + ph} stroke="var(--viz-grid)" strokeWidth={1} /><circle cx={sx(e.day)} cy={sy(advAt(e.day))} r={5} fill="var(--viz-s1)" stroke="var(--viz-surface)" strokeWidth={2} /></g>)}
        {hd != null && <line x1={sx(hd)} x2={sx(hd)} y1={m.t} y2={plotTop + ph} stroke="var(--viz-ink-2)" strokeWidth={1} strokeOpacity={0.5} />}
      </svg>
      {hd != null && <Tip x={sx(hd)} y={plotTop} width={W} title={`Day ${hd} · ${legAt(hd)}`} rows={[{ label: 'advance outstanding', value: `${advAt(hd)}%`, color: 'var(--viz-s1)' }, ...(evNear ? [{ label: evNear.who, value: evNear.label }] : [])]} />}
    </div>
  )
}
