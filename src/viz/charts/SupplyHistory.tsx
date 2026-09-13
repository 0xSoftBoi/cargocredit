import { useEffect, useState } from 'react'
import Figure from '../Figure'
import { fmtCompact } from '../util'
import LineChart from '../LineChart'
import { ARCHIVE_RPC, readHistory, type HistoryPoint } from '../../lib/history'

const month = (t: number) => new Date(t).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })

/** Three small multiples, one series each, same twelve monthly block heights: total supply, system equity, ZCHF parked in savings. */
export default function SupplyHistory() {
  const [rows, setRows] = useState<HistoryPoint[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => { readHistory().then(setRows).catch((e: Error) => setErr(e.message)) }, [])

  const panels: { key: 'supply' | 'equity' | 'reserve'; title: string; sub: string }[] = [
    { key: 'supply', title: 'ZCHF total supply', sub: 'Frankencoin.totalSupply(), monthly block heights' },
    { key: 'equity', title: 'System equity', sub: 'Frankencoin.equity(), the FPS-holders’ buffer beneath every franc' },
    { key: 'reserve', title: 'Minter reserve', sub: 'Frankencoin.minterReserve(): reserves minters have posted' },
  ]
  return (
    <div className="viz-grid-3">
      {panels.map((p) => {
        const x = rows ? rows.map((r) => r.t) : [0, 1]
        const values = rows ? rows.map((r) => r[p.key]) : [null, null]
        const last = rows ? [...rows].reverse().find((r) => r[p.key] != null)?.[p.key] ?? null : null
        return (
          <Figure key={p.key} title={p.title} subtitle={p.sub}
            table={{ columns: ['Month', 'Block', 'ZCHF'], rows: rows ? rows.map((r) => [month(r.t), r.block.toLocaleString('en-CH'), r[p.key] == null ? '—' : fmtCompact(r[p.key] as number)]) : [] }}
            note={err ? `Archive read failed (${err}). The endpoint ${ARCHIVE_RPC.replace('https://', '')} is public and rate-limited; reload to retry.` : rows ? `Latest: ${last == null ? '—' : fmtCompact(last)} ZCHF. Twelve reads at 30-day block intervals from ${ARCHIVE_RPC.replace('https://', '')}; dates are estimated from block height.` : 'Reading twelve monthly block heights from mainnet…'}>
            {rows ? <LineChart x={x} series={[{ name: 'ZCHF', values, color: 'var(--viz-s1)' }]} height={180} xFmt={month} yFmt={fmtCompact} area endLabels={false} tipTitle={(t) => month(t)} /> : <div className="viz-empty">{err ? 'No data.' : 'Loading…'}</div>}
          </Figure>
        )
      })}
      <style>{`.viz-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}@media(max-width:1000px){.viz-grid-3{grid-template-columns:minmax(0,1fr)}}`}</style>
    </div>
  )
}
