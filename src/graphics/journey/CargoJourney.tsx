import { useEffect, useId, useRef, type CSSProperties } from 'react'
import './journey.css'
import type { SceneStyle } from '../../theme/ThemeContext'
import { DEAL } from '../../deals'

/**
 * The cargo journey. One tank container of biofuel feedstock goes by rail from the renderer's gate in Mongolia, across
 * the border at Zamyn-Üüd, into the Tianjin bonded tank terminal, up on a gantry crane, onto a ship, across the Yellow
 * Sea to Busan. Five stamps appear where each document is signed: SMGS note at the gate, assay and tank receipt at the
 * terminal, eBL when the ship sails, the LC at the buyer. The note is repaid at the end.
 *
 * Scene: 1600 × 440 user units. Ground at y = 330, water at y = 340. See journey.css for the timeline.
 *
 * drive = 'loop'   plays on a 28 s cycle
 * drive = 'scroll' scrubs with the page: progress 0..1 while the scene's wrapper crosses the viewport
 * drive = 'still'  a frozen frame at `at` (0..1)
 */
export type JourneyDrive = 'loop' | 'scroll' | 'still'

/** The five documents, where they are signed in the scene and when (fraction of the cycle). */
const STAMPS: { key: string; x: number; y: number; at: number; short: string; day: number; anchorY: number }[] = [
  { key: 'smgs', x: 150, y: 196, at: 0.10, short: 'SMGS note', day: 2, anchorY: 300 },
  { key: 'assay', x: 742, y: 150, at: 0.395, short: 'Assay', day: 11, anchorY: 250 },
  { key: 'receipt', x: 866, y: 150, at: 0.425, short: 'Tank receipt', day: 11, anchorY: 258 },
  { key: 'ebl', x: 1180, y: 206, at: 0.585, short: 'eBL', day: 20, anchorY: 262 },
  { key: 'lc', x: 1500, y: 176, at: 0.885, short: 'Letter of credit', day: 33, anchorY: 250 },
]

const PLACES: { x: number; name: string; sub: string; anchor?: 'start' | 'middle' | 'end' }[] = [
  { x: 150, name: DEAL.corridor.origin, sub: 'renderer\'s gate · 0%' },
  { x: 450, name: DEAL.corridor.border, sub: 'border · rail · 40%' },
  { x: 830, name: DEAL.corridor.port, sub: 'bonded tank terminal · 80%' },
  { x: 1180, name: 'Yellow Sea', sub: 'at sea under eBL · 80%' },
  { x: 1560, name: DEAL.corridor.destination, sub: 'discharge · LC · repaid', anchor: 'end' },
]

function stampKeyframes(id: string) {
  return STAMPS.map((s) => {
    const a = (s.at * 100).toFixed(1), b = ((s.at + 0.012) * 100).toFixed(1), c = ((s.at + 0.03) * 100).toFixed(1)
    return `@keyframes ${id}-${s.key}{0%,${a}%{opacity:0;transform:scale(1.9)}${b}%{opacity:1;transform:scale(.9)}${c}%{transform:scale(1)}96%{opacity:1;transform:scale(1)}99%,100%{opacity:0;transform:scale(1)}}`
  }).join('')
}

/** A 20′ ISO tank container drawn at its own origin: 56 × 24, frame plus the horizontal tank. */
function TankContainer() {
  return (
    <g>
      <rect className="jy-box-frame" x="0" y="0" width="56" height="24" rx="2" />
      <rect className="jy-box-tank" x="6" y="5" width="44" height="14" rx="7" />
      <path className="jy-box-tank" d="M4 0v24M52 0v24" />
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

export default function CargoJourney({ style = 'line', drive = 'loop', at = 0.43, className = '', caption = true }: {
  style?: SceneStyle; drive?: JourneyDrive; at?: number; className?: string; caption?: boolean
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
  const cls = `jy jy-${style} jy-${drive} ${className}`.trim()
  const svgStyle = drive === 'still' ? ({ '--jy-p': at } as CSSProperties) : undefined

  return (
    <svg ref={ref} className={cls} style={svgStyle} viewBox="0 0 1600 440" preserveAspectRatio="xMidYMax slice" role="img"
      aria-label="A tank container of biofuel feedstock travels by rail from Mongolia across the border to the Tianjin bonded terminal, is lifted by a gantry crane onto a ship, and sails to Busan where the letter of credit pays and the note is repaid. Stamps mark where each document is signed.">
      <defs>
        <linearGradient id="jy-sky-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky-2)" /><stop offset="1" stopColor="var(--sky)" /></linearGradient>
        <pattern id="jy-grid-pat" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="var(--franc)" strokeOpacity=".14" strokeWidth=".8" /></pattern>
        <clipPath id={`${uid}-below-beam`}><rect x="860" y="146" width="380" height="300" /></clipPath>
        <clipPath id={`${uid}-sea`}><rect x="1000" y="300" width="600" height="140" /></clipPath>
        <style>{stampKeyframes(uid)}</style>
      </defs>

      {/* ---- background ---- */}
      <rect className="jy-sky" width="1600" height="440" />
      <rect className="jy-grid" width="1600" height="440" />
      <circle className="jy-sun" cx="1340" cy="118" r="24" />
      {/* mountains, Mongolia */}
      <path className="jy-mtn jy-mtn-2" d="M0 330 L40 290 L110 250 L170 288 L230 240 L300 300 L360 262 L430 306 L500 330 Z" />
      <path className="jy-mtn" d="M0 330 L60 300 L120 268 L190 300 L260 262 L330 310 L390 284 L470 330 Z" />
      {/* land: from the gate to the quay */}
      <path className="jy-land jy-fill" d="M0 330 H1000 V440 H0 Z" />
      {/* sea */}
      <path className="jy-sea-fill" d="M1000 340 H1600 V440 H1000 Z" />
      <g clipPath={`url(#${uid}-sea)`}>
        <g className="jy-waves"><path className="jy-wave" d={wavePath(346)} /><path className="jy-wave-2" d={wavePath(372)} /></g>
        <g className="jy-waves-2"><path className="jy-wave-2" d={wavePath(359)} /><path className="jy-wave-2" d={wavePath(392)} /></g>
      </g>
      <line className="jy-ground" x1="0" y1="330" x2="1000" y2="330" />

      {/* ---- rail ---- */}
      {sleepers.map((x) => <line key={x} className="jy-sleeper" x1={x} y1="326" x2={x + 8} y2="336" />)}
      <line className="jy-rail" x1="-440" y1="327" x2="1000" y2="327" />
      <line className="jy-rail" x1="-440" y1="333" x2="1000" y2="333" />

      {/* ---- renderer's gate, Ulaanbaatar ---- */}
      <g>
        <rect className="jy-bldg" x="86" y="270" width="96" height="60" />
        <rect className="jy-bldg jy-bldg-2" x="182" y="286" width="36" height="44" />
        <rect className="jy-bldg" x="104" y="238" width="10" height="34" />
        <path className="jy-crane-2" d="M226 330 V262 H236 V330" />
        <g className="jy-smoke"><circle cx="109" cy="236" r="5" /></g>
        <g className="jy-smoke"><circle cx="109" cy="236" r="5" /></g>
        <g className="jy-smoke"><circle cx="109" cy="236" r="5" /></g>
      </g>

      {/* ---- border, Zamyn-Üüd ---- */}
      <g>
        <line className="jy-border" x1="450" y1="120" x2="450" y2="330" />
        <path className="jy-crane" d="M430 330 V250 H470 V330" />
        <path className="jy-crane-2" d="M436 250 V236 M464 250 V236" />
        <path className="jy-flag" d="M436 236 h14 l-3 4 3 4 h-14 z" />
        <path className="jy-flag" d="M464 236 h14 l-3 4 3 4 h-14 z" />
      </g>

      {/* ---- Tianjin: bonded tank terminal + gantry crane ---- */}
      <g>
        <rect className="jy-tank" x="748" y="252" width="44" height="78" rx="6" />
        <rect className="jy-tank" x="802" y="252" width="44" height="78" rx="6" />
        <rect className="jy-tank" x="856" y="262" width="36" height="68" rx="6" />
        <path className="jy-crane-2" d="M748 262 H892 M748 300 H892" />
        {/* quay: concrete edge stepping down to water */}
        <path className="jy-quay" d="M940 318 H1000 V340 H960 V330 H940 Z" />
        {/* crane: portal legs, back legs, beam with cantilever over water */}
        <path className="jy-crane-2" d="M934 330 V150 M1074 330 V150 M934 150 H1210" />
        <path className="jy-crane" d="M920 330 V140 M1060 330 V140 M880 140 H1200 M920 140 L960 200 M1060 140 L1020 200 M920 200 H1060" />
        <path className="jy-crane-2" d="M1200 140 L1180 160 M880 140 L900 160 M1060 140 L1100 90 L1030 90" />
        <path className="jy-beacon" d="M1100 90 v-8" style={{ stroke: 'var(--bad)', strokeWidth: 2 } as CSSProperties} />
        {/* trolley + hoist */}
        <g clipPath={`url(#${uid}-below-beam)`}>
          <g className="jy-trolley">
            <rect className="jy-spreader" x="-16" y="136" width="32" height="10" rx="2" />
            <g className="jy-hoist">
              <line className="jy-cable" x1="-10" y1="-300" x2="-10" y2="0" />
              <line className="jy-cable" x1="10" y1="-300" x2="10" y2="0" />
              <rect className="jy-spreader" x="-30" y="0" width="60" height="8" rx="1.5" />
            </g>
          </g>
        </g>
      </g>

      {/* ---- Busan: discharge dock + the bank ---- */}
      <g>
        <path className="jy-dock" d="M1540 318 H1600 V340 H1540 Z" />
        <rect className="jy-bldg" x="1500" y="250" width="30" height="68" />
        <rect className="jy-bldg jy-bldg-2" x="1536" y="230" width="64" height="88" />
        <path className="jy-crane-2" d="M1548 244 V318 M1560 244 V318 M1572 244 V318 M1584 244 V318 M1536 244 H1600" />
        <rect className="jy-tank" x="1520" y="262" width="0" height="0" />
      </g>

      {/* ---- blueprint dimensions ---- */}
      <g className="jy-dim">
        <line x1="150" y1="412" x2="830" y2="412" /><line x1="150" y1="406" x2="150" y2="418" /><line x1="830" y1="406" x2="830" y2="418" />
        <text x="490" y="408" textAnchor="middle">rail · 9 days · consignment note · ≤ 40 %</text>
        <line x1="1000" y1="412" x2="1560" y2="412" /><line x1="1000" y1="406" x2="1000" y2="418" /><line x1="1560" y1="406" x2="1560" y2="418" />
        <text x="1280" y="408" textAnchor="middle">sea · 4 days · eBL to the SPV's order · ≤ 80 %</text>
        <line x1="1230" y1="120" x2="1230" y2="240" /><text x="1236" y="180" transform="rotate(90 1236 180)" textAnchor="middle">lift · 20′ ISO tank · 21 t</text>
        <line x1="60" y1="60" x2="1580" y2="60" /><text x="820" y="56" textAnchor="middle">expected redemption day 40 · legal final day 90</text>
      </g>

      {/* ---- actors ---- */}
      <g className="jy-train">
        {/* flat wagon */}
        <rect className="jy-wagon" x="0" y="306" width="80" height="10" rx="1" />
        <Wheel cx={14} cy={322} /><Wheel cx={30} cy={322} /><Wheel cx={50} cy={322} /><Wheel cx={66} cy={322} />
        {/* coupling */}
        <line className="jy-crane-2" x1="80" y1="311" x2="92" y2="311" />
        {/* locomotive */}
        <path className="jy-loco" d="M92 330 V300 H150 L164 296 H182 V330 Z" />
        <rect className="jy-loco" x="150" y="286" width="26" height="14" rx="2" />
        <Wheel cx={106} cy={322} r={6} /><Wheel cx={124} cy={322} r={6} /><Wheel cx={150} cy={322} r={6} /><Wheel cx={168} cy={322} r={6} />
        <g className="jy-smoke"><circle cx="100" cy="298" r="4" /></g>
        <g className="jy-smoke"><circle cx="100" cy="298" r="4" /></g>
      </g>

      <g className="jy-ship">
        <g className="jy-bob">
          <path className="jy-hull" d="M0 300 H222 L244 316 L216 352 H16 L0 330 Z" />
          <rect className="jy-super" x="14" y="262" width="48" height="38" rx="2" />
          <rect className="jy-super" x="22" y="248" width="14" height="14" rx="1" />
          <path className="jy-crane-2" d="M20 272 H56 M20 282 H56" />
          {/* other boxes already on deck */}
          <rect className="jy-wagon" x="130" y="286" width="40" height="14" rx="1" />
          <rect className="jy-wagon" x="176" y="286" width="34" height="14" rx="1" />
        </g>
      </g>

      <g className="jy-box"><g className="jy-bob"><TankContainer /></g></g>

      {/* ---- stamps ---- */}
      {STAMPS.map((s) => {
        const doc = DEAL.documents.find((d) => d.key === s.key)
        return (
          <g key={s.key} className="jy-stamp" style={{ animationName: `${uid}-${s.key}` }}>
            <line className="jy-stamp-line" x1={s.x} y1={s.y + 16} x2={s.x} y2={s.anchorY} />
            <circle className="jy-stamp-ring" cx={s.x} cy={s.y} r="14" />
            <path className="jy-stamp-tick" d={`M${s.x - 6} ${s.y} l4 4 l8 -8`} />
            <text className="jy-lbl-strong" x={s.x} y={s.y - 22} textAnchor="middle">{s.short}</text>
            <text className="jy-tiny" x={s.x} y={s.y - 36} textAnchor="middle">day {s.day} · {doc?.role ?? ''}</text>
          </g>
        )
      })}
      <g className="jy-repaid">
        <rect className="jy-repaid-ring" x="1408" y="96" width="150" height="34" rx="17" />
        <text className="jy-lbl-strong" x="1483" y="118" textAnchor="middle" style={{ letterSpacing: '.12em' }}>Repaid · day 40</text>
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
