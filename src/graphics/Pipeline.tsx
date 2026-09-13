import './graphics.css'

const nodes = [
  { x: 40, title: 'Borrower', sub: 'registers a cargo', tag: 'KYC · HK / SG ENTITY', lines: ['salted cargo commitment', 'requests terms in CHF', 'attests to nothing itself'] },
  { x: 275, title: 'Attestors', sub: 'execute the documents', tag: 'EIP-712 · REGISTERED ROLES', lines: ['inspector · terminal · carrier · bank', 'hash and signature per document', 'one cargo, one lien (registrar)'], hot: true },
  { x: 510, title: 'Protocol', sub: 'prices and issues', tag: 'ETHEREUM · ERC-3643', lines: ['advance from attestations alone', 'note issued to verified holders', 'waterfall enforced in code'] },
  { x: 745, title: 'ZCHF holders', sub: 'subscribe and are redeemed', tag: 'FRANKENCOIN · CHF', lines: ['subscribe in ZCHF at par', 'coupon over the lead rate', 'redeemed out of the LC'] },
]

export default function Pipeline() {
  return (
    <svg className="gfx" viewBox="0 0 960 250" role="img" aria-label="Trader registers a cargo, attestors sign documents, the protocol prices and issues a note, ZCHF holders subscribe and are repaid.">
      {nodes.map((n, i) => (
        <g key={n.title}>
          {i < nodes.length - 1 && (
            <>
              <line x1={n.x + 175} y1="80" x2={nodes[i + 1].x} y2="80" stroke="var(--art-stroke)" strokeOpacity="0.25" strokeWidth="1" />
              <circle r="3" fill="var(--lime)">
                <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${i * 0.5}s`} path={`M${n.x + 175} 80 L${nodes[i + 1].x} 80`} />
              </circle>
            </>
          )}
          {/* isometric-ish plate */}
          <path d={`M${n.x} 40 l 175 0 l 0 84 l -175 0 z`} fill="none" stroke={n.hot ? 'var(--lime)' : 'var(--art-stroke)'} strokeOpacity={n.hot ? 0.9 : 0.35} strokeWidth="1" />
          <path d={`M${n.x + 8} 32 l 175 0 l 0 84`} fill="none" stroke="var(--art-stroke)" strokeOpacity="0.12" strokeWidth="1" />
          <text x={n.x + 16} y="66" className="lbl-strong" fontSize="15" fontWeight={500}>{n.title}</text>
          <text x={n.x + 16} y="86" className="lbl">{n.sub}</text>
          <text x={n.x + 16} y="110" className="lbl-mono" fill={n.hot ? 'var(--lime)' : 'var(--faint)'}>{n.tag}</text>
          {n.lines.map((l, j) => (
            <text key={l} x={n.x + 2} y={160 + j * 18} className="lbl" fontSize="12.5">{l}</text>
          ))}
        </g>
      ))}
      <text x="40" y="238" className="lbl-mono" fill="var(--faint)">THE BORROWER CANNOT SELF-ATTEST · ATTESTORS REMUNERATED PER EXECUTED DOCUMENT · NO PROTOCOL TOKEN, FEES IN ZCHF</text>
    </svg>
  )
}
