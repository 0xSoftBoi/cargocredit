import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { readStats, fmtM, type Stats } from '../lib/frankencoin'
import { readHistory, type HistoryPoint } from '../lib/history'
import { BASE, SERIES, MARKET, corridorOf, deal } from '../lib/note'
import { DEAL } from '../deals'

/**
 * The instrument row: every note and every market input the notes depend on, as a row of tiles in the manner of a
 * venue's market strip. The note tiles plot the advance a note allows across its corridor, step by step; the ZCHF
 * supply tile plots twelve months of supply read from an archive node. Live values are read from mainnet on load and
 * fall back to the model's stated figures if the read fails, so a tile is never empty and never invented.
 */

type Tile = { code: string; type: string; name: string; value: string; side: string; tone?: 'live' | 'muted'; spark?: number[][]; step?: boolean; to: string; featured?: boolean }

function Spark({ pts, step }: { pts: number[][]; step?: boolean }) {
  if (pts.length < 2) return <svg className="tile-spark" viewBox="0 0 120 28" aria-hidden="true" />
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const X = (x: number) => 2 + ((x - x0) / (x1 - x0 || 1)) * 116
  const Y = (y: number) => 25 - ((y - y0) / (y1 - y0 || 1)) * 21
  const d = pts.map((p, i) => {
    if (i === 0) return `M${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`
    return step ? `H${X(p[0]).toFixed(1)} V${Y(p[1]).toFixed(1)}` : `L${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`
  }).join(' ')
  return <svg className="tile-spark" viewBox="0 0 120 28" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg>
}

export default function NoteTiles({ leadRate }: { leadRate: number }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [hist, setHist] = useState<HistoryPoint[] | null>(null)
  useEffect(() => {
    readStats().then(setStats).catch(() => {})
    readHistory(12).then(setHist).catch(() => {})
  }, [])

  const m = deal(BASE, leadRate), s = deal(SERIES, leadRate)
  const c = corridorOf(DEAL)
  // the borrowing base across the corridor: nil at the gate, the advance steps as documents are executed, nil again at repayment
  const path = [[0, 0], ...c.steps.map((x) => [x.day, x.advance]), [m.lcDay, 0], [m.redeemDay, 0]]
  const supply = (hist ?? []).filter((h) => h.supply != null).map((h) => [h.t, h.supply as number])
  const sup12 = supply.length > 1 ? ((supply[supply.length - 1][1] / supply[0][1] - 1) * 100) : null

  const tiles: Tile[] = [
    { code: DEAL.id, type: 'Note', name: DEAL.name, value: `${m.coupon.toFixed(2)}%`, side: 'pre-launch', spark: path, step: true, to: '/investors', featured: true },
    { code: 'S1', type: 'Programme', name: 'Series one · 002–005', value: `≈ CHF ${fmtM(s.total)}`, side: 'planned', tone: 'muted', spark: path, step: true, to: '/specs' },
    { code: 'ZCHF', type: 'Lead rate', name: 'Frankencoin savings', value: `${(stats?.leadRatePct ?? leadRate).toFixed(2)}%`, side: stats ? 'live' : 'stated', tone: stats ? 'live' : undefined, to: '/frankencoin' },
    { code: 'ZCHF', type: 'Supply', name: 'Frankencoin in issue', value: stats ? fmtM(stats.totalSupply) : '—', side: sup12 != null ? `${sup12 >= 0 ? '+' : ''}${sup12.toFixed(1)}% 12m` : stats ? 'live' : 'reading', tone: stats ? 'live' : undefined, spark: supply, to: '/frankencoin' },
    { code: 'FPS', type: 'Pool share', name: 'Frankencoin equity', value: stats ? stats.fpsPrice.toFixed(2) : '—', side: stats ? 'ZCHF · live' : 'reading', tone: stats ? 'live' : undefined, to: '/frankencoin' },
    { code: 'USD/CHF', type: 'Reference', name: 'ECB reference rate', value: BASE.usdchf0.toFixed(4), side: MARKET.usdchf.asOf, to: '/specs#terms' },
  ]

  return (
    <div className="tiles" role="list">
      {tiles.map((t) => (
        <Link key={t.code + t.type} to={t.to} className={'tile' + (t.featured ? ' on' : '')} role="listitem">
          <span className="tile-top"><b>{t.code}</b><i>{t.type}</i></span>
          <span className="tile-name">{t.name}</span>
          {t.spark ? <Spark pts={t.spark} step={t.step} /> : <span className="tile-spark-gap" />}
          <span className="tile-bot"><b>{t.value}</b><i className={t.tone ?? ''}>{t.side}</i></span>
        </Link>
      ))}
      <style>{`
        .tiles{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
        .tile{display:grid;gap:4px;padding:11px 12px 10px;border:1px solid var(--line);background:var(--field);color:var(--ink);transition:border-color .15s ease}
        .tile:hover{border-color:var(--line-2)}
        .tile.on{border-color:var(--rule)}
        .tile-top{display:flex;justify-content:space-between;gap:6px;font-family:var(--mono);font-size:10px;letter-spacing:.06em}
        .tile-top b{font-weight:600}
        .tile-top i{font-style:normal;font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--faint)}
        .tile-name{font-size:11.5px;color:var(--pencil);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .tile-spark{display:block;width:100%;height:28px;color:var(--navy);margin:2px 0}
        .tile-spark-gap{height:32px}
        .tile-bot{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-family:var(--mono)}
        .tile-bot b{font-size:13px;font-weight:500}
        .tile-bot i{font-style:normal;font-size:10px;color:var(--pencil);white-space:nowrap}
        .tile-bot i.live{color:var(--navy)}
        .tile-bot i.muted{color:var(--faint)}
        @media(max-width:1080px){.tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
        @media(max-width:560px){.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
      `}</style>
    </div>
  )
}
