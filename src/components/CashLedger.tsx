import { cashFlows } from '../lib/note'
import { DEAL } from '../deals'

/**
 * The note's cash flows as a ledger, day by day, in the place a venue would show its order book: what comes into the
 * issuer and what goes out, in francs, from subscription to redemption. Inflows are set in navy, outflows in ink, and
 * the running balance closes at nil, which is the point of a self-liquidating note. Labelled as the base case, because
 * it is one.
 */
export default function CashLedger({ leadRate }: { leadRate: number }) {
  const flows = cashFlows(leadRate)
  const n = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v)).toLocaleString('en-CH')}`
  let bal = 0
  const rows = flows.map((f) => { bal += f.value; return { ...f, bal } })
  return (
    <div className="ledger">
      <div className="ledger-head">
        <span><b>{DEAL.id}</b> cash flows · CHF</span>
        <span>day {rows[0]?.day ?? 0} → {rows[rows.length - 1]?.day ?? 0}</span>
      </div>
      <table>
        <thead><tr><th>Day</th><th>Flow</th><th className="r">CHF</th><th className="r">Balance</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="d">{r.day}</td>
              <td><b>{r.label}</b><span>{r.sub}</span></td>
              <td className={'r v' + (r.value > 0 ? ' in' : '')}>{r.value > 0 ? '+' : ''}{n(r.value)}</td>
              <td className="r b">{n(Math.abs(r.bal) < 0.5 ? 0 : r.bal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ledger-foot">Base case at today's lead rate · assumptions, not quotes</div>
      <style>{`
        .ledger{border:1px solid var(--line);background:var(--field);padding:16px 18px 14px;font-size:13px}
        .ledger-head{display:flex;justify-content:space-between;gap:12px;font-family:var(--mono);font-size:10.5px;letter-spacing:.08em;color:var(--pencil);padding-bottom:12px}
        .ledger-head b{color:var(--ink);font-weight:600}
        .ledger table{width:100%;border-collapse:collapse}
        .ledger th{font-family:var(--mono);font-size:9.5px;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:var(--faint);text-align:left;padding:0 10px 8px 0;border-bottom:1px solid var(--rule)}
        .ledger td{padding:9px 10px 9px 0;border-bottom:1px solid var(--line);vertical-align:top}
        .ledger td b{display:block;font-weight:500;color:var(--ink);font-size:13px}
        .ledger td span{display:block;color:var(--pencil);font-size:11.5px;margin-top:2px;line-height:1.4}
        .ledger .r{text-align:right;white-space:nowrap}
        .ledger .d,.ledger .v,.ledger .b{font-family:var(--mono);font-size:12px}
        .ledger .d{color:var(--pencil)}
        .ledger .v{color:var(--ink)}
        .ledger .v.in{color:var(--navy)}
        .ledger .b{color:var(--faint)}
        .ledger tr:last-child td{border-bottom:0}
        .ledger-foot{margin-top:10px;font-family:var(--mono);font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--faint)}
      `}</style>
    </div>
  )
}
