import './graphics.css'

/** One cargo at series scale (US$2m): US$34.7k gross → US$29.7k net before losses. Assumptions, not quotes. */
const steps = [
  { l: 'Gross interest', v: 24.2, t: 'add', d: '$1.4m × 14% × 45/365' },
  { l: 'Origination fee', v: 10.5, t: 'add', d: '0.75% of cargo value' },
  { l: 'Attestation cost', v: -2.5, t: 'sub', d: 'SGS assay + attestor signing fees' },
  { l: 'Legal, registry, filing', v: -1.5, t: 'sub', d: 'HK charge filing, docs, MonetaGo check' },
  { l: 'Servicing + monitoring', v: -1.0, t: 'sub', d: '' },
  { l: 'Net before losses', v: 29.7, t: 'total', d: '≈ 2.1% of loan per 45 days' },
]

export default function Waterfall() {
  const max = 36, W = 620, left = 210, barW = W - left - 90
  const x = (v: number) => left + (v / max) * barW
  let run = 0
  return (
    <svg className="gfx" viewBox={`0 0 ${W} 300`} role="img" aria-label="Waterfall of one-cargo unit economics from gross revenue to net before losses.">
      {steps.map((s, i) => {
        const y = 16 + i * 44
        let x0: number, x1: number
        if (s.t === 'total') { x0 = x(0); x1 = x(s.v) } else { x0 = x(run); run += s.v; x1 = x(run) }
        const a = Math.min(x0, x1), w = Math.abs(x1 - x0)
        const col = s.t === 'add' ? 'var(--lime)' : s.t === 'sub' ? 'var(--bad)' : 'var(--ink)'
        return (
          <g key={s.l}>
            <text x="0" y={y + 18} className="lbl-strong" fontSize="13" fontWeight={s.t === 'total' ? 700 : 500}>{s.l}</text>
            {s.d && <text x="0" y={y + 33} className="lbl" fontSize="11">{s.d}</text>}
            <rect className="wf-bar" x={a} y={y + 4} width={w} height="24" rx="3" fill={s.t === 'total' ? col : 'none'} stroke={col} strokeOpacity="0.9" strokeWidth="1" opacity={s.t === 'total' ? 0.95 : 1} />
            {i > 0 && i < steps.length - 1 && <line x1={x0} y1={y - 14} x2={x0} y2={y + 4} stroke="var(--line-2)" strokeDasharray="2 3" />}
            <text x={Math.max(x0, x1) + 8} y={y + 21} className="mono" fill={col} fontSize="12.5">{s.v > 0 ? '+' : ''}{s.v.toFixed(1)}k</text>
          </g>
        )
      })}
      <text x="0" y="292" className="lbl-mono" fill="var(--faint)" fontSize="10">US$2.0m CARGO · 70% BLENDED ADVANCE · 45 DAYS · EDGE: COST PER CARGO UNDER US$5k</text>
    </svg>
  )
}
