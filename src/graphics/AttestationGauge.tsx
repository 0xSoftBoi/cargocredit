import { useId, useMemo, useState } from 'react'
import { HatchDefs } from './engraved/engraving'
import './graphics.css'

const ATT = [
  { k: 'security', t: 'Registered security', d: 'Registered charge or pledge from the borrower over the cargo and the receivable, perfected in the cargo\'s jurisdiction; issuer named on the warehouse receipt and eBL' },
  { k: 'transport', t: 'Transport document', d: 'Rail consignment note, or an electronic bill of lading on an MLETR-compliant platform once the cargo is at sea' },
  { k: 'assay', t: 'Independent inspection', d: 'Survey and assay on the lot by an independent inspection firm, signed by the inspector: quantity and the parameters the buyer\'s specification names' },
  { k: 'location', t: 'Location attestation', d: 'Bonded warehouse receipt, or the carrier\'s signed eBL at sea. Signed by the warehouse operator or carrier, never the borrower' },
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

const CODES: Record<string, string> = { security: 'SEC', transport: 'TRN', assay: 'ASY', location: 'LOC', payment: 'PAY' }

/**
 * The advance, drawn as an instrument in the house register rather than a dashboard dial.
 *
 * Above: the five documents as seals. An executed one is struck — double rule, tick, set a degree off square — and a
 * withdrawn one is the same seal in a hairline, which is the identity's own rule for void. Below: a scale of contract
 * value, ruled like a draught mark. The advance is crosshatched from zero; what lies beyond it is the haircut, left in
 * light tone, because that gap is the lender's protection and deserves to be seen rather than implied. The caps at 40%
 * (rail) and 80% (bonded or afloat) are ticked on the scale so the reader sees which rule the cargo is under.
 */
function AdvanceInstrument({ present, pct, loc }: { present: Record<string, boolean>; pct: number; loc: Loc }) {
  const u = useId().replace(/:/g, '')
  const x0 = 28, x1 = 292, w = x1 - x0, at = (v: number) => x0 + (w * v) / 100
  const cap = loc === 'transit' ? 40 : loc === 'other' ? 0 : 80
  return (
    <svg viewBox="0 0 320 262" className="gfx adv" role="img" aria-label={`Advance rate ${pct} percent of contract value`}>
      <defs><HatchDefs uid={u} /></defs>

      <text x="160" y="66" textAnchor="middle" className="adv-fig">{pct}%</text>
      <text x="160" y="90" textAnchor="middle" className="adv-k">advance · of contract value</text>

      {ATT.map((a, i) => {
        const cx = 48 + i * 56, cy = 136, on = !!present[a.k]
        return (
          <g key={a.k} transform={`rotate(${on ? -1.2 : 0} ${cx} ${cy})`} className={'adv-seal' + (on ? ' on' : '')}>
            <circle cx={cx} cy={cy} r="17" fill="var(--field)" strokeWidth={on ? 1.5 : 0.6} />
            <circle cx={cx} cy={cy} r="13.5" fill="none" strokeWidth={on ? 0.7 : 0.4} strokeDasharray={on ? undefined : '1.5 2.5'} />
            {on && <path d={`M${cx - 6} ${cy} l4 4 l8 -8`} fill="none" strokeWidth="1.8" />}
            <text x={cx} y={cy + 34} textAnchor="middle" className="adv-code">{CODES[a.k]}</text>
          </g>
        )
      })}

      {/* the scale: haircut in light tone across the whole length, the advance crosshatched over it from zero */}
      <rect x={x0} y="196" width={w} height="16" fill={`url(#${u}-h1)`} stroke="none" />
      <rect className="adv-fill" x={x0} y="196" width={(w * pct) / 100} height="16" fill={`url(#${u}-x3)`} stroke="none" />
      <rect x={x0} y="196" width={w} height="16" fill="none" stroke="currentColor" strokeWidth="1" />
      {Array.from({ length: 21 }, (_, i) => i * 5).map((v) => (
        <line key={v} x1={at(v)} y1={212} x2={at(v)} y2={v % 10 ? 216 : 220} stroke="currentColor" strokeWidth={v % 10 ? 0.5 : 0.8} strokeOpacity="0.7" />
      ))}
      {[0, 40, 80, 100].map((v) => <text key={v} x={at(v)} y="232" textAnchor="middle" className="adv-num">{v}</text>)}
      {/* the cap that applies where the cargo sits, ticked above the scale */}
      {cap > 0 && <g>
        <line x1={at(cap)} y1="186" x2={at(cap)} y2="196" stroke="currentColor" strokeWidth="1" />
        <text x={at(cap)} y="182" textAnchor="middle" className="adv-num">cap {cap}</text>
      </g>}
      {pct > 0 && pct < 100 && <text x={(at(pct) + x1) / 2} y="248" textAnchor="middle" className="adv-k">haircut {100 - pct}%</text>}
      {pct === 0 && <text x="160" y="248" textAnchor="middle" className="adv-k">nothing advanced</text>}
    </svg>
  )
}

export default function AttestationGauge() {
  const [present, setPresent] = useState<Record<string, boolean>>({ security: true, transport: true, assay: true, location: true, payment: true })
  const [loc, setLoc] = useState<Loc>('zone')
  const { pct, why } = useMemo(() => advanceRate(present, loc), [present, loc])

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
              <option value="zone">Bonded zone, warehouse receipt to the issuer's order</option>
              <option value="sea">At sea under eBL to the issuer's order</option>
              <option value="transit">In transit, consignment note only</option>
              <option value="other">Plant gate, attestation only</option>
            </select>
          </label>
        </div>
      </div>
      <div className="gauge-face">
        <AdvanceInstrument present={present} pct={pct} loc={loc} />
        <p className="gauge-why">{why}</p>
        <p className="small muted">The borrower's credit does not appear anywhere in this function. That is the underwriting model, and it is the same function for every issuer on the marketplace.</p>
      </div>
      <style>{`
        .gauge-wrap{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr);gap:28px;align-items:start}
        .gauge-controls{display:grid;gap:0}
        .gauge-controls .toggle{border-radius:0;border-color:var(--line-2);background:var(--paper);padding:14px 16px}
        .gauge-controls .toggle + .toggle{margin-top:-1px}
        .gauge-controls .toggle.on{background:var(--field);border-color:var(--line-2);box-shadow:inset 3px 0 0 var(--navy)}
        .gauge-controls .toggle:not(.on) b{color:var(--pencil);text-decoration:line-through;text-decoration-thickness:1px}
        .gauge-controls .toggle:hover{border-color:var(--rule);position:relative;z-index:1}
        .gauge-controls .toggle:focus-visible{position:relative;z-index:2}
        .gauge-selects{display:grid;grid-template-columns:1fr;gap:12px;margin-top:22px}
        .gauge-face{position:sticky;top:110px;background:var(--field);border:1px solid var(--rule);border-radius:0;padding:24px}
        .gauge-why{margin:6px 0 10px;font-size:15px;min-height:3.2em;color:var(--ink-2)}
        .adv{color:var(--ink);display:block;width:100%;height:auto}
        .adv text{font-family:var(--mono);text-transform:uppercase}
        .adv .adv-fig{font-family:var(--display);text-transform:none;font-weight:400;font-stretch:99%;letter-spacing:-.025em;font-size:60px;fill:var(--ink);font-variant-numeric:tabular-nums}
        .adv .adv-k{font-size:8.5px;letter-spacing:.2em;fill:var(--pencil)}
        .adv .adv-num{font-size:8.5px;letter-spacing:.06em;fill:var(--pencil)}
        .adv .adv-code{font-size:8px;letter-spacing:.18em;fill:var(--faint)}
        .adv .adv-seal{stroke:var(--faint);transition:stroke .2s}
        .adv .adv-seal.on{stroke:var(--navy)}
        .adv .adv-seal.on .adv-code{fill:var(--navy)}
        .adv .adv-seal text{stroke:none}
        .adv .adv-fill{transition:width .45s cubic-bezier(.2,.7,.2,1)}
        @media(prefers-reduced-motion:reduce){.adv .adv-fill,.adv .adv-seal{transition:none}}
        @media(max-width:900px){.gauge-wrap{grid-template-columns:1fr}.gauge-face{position:static}}
      `}</style>
    </div>
  )
}
