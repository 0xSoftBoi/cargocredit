import { useMemo, useState } from 'react'
import './graphics.css'

const ATT = [
  { k: 'security', t: 'Registered security', d: 'Registered charge or pledge from the borrower over the cargo and the receivable, perfected in the cargo\'s jurisdiction; issuer named on the warehouse receipt and eBL' },
  { k: 'transport', t: 'Transport document', d: 'Rail consignment note, or an electronic bill of lading on an MLETR-compliant platform once the cargo is at sea' },
  { k: 'assay', t: 'Independent inspection', d: 'Survey and assay on the lot by an independent inspection firm, signed by the inspector: quantity and the parameters the buyer\'s specification names' },
  { k: 'location', t: 'Location attestation', d: 'Bonded terminal receipt, or the carrier\'s signed eBL at sea. Signed by the terminal or carrier, never the borrower' },
  { k: 'payment', t: 'Payment instrument', d: 'Offtaker letter of credit or bank guarantee payable to the issuer, confirmed by the issuing bank; duplicate-financing check clear' },
] as const

type Loc = 'zone' | 'sea' | 'transit' | 'other'

function advanceRate(present: Record<string, boolean>, loc: Loc) {
  const missing = ATT.filter((a) => !present[a.k]).map((a) => a.t)
  if (missing.length) return { pct: 0, why: `Not eligible: missing ${missing.join(', ').toLowerCase()}.` }
  const pct = loc === 'zone' || loc === 'sea' ? 80 : loc === 'transit' ? 40 : 0
  const why = loc === 'zone' ? 'All five attestations, in the bonded zone: advance up to 80%.' : loc === 'sea' ? 'At sea under an electronic bill of lading to the issuer\'s order: advance up to 80%.' : loc === 'transit' ? 'In transit under a consignment note only: carriage proven, not title. Capped at 40%.' : 'At the plant gate: attestation only, nothing advanced.'
  return { pct, why }
}

export default function AttestationGauge() {
  const [present, setPresent] = useState<Record<string, boolean>>({ security: true, transport: true, assay: true, location: true, payment: true })
  const [loc, setLoc] = useState<Loc>('zone')
  const { pct, why } = useMemo(() => advanceRate(present, loc), [present, loc])

  const R = 92, C = 2 * Math.PI * R, arc = C * 0.75
  const off = arc - (arc * pct) / 100
  const color = pct >= 80 ? 'var(--ok)' : pct > 0 ? 'var(--amber)' : 'var(--bad)'

  return (
    <div className="gauge-wrap">
      <div className="gauge-controls">
        {ATT.map((a) => (
          <button key={a.k} type="button" className={'toggle' + (present[a.k] ? ' on' : '')} onClick={() => setPresent((p) => ({ ...p, [a.k]: !p[a.k] }))} aria-pressed={present[a.k]}>
            <span className="box">{present[a.k] ? '✓' : ''}</span>
            <span style={{ display: 'grid' }}><b>{a.t}</b><span>{a.d}</span></span>
          </button>
        ))}
        <div className="gauge-selects">
          <label className="field">Where the cargo sits
            <select value={loc} onChange={(e) => setLoc(e.target.value as Loc)}>
              <option value="zone">Bonded zone, terminal receipt to the issuer's order</option>
              <option value="sea">At sea under eBL to the issuer's order</option>
              <option value="transit">In transit, consignment note only</option>
              <option value="other">Plant gate, attestation only</option>
            </select>
          </label>
        </div>
      </div>
      <div className="gauge-face">
        <svg viewBox="0 0 240 220" className="gfx" role="img" aria-label={`Advance rate ${pct} percent`}>
          <g transform="translate(120 120) rotate(135)">
            <circle r={R} fill="none" stroke="var(--line)" strokeWidth="14" strokeDasharray={`${arc} ${C}`} strokeLinecap="round" />
            <circle className="gauge-arc" r={R} fill="none" stroke={color} strokeWidth="14" strokeDasharray={`${arc} ${C}`} strokeDashoffset={off} strokeLinecap="round" />
          </g>
          <text x="120" y="118" textAnchor="middle" fontFamily="var(--serif)" fontSize="58" fill="var(--ink)">{pct}%</text>
          <text x="120" y="146" textAnchor="middle" className="lbl-mono" fill="var(--muted)">ADVANCE RATE</text>
          <text x="52" y="204" className="lbl-mono" fill="var(--faint)">0</text>
          <text x="176" y="204" className="lbl-mono" fill="var(--faint)">80</text>
        </svg>
        <p className="gauge-why" style={{ color: pct ? 'var(--ink-2)' : 'var(--bad)' }}>{why}</p>
        <p className="small muted">The borrower's credit does not appear anywhere in this function. That is the underwriting model, and it is the same function for every issuer on the marketplace.</p>
      </div>
      <style>{`
        .gauge-wrap{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr);gap:28px;align-items:start}
        .gauge-controls{display:grid;gap:10px}
        .gauge-selects{display:grid;grid-template-columns:1fr;gap:12px;margin-top:6px}
        .gauge-face{position:sticky;top:90px;background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:20px}
        .gauge-why{margin:6px 0 10px;font-size:15px;min-height:3.2em}
        @media(max-width:900px){.gauge-wrap{grid-template-columns:1fr}.gauge-face{position:static}}
      `}</style>
    </div>
  )
}
