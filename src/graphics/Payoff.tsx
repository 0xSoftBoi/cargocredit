/**
 * Payoff glyphs: what each claim in the structure receives as the cargo's collections rise, drawn small, the way a
 * term sheet margin sketches an instrument. Honest diagrams, not decoration: the senior is capped at par plus coupon,
 * the junior takes nothing until the senior is whole and then most of what is left, the forward fixes the franc value
 * whatever the dollar does.
 */
export type PayoffKind = 'senior' | 'junior' | 'forward'

export default function Payoff({ kind, className = '' }: { kind: PayoffKind; className?: string }) {
  const W = 168, H = 56, b = 48, t = 10
  // x is collections (or USD/CHF for the forward), y is what this claim receives
  const lines: Record<PayoffKind, { solid: string; ghost?: string; mark?: [number, number]; xl: string; yl: string }> = {
    senior: { solid: `M8 ${b} L84 ${t} L${W - 8} ${t}`, mark: [84, t], xl: 'collections', yl: 'par + coupon' },
    junior: { solid: `M8 ${b} L84 ${b} L${W - 8} ${t + 6}`, ghost: `M84 ${b} L84 ${t}`, mark: [84, b], xl: 'collections', yl: 'residual' },
    forward: { solid: `M8 ${(b + t) / 2} L${W - 8} ${(b + t) / 2}`, ghost: `M8 ${b} L${W - 8} ${t}`, xl: 'USD / CHF', yl: 'CHF fixed' },
  }
  const l = lines[kind]
  return (
    <svg className={'payoff ' + className} viewBox={`0 0 ${W} ${H + 12}`} role="img" aria-label={`Payoff of the ${kind} claim`}>
      <line x1="8" y1={b} x2={W - 8} y2={b} stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
      <line x1="8" y1={t - 4} x2="8" y2={b} stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
      {l.ghost && <path d={l.ghost} fill="none" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.45" strokeDasharray="2 3" />}
      <path d={l.solid} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      {l.mark && <circle cx={l.mark[0]} cy={l.mark[1]} r="2.2" fill="var(--field)" stroke="currentColor" strokeWidth="1" />}
      <text x={W - 8} y={H + 8} textAnchor="end" className="payoff-l">{l.xl}</text>
      <text x="12" y={t - 1} className="payoff-l">{l.yl}</text>
    </svg>
  )
}
