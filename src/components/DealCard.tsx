import { Link } from 'react-router-dom'
import { BASE, deal } from '../lib/note'
import { DEAL, P } from '../deals'
import { useLeadRate } from '../lib/useLeadRate'

/**
 * Deal card in the register deal platforms use (Percent: asset class, coupon, term, amount, status; Centrifuge: senior APY,
 * junior APY, NAV), set as a ruled form. Every value is indicative and pre-launch; the funded bar reads from zero on purpose.
 */
export default function DealCard({ link = true }: { link?: boolean }) {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const funded = 0
  const pct = Math.round((funded / m.senior) * 100)
  const n = (v: number) => Math.round(v).toLocaleString('en-CH')
  const rows: [string, string][] = [
    ['Senior tranche', `CHF ${n(m.senior)} in ZCHF`],
    ['Junior (first loss)', `CHF ${n(m.junior)} · ${BASE.juniorPct}% · ${P.founder.short}`],
    ['Borrower', `${P.trader.short} · ${P.trader.where}`],
    ['Collateral', `${Math.round(m.tonnes)} t ${DEAL.trade.commodityShort.split(',')[0]} · US$${n(BASE.salePerT)}/t · LC US$${n(BASE.cargoUsd)}`],
    ['Advance / LTV', `US$${n(m.loan)} · ${Math.round(m.ltv * 100)}% · ${m.collateralCover.toFixed(2)}× covered`],
    ['Repayment', `${P.offtaker.short} LC → SPV, day ${m.lcDay}`],
    ['Minimum', `${DEAL.terms.minimumSubscription} · indicative`],
    ['Distributions', 'At redemption, in ZCHF · USD leg hedged'],
  ]
  return (
    <div className="deal">
      <div className="deal-top">
        <div>
          <div className="deal-k">{DEAL.id} · trade finance · cargo-backed · senior secured · CHF</div>
          <div className="deal-title">{DEAL.name}</div>
        </div>
        <span className="chop void">Pre-launch</span>
      </div>
      <div className="deal-hero">
        <div><div className="deal-big">Lead + {BASE.spread.toFixed(2)}%</div><div className="deal-cap">Target coupon, senior, p.a.</div></div>
        <div><div className="deal-big">{m.redeemDay} / {m.legalFinal} d</div><div className="deal-cap">Expected / legal final</div></div>
        <div><div className="deal-big">CHF {Math.round(m.total / 1000)}k</div><div className="deal-cap">Note size</div></div>
      </div>
      <dl className="deal-grid">
        {rows.map(([k, v], i) => <div key={k}><dt><i>{String(i + 1).padStart(2, '0')}</i>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <div className="deal-fund">
        <div className="deal-fund-row"><span>Funded</span><span className="mono">CHF {funded.toLocaleString('en-CH')} of {n(m.senior)} · {pct}%</span></div>
        <div className="deal-bar"><span style={{ width: `${Math.max(pct, 0)}%` }} /></div>
      </div>
      <div className="deal-foot">
        <span>Issuer: {P.issuer.name} · {P.issuer.where}</span>
        {link && <Link to="/investors#facts" className="deal-link">Note facts →</Link>}
      </div>
      <style>{`
        .deal{background:var(--field);border:1px solid var(--rule);box-shadow:var(--shadow)}
        .deal-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:18px 20px 14px;border-bottom:1px solid var(--rule)}
        .deal-k{font-family:var(--mono);font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--pencil)}
        .deal-title{font-family:var(--display);font-weight:750;font-stretch:78%;letter-spacing:-.03em;font-size:clamp(32px,3.4vw,44px);line-height:1;margin-top:8px}
        .deal-hero{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-bottom:1px solid var(--rule)}
        .deal-hero>div{padding:14px 20px;border-right:1px solid var(--line)}
        .deal-hero>div:last-child{border-right:0}
        .deal-big{font-family:var(--display);font-weight:700;font-stretch:80%;letter-spacing:-.02em;font-size:clamp(22px,2.2vw,28px);line-height:1;color:var(--chop);font-variant-numeric:tabular-nums;white-space:nowrap}
        .deal-cap{font-size:11.5px;color:var(--pencil);margin-top:6px}
        .deal-grid{margin:0;display:grid;grid-template-columns:1fr 1fr}
        .deal-grid div{padding:9px 20px 10px;border-bottom:1px solid var(--line);border-right:1px solid var(--line)}
        .deal-grid div:nth-child(2n){border-right:0}
        .deal-grid dt{display:flex;gap:8px;font-family:var(--mono);font-size:10px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--pencil)}
        .deal-grid dt i{font-style:normal;color:var(--ink)}
        .deal-grid dd{margin:3px 0 0;font-size:13.5px;color:var(--ink);font-variant-numeric:tabular-nums}
        .deal-fund{padding:14px 20px}
        .deal-fund-row{display:flex;justify-content:space-between;font-size:12.5px;color:var(--pencil);margin-bottom:8px}
        .deal-bar{height:8px;border:1px solid var(--rule);background:var(--field)}
        .deal-bar span{display:block;height:100%;min-width:2px;background:var(--chop)}
        .deal-foot{padding:11px 20px;border-top:1px solid var(--rule);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-family:var(--mono);font-size:10.5px;letter-spacing:.06em;color:var(--pencil)}
        .deal-link{color:var(--blue)}
        @media(max-width:520px){.deal-grid{grid-template-columns:1fr}.deal-grid div{border-right:0}.deal-hero{grid-template-columns:1fr 1fr}}
      `}</style>
    </div>
  )
}
