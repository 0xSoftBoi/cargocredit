import { useEffect, useState } from 'react'
import Figure from '../Figure'
import { fmtCompact } from '../util'
import LineChart from '../LineChart'
import { ARCHIVE_RPC, readHistory, type HistoryPoint } from '../../lib/history'

const month = (t: number) => new Date(t).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })

/** Two small multiples, one per coin, same twelve monthly block heights: USDT and USDC total supply on Ethereum. */
export default function SupplyHistory() {
  const [rows, setRows] = useState<HistoryPoint[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => { readHistory().then(setRows).catch((e: Error) => setErr(e.message)) }, [])

  const panels: { key: 'usdt' | 'usdc'; title: string; sub: string; color: string }[] = [
    { key: 'usdt', title: 'USDT on Ethereum', sub: 'TetherToken.totalSupply(), monthly block heights', color: 'var(--viz-s1)' },
    { key: 'usdc', title: 'USDC on Ethereum', sub: 'FiatTokenV2.totalSupply(), monthly block heights', color: 'var(--viz-s2)' },
  ]
  return (
    <div className="viz-grid-2">
      {panels.map((p) => {
        const x = rows ? rows.map((r) => r.t) : [0, 1]
        const values = rows ? rows.map((r) => r[p.key]) : [null, null]
        const last = rows ? [...rows].reverse().find((r) => r[p.key] != null)?.[p.key] ?? null : null
        const unit = p.key.toUpperCase()
        return (
          <Figure key={p.key} title={p.title} subtitle={p.sub}
            table={{ columns: ['Month', 'Block', unit], rows: rows ? rows.map((r) => [month(r.t), r.block.toLocaleString('en-US'), r[p.key] == null ? '—' : fmtCompact(r[p.key] as number)]) : [] }}
            note={err ? `Archive read failed (${err}). The endpoint ${ARCHIVE_RPC.replace('https://', '')} is public and rate-limited; reload to retry.` : rows ? `Latest: ${last == null ? '—' : fmtCompact(last)} ${unit}. Twelve reads at 30-day block intervals from ${ARCHIVE_RPC.replace('https://', '')}; dates are estimated from block height.` : 'Reading twelve monthly block heights from mainnet…'}>
            {rows ? <LineChart x={x} series={[{ name: unit, values, color: p.color }]} height={180} xFmt={month} yFmt={fmtCompact} area endLabels={false} tipTitle={(t) => month(t)} /> : <div className="viz-empty">{err ? 'No data.' : 'Loading…'}</div>}
          </Figure>
        )
      })}
      <style>{`.viz-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}@media(max-width:900px){.viz-grid-2{grid-template-columns:minmax(0,1fr)}}`}</style>
    </div>
  )
}
