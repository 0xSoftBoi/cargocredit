import { useState, type ReactNode } from 'react'
import './viz.css'

export interface LegendItem { label: string; color: string; kind?: 'line' | 'rect' }
export interface TableSpec { columns: string[]; rows: (string | number)[][]; numeric?: number[] }

/** Chart container: title, subtitle, legend (always for ≥ 2 series), chart/table toggle (the accessibility twin) and a note. */
export default function Figure({ title, subtitle, legend, table, note, children, id }: {
  title: string; subtitle?: string; legend?: LegendItem[]; table: TableSpec; note?: string; children: ReactNode; id?: string
}) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const numeric = new Set(table.numeric ?? table.columns.map((_, i) => i).filter((i) => i > 0))
  return (
    <figure className="viz viz-fig" id={id} style={{ margin: 0 }}>
      <div className="viz-head">
        <figcaption>
          <div className="viz-title">{title}</div>
          {subtitle && <div className="viz-sub">{subtitle}</div>}
        </figcaption>
        <div className="viz-toggle" role="group" aria-label="View as">
          <button type="button" aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Chart</button>
          <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}>Table</button>
        </div>
      </div>
      {view === 'chart' ? (
        <>
          {legend && legend.length >= 2 && (
            <div className="viz-legend" aria-label="Legend">
              {legend.map((l) => <span key={l.label}><i className={l.kind === 'rect' ? 'rect' : ''} style={{ background: l.color }} />{l.label}</span>)}
            </div>
          )}
          <div className="viz-body">{children}</div>
        </>
      ) : (
        <div className="viz-table-wrap">
          <table className="viz-table">
            <thead><tr>{table.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={numeric.has(j) ? 'num' : ''}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {note && <div className="viz-note">{note}</div>}
    </figure>
  )
}

/** Tooltip positioned inside the chart body; flips to the left near the right edge. */
export function Tip({ x, y, width, title, rows }: { x: number; y: number; width: number; title: string; rows: { label: string; value: string; color?: string; kind?: 'line' | 'rect' }[] }) {
  const flip = x > width * 0.62
  return (
    <div className="viz-tip" role="status" style={{ left: flip ? undefined : x + 14, right: flip ? width - x + 14 : undefined, top: Math.max(0, y - 10) }}>
      <div className="t">{title}</div>
      {rows.map((r) => <div className="r" key={r.label}>{r.color && <i className={r.kind === 'rect' ? 'rect' : ''} style={{ background: r.color }} />}<b>{r.value}</b><span>{r.label}</span></div>)}
    </div>
  )
}
