import { Link } from 'react-router-dom'

/**
 * Programme track record in the twelve-label convention Percent publishes (percent.com/our-track-record-of-performance),
 * so the figures can be compared like for like once notes repay. Pre-launch, every value is computed from zero events.
 */
const AS_OF = '12 September 2026'

const outstanding: [string, string][] = [
  ['Amount Funded', 'USDT 0'],
  ['Cargos Funded', '0'],
  ['Outstanding WA Coupon', '—'],
  ['Outstanding WA Term', '—'],
  ['Default Rate', '—'],
]
const historical: [string, string][] = [
  ['Notes Repaid', '0'],
  ['Principal Returned', 'USDT 0'],
  ['Interest Paid', 'USDT 0'],
  ['Historical WA Coupon', '—'],
  ['Avg Cargo Size', '—'],
  ['Charge Off Rate', '—'],
]
const status: [string, string][] = [
  ['Notes Issued', '0'],
  ['Issuer Waitlist', 'Open'],
  ['KYB/KYC Onboarding', 'Not live yet'],
  ['Attestor Roles', '5'],
]

export default function TrackRecord() {
  return (
    <div className="perf">
      <div className="perf-head">
        <div>
          <div className="eyebrow muted" style={{ marginBottom: 6 }}>Track record</div>
          <h3 style={{ fontFamily: 'var(--display)', fontWeight: 400, fontSize: 26 }}>No notes have been issued. These are the figures we will publish.</h3>
        </div>
        <span className="pill amber"><span className="dot" />As of {AS_OF}</span>
      </div>
      <div className="perf-grid">
        <div>
          <div className="perf-k">Outstanding</div>
          <dl>{outstanding.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <div>
          <div className="perf-k">Historical performance</div>
          <dl>{historical.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <div>
          <div className="perf-k">Marketplace status</div>
          <dl>{status.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="hi">{v}</dd></div>)}</dl>
        </div>
      </div>
      <p className="small" style={{ color: 'var(--faint)', marginTop: 18, maxWidth: '84ch' }}>
        Labels follow the twelve Percent publishes for its own track record, so the two can be compared once the first notes repay. Every performance figure will be computed from on-chain subscription and redemption events, not from a spreadsheet; the marketplace status beside them is stated, not computed. Past performance is no guarantee of future results. <Link to="/docs/18-private-credit-conventions" style={{ textDecoration: 'underline' }}>Research notes</Link>.
      </p>
      <style>{`
        .perf{border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-2);padding:clamp(20px,3vw,32px)}
        .perf-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;flex-wrap:wrap}
        .perf-head h3{max-width:26ch}
        .perf-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px;margin-top:26px;padding-top:22px;border-top:1px solid var(--line)}
        .perf-k{font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
        .perf dl{margin:0;display:grid;gap:0}
        .perf dl div{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed var(--line)}
        .perf dt{color:var(--ink-2);font-size:14px}
        .perf dd{margin:0;font-family:var(--mono);font-size:14px;color:var(--muted);font-variant-numeric:tabular-nums}
        .perf dd.hi{color:var(--lime)}
        @media(max-width:900px){.perf-grid{grid-template-columns:1fr}}
      `}</style>
    </div>
  )
}
