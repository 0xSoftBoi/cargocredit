import { Link } from 'react-router-dom'
import { BASE, deal } from '../lib/note'
import { DEAL, P } from '../deals'
import { useLeadRate } from '../lib/useLeadRate'

/** A classic deal tombstone, from the deal spec. */
export default function Tombstone({ compact = false }: { compact?: boolean }) {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const n = (v: number) => Math.round(v).toLocaleString('en-CH')
  return (
    <div className={'tomb' + (compact ? ' compact' : '')}>
      <div className="tomb-top">
        <span className="tomb-k">{DEAL.name}</span>
        <span className="tomb-k">Indicative · Private placement</span>
      </div>
      <div className="tomb-amt">CHF {n(m.total)}</div>
      <div className="tomb-sub">Senior Secured Cargo Note · {DEAL.series}</div>
      <dl className="tomb-grid">
        <div><dt>Collateral</dt><dd>{n(m.tonnes)} t {DEAL.trade.commodityShort} · {DEAL.corridor.origin} → {DEAL.corridor.destination}</dd></div>
        <div><dt>Borrower</dt><dd>{P.trader.name} ({P.trader.where})</dd></div>
        <div><dt>Tenor</dt><dd>{m.redeemDay} d expected · {m.legalFinal} d legal final</dd></div>
        <div><dt>Coupon</dt><dd>Lead rate + {BASE.spread.toFixed(2)}%</dd></div>
        <div><dt>Senior / Junior</dt><dd>CHF {n(m.senior)} / CHF {n(m.junior)}</dd></div>
        <div><dt>Repayment</dt><dd>US${n(BASE.cargoUsd)} LC → SPV → ZCHF · {m.collateralCover.toFixed(2)}× covered</dd></div>
      </dl>
      <div className="tomb-foot">
        <span>Issuer: {P.issuer.name} · {P.issuer.where}</span>
        {!compact && <Link to="/investors" className="tomb-link">Terms →</Link>}
      </div>
      <style>{`
        .tomb{background:linear-gradient(160deg,#1c1b18,#141414);border:1px solid rgba(227,199,124,.35);border-radius:var(--radius);padding:26px 28px;box-shadow:0 30px 80px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.04)}
        .tomb.compact{padding:20px 22px}
        .tomb-top{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
        .tomb-k{font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--lime)}
        .tomb-amt{font-family:var(--display);font-size:clamp(38px,4vw,52px);line-height:1;margin-top:18px;color:var(--ink);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
        .tomb-sub{margin-top:6px;color:var(--muted);font-size:13.5px;letter-spacing:.02em}
        .tomb-grid{margin:20px 0 0;padding:16px 0 0;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr 1fr;gap:12px 20px}
        .tomb-grid dt{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint);font-family:var(--mono)}
        .tomb-grid dd{margin:3px 0 0;font-size:14px;color:var(--ink-2);font-variant-numeric:tabular-nums}
        .tomb-foot{margin-top:18px;padding-top:12px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--faint)}
        .tomb-link{color:var(--lime)}
        @media(max-width:520px){.tomb-grid{grid-template-columns:1fr}}
      `}</style>
    </div>
  )
}
