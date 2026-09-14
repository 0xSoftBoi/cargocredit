import { Link } from 'react-router-dom'
import { BASE, deal } from '../lib/note'
import { DEAL, P } from '../deals'
import { useLeadRate } from '../lib/useLeadRate'

/** The deal tombstone set as the first page of a document: ruled boxes, numbered corners, an INDICATIVE chop. */
export default function Tombstone({ compact = false }: { compact?: boolean }) {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const n = (v: number) => Math.round(v).toLocaleString('en-CH')
  const fields: [string, string][] = [
    ['Collateral', `${n(m.tonnes)} t ${DEAL.trade.commodityShort} · ${DEAL.corridor.origin} → ${DEAL.corridor.destination}`],
    ['Borrower', `${P.trader.name} (${P.trader.where})`],
    ['Tenor', `${m.redeemDay} d expected · ${m.legalFinal} d legal final`],
    ['Coupon', `Lead rate + ${BASE.spread.toFixed(2)}%`],
    ['Senior / junior', `CHF ${n(m.senior)} / CHF ${n(m.junior)}`],
    ['Repayment', `US$${n(BASE.cargoUsd)} LC → SPV → ZCHF · ${m.collateralCover.toFixed(2)}× covered`],
  ]
  return (
    <div className={'tomb' + (compact ? ' compact' : '')}>
      <div className="tomb-head">
        <div>
          <div className="tomb-k">{DEAL.name} · {DEAL.series}</div>
          <div className="tomb-amt">CHF {n(m.total)}</div>
          <div className="tomb-sub">Senior secured cargo note · subscribed in ZCHF</div>
        </div>
        <span className="chop">Indicative</span>
      </div>
      <dl className="tomb-grid">
        {fields.map(([k, v], i) => (
          <div key={k}><dt><i>{String(i + 1).padStart(2, '0')}</i>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <div className="tomb-foot">
        <span>Issuer: {P.issuer.name} · {P.issuer.where} · private placement</span>
        {!compact && <Link to="/investors" className="tomb-link">Terms →</Link>}
      </div>
      <style>{`
        .tomb{background:var(--field);border:1px solid var(--line-2);color:var(--ink);box-shadow:var(--shadow)}
        .tomb-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding:20px 22px 18px;border-bottom:1px solid var(--line)}
        .tomb.compact .tomb-head{padding:16px 18px 14px}
        .tomb-k{font-family:var(--mono);font-size:10px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:var(--pencil)}
        .tomb-amt{font-family:var(--display);font-weight:400;font-stretch:98%;letter-spacing:-.022em;font-size:clamp(36px,3.6vw,48px);line-height:1.04;margin-top:10px;font-variant-numeric:tabular-nums}
        .tomb-sub{margin-top:6px;color:var(--pencil);font-size:13.5px}
        .tomb-head .chop{margin-top:4px}
        .tomb-grid{margin:0;display:grid;grid-template-columns:1fr 1fr}
        .tomb-grid div{padding:12px 22px 14px;border-bottom:1px solid var(--line);border-right:1px solid var(--line)}
        .tomb-grid div:nth-child(2n){border-right:0}
        .tomb-grid div:nth-last-child(-n+2){border-bottom:0}
        .tomb.compact .tomb-grid div{padding:9px 18px 10px}
        .tomb-grid dt{display:flex;gap:8px;font-family:var(--mono);font-size:9.5px;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:var(--pencil)}
        .tomb-grid dt i{font-style:normal;color:var(--ink)}
        .tomb-grid dd{margin:4px 0 0;font-size:14px;color:var(--ink);font-variant-numeric:tabular-nums;line-height:1.4}
        .tomb-foot{padding:12px 22px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-family:var(--mono);font-size:10px;letter-spacing:.1em;color:var(--pencil)}
        .tomb-link{color:var(--navy);text-decoration:underline;text-underline-offset:3px}
        @media(max-width:520px){.tomb-grid{grid-template-columns:1fr}.tomb-grid div{border-right:0}.tomb-grid div:nth-last-child(-n+2){border-bottom:1px solid var(--line)}.tomb-grid div:last-child{border-bottom:0}}
      `}</style>
    </div>
  )
}
