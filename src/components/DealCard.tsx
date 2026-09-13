import { Link } from 'react-router-dom'
import { CN001, deal } from '../lib/note'
import { useLeadRate } from '../lib/useLeadRate'

/**
 * Deal card in the register deal platforms use (Percent: asset class, coupon, term, amount, status; Centrifuge: senior APY,
 * junior APY, NAV). Every value is indicative and pre-launch; the funded bar reads from zero on purpose.
 */
export default function DealCard({ link = true }: { link?: boolean }) {
  const { leadRate } = useLeadRate()
  const m = deal(CN001, leadRate)
  const funded = 0
  const pct = Math.round((funded / m.senior) * 100)
  const chf = (v: number) => `CHF ${Math.round(v).toLocaleString('en-CH')}`
  return (
    <div className="deal">
      <div className="deal-top">
        <span className="pill amber"><span className="dot" />Pre-launch · soft-circling</span>
        <span className="deal-id">CN-001</span>
      </div>
      <div className="deal-title">Cargo Note 001</div>
      <div className="deal-sub">Trade finance · cargo-backed · senior secured · CHF</div>
      <div className="deal-hero">
        <div><div className="deal-big">Lead + {CN001.spread.toFixed(2)}%</div><div className="deal-cap">Target coupon, senior, p.a.</div></div>
        <div><div className="deal-big">{m.redeemDay} / {m.legalFinal} d</div><div className="deal-cap">Expected / legal final</div></div>
        <div><div className="deal-big">CHF {Math.round(m.total / 1000)}k</div><div className="deal-cap">Note size</div></div>
      </div>
      <dl className="deal-grid">
        <div><dt>Senior tranche</dt><dd>{chf(m.senior)} in ZCHF</dd></div>
        <div><dt>Junior (first loss)</dt><dd>{chf(m.junior)} · {CN001.juniorPct}% · founder</dd></div>
        <div><dt>Borrower</dt><dd>Interasia · Hong Kong</dd></div>
        <div><dt>Collateral</dt><dd>{Math.round(m.tonnes)} t tallow · US${CN001.salePerT.toLocaleString('en-CH')}/t · LC US${CN001.cargoUsd.toLocaleString('en-CH')}</dd></div>
        <div><dt>Advance / LTV</dt><dd>US${m.loan.toLocaleString('en-CH')} · {Math.round(m.ltv * 100)}% · {m.collateralCover.toFixed(2)}× covered</dd></div>
        <div><dt>Repayment</dt><dd>Korean offtaker LC → SPV, day {m.lcDay}</dd></div>
        <div><dt>Minimum</dt><dd>CHF 5,000 in ZCHF · indicative</dd></div>
        <div><dt>Distributions</dt><dd>At redemption, in ZCHF · USD leg hedged</dd></div>
      </dl>
      <div className="deal-fund">
        <div className="deal-fund-row"><span>Funded</span><span className="mono">CHF {funded.toLocaleString('en-CH')} of {Math.round(m.senior).toLocaleString('en-CH')} · {pct}%</span></div>
        <div className="deal-bar"><span style={{ width: `${Math.max(pct, 0)}%` }} /></div>
      </div>
      <div className="deal-foot">
        <span>Issuer: Zero 1 Labs Cargo Credit Pte. Ltd. · Singapore</span>
        {link && <Link to="/investors#facts" className="deal-link">Note facts →</Link>}
      </div>
      <style>{`
        .deal{background:linear-gradient(160deg,#1c1b18,#141414);border:1px solid rgba(227,199,124,.35);border-radius:var(--radius);padding:24px 26px;box-shadow:0 30px 80px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.04)}
        .deal-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
        .deal-id{font-family:var(--mono);font-size:12px;letter-spacing:.14em;color:var(--faint)}
        .deal-title{font-family:var(--display);font-size:clamp(30px,3.2vw,40px);line-height:1;margin-top:16px}
        .deal-sub{margin-top:6px;color:var(--muted);font-size:13.5px}
        .deal-hero{display:grid;grid-template-columns:auto auto auto;justify-content:space-between;gap:18px;margin-top:20px;padding:16px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
        .deal-big{font-family:var(--display);font-size:clamp(22px,2.2vw,28px);line-height:1;color:var(--lime);font-variant-numeric:tabular-nums;white-space:nowrap}
        .deal-cap{font-size:11.5px;color:var(--muted);margin-top:6px}
        .deal-grid{margin:16px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:10px 18px}
        .deal-grid dt{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint);font-family:var(--mono)}
        .deal-grid dd{margin:3px 0 0;font-size:13.5px;color:var(--ink-2);font-variant-numeric:tabular-nums}
        .deal-fund{margin-top:18px}
        .deal-fund-row{display:flex;justify-content:space-between;font-size:12.5px;color:var(--muted);margin-bottom:8px}
        .deal-bar{height:6px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}
        .deal-bar span{display:block;height:100%;min-width:2px;background:var(--lime);border-radius:999px}
        .deal-foot{margin-top:16px;padding-top:12px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--faint)}
        .deal-link{color:var(--lime)}
        @media(max-width:520px){.deal-grid{grid-template-columns:1fr}.deal-hero{grid-template-columns:1fr 1fr;justify-content:start}}
      `}</style>
    </div>
  )
}
