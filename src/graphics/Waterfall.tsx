import './graphics.css'
import { SERIES, unitEconomics } from '../lib/note'
import { DEAL } from '../deals'
import { useLeadRate } from '../lib/useLeadRate'

/** One cargo at series scale: gross revenue to the note → net before losses, from the deal model. Assumptions, not quotes. */
export default function Waterfall() {
  const { leadRate } = useLeadRate()
  const { series: s } = unitEconomics(leadRate)
  const k = (v: number) => v / 1000
  const c = DEAL.costs
  const steps = [
    { l: 'Interest', v: k(s.m.interest), t: 'add', d: `${s.m.draws.map((d) => `$${k(d.amount).toFixed(0)}k × ${d.chargedDays} d`).join(' + ')} at ${SERIES.rate}%` },
    { l: 'Arrangement fee', v: k(s.m.fee), t: 'add', d: `${SERIES.feePct}% of contract value, once` },
    { l: 'Attestation cost', v: -k(c.attestation.usd), t: 'sub', d: 'inspector, terminal, carrier and bank signing fees' },
    { l: 'Legal, registry, filing', v: -k(c.legal.usd), t: 'sub', d: 'HK charge filing, docs, MonetaGo check' },
    { l: 'Servicing + monitoring', v: -k(c.servicing.usd), t: 'sub', d: '' },
    { l: 'Net before losses', v: k(s.net), t: 'total', d: `≈ ${(s.net / s.m.loan * 100).toFixed(1)}% of the peak loan, ${s.m.loanDays} days out` },
  ]
  const max = Math.max(36, Math.ceil(k(s.m.interest + s.m.fee) / 5) * 5), W = 620, left = 210, barW = W - left - 90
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
      <text x="0" y="292" className="lbl-mono" fill="var(--faint)" fontSize="10">US${(SERIES.cargoUsd / 1e6).toFixed(1)}m CARGO · {SERIES.advanceCap}% ADVANCE · ACT/360 · LC PAYS DAY {s.m.lcDay} · EDGE: COSTS UNDER US$5k A CARGO</text>
    </svg>
  )
}
