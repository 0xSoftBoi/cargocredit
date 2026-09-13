import { useEffect, useState } from 'react'
import { fmtM } from '../lib/format'
import { readStatsLazy as readStats, type Stats } from '../lib/stats-lazy'
import { BASE, deal } from '../lib/note'
import { DEAL, P } from '../deals'

const m = deal(BASE, 1)
const n = (v: number) => Math.round(v).toLocaleString('en-CH')
const doc = (k: string) => DEAL.documents.find((d) => d.key === k)?.sample.split(' · ')[0] ?? k

const base = [
  ['SIGNED', `${P.inspector.name} · ${doc('assay')} · ${DEAL.trade.assay}`],
  ['SIGNED', `${P.terminal.name} · ${doc('receipt')}`],
  ['LIEN', 'commitment 0x22e3…8abf · registered · 90 days'],
  ['SIGNED', `${P.carrier.name} · ${doc('ebl')} · to order of the SPV`],
  ['SIGNED', `${P.bank.name} · ${doc('lc')} · USD ${n(BASE.cargoUsd)} · sight`],
  ['ADVANCE', `${DEAL.corridor.port} bonded zone · US$${n(m.loan)} drawn · CHF ${n(m.total)} note at USD/CHF ${BASE.usdchf0}`],
  ['REPAID', `${doc('lc')} paid day ${m.lcDay} · note redeemed day ${m.redeemDay}`],
  ['MARKET', `${DEAL.marker.commodity} ~US$${n(DEAL.marker.value)}/t · cargo at US$${n(BASE.salePerT)}/t`],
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
