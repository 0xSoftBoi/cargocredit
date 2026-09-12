import './graphics.css'

/**
 * A biofuel cargo moving Ulaanbaatar → Tianjin → Busan, and the chain of independently signed documents that
 * follows it. Each document is hashed and signed by the party that issued it, never by the trader.
 */
export default function HeroChain() {
  const docs = [
    { x: 80, t: 'SMGS note', by: 'carrier', ev: 'ok' },
    { x: 220, t: 'warehouse rcpt', by: 'terminal', ev: 'ok' },
    { x: 360, t: 'assay', by: 'SGS', ev: 'ok' },
    { x: 500, t: 'lien check', by: 'registrar', ev: 'hold' },
    { x: 640, t: 'eBL', by: 'carrier', ev: 'ok' },
    { x: 780, t: 'LC', by: 'bank', ev: 'ok' },
  ]
  const col = (e: string) => (e === 'ok' ? 'var(--ok)' : e === 'hold' ? 'var(--amber)' : 'var(--bad)')
  return (
    <svg className="gfx" viewBox="0 0 900 440" role="img" aria-label="A biofuel cargo moves from Ulaanbaatar to Busan; a chain of independently signed documents follows it: consignment note, warehouse receipt, assay, lien check, electronic bill of lading, letter of credit.">
      <defs>
        <radialGradient id="hc-glow">
          <stop offset="0" stopColor="#3ddc97" stopOpacity="0.3" />
          <stop offset="1" stopColor="#3ddc97" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="450" cy="150" rx="330" ry="90" fill="url(#hc-glow)" />

      {/* route line */}
      <path d="M80 150 L 320 150 L 560 150" stroke="var(--line-2)" strokeWidth="2" />
      <path className="hero-rail" d="M80 150 L 560 150" stroke="rgba(61,220,151,0.35)" strokeWidth="1" fill="none" />
      <path d="M560 150 C 640 150, 700 120, 840 120" stroke="var(--amber)" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="6 5" fill="none" />
      {[['Ulaanbaatar', 80, 'plant gate'], ['Zamyn-Üüd', 320, 'border'], ['Tianjin', 560, 'bonded port'], ['Busan', 840, 'offtaker']].map(([n, x, s]) => (
        <g key={n as string}>
          <circle cx={x as number} cy={n === 'Busan' ? 120 : 150} r="6" fill="var(--bg)" stroke={n === 'Busan' ? 'var(--chf)' : n === 'Ulaanbaatar' ? 'var(--ok)' : 'var(--amber)'} strokeWidth="2" />
          <text x={x as number} y={(n === 'Busan' ? 120 : 150) - 16} textAnchor="middle" className="lbl-strong" fontSize="12">{n as string}</text>
          <text x={x as number} y={(n === 'Busan' ? 120 : 150) + 24} textAnchor="middle" className="lbl-mono" fontSize="10" fill="var(--faint)">{(s as string).toUpperCase()}</text>
        </g>
      ))}
      {/* cargo token moving */}
      <g>
        <rect width="70" height="26" rx="6" fill="#0f161e" stroke="var(--ok)" strokeWidth="1.5">
          <animateMotion dur="9s" repeatCount="indefinite" path="M45 137 L 525 137 C 605 137, 665 107, 770 107" />
        </rect>
        <text fontSize="10" className="mono" fill="var(--ok)" textAnchor="middle" dominantBaseline="middle">
          <animateMotion dur="9s" repeatCount="indefinite" path="M80 150 L 560 150 C 640 150, 700 120, 805 120" />
          74.5 t biofuel
        </text>
      </g>

      {/* chain */}
      {docs.map((b, i) => (
        <g key={b.t}>
          {i > 0 && (
            <line className="hero-link" x1={docs[i - 1].x + 30} y1="300" x2={b.x - 30} y2="300"
              stroke={b.ev === 'hold' ? 'var(--amber)' : 'var(--ok)'} strokeWidth="2" strokeDasharray={b.ev === 'hold' ? '4 5' : '60'} style={{ animationDelay: `${0.25 + i * 0.35}s` }} />
          )}
          <g className="hero-block" style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
            <rect x={b.x - 30} y="270" width="60" height="60" rx="12" fill="#0f161e" stroke={col(b.ev)} strokeWidth="1.5" />
            <path d={`M${b.x - 10} 279 h12 l7 7 v16 h-19 z`} fill="none" stroke={col(b.ev)} strokeWidth="1.2" />
            <path d={`M${b.x - 5} 292 h9 M${b.x - 5} 297 h9`} stroke={col(b.ev)} strokeWidth="1.2" />
            <text x={b.x} y="320" textAnchor="middle" className="mono" fill="var(--ink-2)" fontSize="9">{b.t}</text>
          </g>
          <text x={b.x} y="352" textAnchor="middle" className="lbl-mono hero-caption" style={{ animationDelay: `${0.5 + i * 0.35}s` }} fill="var(--faint)">
            {b.ev === 'hold' ? 'not pledged ✓' : `signed · ${b.by}`}
          </text>
        </g>
      ))}
      <text x="42" y="304" textAnchor="end" className="lbl-mono" fill="var(--faint)">0x…</text>
      <g transform="translate(830 270)">
        <rect x="0" y="0" width="60" height="60" rx="12" fill="none" stroke="var(--chf)" strokeDasharray="4 4" />
        <text x="30" y="28" textAnchor="middle" className="mono" fill="var(--chf)" fontSize="10">note</text>
        <text x="30" y="42" textAnchor="middle" className="mono" fill="var(--chf)" fontSize="10">CHF</text>
      </g>
      <text x="80" y="410" className="lbl" fill="var(--muted)">docHash = keccak256(document) · attestation = EIP-712 signature by the issuing party · the trader signs nothing</text>
    </svg>
  )
}
