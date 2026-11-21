import './graphics.css'

const nodes = [
  { x: 40, title: 'Issuer', sub: 'deploys a cargo', tag: 'ISSUERREGISTRY · KYB', lines: ['KYB-verified, approved on-chain', 'posts 200 bps first-loss cover', 'deploys AdvanceController + notes via CargoFactory'] },
  { x: 275, title: 'Attestors', sub: 'sign the documents', tag: 'EIP-712 · REGISTERED ROLES', lines: ['inspector · terminal · carrier · bank · registrar', 'hash + signature per document', 'one cargo, one lien'], hot: true },
  { x: 510, title: 'LPs', sub: 'subscribe in USDT', tag: 'LPREGISTRY · ACCREDITED / INSTITUTION', lines: ['KYC-verified, tiered access', 'senior and junior notes, USDT-denominated', 'advances drawn against attestations only'] },
  { x: 745, title: 'Redemption', sub: 'waterfall in code', tag: 'ADVANCECONTROLLER · USDT', lines: ['senior → junior → cover back, then 85/15', 'triggerRedemption → settle → claim', 'permissionless after legal final'] },
]

export default function Pipeline() {
  return (
    <svg className="gfx" viewBox="0 0 960 250" role="img" aria-label="An issuer deploys a cargo, attestors sign documents, LPs subscribe in USDT, and redemption runs through the on-chain waterfall.">
      {nodes.map((n, i) => (
        <g key={n.title}>
          {i < nodes.length - 1 && (
            <>
              <line x1={n.x + 175} y1="80" x2={nodes[i + 1].x} y2="80" stroke="#fff" strokeOpacity="0.25" strokeWidth="1" />
              <circle r="3" fill="var(--lime)">
                <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${i * 0.5}s`} path={`M${n.x + 175} 80 L${nodes[i + 1].x} 80`} />
              </circle>
            </>
          )}
          {/* isometric-ish plate */}
          <path d={`M${n.x} 40 l 175 0 l 0 84 l -175 0 z`} fill="none" stroke={n.hot ? 'var(--lime)' : '#fff'} strokeOpacity={n.hot ? 0.9 : 0.35} strokeWidth="1" />
          <path d={`M${n.x + 8} 32 l 175 0 l 0 84`} fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="1" />
          <text x={n.x + 16} y="66" className="lbl-strong" fontSize="15" fontWeight={500}>{n.title}</text>
          <text x={n.x + 16} y="86" className="lbl">{n.sub}</text>
          <text x={n.x + 16} y="110" className="lbl-mono" fill={n.hot ? 'var(--lime)' : 'var(--faint)'}>{n.tag}</text>
          {n.lines.map((l, j) => (
            <text key={l} x={n.x + 2} y={160 + j * 18} className="lbl" fontSize="12.5">{l}</text>
          ))}
        </g>
      ))}
      <text x="40" y="238" className="lbl-mono" fill="var(--faint)">ISSUERS CANNOT SELF-ATTEST · ATTESTORS ARE PAID PER SIGNED DOCUMENT · NO PROTOCOL TOKEN</text>
    </svg>
  )
}
