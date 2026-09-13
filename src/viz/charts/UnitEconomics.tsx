import Figure, { fmtNum } from '../Figure'
import Bars from '../Bars'
import { unitEconomics } from '../../lib/note'

/** Two bridges on the same structure: revenue lines build up, cost lines take away, the net bar closes. */
export default function UnitEconomics() {
  const usd = (v: number) => `${v < 0 ? '−' : ''}US$${fmtNum(Math.abs(v))}`
  const panel = (p: { title: string; items: { label: string; value: number }[] }) => {
    let run = 0
    const items = p.items.map((it) => { const from = run; run += it.value; return { label: it.label, value: it.value, from, color: it.value >= 0 ? 'var(--viz-pos)' : 'var(--viz-neg)', sub: it.value >= 0 ? 'revenue' : 'cost' } })
    items.push({ label: 'Net before losses', value: run, from: 0, color: 'var(--viz-s1)', sub: 'per cargo' })
    return (
      <Figure key={p.title} title={p.title} subtitle="Gross revenue to the lender, less the cost of five signatures and the paperwork."
        legend={[{ label: 'Revenue', color: 'var(--viz-pos)', kind: 'rect' }, { label: 'Cost', color: 'var(--viz-neg)', kind: 'rect' }, { label: 'Net', color: 'var(--viz-s1)', kind: 'rect' }]}
        table={{ columns: ['Line', 'US$'], rows: items.map((i) => [i.label, usd(i.value)]) }}
        note={run < 0 ? 'The first cargo runs at a loss on purpose: it buys a published record, not a return.' : 'About 2.1% of the loan per 45 days before losses; the edge disappears if cost per cargo rises above US$5k.'}>
        <Bars items={items} fmt={usd} labelWidth={170} zeroLabel="0" />
      </Figure>
    )
  }
  return <div className="viz-grid-2">{panel(unitEconomics.first)}{panel(unitEconomics.series)}</div>
}
