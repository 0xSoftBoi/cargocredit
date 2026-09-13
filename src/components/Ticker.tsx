import { useEffect, useState } from 'react'
import { fmtM, readStats, type Stats } from '../lib/frankencoin'

const base = [
  ['SIGNED', 'SGS Tianjin · assay TJ-26-0912 · 99.6 t tallow · FFA 4.8% · MIU 1.1%'],
  ['SIGNED', 'Tianjin bonded tank terminal · tank receipt TJ-BT-5521'],
  ['LIEN', 'commitment 0x22e3…8abf · registered · 90 days'],
  ['SIGNED', 'carrier · eBL TJBU-88112 · to order of the SPV'],
  ['SIGNED', 'KEB Hana · LC KEB-2026-3391 · USD 100,000 · sight'],
  ['ADVANCE', 'Tianjin bonded zone · US$78,499 drawn · CHF 64,000 note at USD/CHF 0.8153'],
  ['MARKET', 'China UCO ~US$1,080/t · NE Asia biodiesel US$1,280/t Aug 2026 · cargo at US$1,000/t'],
  ['REPAID', 'LC KEB-2026-3391 paid day 33 · note redeemed day 40'],
  ['REJECTED', 'assay signed by trader key · not a registered inspector'],
  ['REJECTED', 'second lien on live commitment · already pledged'],
]

export default function Ticker() {
  const [stats, setStats] = useState<Stats | null>(null)
  useEffect(() => { readStats().then(setStats).catch(() => {}) }, [])
  const items = stats
    ? [['ZCHF SUPPLY', fmtM(stats.totalSupply)], ['LEAD RATE', stats.leadRatePct.toFixed(2) + '% p.a.'], ['FPS', stats.fpsPrice.toFixed(2) + ' ZCHF'], ...base]
    : base
  const row = [...items, ...items]
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {row.map(([k, v], i) => (
          <span key={i} className="ticker-item"><b className={k === 'REJECTED' ? 'bad' : k === 'ADVANCE' || k === 'LIEN' || k === 'REPAID' ? 'lime' : ''}>{k}</b><span>{v}</span></span>
        ))}
      </div>
      <style>{`
        .ticker{overflow:hidden;border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--bg-2);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
        .ticker-track{display:flex;gap:44px;width:max-content;padding:12px 0;animation:tick 70s linear infinite}
        .ticker:hover .ticker-track{animation-play-state:paused}
        .ticker-item{display:inline-flex;gap:12px;align-items:baseline;font-family:var(--mono);font-size:12px;color:var(--muted);white-space:nowrap}
        .ticker-item b{font-weight:500;letter-spacing:.12em;color:var(--ink-2)}
        .ticker-item b.lime{color:var(--lime)}.ticker-item b.bad{color:var(--bad)}
        @keyframes tick{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @media(prefers-reduced-motion:reduce){.ticker-track{animation:none}}
      `}</style>
    </div>
  )
}
