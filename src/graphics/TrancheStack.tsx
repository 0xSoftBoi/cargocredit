import './graphics.css'

export default function TrancheStack() {
  const water = [
    ['1', 'Expenses (issuer-borne on CN-001)'],
    ['2', 'Senior coupon, SOFR + 7%, to redemption'],
    ['3', 'Senior principal, in USDT or USDC'],
    ['4', 'Manager fee, 0.5% from series two'],
    ['5', 'Junior principal'],
    ['6', 'Residual: 85% junior / 15% manager'],
  ]
  return (
    <svg className="gfx" viewBox="0 0 640 370" role="img" aria-label="Capital stack: USD senior notes above founder-funded junior first-loss; waterfall at maturity.">
      <g transform="translate(20 20)">
        <text x="0" y="0" className="lbl-mono" fill="var(--faint)">CAPITAL STACK · EVERY NOTE</text>
        {/* senior plate, stacked receding outlines */}
        {[2, 1, 0].map((i) => (
          <path key={i} d={`M${i * 8} ${16 - i * 8} l 260 0 l 0 150 l -260 0 z`} fill="none" stroke={i === 0 ? 'var(--coin)' : '#fff'} strokeOpacity={i === 0 ? 0.9 : 0.15} strokeWidth="1" />
        ))}
        <text x="18" y="46" className="lbl-strong" fontSize="15">Senior notes</text>
        <text x="18" y="66" className="lbl">75–80% · subscribed in USDT or USDC</text>
        <text x="18" y="84" className="lbl">ERC-3643 · KYC-verified holders only</text>
        <text x="18" y="140" fontFamily="var(--display)" fontSize="40" fill="var(--coin)">75–80%</text>
        {[1, 0].map((i) => (
          <path key={i} d={`M${i * 8} ${176 - i * 8} l 260 0 l 0 96 l -260 0 z`} fill="none" stroke={i === 0 ? 'var(--amber)' : '#fff'} strokeOpacity={i === 0 ? 0.9 : 0.15} strokeWidth="1" />
        ))}
        <text x="18" y="204" className="lbl-strong" fontSize="15">Junior first-loss</text>
        <text x="18" y="224" className="lbl">≥ 20% · founder, trader or sponsor</text>
        <text x="18" y="258" fontFamily="var(--display)" fontSize="30" fill="var(--amber)">20–25%</text>
        <text x="0" y="300" className="lbl" fontSize="12.5">Repaid from the offtaker's LC into the SPV,</text>
        <text x="0" y="318" className="lbl" fontSize="12.5">in dollars, so there is no currency to convert.</text>
        <text x="0" y="336" className="lbl" fontSize="12.5">No redemption window. Nobody is promised liquidity.</text>
      </g>
      <g transform="translate(330 20)">
        <text x="0" y="0" className="lbl-mono" fill="var(--faint)">WATERFALL AT MATURITY</text>
        {water.map(([n, t], i) => (
          <g key={n} transform={`translate(0 ${20 + i * 40})`}>
            <line x1="14" y1={i === 0 ? 14 : -18} x2="14" y2="14" stroke="#fff" strokeOpacity="0.2" />
            <circle cx="14" cy="14" r="13" fill="none" stroke={i < 3 ? 'var(--coin)' : 'var(--amber)'} strokeOpacity="0.9" />
            <text x="14" y="18" textAnchor="middle" className="mono" fontSize="12" fill="var(--ink)">{n}</text>
            <text x="38" y="18" className="lbl-strong" fontSize="14" fontWeight={500}>{t}</text>
          </g>
        ))}
        <text x="0" y="280" className="lbl" fontSize="12.5">Redeems when the LC pays (expected day 40);</text>
        <text x="0" y="298" className="lbl" fontSize="12.5">legal final day 90, one 30-day extension in</text>
        <text x="0" y="316" className="lbl" fontSize="12.5">enforcement. Loss and delay data published.</text>
      </g>
    </svg>
  )
}
