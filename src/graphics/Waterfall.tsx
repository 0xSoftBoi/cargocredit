import './graphics.css'

/** The redemption waterfall, in the order AdvanceController pays it. Schematic of priority, not of amounts. */
const steps = [
  { n: '1', l: 'Issuer first-loss cover · 200 bps', d: 'Posted by the issuer at creation; absorbs the first losses on the cargo.', col: 'var(--amber)' },
  { n: '2', l: 'Junior notes', d: 'Absorb losses after the cover is exhausted.', col: 'var(--bad)' },
  { n: '3', l: 'Senior notes', d: 'Paid after the junior; interest before principal, the securitisation convention.', col: 'var(--ok)' },
  { n: '4', l: 'Residual · 85 / 15', d: 'Whatever remains: 85% to the junior holders, 15% to the manager as carry.', col: 'var(--ink)' },
]

export default function Waterfall() {
  const W = 620, left = 64, bandW = W - left - 24
  const bh = 56, gap = 34, top = 18
  return (
    <svg className="gfx" viewBox={`0 0 ${W} ${top * 2 + steps.length * bh + (steps.length - 1) * gap + 44}`} role="img" aria-label="Redemption waterfall: issuer first-loss cover, then junior notes, then senior notes, then the 85/15 residual.">
      {steps.map((s, i) => {
        const y = top + i * (bh + gap)
        return (
          <g key={s.n}>
            <text x={left - 28} y={y + 35} textAnchor="middle" className="mono" fontSize="17" fontWeight={700} fill={s.col}>{s.n}</text>
            <rect x={left} y={y} width={bandW} height={bh} rx="6" fill="none" stroke={s.col} strokeOpacity="0.85" strokeWidth="1.2" />
            <rect x={left} y={y} width={i === 0 ? 8 : 0} height={bh} rx="4" fill={s.col} opacity="0.9" />
            <text x={left + 18} y={y + 24} className="lbl-strong" fontSize="14" fontWeight={600}>{s.l}</text>
            <text x={left + 18} y={y + 43} className="lbl" fontSize="12">{s.d}</text>
            {i < steps.length - 1 && (
              <g>
                <line x1={left + 28} y1={y + bh} x2={left + 28} y2={y + bh + gap} stroke="var(--line-2)" strokeWidth="1.5" />
                <path d={`M${left + 23} ${y + bh + gap - 7} L${left + 28} ${y + bh + gap} L${left + 33} ${y + bh + gap - 7}`} fill="none" stroke="var(--line-2)" strokeWidth="1.5" />
              </g>
            )}
          </g>
        )
      })}
      <text x={left} y={top + steps.length * (bh + gap) + 24} className="lbl-mono" fill="var(--faint)" fontSize="10">SETTLEMENT IN USDT · ENFORCED ON-CHAIN BY ADVANCECONTROLLER · TRIGGERREDEMPTION → SETTLE → CLAIM</text>
    </svg>
  )
}
