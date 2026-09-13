import Figure from '../Figure'
import { fmtNum } from '../util'
import Bars from '../Bars'
import { BASE, cashFlows, deal } from '../../lib/note'
import { DEAL, P } from '../../deals'

/** Cash in and out of the note, base case. Diverging: inflows blue, outflows red, one zero baseline. */
export default function CashFlows({ leadRate }: { leadRate: number }) {
  const flows = cashFlows(leadRate)
  const m = deal(BASE, leadRate)
  const chf = (v: number) => `${v < 0 ? '−' : ''}CHF ${fmtNum(Math.abs(v))}`
  const items = flows.map((f) => ({ label: `Day ${f.day} · ${f.label}`, value: f.value, color: f.value >= 0 ? 'var(--viz-pos)' : 'var(--viz-neg)', sub: f.sub }))
  return (
    <Figure title={`Cash flows of ${DEAL.name}`} subtitle={`Base case: LC pays on day ${m.lcDay}, no shortfall, dollar leg sold forward at close, lead rate as read from mainnet. Positive is money into the SPV or the note contract.`}
      legend={[{ label: 'Into the note', color: 'var(--viz-pos)', kind: 'rect' }, { label: 'Out of the note', color: 'var(--viz-neg)', kind: 'rect' }]}
      table={{ columns: ['Day', 'Flow', 'Detail', 'CHF'], rows: flows.map((f) => [f.day, f.label, f.sub, chf(f.value)]), numeric: [0, 3] }}
      note={`Flows net to zero. The LC pays US$${fmtNum(m.collections)} to the SPV; the SPV keeps US$${fmtNum(m.usdToNote)} (principal, ${m.loanDays} days of interest, the arrangement fee) and releases US$${fmtNum(m.borrowerRemainder)} to ${P.trader.name}, which is not note cash and is not shown. The forward costs CHF ${fmtNum(m.hedgeCost)} and is already inside the day-${m.lcDay} figure. The first cargo runs at a loss to the junior on purpose: ${P.founder.name} bears the US$${fmtNum(m.costsUsd)} of transaction costs and buys a published record.`}>
      <Bars items={items} fmt={chf} labelWidth={250} zeroLabel="0" />
    </Figure>
  )
}
