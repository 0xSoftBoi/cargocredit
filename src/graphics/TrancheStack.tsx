import './graphics.css'

export default function TrancheStack() {
  const water = [
    ['1', 'Costs and fees'],
    ['2', 'Senior principal, in ZCHF'],
    ['3', 'Senior coupon, 10–11% p.a.'],
    ['4', 'Junior principal'],
    ['5', 'Residual: 85% junior / 15% manager'],
  ]
  return (
    <svg className="gfx" viewBox="0 0 640 370" role="img" aria-label="Series one capital stack: CHF senior notes above founder-funded junior first-loss; waterfall at maturity.">
      <g transform="translate(20 20)">
        <text x="0" y="0" className="lbl-mono" fill="var(--faint)">CAPITAL STACK · SERIES ONE</text>
        <rect x="0" y="16" width="260" height="150" rx="12" fill="rgba(255,77,109,0.10)" stroke="var(--chf)" />
        <text x="18" y="46" className="lbl-strong" fontSize="15">Senior secured notes</text>
        <text x="18" y="66" className="lbl">CHF 2–3m · 90 days · subscribed in ZCHF</text>
        <text x="18" y="84" className="lbl">ERC-3643 · KYC-verified holders only</text>
        <text x="18" y="140" fontFamily="var(--serif)" fontSize="40" fill="var(--chf)">75–80%</text>
        <rect x="0" y="176" width="260" height="96" rx="12" fill="rgba(242,184,75,0.12)" stroke="var(--amber)" />
        <text x="18" y="204" className="lbl-strong" fontSize="15">Junior first-loss</text>
        <text x="18" y="224" className="lbl">CHF 0.5–0.75m · founder-funded</text>
        <text x="18" y="258" fontFamily="var(--serif)" fontSize="30" fill="var(--amber)">20–25%</text>
        <text x="0" y="300" className="lbl" fontSize="12.5">Repaid from the Korean offtaker's LC into</text>
        <text x="0" y="318" className="lbl" fontSize="12.5">the SPV, converted to ZCHF. No redemption</text>
        <text x="0" y="336" className="lbl" fontSize="12.5">window. Nobody is promised liquidity.</text>
      </g>
      <g transform="translate(330 20)">
        <text x="0" y="0" className="lbl-mono" fill="var(--faint)">WATERFALL AT MATURITY</text>
        {water.map(([n, t], i) => (
          <g key={n} transform={`translate(0 ${20 + i * 46})`}>
            <line x1="14" y1={i === 0 ? 14 : -18} x2="14" y2="14" stroke="var(--line-2)" />
            <circle cx="14" cy="14" r="13" fill="#1b1b1b" stroke={i < 3 ? 'var(--chf)' : 'var(--amber)'} />
            <text x="14" y="18" textAnchor="middle" className="mono" fontSize="12" fill="var(--ink)">{n}</text>
            <text x="38" y="18" className="lbl-strong" fontSize="14" fontWeight={500}>{t}</text>
          </g>
        ))}
        <text x="0" y="280" className="lbl" fontSize="12.5">One 30-day extension if a cargo is in</text>
        <text x="0" y="298" className="lbl" fontSize="12.5">enforcement, disclosed on-chain. Loss, delay</text>
        <text x="0" y="316" className="lbl" fontSize="12.5">and FX data published at series close.</text>
      </g>
    </svg>
  )
}
