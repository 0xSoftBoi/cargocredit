/**
 * Market context with sources and dates: what the industry publishes about trade-finance default rates and private-credit
 * yields, next to our own target. Figures are the sources' figures; ours is a target, not a return.
 */
const rows: { v: string; l: string; src: string; href: string; date: string; ours?: boolean }[] = [
  { v: 'Lead + 9.50%', l: 'Target senior coupon, Cargo Note 001', src: 'Cargo Credit', href: '/investors#facts', date: 'Indicative, not a return', ours: true },
  { v: '0.02%', l: 'Exposure-weighted default rate, export letters of credit', src: 'ICC Trade Register 2024', href: 'https://www.tradefinanceglobal.com/posts/2024-icc-trade-register-report-positively-upbeat-despite-global-trade-goods-slowdown/', date: '2023 data · 22 banks · US$25.7tn' },
  { v: '0.06%', l: 'Default rate, short-term import/export loans, the highest product studied', src: 'ICC Trade Register 2024', href: 'https://www.gtreview.com/news/global/distribution-a-necessity-as-capital-charges-creep-up-icc-trade-register/', date: '2023 data' },
  { v: '10.4%', l: 'Interest income, Cliffwater Direct Lending Index (total return 9.3%)', src: 'Cliffwater CDLI', href: 'https://www.cliffwater.com/files/docs/CliffwaterPressRelease_CDLI_2025_Results.pdf', date: 'Calendar 2025' },
  { v: '2.30%', l: 'Default rate, asset-based deals; charge-off rate 0.42%', src: 'Percent track record', href: 'https://percent.com/our-track-record-of-performance', date: 'As of June 30, 2026' },
  { v: 'US$1.5tn', l: 'Global trade-finance gap; 40% in Asia-Pacific; 74% of rejected applications from SMEs and mid-caps', src: 'ADB Trade Finance Gaps, Growth and Jobs Survey', href: 'https://consensus.app/papers/details/e60f7c6dc4eb5de68ef2679ffb530483/', date: 'DiCaprio et al., 2016–2019' },
  { v: '57%', l: 'Trade-finance applications rejected in the CAREC region (includes Mongolia); almost half stop seeking finance', src: 'Kim, Lee and Tan, ADB', href: 'https://consensus.app/papers/details/636c47e8a9825e6fb31cb045847c64c8/', date: '2018 data · working paper' },
]

export default function MarketContext() {
  return (
    <div className="mkt">
      {rows.map((r) => (
        <a key={r.l} className={'mkt-row' + (r.ours ? ' ours' : '')} href={r.href} target={r.ours ? undefined : '_blank'} rel="noreferrer">
          <span className="mkt-v">{r.v}</span>
          <span className="mkt-l">{r.l}</span>
          <span className="mkt-s">{r.src}<br /><span>{r.date}</span></span>
        </a>
      ))}
      <p className="small" style={{ color: 'var(--faint)', marginTop: 14 }}>Third-party figures are quoted from the sources linked, as published on the dates shown, and describe other lenders' portfolios. They are not a forecast of this note. Past performance is no guarantee of future results.</p>
      <style>{`
        .mkt{display:grid;gap:0}
        .mkt-row{display:grid;grid-template-columns:minmax(200px,max-content) minmax(0,1fr) 220px;gap:18px;align-items:center;padding:16px 0;border-top:1px solid var(--line);transition:background .15s ease}
        .mkt-row:last-of-type{border-bottom:1px solid var(--line)}
        .mkt-row:hover{background:var(--panel)}
        .mkt-row.ours{background:var(--navy-tint)}
        .mkt-v{font-family:var(--display);font-weight:400;font-stretch:98%;letter-spacing:-.02em;font-size:clamp(24px,2.4vw,32px);line-height:1.06;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap;padding-left:14px}
        .mkt-row.ours .mkt-v{color:var(--navy)}
        .mkt-l{color:var(--ink-2);font-size:15px}
        .mkt-s{font-family:var(--mono);font-size:11.5px;letter-spacing:.04em;color:var(--muted);text-align:right;padding-right:14px;line-height:1.5}
        .mkt-s span{color:var(--faint)}
        @media(max-width:760px){.mkt-row{grid-template-columns:1fr;gap:6px}.mkt-s{text-align:left}}
      `}</style>
    </div>
  )
}
