import { useId, type ReactNode } from 'react'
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
 * The certificate border.
 *
 * The braid repeats at a pitch measured in CSS pixels; it is not one wave stretched to the length of the edge. That
 * distinction is the whole effect. Stretch a fixed number of cycles across the card and the pitch falls as the card
 * grows, the long edges disagree with the short ones, and an engine-turned border reads as a scalloped doily. At a
 * fixed pitch it reads the same on a 300 px card and a 900 px one, which is how it came off a rose engine.
 *
 * The SVG carries no viewBox, so one user unit is one CSS pixel and `userSpaceOnUse` means what it says. The far
 * edges are placed at 100% and pulled back by a transform, percentages not being allowed inside one.
 *
 * There are no corner ornaments. At this size a rosette of 30-odd pixels cannot resolve into line work and silts up
 * into a smudge; the engine-turning belongs around the value instead, which is where a bank note puts it.
 */
export function GuillocheFrame({ band = 14, pitch = 19 }: { band?: number; pitch?: number }) {
  const uid = useId().replace(/:/g, '')
  const a = band * 0.3
  // Two strands in antiphase braid into a chain of lenses; a third at double frequency is the moiré between them.
  const cell = (
    <g fill="none" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.62">
      <path d={bandPath(0, pitch, band / 2, a, 1, 0, 28)} />
      <path d={bandPath(0, pitch, band / 2, a, 1, Math.PI, 28)} />
      <path d={bandPath(0, pitch, band / 2, a * 0.4, 2, Math.PI / 2, 28)} strokeOpacity="0.4" />
    </g>
  )
  const rule = (inset: number, op: number) => (
    <rect x={inset} y={inset} width="100%" height="100%" transform={`translate(${-inset * 2} ${-inset * 2})`}
      fill="none" stroke="currentColor" strokeWidth="0.6" strokeOpacity={op} />
  )
  return (
    <svg className="eng-frame" width="100%" height="100%" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`${uid}-h`} width={pitch} height={band} patternUnits="userSpaceOnUse">{cell}</pattern>
        {/* the same cell turned a quarter turn, then slid back over the strip it has to fill */}
        <pattern id={`${uid}-v`} width={pitch} height={band} patternUnits="userSpaceOnUse" patternTransform={`rotate(90) translate(0 ${-band})`}>{cell}</pattern>
      </defs>
      <rect x="0" y="0" width="100%" height={band} fill={`url(#${uid}-h)`} />
      <rect x="0" y="100%" width="100%" height={band} transform={`translate(0 ${-band})`} fill={`url(#${uid}-h)`} />
      <rect x="0" y="0" width={band} height="100%" fill={`url(#${uid}-v)`} />
      <rect x="100%" y="0" width={band} height="100%" transform={`translate(${-band} 0)`} fill={`url(#${uid}-v)`} />
      {rule(band, 0.5)}
      {rule(band - 3.5, 0.2)}
    </svg>
  )
}

/**
 * One ring of an engine-turned oval: an ellipse whose radius is modulated by a sinusoid.
 *   m(θ) = 1 + a·sin(kθ + φ),  x = cx + rx·m·cos θ,  y = cy + ry·m·sin θ
 * The ellipse is in the path rather than in a transform, because scaling a circle to an oval in CSS scales the
 * stroke with it and the hairline comes out heavy on one axis and invisible on the other.
 */
export function ovalPath(cx: number, cy: number, rx: number, ry: number, a: number, k: number, phase = 0, steps = 540): string {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const m = 1 + a * Math.sin(k * t + phase)
    d += (i ? 'L' : 'M') + (cx + rx * m * Math.cos(t)).toFixed(2) + ' ' + (cy + ry * m * Math.sin(t)).toFixed(2)
  }
  return d + 'Z'
}

/**
 * The engine-turned medallion a denomination is printed over: fifteen nested ovals, each advanced a little in phase,
 * which is what gives the rope its twist. The modulation is deliberately shallow (7%) — deep modulation makes a
 * starburst, and a bank note's ground is close ruling, not spikes.
 */
export function Medallion({ width = 350, height = 106, rings = 15 }: { width?: number; height?: number; rings?: number }) {
  return (
    <svg className="eng-medal" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.42">
        {Array.from({ length: rings }, (_, i) => {
          const f = 1 - (i / rings) * 0.84
          return <path key={i} d={ovalPath(width / 2, height / 2, (width / 2 - 1.5) * f, (height / 2 - 1.5) * f, 0.07, 13, i * 0.42)} />
        })}
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ hatching */

/**
 * Copperplate hatching at four tones. Spacing and stroke width carry the tone, exactly as on a plate: the burin cuts
 * the same line and the engraver varies how close together the lines run. Pattern sizes are whole numbers so the
 * repeat lands on the pixel grid and does not shimmer on a high-density screen.
 */
export function HatchDefs({ uid }: { uid: string }) {
  // Gap, stroke and opacity all climb together, because on a plate the burin both narrows the pitch and widens the
  // line as the engraver leans on it. The ramp is roughly 4 / 8 / 17 / 37 per cent coverage, crosshatching to about
  // 60 — a plate needs real darks at the top of the scale, or everything on it reads as a pale wireframe.
  const tones: [string, number, number][] = [['1', 7, 0.5], ['2', 5, 0.7], ['3', 3.4, 0.95], ['4', 2.4, 1.3]]
  const op = (i: number) => [0.5, 0.55, 0.6, 0.68][i]
  return (
    <>
      {tones.map(([k, gap, w], i) => (
        <pattern key={k} id={`${uid}-h${k}`} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2={gap} stroke="currentColor" strokeWidth={w} strokeOpacity={op(i)} />
        </pattern>
      ))}
      {tones.map(([k, gap, w], i) => (
        <pattern key={'x' + k} id={`${uid}-x${k}`} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2={gap} stroke="currentColor" strokeWidth={w} strokeOpacity={op(i)} />
          <line x1="0" y1="0" x2={gap} y2="0" stroke="currentColor" strokeWidth={w} strokeOpacity={op(i) * 0.86} />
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
        <circle cx={c} cy={c} r={r} strokeWidth="1.4" />
        <circle cx={c} cy={c} r={r * 0.86} strokeWidth="0.7" />
        <circle cx={c} cy={c} r={r * 0.6} strokeWidth="0.6" strokeOpacity="0.65" />
        {Array.from({ length: 48 }, (_, i) => {
          const t = (i / 48) * Math.PI * 2
          return <line key={i} x1={c + Math.cos(t) * r * 0.9} y1={c + Math.sin(t) * r * 0.9} x2={c + Math.cos(t) * r * 0.97} y2={c + Math.sin(t) * r * 0.97} strokeWidth="0.6" strokeOpacity="0.7" />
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
