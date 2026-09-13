import Figure, { fmtNum } from '../Figure'
import Bars from '../Bars'
import { cashFlows } from '../../lib/note'

/** Cash in and out of the note over its 90 days, base case. Diverging: inflows blue, outflows red, one zero baseline. */
export default function CashFlows({ leadRate }: { leadRate: number }) {
  const flows = cashFlows(leadRate)
  const chf = (v: number) => `${v < 0 ? '−' : ''}CHF ${fmtNum(Math.abs(v))}`
  const items = flows.map((f) => ({ label: `Day ${f.day} · ${f.label}`, value: f.value, color: f.value >= 0 ? 'var(--viz-pos)' : 'var(--viz-neg)', sub: f.sub }))
  const net = flows.reduce((n, f) => n + f.value, 0)
  return (
    <Figure title="Cash flows of Cargo Note 001" subtitle="Base case: no credit loss, no franc move, lead rate as read from mainnet. Positive is money into the SPV or the note contract."
      legend={[{ label: 'Into the note', color: 'var(--viz-pos)', kind: 'rect' }, { label: 'Out of the note', color: 'var(--viz-neg)', kind: 'rect' }]}
      table={{ columns: ['Day', 'Flow', 'Detail', 'CHF'], rows: flows.map((f) => [f.day, f.label, f.sub, chf(f.value)]), numeric: [0, 3] }}
      note={`Flows net to CHF ${fmtNum(net)} because the junior residual is paid out in full; issuer and attestor fees are paid by the borrower out of the advance and are not shown. The offtaker pays in dollars on presentation of documents; the SPV converts to ZCHF and holds to maturity.`}>
      <Bars items={items} fmt={chf} labelWidth={230} zeroLabel="0" />
    </Figure>
  )
}
