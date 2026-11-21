/**
 * Modelling: how an engraver turns line work into form. These are shared by the plates and by the corridor scene, so
 * that the two are drawn by the same hand.
 *
 * Every helper takes `u`, the id prefix of a `<HatchDefs>` block in the same SVG, and refers to its tones by name:
 * h1–h4 single-ruled, light to dark; x1–x4 crosshatched; stip; sea. Light is fixed at the upper left throughout, so
 * a shaded face is one that turns to the right and every cast shadow falls to the right.
 */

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

/** A modelled upright cylinder with its crown: a tank, a column, a tower. Opaque, so what stands behind is hidden. */
export function Cylinder({ u, x, y, w, h, crown = true, n = 9, stroke = 1 }: {
  u: string; x: number; y: number; w: number; h: number; crown?: boolean; n?: number; stroke?: number
}) {
  const ry = Math.max(2, w * 0.15)
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="var(--field)" stroke="none" />
      {cylinderBands(x, w, n).map((b, j) => (
        b.tone ? <rect key={j} x={b.x0} y={y} width={Math.max(0.4, b.x1 - b.x0)} height={h} fill={`url(#${u}-${b.tone})`} stroke="none" /> : null
      ))}
      <path d={`M${x} ${y} L${x} ${y + h} M${x + w} ${y} L${x + w} ${y + h}`} fill="none" stroke="currentColor" strokeWidth={stroke} />
      {crown && <>
        <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry={ry} fill="var(--field)" stroke="currentColor" strokeWidth={stroke * 0.9} />
        <path d={`M${x + w * 0.07} ${y + ry * 0.38} a ${w / 2} ${ry} 0 0 0 ${w * 0.86} 0`} fill={`url(#${u}-h1)`} stroke="none" />
      </>}
    </g>
  )
}

/** A cast shadow on the ground: a parallelogram sheared to the right, toned with the closest hatch. */
export function Shadow({ u, x, w, y, len = 26, tone = 'x4' }: { u: string; x: number; w: number; y: number; len?: number; tone?: string }) {
  return <path d={`M${x} ${y} L${x + w} ${y} L${x + w + len} ${y + len * 0.42} L${x + len} ${y + len * 0.42} Z`} fill={`url(#${u}-${tone})`} stroke="none" />
}

/** A container in profile: the long side lit, the near end turned into shade, the corrugation ruled across it. */
export function Box({ u, x, y, w = 52, h = 22, tone = 'h1' }: { u: string; x: number; y: number; w?: number; h?: number; tone?: string }) {
  const end = Math.min(7, w * 0.15)
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="var(--field)" stroke="none" />
      <rect x={x} y={y} width={w - end} height={h} fill={`url(#${u}-${tone})`} stroke="none" />
      <rect x={x + w - end} y={y} width={end} height={h} fill={`url(#${u}-x3)`} stroke="none" />
      {Array.from({ length: Math.floor((w - end) / 7) }, (_, i) => (
        <line key={i} x1={x + 6 + i * 7} y1={y + 2} x2={x + 6 + i * 7} y2={y + h - 2} stroke="currentColor" strokeWidth="0.35" strokeOpacity="0.3" />
      ))}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="currentColor" strokeWidth="0.8" />
      <line x1={x + w - end} y1={y} x2={x + w - end} y2={y + h} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />
    </g>
  )
}

/** A dock worker, for scale. Every engraver put one in, and without one a gantry could be three metres tall. */
export function Figure({ x, y, h = 21 }: { x: number; y: number; h?: number }) {
  const s = h / 21
  return (
    <g stroke="currentColor" strokeWidth={0.9 * s} fill="none" strokeLinecap="round">
      <circle cx={x} cy={y - h + 3 * s} r={2.5 * s} fill="currentColor" stroke="none" />
      <path d={`M${x} ${y - h + 5.5 * s} L${x} ${y - 7 * s}`} />
      <path d={`M${x - 3.6 * s} ${y - h + 12 * s} L${x} ${y - h + 7.5 * s} L${x + 3.6 * s} ${y - h + 12 * s}`} />
      <path d={`M${x - 3.2 * s} ${y} L${x} ${y - 7 * s} L${x + 3.4 * s} ${y}`} />
    </g>
  )
}

/**
 * A mountain range on a base line. Each slope that falls away to the right is the shaded flank of its peak and takes
 * the darker tone; each that rises to the right faces the light and takes the lighter one, or none. The silhouette is
 * filled opaque first, so a nearer range set over a farther one hides it, which is how the eye reads distance.
 */
export function Ridge({ u, pts, base, shade = 'h3', lit = '', weight = 0.9, opacity = 0.8 }: {
  u: string; pts: [number, number][]; base: number; shade?: string; lit?: string; weight?: number; opacity?: number
}) {
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
  const first = pts[0], last = pts[pts.length - 1]
  return (
    <g>
      <path d={`${line} L${last[0]} ${base} L${first[0]} ${base} Z`} fill="var(--field)" stroke="none" />
      {pts.slice(0, -1).map(([x0, y0], i) => {
        const [x1, y1] = pts[i + 1]
        const tone = y1 > y0 ? shade : lit
        return tone ? <path key={i} d={`M${x0} ${y0} L${x1} ${y1} L${x1} ${base} L${x0} ${base} Z`} fill={`url(#${u}-${tone})`} stroke="none" /> : null
      })}
      <path d={line} fill="none" stroke="currentColor" strokeWidth={weight} strokeOpacity={opacity} strokeLinejoin="round" />
    </g>
  )
}
