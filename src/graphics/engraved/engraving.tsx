import { useId, type CSSProperties, type ReactNode } from 'react'
import './engraved.css'

/**
 * Engraving primitives. Everything a security printer used to put on a bond certificate, drawn parametrically:
 * guilloché rosettes and bands, copperplate hatching at four tones, a seal ring with text on a circle, a watermark.
 *
 * Nothing here is a bitmap and nothing depends on a library. Strokes are hairlines (0.4–0.9 px) at low opacity, as on
 * an intaglio plate, so the effect reads as texture at a distance and as line work up close.
 */

/* ------------------------------------------------------------------ guilloché */

/**
 * A guilloché rosette: a closed curve whose radius is modulated by a sinusoid.
 *   r(θ) = R + a·sin(kθ + φ)
 * Layering five or six of these at slightly different k and φ produces the interference the engraver was after.
 * k should be an integer (the petal count); non-integer k leaves the curve open, which looks like a mistake.
 */
export function rosettePath(cx: number, cy: number, R: number, a: number, k: number, phase = 0, steps = 720): string {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const r = R + a * Math.sin(k * t + phase)
    const x = cx + r * Math.cos(t), y = cy + r * Math.sin(t)
    d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)
  }
  return d + 'Z'
}

/**
 * A guilloché band: a sine wave run along a straight edge. Two or three at opposing phase braid into the ribbon that
 * runs round the edge of a share certificate.
 */
export function bandPath(x0: number, x1: number, y: number, amp: number, freq: number, phase = 0, steps = 240): string {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = x0 + (x1 - x0) * t
    const yy = y + amp * Math.sin(t * freq * Math.PI * 2 + phase)
    d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + yy.toFixed(2)
  }
  return d
}

/** A layered rosette. Used as a corner ornament, a watermark and the medallion behind the note's denomination. */
export function Rosette({ size = 120, R = 40, a = 12, petals = 11, layers = 6, opacity = 0.55, className = '' }: {
  size?: number; R?: number; a?: number; petals?: number; layers?: number; opacity?: number; className?: string
}) {
  const c = size / 2
  return (
    <svg className={'eng-rosette ' + className} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity={opacity}>
        {Array.from({ length: layers }, (_, i) => (
          <path key={i} d={rosettePath(c, c, R - i * (R * 0.055), a * (1 - i * 0.06), petals, (i * Math.PI) / (petals * 0.9))} />
        ))}
        {Array.from({ length: Math.round(layers / 2) }, (_, i) => (
          <path key={'i' + i} d={rosettePath(c, c, R * 0.42 - i * 3, a * 0.34, Math.max(5, petals - 4), (i * Math.PI) / 5)} />
        ))}
        <circle cx={c} cy={c} r={R * 0.14} strokeOpacity={opacity * 1.3} />
      </g>
    </svg>
  )
}

/**
 * The certificate frame: a braided guilloché band on each edge with a rosette at each corner. The bands are drawn in
 * their own SVGs so that stretching one to the width of the card only changes the apparent frequency of the wave,
 * which is what happens on a real plate when the rose engine is geared differently. The corners never stretch.
 */
export function GuillocheFrame({ corner = 30, band = 13 }: { corner?: number; band?: number }) {
  const h = (flip = false) => (
    <svg className="eng-band" viewBox={`0 0 400 ${band}`} preserveAspectRatio="none" aria-hidden="true" focusable="false" style={flip ? { transform: 'scaleY(-1)' } : undefined}>
      <g fill="none" stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.5">
        <path d={bandPath(0, 400, band / 2, band * 0.3, 16, 0)} />
        <path d={bandPath(0, 400, band / 2, band * 0.3, 16, Math.PI)} />
        <path d={bandPath(0, 400, band / 2, band * 0.16, 32, Math.PI / 2)} strokeOpacity="0.3" />
      </g>
    </svg>
  )
  // The left and right bands are the same horizontal band rotated a quarter turn in CSS, so one plate serves all four edges.
  return (
    <div className="eng-frame" aria-hidden="true" style={{ '--eng-corner': corner + 'px', '--eng-band': band + 'px' } as CSSProperties}>
      <div className="eng-frame-t">{h()}</div>
      <div className="eng-frame-b">{h(true)}</div>
      <div className="eng-frame-l"><div className="eng-rot">{h()}</div></div>
      <div className="eng-frame-r"><div className="eng-rot">{h(true)}</div></div>
      {(['tl', 'tr', 'bl', 'br'] as const).map((k) => (
        <div key={k} className={'eng-corner eng-' + k}><Rosette size={corner} R={corner * 0.36} a={corner * 0.1} petals={9} layers={4} opacity={0.6} /></div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ hatching */

/**
 * Copperplate hatching at four tones. Spacing and stroke width carry the tone, exactly as on a plate: the burin cuts
 * the same line and the engraver varies how close together the lines run. Pattern sizes are whole numbers so the
 * repeat lands on the pixel grid and does not shimmer on a high-density screen.
 */
export function HatchDefs({ uid }: { uid: string }) {
  // Gap carries most of the tone, but the burin also widens as the engraver leans on it, so the stroke follows.
  // Without that the densest tone reads lighter than the one above it, because thin lines at a tight pitch grey out.
  const tones: [string, number, number][] = [['1', 9, 0.5], ['2', 6, 0.65], ['3', 4, 0.85], ['4', 2.5, 1.05]]
  return (
    <>
      {tones.map(([k, gap, w]) => (
        <pattern key={k} id={`${uid}-h${k}`} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2={gap} stroke="currentColor" strokeWidth={w} strokeOpacity="0.5" />
        </pattern>
      ))}
      {tones.map(([k, gap, w]) => (
        <pattern key={'x' + k} id={`${uid}-x${k}`} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2={gap} stroke="currentColor" strokeWidth={w} strokeOpacity="0.5" />
          <line x1="0" y1="0" x2={gap} y2="0" stroke="currentColor" strokeWidth={w} strokeOpacity="0.42" />
        </pattern>
      ))}
      <pattern id={`${uid}-stip`} width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.45" fill="currentColor" fillOpacity="0.45" />
        <circle cx="3.5" cy="3.5" r="0.45" fill="currentColor" fillOpacity="0.32" />
      </pattern>
      {/* engraved water: horizontal rules that thin towards the horizon */}
      <pattern id={`${uid}-sea`} width="40" height="9" patternUnits="userSpaceOnUse">
        <line x1="0" y1="2" x2="26" y2="2" stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.35" />
        <line x1="31" y1="2" x2="40" y2="2" stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.35" />
        <line x1="8" y1="6" x2="40" y2="6" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.22" />
      </pattern>
    </>
  )
}

/** A seal: two concentric rules, the legend set round the top of the circle, the initials in the middle. */
export function Seal({ size = 96, top = 'CARGO CREDIT', bottom = 'ISSUER OF RECORD', initials = 'CC', className = '' }: {
  size?: number; top?: string; bottom?: string; initials?: string; className?: string
}) {
  const uid = useId().replace(/:/g, '')
  const c = size / 2, r = size * 0.4
  return (
    <svg className={'eng-seal ' + className} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
      <defs>
        <path id={`${uid}-top`} d={`M${c - r * 0.82} ${c} a ${r * 0.82} ${r * 0.82} 0 0 1 ${r * 1.64} 0`} />
        {/* drawn counter-clockwise so the bottom legend reads left to right, upright, inside the rule */}
        <path id={`${uid}-bot`} d={`M${c - r * 0.72} ${c} a ${r * 0.72} ${r * 0.72} 0 0 0 ${r * 1.44} 0`} />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx={c} cy={c} r={r} strokeWidth="1.2" />
        <circle cx={c} cy={c} r={r * 0.86} strokeWidth="0.5" />
        <circle cx={c} cy={c} r={r * 0.6} strokeWidth="0.5" strokeOpacity="0.5" />
        {Array.from({ length: 48 }, (_, i) => {
          const t = (i / 48) * Math.PI * 2
          return <line key={i} x1={c + Math.cos(t) * r * 0.9} y1={c + Math.sin(t) * r * 0.9} x2={c + Math.cos(t) * r * 0.97} y2={c + Math.sin(t) * r * 0.97} strokeWidth="0.5" strokeOpacity="0.5" />
        })}
      </g>
      <text className="eng-seal-legend" fill="currentColor"><textPath href={`#${uid}-top`} startOffset="50%" textAnchor="middle">{top}</textPath></text>
      <text className="eng-seal-legend" fill="currentColor"><textPath href={`#${uid}-bot`} startOffset="50%" textAnchor="middle">{bottom}</textPath></text>
      <text className="eng-seal-initials" x={c} y={c + r * 0.19} textAnchor="middle" fill="currentColor">{initials}</text>
    </svg>
  )
}

/** A plate caption: the rule-and-small-caps line an engraver set beneath a vignette. */
export function Plate({ n, title, note, children, ratio = '690 / 480' }: { n: string; title: string; note?: string; children: ReactNode; ratio?: string }) {
  return (
    <figure className="eng-plate" style={{ margin: 0 }}>
      <div className="eng-plate-art" style={{ aspectRatio: ratio }}>{children}</div>
      <figcaption className="eng-plate-cap">
        <span className="eng-plate-n">{n}</span>
        <span className="eng-plate-t">{title}</span>
        {note && <span className="eng-plate-note">{note}</span>}
      </figcaption>
    </figure>
  )
}
