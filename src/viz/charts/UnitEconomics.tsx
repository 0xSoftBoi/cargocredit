import Figure from '../Figure'
import { fmtNum } from '../util'
import Bars from '../Bars'
import { unitEconomics } from '../../lib/note'
import { useLeadRate } from '../../lib/useLeadRate'

/** Two bridges on the same structure: revenue lines build up, cost lines take away, the net bar closes. */
export default function UnitEconomics() {
  const { leadRate } = useLeadRate()
  const u = unitEconomics(leadRate)
  const usd = (v: number) => `${v < 0 ? '−' : ''}US$${fmtNum(Math.abs(v))}`
  const panel = (p: typeof u.first) => {
    let run = 0
    const items = p.items.map((it) => { const from = run; run += it.value; return { label: it.label, value: it.value, from, color: it.value >= 0 ? 'var(--viz-pos)' : 'var(--viz-neg)', sub: it.value >= 0 ? 'revenue to the note' : p.borne === 'issuer' ? 'cost, borne by the issuer' : 'cost, for the borrower’s account' } })
    items.push({ label: 'Net before losses', value: run, from: 0, color: 'var(--viz-s1)', sub: 'per cargo' })
    const sub = p.borne === 'issuer'
      ? `Revenue to the note over the ${p.m.loanDays} days the loan is out, less the transaction costs the issuer bears for the first cargo.`
      : `Revenue to the note over the ${p.m.loanDays} days the loan is out. Costs are for the borrower's account and deducted from the advance; they are shown because they are part of the borrower's all-in cost.`
    const note = run < 0
      ? `Runs at a loss on purpose: the first cargo buys a published record, not a return. The borrower still pays ${p.m.allInPa.toFixed(1)}% p.a. all-in on US$${fmtNum(p.m.loan)} for ${p.m.loanDays} days.`
      : `${(run / p.m.loan * 100).toFixed(1)}% of the peak loan per cargo, ${p.m.loanDays} days out. All-in to the borrower ${p.m.allInPa.toFixed(1)}% p.a. including its costs. The edge disappears if the five signatures and the paperwork cost more than US$5k a cargo.`
    return (
      <Figure key={p.title} title={p.title} subtitle={sub}
        legend={[{ label: 'Revenue', color: 'var(--viz-pos)', kind: 'rect' }, { label: 'Cost', color: 'var(--viz-neg)', kind: 'rect' }, { label: 'Net', color: 'var(--viz-s1)', kind: 'rect' }]}
        table={{ columns: ['Line', 'US$'], rows: items.map((i) => [i.label, usd(i.value)]) }}
        note={note}>
        <Bars items={items} fmt={usd} labelWidth={210} zeroLabel="0" />
      </Figure>
    )
  }
  return <div className="viz-grid-2">{panel(u.first)}{panel(u.series)}</div>
}
