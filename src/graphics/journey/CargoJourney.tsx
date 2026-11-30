import { useEffect, useId, useRef, type CSSProperties } from 'react'
import './journey.css'
import { HatchDefs } from '../engraved/engraving'
import { Box, Cylinder, Figure, Ridge, Shadow } from '../engraved/modelling'
import { CORRIDOR } from '../corridor'
import { DOCS } from '../../lib/issuance'

/**
 * The cargo journey. One lined 20′ dry container of tallow pellets (biofuel feedstock, solidified for transport and
 * carried in bulk) goes by rail from the renderer's gate in Mongolia, across the border at Zamyn-Üüd, into the Tianjin
 * bonded warehouse, up on a gantry crane, onto a ship, across the Yellow Sea to Busan. Five stamps appear where each
 * document is signed: SMGS note at the gate, assay and warehouse receipt in the bonded zone, eBL when the ship sails,
 * the LC at the buyer. The note is repaid at the end.
 *
 * Scene: 1600 × 440 user units. Ground at y = 330, water at y = 340. See journey.css for the timeline.
 *
 * drive = 'loop'   plays on a 28 s cycle
 * drive = 'scroll' scrubs with the page: progress 0..1 while the scene's wrapper crosses the viewport
 * drive = 'still'  a frozen frame at `at` (0..1)
 */
export type JourneyDrive = 'loop' | 'scroll' | 'still'

/**
 * The five documents, where they are signed in the scene and when (fraction of the cycle).
 *
 * The assay and the warehouse receipt are both executed at Tianjin within a day of each other, so their rings stand close
 * together and their captions used to sit on one baseline and read as a single sentence. The receipt is carried up
 * and along to break that line, as a chart does with crowded names. It cannot go much higher: the scene is sliced
 * from the bottom (`xMidYMax slice`), so anything above y≈75 is cropped away at the widths this runs at.
 */
const STAMPS: { key: string; x: number; y: number; at: number; short: string; day: number; anchorY: number }[] = [
  { key: 'smgs', x: 150, y: 196, at: 0.10, short: 'SMGS note', day: 2, anchorY: 300 },
  { key: 'assay', x: 742, y: 150, at: 0.395, short: 'Assay', day: 11, anchorY: 250 },
  { key: 'receipt', x: 878, y: 132, at: 0.425, short: 'Warehouse receipt', day: 11, anchorY: 258 },
  { key: 'ebl', x: 1180, y: 206, at: 0.585, short: 'eBL', day: 20, anchorY: 262 },
  { key: 'lc', x: 1530, y: 176, at: 0.885, short: 'Letter of credit', day: 33, anchorY: 248 },
]

/** The vessel's hull in its own coordinates: sheer rising forward to a raked stem, the stern quarter rounded. */
const HULL = 'M0 302 C 80 301, 160 300, 232 298 L 246 294 L 232 338 C 228 348, 216 352, 202 352 L 28 352 C 12 352, 3 344, 0 330 Z'

const PLACES: { x: number; name: string; sub: string; anchor?: 'start' | 'middle' | 'end' }[] = [
  { x: 150, name: CORRIDOR.origin, sub: 'renderer\'s gate · 0%' },
  { x: 450, name: CORRIDOR.border, sub: 'border · rail · 40%' },
  { x: 830, name: CORRIDOR.port, sub: 'bonded warehouse · 80%' },
  { x: 1180, name: 'Yellow Sea', sub: 'at sea under eBL · 80%' },
  { x: 1560, name: CORRIDOR.destination, sub: 'discharge · LC · repaid', anchor: 'end' },
]

function stampKeyframes(id: string) {
  return STAMPS.map((s) => {
    const a = (s.at * 100).toFixed(1), b = ((s.at + 0.012) * 100).toFixed(1), c = ((s.at + 0.03) * 100).toFixed(1)
    return `@keyframes ${id}-${s.key}{0%,${a}%{opacity:0;transform:scale(1.9)}${b}%{opacity:1;transform:scale(.9)}${c}%{transform:scale(1)}96%{opacity:1;transform:scale(1)}99%,100%{opacity:0;transform:scale(1)}}`
  }).join('')
}

/**
 * A 20′ dry container drawn at its own origin: 56 × 24. The frame, its corner posts, the corrugation ruled across the
 * side wall and the door end with its locking bars. The liner and the pellets are inside, so nothing of them shows.
 */
function DryContainer() {
  return (
    <g>
      <rect className="jy-box-frame" x="0" y="0" width="56" height="24" rx="2" />
      <path className="jy-box-rib" d="M4 0v24M52 0v24" />
      <path className="jy-box-rib jy-box-corr" d={Array.from({ length: 7 }, (_, i) => `M${9 + i * 5} 4v16`).join('')} />
      <path className="jy-box-rib jy-box-corr" d="M46 4v16M49 4v16" />
    </g>
  )
}

function Wheel({ cx, cy, r = 5 }: { cx: number; cy: number; r?: number }) {
  return (
    <g className="jy-wheel-g">
      <circle className="jy-wheel" cx={cx} cy={cy} r={r} />
      <g className="jy-wheel" style={{ fill: 'none', stroke: 'none' } as CSSProperties}>
        <path className="jy-wheel-spoke" d={`M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}`} />
      </g>
    </g>
  )
}

export default function CargoJourney({ drive = 'loop', at = 0.43, className = '', caption = true }: {
  drive?: JourneyDrive; at?: number; className?: string; caption?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const ref = useRef<SVGSVGElement>(null)

  // Scroll drive: progress while the wrapper travels from entering at the bottom to leaving at the top.
  useEffect(() => {
    if (drive !== 'scroll') return
    const el = ref.current
    if (!el) return
    let raf = 0, last = -1
    const tick = () => {
      raf = 0
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      const span = vh + r.height
      const p = Math.min(1, Math.max(0, (vh - r.top) / span))
      if (Math.abs(p - last) > 0.0005) {
        el.style.setProperty('--jy-p', p.toFixed(4))
        el.style.setProperty('--jy-rolling', p > 0.02 && p < 0.34 ? 'running' : 'paused')
        last = p
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [drive])

  const sleepers = Array.from({ length: 74 }, (_, i) => -440 + i * 20)
  const wavePath = (y: number) => `M-120 ${y} ${'q 30 -6 60 0 t 60 0 '.repeat(16)}`
  const cls = `jy jy-${drive} ${className}`.trim()
  const svgStyle = drive === 'still' ? ({ '--jy-p': at } as CSSProperties) : undefined

  return (
    <svg ref={ref} className={cls} style={svgStyle} viewBox="0 0 1600 440" preserveAspectRatio="xMidYMax slice" role="img"
      aria-label="A lined dry container of tallow pellets, a biofuel feedstock, travels by rail from Mongolia across the border to the Tianjin bonded warehouse, is lifted by a gantry crane onto a ship, and sails to Busan where the letter of credit pays and the note is repaid. Stamps mark where each document is signed.">
      <defs>
        <clipPath id={`${uid}-below-beam`}><rect x="860" y="146" width="380" height="300" /></clipPath>
        <clipPath id={`${uid}-sea`}><rect x="1000" y="300" width="600" height="140" /></clipPath>
        <clipPath id={`${uid}-hull`}><path d={HULL} /></clipPath>
        <HatchDefs uid={uid} />
        <style>{stampKeyframes(uid)}</style>
      </defs>

      {/* ---- background ----
          Drawn as an engraving, by the same hand as the plates: ranges hatched on their shaded flanks, shells
          modelled band by band, girders plated, light from the upper left. The actors keep their geometry exactly,
          because the 28 s timeline translates them by fixed distances. */}
      <rect className="jy-sky" width="1600" height="440" />
      {/* the horizon haze, ruled with the burin and thinning upward; kept below the stamps so their captions stay clean */}
      <g stroke="currentColor" strokeWidth="0.6">
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={0} y1={318 - i * 13} x2={1600} y2={318 - i * 13} strokeOpacity={0.1 - i * 0.011} />
        ))}
      </g>

      {/* the Mongolian ranges: a far one, light, and a near one set over it in a darker tone so the eye reads depth */}
      <Ridge u={uid} base={330} shade="h3" opacity={0.5} weight={0.7}
        pts={[[0, 330], [34, 302], [72, 284], [112, 264], [150, 280], [192, 252], [238, 270], [282, 246], [330, 274], [374, 258], [420, 292], [470, 314], [520, 330]]} />
      <Ridge u={uid} base={330} shade="h4" lit="h1" opacity={0.75}
        pts={[[0, 330], [26, 314], [66, 294], [102, 306], [146, 288], [198, 306], [250, 292], [296, 314], [346, 302], [398, 324], [430, 330]]} />

      {/* ground: a band of stipple under the line, the land itself left as paper so the place names stay legible */}
      <rect x="0" y="330" width="1000" height="12" fill={`url(#${uid}-stip)`} />
      {/* sea */}
      <path className="jy-sea-fill" d="M1000 340 H1600 V440 H1000 Z" />
      <rect x="1000" y="340" width="600" height="10" fill={`url(#${uid}-sea)`} />
      <g clipPath={`url(#${uid}-sea)`}>
        <g className="jy-waves"><path className="jy-wave" d={wavePath(352)} /><path className="jy-wave-2" d={wavePath(374)} /></g>
        <g className="jy-waves-2"><path className="jy-wave-2" d={wavePath(362)} /><path className="jy-wave-2" d={wavePath(394)} /></g>
      </g>
      <line className="jy-ground" x1="0" y1="330" x2="1000" y2="330" />

      {/* ---- rail ---- */}
      {sleepers.map((x) => <line key={x} className="jy-sleeper" x1={x} y1="326" x2={x + 8} y2="336" />)}
      <line className="jy-rail" x1="-440" y1="327" x2="1000" y2="327" />
      <line className="jy-rail" x1="-440" y1="333" x2="1000" y2="333" />

      {/* ---- the renderer's plant, Ulaanbaatar: a sawtooth shed, a rendering tower, the chimney ---- */}
      <g>
        <Shadow u={uid} x={192} w={28} y={330} len={18} tone="x3" />
        <Cylinder u={uid} x={192} y={250} w={28} h={80} />
        {[0, 1, 2].map((i) => <line key={i} x1={192} y1={272 + i * 18} x2={220} y2={272 + i * 18} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.45" />)}
        {/* the shed: wall lit, the far gable in shade, a sawtooth roof whose sloped faces turn from the light */}
        <rect x="82" y="288" width="104" height="42" fill="var(--field)" />
        <rect x="82" y="288" width="96" height="42" fill={`url(#${uid}-h1)`} />
        <rect x="178" y="288" width="8" height="42" fill={`url(#${uid}-x3)`} />
        {[0, 1, 2, 3].map((i) => {
          const x = 82 + i * 26
          return (
            <g key={i}>
              <path d={`M${x} 288 L${x} 272 L${x + 26} 288 Z`} fill="var(--field)" />
              <path d={`M${x} 272 L${x + 26} 288 L${x + 6} 288 L${x} 284 Z`} fill={`url(#${uid}-h3)`} />
              <path d={`M${x} 288 L${x} 272 L${x + 26} 288`} fill="none" stroke="currentColor" strokeWidth="0.9" />
            </g>
          )
        })}
        <rect x="82" y="288" width="104" height="42" fill="none" stroke="currentColor" strokeWidth="1" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={90 + i * 14} y={300} width="6" height="9" fill={`url(#${uid}-x4)`} stroke="currentColor" strokeWidth="0.4" />)}
        <rect x="150" y="312" width="14" height="18" fill={`url(#${uid}-x4)`} stroke="currentColor" strokeWidth="0.6" />
        {/* the chimney the smoke rises from */}
        <rect x="104" y="238" width="10" height="34" fill="var(--field)" />
        <rect x="109" y="238" width="5" height="34" fill={`url(#${uid}-h3)`} />
        <rect x="104" y="238" width="10" height="34" fill="none" stroke="currentColor" strokeWidth="0.9" />
        <line x1="103" y1="244" x2="115" y2="244" stroke="currentColor" strokeWidth="0.8" />
        <g className="jy-smoke"><circle cx="109" cy="236" r="5" /></g>
        <g className="jy-smoke"><circle cx="109" cy="236" r="5" /></g>
        <g className="jy-smoke"><circle cx="109" cy="236" r="5" /></g>
      </g>

      {/* ---- the border gate, Zamyn-Üüd: two pylons and a lintel, the frontier drawn through them ---- */}
      <g>
        <line className="jy-border" x1="450" y1="120" x2="450" y2="330" />
        {[429, 457].map((x) => (
          <g key={x}>
            <Shadow u={uid} x={x} w={14} y={330} len={12} tone="x3" />
            <rect x={x} y="254" width="14" height="76" fill="var(--field)" />
            <rect x={x} y="254" width="10" height="76" fill={`url(#${uid}-h1)`} />
            <rect x={x + 10} y="254" width="4" height="76" fill={`url(#${uid}-x3)`} />
            <rect x={x} y="254" width="14" height="76" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <rect x={x - 2} y="250" width="18" height="4" fill="var(--field)" stroke="currentColor" strokeWidth="0.8" />
          </g>
        ))}
        <rect x="425" y="268" width="50" height="8" fill="var(--field)" />
        <rect x="425" y="268" width="50" height="8" fill={`url(#${uid}-h2)`} stroke="currentColor" strokeWidth="0.8" />
        <path d="M436 250 V236 M464 250 V236" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <path className="jy-flag" d="M436 236 h14 l-3 4 3 4 h-14 z" />
        <path className="jy-flag" d="M464 236 h14 l-3 4 3 4 h-14 z" />
      </g>

      {/* ---- Tianjin: the bonded warehouse, modelled, and the gantry over the quay ----
          A low portal-frame shed in the customs-controlled zone, where the pellets are held under a warehouse receipt
          to the SPV's order. The long wall is lit, the gable end turned into shade; roller doors stand open on the
          apron. The roof sits under both seal anchors (assay at x 742, receipt at x 878) so their lines land on it. */}
      <g>
        <Shadow u={uid} x={740} w={154} y={330} len={18} />
        {/* the long wall: cladding ruled vertically, a band of rooflights under the eaves */}
        <rect x="740" y="268" width="134" height="62" fill="var(--field)" />
        <rect x="740" y="268" width="134" height="62" fill={`url(#${uid}-h1)`} />
        {Array.from({ length: 22 }, (_, i) => <line key={i} x1={744 + i * 6} y1="270" x2={744 + i * 6} y2="330" stroke="currentColor" strokeWidth="0.35" strokeOpacity="0.3" />)}
        <rect x="740" y="268" width="134" height="62" fill="none" stroke="currentColor" strokeWidth="1" />
        <line x1="740" y1="276" x2="874" y2="276" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />
        {/* the gable end, in shade */}
        <path d="M874 268 L884 256 L894 268 L894 330 L874 330 Z" fill="var(--field)" />
        <path d="M874 268 L884 256 L894 268 L894 330 L874 330 Z" fill={`url(#${uid}-x3)`} stroke="currentColor" strokeWidth="0.9" />
        {/* the roof, a shallow pitch seen from the long side, hatched as it falls away from the light */}
        <path d="M736 268 L744 256 L884 256 L874 268 Z" fill="var(--field)" />
        <path d="M736 268 L744 256 L884 256 L874 268 Z" fill={`url(#${uid}-h2)`} stroke="currentColor" strokeWidth="0.9" />
        {/* roller doors, one shut and two open on the dark interior */}
        {[752, 790, 828].map((x, i) => (
          <g key={x}>
            <rect x={x} y="292" width="28" height="38" fill="var(--field)" />
            <rect x={x} y="292" width="28" height="38" fill={`url(#${uid}-${i === 0 ? 'h2' : 'x4'})`} stroke="currentColor" strokeWidth="0.8" />
            {i === 0 && [298, 304, 310, 316, 322].map((y) => <line key={y} x1={x + 1} y1={y} x2={x + 27} y2={y} stroke="currentColor" strokeWidth="0.4" strokeOpacity="0.5" />)}
          </g>
        ))}
        <Figure x={904} y={330} h={17} />

        {/* the quay edge, in shade where it drops to the water */}
        <path d="M940 318 H1000 V340 H960 V330 H940 Z" fill="var(--field)" />
        <path d="M940 318 H1000 V340 H960 V330 H940 Z" fill={`url(#${uid}-x3)`} stroke="currentColor" strokeWidth="0.9" />

        {/* the gantry: rear legs as hairlines for depth, the front pair plated box girders */}
        <path className="jy-crane-2" d="M934 330 V150 M1074 330 V150" />
        {[914, 1054].map((x) => (
          <g key={x}>
            <rect x={x} y="140" width="12" height="190" fill="var(--field)" />
            <rect x={x} y="140" width="7" height="190" fill={`url(#${uid}-h1)`} />
            <rect x={x + 7} y="140" width="5" height="190" fill={`url(#${uid}-h4)`} />
            <rect x={x} y="140" width="12" height="190" fill="none" stroke="currentColor" strokeWidth="1" />
            {[176, 232, 288].map((y) => <line key={y} x1={x} y1={y} x2={x + 12} y2={y} stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.6" />)}
            <rect x={x - 8} y="318" width="28" height="12" fill={`url(#${uid}-h2)`} stroke="currentColor" strokeWidth="0.9" />
            <circle cx={x - 1} cy="328" r="3" fill="var(--field)" stroke="currentColor" strokeWidth="0.7" />
            <circle cx={x + 13} cy="328" r="3" fill="var(--field)" stroke="currentColor" strokeWidth="0.7" />
          </g>
        ))}
        {/* portal beam and its braces */}
        <rect x="914" y="196" width="152" height="9" fill="var(--field)" />
        <rect x="914" y="196" width="152" height="9" fill={`url(#${uid}-h2)`} stroke="currentColor" strokeWidth="0.9" />
        <path d="M926 140 L962 196 M1054 140 L1018 196" fill="none" stroke="currentColor" strokeWidth="1" />
        <path d="M930 140 L966 196 M1050 140 L1014 196" fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />
        {/* the boom: a Warren truss, chords and diagonals, cantilevered over the water. The backreach is kept short so
            the boom clears the warehouse-receipt seal, which is struck just landward of it. */}
        <path d={`M902 126 H1206 M902 140 H1206 M902 126 V140 M1206 126 V140`} fill="none" stroke="currentColor" strokeWidth="1" />
        <path d={Array.from({ length: 22 }, (_, i) => `M${902 + i * 14} ${i % 2 ? 126 : 140} L${916 + i * 14} ${i % 2 ? 140 : 126}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.7" />
        {/* machinery house on the boom, the apex frame and its stays */}
        <rect x="1032" y="110" width="44" height="16" fill="var(--field)" />
        <rect x="1032" y="110" width="34" height="16" fill={`url(#${uid}-h1)`} />
        <rect x="1066" y="110" width="10" height="16" fill={`url(#${uid}-x3)`} />
        <rect x="1032" y="110" width="44" height="16" fill="none" stroke="currentColor" strokeWidth="0.9" />
        <path d="M1060 110 L1100 86 L1112 110 M1100 86 L1206 126 M1100 86 L904 126" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.75" />
        <path className="jy-beacon" d="M1100 86 v-8" style={{ strokeWidth: 2 } as CSSProperties} />
        {/* trolley and hoist */}
        <g clipPath={`url(#${uid}-below-beam)`}>
          <g className="jy-trolley">
            <rect className="jy-spreader" x="-16" y="136" width="32" height="10" rx="1" />
            <g className="jy-hoist">
              <line className="jy-cable" x1="-10" y1="-300" x2="-10" y2="0" />
              <line className="jy-cable" x1="10" y1="-300" x2="10" y2="0" />
              <rect className="jy-spreader" x="-30" y="0" width="60" height="8" rx="1" />
            </g>
          </g>
        </g>
      </g>

      {/* ---- Busan: the quay, and the issuing bank where the letter of credit pays ----
          A temple front, because that is how a bank has always drawn itself on its own paper: light columns against
          the dark of the portico, a pediment, three steps up from the quay. */}
      <g>
        <rect x="1508" y="318" width="92" height="22" fill="var(--field)" />
        <rect x="1508" y="318" width="92" height="22" fill={`url(#${uid}-x3)`} stroke="currentColor" strokeWidth="0.9" />
        {[[1514, 312, 84], [1518, 308, 76], [1522, 304, 68]].map(([x, y, w]) => (
          <rect key={y} x={x} y={y} width={w} height="4" fill="var(--field)" stroke="currentColor" strokeWidth="0.7" />
        ))}
        <rect x="1524" y="268" width="64" height="36" fill={`url(#${uid}-x4)`} />
        {[1528, 1546, 1564, 1580].map((x) => (
          <g key={x}>
            <Cylinder u={uid} x={x} y={270} w={8} h={32} crown={false} n={4} stroke={0.7} />
            <rect x={x - 2} y="266" width="12" height="4" fill="var(--field)" stroke="currentColor" strokeWidth="0.6" />
            <rect x={x - 1.5} y="302" width="11" height="2" fill="var(--field)" stroke="currentColor" strokeWidth="0.5" />
          </g>
        ))}
        <rect x="1520" y="256" width="72" height="10" fill="var(--field)" stroke="currentColor" strokeWidth="0.9" />
        <line x1="1520" y1="260" x2="1592" y2="260" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.6" />
        <path d="M1516 256 L1556 234 L1596 256 Z" fill="var(--field)" stroke="currentColor" strokeWidth="1" />
        <path d="M1526 253 L1556 237.5 L1586 253 Z" fill={`url(#${uid}-h2)`} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.7" />
      </g>

      {/* ---- actors ---- */}
      <g className="jy-train">
        {/* flat wagon: the deck in the shadow of its own load, the bogies under it */}
        <rect x="0" y="306" width="80" height="10" fill="var(--field)" />
        <rect x="0" y="306" width="80" height="10" fill={`url(#${uid}-x3)`} stroke="currentColor" strokeWidth="1" />
        <path d="M6 316 h28 M46 316 h28" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <Wheel cx={14} cy={322} /><Wheel cx={30} cy={322} /><Wheel cx={50} cy={322} /><Wheel cx={66} cy={322} />
        <line x1="80" y1="311" x2="92" y2="311" stroke="currentColor" strokeWidth="1.2" />
        {/* locomotive: hood toned, the running gear in the shade under the footplate, the cab lit with a dark glass */}
        <path d="M92 330 V300 H150 L164 296 H182 V330 Z" fill="var(--field)" />
        <path d="M92 330 V300 H150 L164 296 H182 V330 Z" fill={`url(#${uid}-h2)`} />
        <rect x="92" y="316" width="90" height="14" fill={`url(#${uid}-x4)`} />
        <rect x="150" y="286" width="26" height="14" fill="var(--field)" />
        <rect x="150" y="286" width="26" height="14" fill={`url(#${uid}-h1)`} />
        <rect x="155" y="289" width="9" height="6" fill={`url(#${uid}-x4)`} stroke="currentColor" strokeWidth="0.5" />
        <rect x="166" y="289" width="7" height="6" fill={`url(#${uid}-x4)`} stroke="currentColor" strokeWidth="0.5" />
        <path d="M92 330 V300 H150 L164 296 H182 V330 Z M150 300 V286 H176 V296" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <line x1="92" y1="316" x2="182" y2="316" stroke="currentColor" strokeWidth="0.8" />
        {[104, 116, 128, 140].map((x) => <line key={x} x1={x} y1="302" x2={x} y2="314" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />)}
        <circle cx="181" cy="306" r="1.8" fill="currentColor" />
        <Wheel cx={106} cy={322} r={6} /><Wheel cx={124} cy={322} r={6} /><Wheel cx={150} cy={322} r={6} /><Wheel cx={168} cy={322} r={6} />
        <g className="jy-smoke"><circle cx="100" cy="298" r="4" /></g>
        <g className="jy-smoke"><circle cx="100" cy="298" r="4" /></g>
      </g>

      <g className="jy-ship">
        <g className="jy-bob">
          {/* the hull: sheer rising to a raked stem, toned, with a crosshatched boot topping at the waterline */}
          <path d={HULL} fill="var(--field)" />
          <path d={HULL} fill={`url(#${uid}-h2)`} />
          <g clipPath={`url(#${uid}-hull)`}>
            <path d="M-10 334 C 80 337, 170 336, 260 326 L260 360 L-10 360 Z" fill={`url(#${uid}-x4)`} />
            <rect x="-10" y="290" width="34" height="70" fill={`url(#${uid}-h3)`} />
            <rect x="210" y="290" width="44" height="70" fill={`url(#${uid}-h3)`} />
          </g>
          <path d={HULL} fill="none" stroke="currentColor" strokeWidth="1.2" />
          <line x1="2" y1="310" x2="238" y2="304" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.4" />
          {/* accommodation aft, bridge deck with its windows, the funnel */}
          <rect x="14" y="266" width="48" height="35" fill="var(--field)" />
          <rect x="14" y="266" width="42" height="35" fill={`url(#${uid}-h1)`} />
          <rect x="56" y="266" width="6" height="35" fill={`url(#${uid}-x3)`} />
          <rect x="14" y="266" width="48" height="35" fill="none" stroke="currentColor" strokeWidth="1" />
          {[274, 284, 294].map((y) => <line key={y} x1="18" y1={y} x2="52" y2={y} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />)}
          <rect x="8" y="256" width="60" height="10" fill="var(--field)" stroke="currentColor" strokeWidth="1" />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={12 + i * 8} y={258.5} width="5" height="5" fill={`url(#${uid}-x4)`} />)}
          <path d="M28 240 H42 L44 256 H26 Z" fill="var(--field)" />
          <path d="M35 240 H42 L44 256 H35 Z" fill={`url(#${uid}-h4)`} />
          <path d="M28 240 H42 L44 256 H26 Z" fill="none" stroke="currentColor" strokeWidth="0.9" />
          <line x1="27" y1="245" x2="43" y2="245" stroke="currentColor" strokeWidth="0.7" />
          {/* boxes already stowed, and the foremast */}
          <Box u={uid} x={130} y={286} w={40} h={14} tone="h2" />
          <Box u={uid} x={176} y={286} w={34} h={14} tone="h1" />
          <path d="M228 298 V262 M220 272 H236" fill="none" stroke="currentColor" strokeWidth="0.9" />
          {/* the hull's reflection, broken by the swell */}
          <g stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.28" fill="none">
            <path d="M24 358 h60 m14 0 h70 m12 0 h30" /><path d="M40 364 h40 m18 0 h56 m14 0 h22" /><path d="M60 370 h30 m20 0 h36" />
          </g>
        </g>
      </g>

      <g className="jy-box"><g className="jy-bob"><DryContainer /></g></g>

      {/* ---- stamps ---- */}
      {STAMPS.map((s) => {
        const doc = DOCS.find((d) => d.key === s.key)
        return (
          <g key={s.key} className="jy-stamp" style={{ animationName: `${uid}-${s.key}` }}>
            <line className="jy-stamp-line" x1={s.x} y1={s.y + 16} x2={s.x} y2={s.anchorY} />
            <circle className="jy-stamp-ring" cx={s.x} cy={s.y} r="15" />
            <circle className="jy-stamp-ring-2" cx={s.x} cy={s.y} r="11.5" />
            <path className="jy-stamp-tick" d={`M${s.x - 5.5} ${s.y} l3.5 3.5 l7.5 -7.5`} />
            <text className="jy-lbl-strong" x={s.x} y={s.y - 22} textAnchor="middle">{s.short}</text>
            <text className="jy-tiny" x={s.x} y={s.y - 36} textAnchor="middle">day {s.day} · {doc?.role ?? ''}</text>
          </g>
        )
      })}
      <g className="jy-repaid">
        <rect className="jy-repaid-ring" x="1400" y="94" width="166" height="36" rx="3" />
        <rect className="jy-repaid-ring-2" x="1405" y="99" width="156" height="26" rx="2" />
        <text className="jy-lbl-strong" x="1483" y="116" textAnchor="middle" style={{ letterSpacing: '.16em', fontWeight: 700 }}>Repaid · day 40</text>
      </g>

      {/* ---- place labels ---- */}
      {caption && PLACES.map((p) => (
        <g key={p.name}>
          <text className="jy-lbl-strong" x={p.x} y="366" textAnchor={p.anchor ?? 'middle'}>{p.name}</text>
          <text className="jy-lbl" x={p.x} y="382" textAnchor={p.anchor ?? 'middle'}>{p.sub}</text>
        </g>
      ))}
      {caption && <text className="jy-tiny" x="16" y="430">one cargo · 100 t biofuel feedstock · five signed documents · one lien · one note · schematic, not to scale</text>}
    </svg>
  )
}
