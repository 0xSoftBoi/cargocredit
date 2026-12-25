/**
 * The engraver's geometry: the curves and tone bands the engraved components are built from. Plain functions, kept
 * apart from the components so a module exports either components or helpers, never both (fast refresh needs it).
 */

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
 * A cylinder cut into vertical bands, the hatching in each closing up as the shell turns away from the light. Paper is
 * left untouched at the highlight, and the far edge lifts one tone for the light bouncing back off whatever stands
 * beside it. Without this a tank is a white pill with an outline round it.
 */
export function cylinderBands(x: number, w: number, n = 9): { x0: number; x1: number; tone: string }[] {
  const out = []
  for (let i = 0; i < n; i++) {
    // Bands are equal in WIDTH and the angle is recovered from the width, not the other way round. Stepping the
    // angle evenly instead crowds the far side into three or four pixels, and the shadow that should give the shell
    // its roundness disappears into the outline.
    const f = (i + 0.5) / n
    const th = Math.asin(Math.max(-1, Math.min(1, 2 * f - 1)))
    const lum = Math.cos(th + Math.PI / 3.5)            // Lambert term, light from the upper left
    // The deepest shade is crosshatched, not single-ruled: one set of lines cannot be laid close enough to reach a
    // true dark without closing into a flat, and crossing a second set over it is how a plate gets there.
    const far = i === n - 1
    const tone = far ? 'h2' : lum > 0.95 ? '' : lum > 0.78 ? 'h1' : lum > 0.55 ? 'h2' : lum > 0.35 ? 'h3' : lum > 0.1 ? 'h4' : 'x4'
    out.push({ x0: x + (w * i) / n, x1: x + (w * (i + 1)) / n, tone })
  }
  return out
}
