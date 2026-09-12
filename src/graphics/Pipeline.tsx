import './graphics.css'

const nodes = [
  { x: 40, title: 'Trader', sub: 'registers a cargo', col: 'var(--amber)', tag: 'KYC · HK / SG entity', lines: ['salted cargo commitment', 'requests terms in CHF', 'signs nothing about the cargo'] },
  { x: 275, title: 'Attestors', sub: 'sign the documents', col: 'var(--ok)', tag: 'EIP-712 · registered roles', lines: ['inspector · terminal · carrier · bank', 'hash + signature per document', 'one cargo, one lien (registrar)'] },
  { x: 510, title: 'Protocol', sub: 'prices and issues', col: 'var(--ink)', tag: 'ETHEREUM · ERC-3643', lines: ['advance from attestations only', 'note minted to verified holders', 'waterfall enforced in code'] },
  { x: 745, title: 'ZCHF holders', sub: 'subscribe and are repaid', col: 'var(--chf)', tag: 'FRANKENCOIN · CHF', lines: ['subscribe in ZCHF at par', 'coupon over the lead rate', 'repaid from the offtaker\'s LC'] },
]

export default function Pipeline() {
  return (
    <svg className="gfx" viewBox="0 0 960 250" role="img" aria-label="Trader registers a cargo, attestors sign documents, the protocol prices and issues a note, ZCHF holders subscribe and are repaid.">
      {nodes.map((n, i) => (
        <g key={n.title}>
          {i < nodes.length - 1 && (
            <>
              <line className="pipe-line" x1={n.x + 175} y1="80" x2={nodes[i + 1].x} y2="80" stroke="var(--line-2)" strokeWidth="2" />
              <circle r="4" fill={n.col}>
                <animateMotion dur="2.2s" repeatCount="indefinite" begin={`${i * 0.4}s`} path={`M${n.x + 175} 80 L${nodes[i + 1].x} 80`} />
              </circle>
            </>
          )}
          <rect x={n.x} y="30" width="175" height="100" rx="14" fill="#0f161e" stroke="var(--line-2)" />
          <rect x={n.x} y="30" width="175" height="4" rx="2" fill={n.col} />
          <text x={n.x + 16} y="62" className="lbl-strong">{n.title}</text>
          <text x={n.x + 16} y="80" className="lbl">{n.sub}</text>
          <text x={n.x + 16} y="108" className="lbl-mono" fill="var(--faint)">{n.tag}</text>
          {n.lines.map((l, j) => (
            <text key={l} x={n.x + 4} y={165 + j * 18} className="lbl" fontSize="12.5">{l}</text>
          ))}
        </g>
      ))}
      <text x="40" y="238" className="lbl-mono" fill="var(--faint)">TRADERS CANNOT SELF-ATTEST · ATTESTORS ARE PAID PER SIGNED DOCUMENT · NO PROTOCOL TOKEN, FEES IN ZCHF</text>
    </svg>
  )
}
