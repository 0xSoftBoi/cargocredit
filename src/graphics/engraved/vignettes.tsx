import { useId } from 'react'
import { HatchDefs } from './engraving'
import { Box, Figure, Shadow } from './modelling'
import './engraved.css'

/**
 * Three engraved vignettes, in the manner of the plates on a nineteenth-century bond: a vessel at sea, a bonded
 * terminal under the gantry, and the sheaf of documents that actually secures the note. Tone is hatching, not fill.
 * The financed container is the one navy object in each plate, so the eye finds the collateral without being told.
 */

const W = 690, H = 480
/** Everything above this line is the picture; below it is the engraver's caption, on clear paper. */
const FOOT = 418

/** The rule and the two caption lines an engraver set beneath every plate. */
function Foot({ left, right }: { left: string; right: string }) {
  return (
    <>
      <line x1="40" y1={FOOT} x2={W - 40} y2={FOOT} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.4" />
      <text className="eng-lbl" x="40" y={FOOT + 26}>{left}</text>
      <text className="eng-lbl" x={W - 40} y={FOOT + 26} textAnchor="end">{right}</text>
    </>
  )
}

/** Plate I. The vessel under way, the financed container (lined, tallow pellets in bulk) on deck. Sea in engraved rules. */
export function PlateVessel() {
  const u = useId().replace(/:/g, '')
  const sea = 334
  // The deck line carries sheer, rising from the stern quarter forward to a raked stem, as a hull actually does.
  const HULL = 'M116 300 C 250 293, 430 287, 590 280 L 578 330 C 570 341, 552 343, 520 343 L 190 343 C 150 343, 118 332, 116 314 Z'
  const deck = (x: number) => 300 - (x - 116) * 0.042
  return (
    <svg className="eng" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Engraved plate: a container vessel under way, the financed dry container on deck.">
      <defs>
        <HatchDefs uid={u} />
        <clipPath id={`${u}-scene`}><rect x="0" y="0" width={W} height={FOOT - 14} /></clipPath>
        <clipPath id={`${u}-hull`}><path d={HULL} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="var(--field)" />

      <g clipPath={`url(#${u}-scene)`}>
        {/* sky: faint horizontal burin work, thinning upward */}
        <g stroke="currentColor" strokeWidth="0.5">
          {Array.from({ length: 15 }, (_, i) => (
            <line key={i} x1={36 + i * 4} y1={70 + i * 16} x2={W - 36 - i * 3} y2={70 + i * 16} strokeOpacity={0.03 + i * 0.006} />
          ))}
        </g>

        {/* sea */}
        <rect x="0" y={sea} width={W} height={FOOT - sea} fill={`url(#${u}-sea)`} />
        <line x1="0" y1={sea} x2={W} y2={sea} stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.45" />

        {/* a low island to windward, to give the horizon a scale */}
        <path d={`M40 ${sea} l 30 -9 l 24 3 l 28 -6 l 26 8 l 22 -2 l 18 6 Z`} fill={`url(#${u}-h1)`} stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.45" />

        <g>
          {/* hull: plate above, a dark boot topping at the waterline, and the quarters turned into shade at each end */}
          <path d={HULL} fill="var(--field)" stroke="none" />
          <path d={HULL} fill={`url(#${u}-h2)`} stroke="none" />
          <g clipPath={`url(#${u}-hull)`}>
            {/* the ends fall away from the light, so they take a tone over the body colour */}
            <rect x="100" y="270" width="78" height="90" fill={`url(#${u}-h3)`} />
            <rect x="524" y="270" width="80" height="90" fill={`url(#${u}-h3)`} />
            <path d="M100 318 C 250 328, 430 328, 600 310 L 600 360 L 100 360 Z" fill={`url(#${u}-x4)`} />
            {/* plating seams */}
            {[0, 1].map((i) => <path key={i} d={`M116 ${306 + i * 8} C 250 ${299 + i * 8}, 430 ${294 + i * 8}, 588 ${288 + i * 8}`} fill="none" stroke="currentColor" strokeWidth="0.4" strokeOpacity="0.3" />)}
            {/* draught marks forward */}
            {Array.from({ length: 5 }, (_, i) => <line key={i} x1={548} y1={294 + i * 7} x2={558} y2={293 + i * 7} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />)}
          </g>
          <path d={HULL} fill="none" stroke="currentColor" strokeWidth="1.2" />
          {/* hawse pipe and the load line disc amidships */}
          <circle cx="552" cy="292" r="3.2" fill="var(--field)" stroke="currentColor" strokeWidth="0.8" />
          <g stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.7" fill="none">
            <circle cx="352" cy="312" r="5.5" />
            <line x1="342" y1="312" x2="362" y2="312" />
          </g>

          {/* accommodation aft, its bridge deck, and the funnel above */}
          <path d="M146 242 L212 242 L212 298 L146 298 Z" fill={`url(#${u}-h1)`} stroke="currentColor" strokeWidth="1" />
          <path d="M132 224 L226 224 L226 242 L132 242 Z" fill="var(--field)" stroke="currentColor" strokeWidth="1" />
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1={140 + i * 13} y1="228" x2={140 + i * 13} y2="238" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />)}
          {Array.from({ length: 4 }, (_, i) => <line key={'d' + i} x1="150" y1={254 + i * 11} x2="208" y2={254 + i * 11} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.4" />)}
          <path d="M166 192 L192 192 L196 220 L162 220 Z" fill={`url(#${u}-h3)`} stroke="currentColor" strokeWidth="1" />
          <line x1="163" y1="199" x2="195" y2="199" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.6" />
          {/* foremast, on the forecastle forward of the stow */}
          <line x1="564" y1={deck(564)} x2="564" y2="218" stroke="currentColor" strokeWidth="1" />
          <line x1="550" y1="232" x2="578" y2="232" stroke="currentColor" strokeWidth="0.8" />

          {/* deck stow: six bays, two tiers. The tones alternate bay to bay, because a stow of identical boxes in
              one tone reads as a wall; and the lower tier takes a step of shade from the tier standing over it. */}
          {Array.from({ length: 6 }, (_, i) => {
            const x = 240 + i * 52, d = deck(x)
            return (
              <g key={i}>
                <Box u={u} x={x} y={d - 36} w={46} h={18} tone={i % 2 ? 'h1' : 'h2'} />
                <Box u={u} x={x} y={d - 18} w={46} h={18} tone={i % 2 ? 'h2' : 'h3'} />
              </g>
            )
          })}
          {/* the financed container: the one navy object on the plate */}
          {(() => { const x = 396, d = deck(x)
            return (
              <g>
                <rect x={x} y={d - 55} width="46" height="18" fill="var(--navy)" stroke="var(--navy)" strokeWidth="0.8" />
                {/* corrugation across the side wall and the door end's locking bars: a dry box, not a tank frame */}
                <path d={`M${x + 4} ${d - 54} v16 M${x + 42} ${d - 54} v16`} fill="none" stroke="var(--field)" strokeOpacity="0.85" strokeWidth="0.8" />
                <path d={Array.from({ length: 7 }, (_, i) => `M${x + 9 + i * 4.5} ${d - 52} v12`).join(' ')} fill="none" stroke="var(--field)" strokeOpacity="0.55" strokeWidth="0.6" />
                <line x1={x + 23} y1={d - 67} x2={x + 23} y2={d - 55} stroke="var(--navy)" strokeWidth="0.8" />
                <text className="eng-lbl-strong" x={x + 23} y={d - 75} textAnchor="middle" fill="var(--navy)">TKLU 740211-5</text>
              </g>
            ) })()}

          {/* bow wave and wake */}
          <g stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.32" fill="none">
            <path d="M576 336 q 22 5 42 2" />
            <path d="M580 342 q 26 5 48 1" />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${112 - i * 8} ${340 + i * 5} q -32 ${4 + i} -70 ${1 + i}`} />)}
          </g>
        </g>
      </g>

      <Foot left="36°40′N 122°10′E · YELLOW SEA" right="eBL TO ORDER OF THE ISSUER" />
    </svg>
  )
}

/** Plate II. The bonded zone: gantry, the bonded warehouse that holds the pellets, the box under the spreader. */
export function PlateTerminal() {
  const u = useId().replace(/:/g, '')
  const quay = 372
  return (
    <svg className="eng" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Engraved plate: a gantry crane beside a bonded warehouse, lifting the financed container.">
      <defs>
        <HatchDefs uid={u} />
        <clipPath id={`${u}-scene`}><rect x="0" y="0" width={W} height={FOOT - 14} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="var(--field)" />

      <g clipPath={`url(#${u}-scene)`}>
      {/* the apron, with the crane rails the gantry runs on */}
      <rect x="0" y={quay} width={W} height={FOOT - quay} fill={`url(#${u}-stip)`} />
      <line x1="0" y1={quay} x2={W} y2={quay} stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.55" />
      {[380, 392].map((y) => <line key={y} x1="0" y1={y} x2={W} y2={y} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.3" />)}

      {/* the bonded zone behind: a warehouse row and the customs fence that bounds the zone */}
      <g stroke="currentColor" fill="none">
        <path d="M34 152 L34 128 L96 108 L158 128 L158 152" strokeWidth="0.8" strokeOpacity="0.8" />
        <path d="M158 152 L158 132 L214 114 L270 132 L270 152" strokeWidth="0.8" strokeOpacity="0.65" />
        <line x1="28" y1="152" x2="284" y2="152" strokeWidth="0.9" strokeOpacity="0.75" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={40 + i * 28} y1="152" x2={40 + i * 28} y2="140" strokeWidth="0.45" strokeOpacity="0.32" />)}
        {/* the customs fence, running out to the gantry: posts, three wires, the top raked outward */}
        <path d="M28 170 L318 170 M28 176 L318 176 M28 182 L318 182" strokeWidth="0.5" strokeOpacity="0.4" />
        {Array.from({ length: 13 }, (_, i) => <path key={'f' + i} d={`M${32 + i * 23} 186 L${32 + i * 23} 166 l 3 -3`} strokeWidth="0.55" strokeOpacity="0.45" />)}
      </g>

      {/* the bonded warehouse: a portal-frame shed, long wall lit, gable end in shade, throwing its shadow across the
          apron to the right. The pellets are held here, unstuffed from their liners, under a receipt to the SPV's order. */}
      <Shadow u={u} x={44} w={252} y={quay} len={30} />
      {(() => {
        const x0 = 44, x1 = 272, gx = 296, eave = 246, ridge = 226
        return (
          <g>
            {/* an opaque ground first, so the fence behind does not read through the shed */}
            <rect x={x0} y={eave} width={gx - x0} height={quay - eave} fill="var(--field)" stroke="none" />
            {/* long wall in light tone, cladding ruled vertically */}
            <rect x={x0} y={eave} width={x1 - x0} height={quay - eave} fill={`url(#${u}-h1)`} stroke="none" />
            {Array.from({ length: Math.floor((x1 - x0) / 6) }, (_, i) => (
              <line key={i} x1={x0 + 4 + i * 6} y1={eave + 2} x2={x0 + 4 + i * 6} y2={quay} stroke="currentColor" strokeWidth="0.35" strokeOpacity="0.28" />
            ))}
            {/* a band of rooflights under the eaves */}
            <line x1={x0} y1={eave + 10} x2={x1} y2={eave + 10} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.5" />
            {Array.from({ length: 12 }, (_, i) => <rect key={'w' + i} x={x0 + 8 + i * 19} y={eave + 3} width="11" height="5" fill={`url(#${u}-x4)`} stroke="none" />)}
            <rect x={x0} y={eave} width={x1 - x0} height={quay - eave} fill="none" stroke="currentColor" strokeWidth="1" />
            {/* the gable end, turned into shade */}
            <path d={`M${x1} ${eave} L${(x1 + gx) / 2} ${ridge} L${gx} ${eave} L${gx} ${quay} L${x1} ${quay} Z`} fill={`url(#${u}-x3)`} stroke="currentColor" strokeWidth="0.9" />
            {/* the roof, a shallow pitch seen from the long side, falling away from the light */}
            <path d={`M${x0 - 8} ${eave} L${x0 + 6} ${ridge} L${(x1 + gx) / 2} ${ridge} L${x1} ${eave} Z`} fill="var(--field)" stroke="none" />
            <path d={`M${x0 - 8} ${eave} L${x0 + 6} ${ridge} L${(x1 + gx) / 2} ${ridge} L${x1} ${eave} Z`} fill={`url(#${u}-h2)`} stroke="currentColor" strokeWidth="0.9" />
            {/* roller doors on the apron, slatted; the stacked boxes stand in front of their feet */}
            {[64, 144, 224].map((dx) => (
              <g key={dx}>
                <rect x={dx} y={284} width="40" height={quay - 284} fill={`url(#${u}-h2)`} stroke="currentColor" strokeWidth="0.8" />
                {Array.from({ length: 8 }, (_, j) => <line key={j} x1={dx + 1} y1={290 + j * 6} x2={dx + 39} y2={290 + j * 6} stroke="currentColor" strokeWidth="0.4" strokeOpacity="0.45" />)}
              </g>
            ))}
          </g>
        )
      })()}
      <text className="eng-lbl" x="44" y="212">BONDED WAREHOUSE No. 3 · TIANJIN</text>

      {/* gantry */}
      <g fill="none" stroke="currentColor">
        <path d={`M322 ${quay} L322 96 M530 ${quay} L530 96`} strokeWidth="1.4" />
        <path d={`M306 ${quay} L306 120 M546 ${quay} L546 120`} strokeWidth="0.6" strokeOpacity="0.4" />
        <path d="M270 96 L638 96" strokeWidth="1.4" />
        <path d="M270 108 L638 108" strokeWidth="0.6" strokeOpacity="0.45" />
        <path d="M322 150 L530 150" strokeWidth="1" />
        <path d="M322 150 L374 96 M530 150 L478 96" strokeWidth="0.6" strokeOpacity="0.5" />
        {/* legs braced */}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M322 ${170 + i * 52} L306 ${196 + i * 52}`} strokeWidth="0.5" strokeOpacity="0.4" />)}
        {/* bogies, straddling the crane rails */}
        <path d={`M308 ${quay} l 0 -10 l 28 0 l 0 10 M516 ${quay} l 0 -10 l 28 0 l 0 10`} strokeWidth="0.9" />
      </g>

      {/* trolley, spreader and the box */}
      <g>
        <rect x="452" y="86" width="40" height="14" fill={`url(#${u}-h3)`} stroke="currentColor" strokeWidth="0.9" />
        <line x1="462" y1="100" x2="462" y2="206" stroke="currentColor" strokeWidth="0.6" />
        <line x1="482" y1="100" x2="482" y2="206" stroke="currentColor" strokeWidth="0.6" />
        <rect x="444" y="206" width="56" height="7" fill="var(--field)" stroke="currentColor" strokeWidth="0.9" />
        <rect x="444" y="215" width="56" height="23" fill="var(--navy)" stroke="var(--navy)" strokeWidth="0.8" />
        <path d="M448 215 v23 M496 215 v23" fill="none" stroke="var(--field)" strokeOpacity="0.85" strokeWidth="0.8" />
        <path d={Array.from({ length: 8 }, (_, i) => `M${453 + i * 5} 218 v17`).join(' ')} fill="none" stroke="var(--field)" strokeOpacity="0.55" strokeWidth="0.6" />
        <text className="eng-lbl-strong" x="516" y="230" fill="var(--navy)">20′ DRY, LINED</text>
      </g>

      {/* stacked boxes on the apron, opaque so the warehouse does not read through them */}
      {[0, 1, 2, 3].map((i) => <Shadow key={'bs' + i} u={u} x={72 + i * 58} w={52} y={quay} len={16} tone="x3" />)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Box u={u} x={72 + i * 58} y={quay - 22} />
          {i < 3 && <Box u={u} x={72 + i * 58} y={quay - 44} tone="h2" />}
        </g>
      ))}
      {/* a second block under the seaward cantilever, waiting to be lifted */}
      {[0, 1].map((i) => <Shadow key={'rs' + i} u={u} x={562 + i * 58} w={52} y={quay} len={16} tone="x3" />)}
      {[0, 1].map((i) => (
        <g key={'r' + i}>
          <Box u={u} x={562 + i * 58} y={quay - 22} />
          <Box u={u} x={562 + i * 58} y={quay - 44} tone="h2" />
        </g>
      ))}
      {/* a man at the foot of the landward leg, so the gantry has a size */}
      <Figure x={296} y={quay} />
      </g>

      <Foot left="TIANJIN · BONDED ZONE" right="WAREHOUSE RECEIPT TJ-BT-5521 · ≤ 80%" />
    </svg>
  )
}

/** Plate III. The five instruments, laid one over another, with the seal on the uppermost. */
export function PlateDocuments() {
  const u = useId().replace(/:/g, '')
  const sheets = [
    { x: 92, y: 120, t: 'SMGS 00417' },
    { x: 128, y: 148, t: 'INSPECTION TJ-26-0912' },
    { x: 164, y: 176, t: 'WAREHOUSE RECEIPT TJ-BT-5521' },
    { x: 200, y: 204, t: 'eBL TJBU-88112' },
    { x: 236, y: 232, t: 'LC 2026-3391' },
  ]
  return (
    <svg className="eng" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Engraved plate: five executed instruments laid one over another, the seal on the uppermost.">
      <defs><HatchDefs uid={u} /></defs>
      <rect width={W} height={H} fill="var(--field)" />
      {/* desk tone */}
      <rect x="46" y="64" width={W - 92} height={H - 128} fill={`url(#${u}-h1)`} opacity="0.3" />
      <rect x="46" y="64" width={W - 92} height={H - 128} fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.35" />

      {sheets.map((s, i) => (
        <g key={s.t}>
          {/* cast shadow as hatching, not as a blur */}
          <path d={`M${s.x + 6} ${s.y + 6} l 236 0 l 0 108 l -236 0 Z`} fill={`url(#${u}-h4)`} opacity="0.5" />
          <rect x={s.x} y={s.y} width="236" height="108" fill="var(--field)" stroke="currentColor" strokeWidth="0.9" />
          {/* ruled entries */}
          <line x1={s.x + 14} y1={s.y + 26} x2={s.x + 128} y2={s.y + 26} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.45" />
          {Array.from({ length: 4 }, (_, j) => (
            <line key={j} x1={s.x + 14} y1={s.y + 44 + j * 13} x2={s.x + (j % 2 ? 176 : 214)} y2={s.y + 44 + j * 13} stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.28" />
          ))}
          <text className="eng-lbl" x={s.x + 14} y={s.y + 18} fill={i === 4 ? 'var(--navy)' : undefined}>{s.t}</text>
          {/* each sheet carries its own small seal, struck a degree off square */}
          <g transform={`translate(${s.x + 196} ${s.y + 78}) rotate(-8)`}>
            <circle r="15" fill="none" stroke="var(--navy)" strokeWidth="1.1" strokeOpacity="0.8" />
            <circle r="11.5" fill="none" stroke="var(--navy)" strokeWidth="0.5" strokeOpacity="0.6" />
            <path d="M-5 0 l 3.5 3.5 l 7 -7" fill="none" stroke="var(--navy)" strokeWidth="1.6" strokeOpacity="0.9" />
          </g>
        </g>
      ))}

      {/* the notes that issue against them: senior and junior, in USDT, advanced up to the cap the documents allow */}
      <g transform="translate(408 96) rotate(6)">
        <rect x="0" y="0" width="212" height="124" fill="var(--field)" stroke="var(--navy)" strokeWidth="1.2" />
        <rect x="6" y="6" width="200" height="112" fill="none" stroke="var(--navy)" strokeWidth="0.4" strokeOpacity="0.5" />
        <text className="eng-lbl" x="18" y="30" fill="var(--navy)">CARGO NOTES · USDT</text>
        <text x="18" y="70" fill="var(--ink)" style={{ fontFamily: 'var(--display)', fontWeight: 400, fontSize: 30, letterSpacing: '-0.02em' }}>≤ 80%</text>
        <line x1="18" y1="84" x2="194" y2="84" stroke="var(--navy)" strokeWidth="0.4" strokeOpacity="0.5" />
        <text className="eng-lbl" x="18" y="102">ADVANCE · SENIOR / JUNIOR</text>
      </g>

      <Foot left="FIVE INSTRUMENTS, EACH EXECUTED BY ITS ISSUER" right="THE BORROWER EXECUTES NONE" />
    </svg>
  )
}
