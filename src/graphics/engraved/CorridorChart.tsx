import { useId } from 'react'
import { HatchDefs } from './engraving'
import './engraved.css'
import { DEAL } from '../../deals'

/**
 * The corridor as a chart, in the conventions of an Admiralty sheet: graticule, a compass rose with rhumb lines
 * radiating from it, soundings in the water, depth contours, a dashed course line annotated with its bearing, and a
 * title block in the corner carrying the scale, the projection and the disclaimer.
 *
 * Coastlines are hand-simplified to a few dozen points, which is why the sheet says SCHEMATIC. The point of the plate
 * is the leg structure and where the advance rate changes, not navigation.
 */

const W = 960, H = 540
const LON0 = 105, LON1 = 135, LAT0 = 32.5, LAT1 = 49.5
const M = { l: 34, r: 34, t: 26, b: 34 }
const px = (lon: number) => M.l + ((lon - LON0) / (LON1 - LON0)) * (W - M.l - M.r)
const py = (lat: number) => M.t + (1 - (lat - LAT0) / (LAT1 - LAT0)) * (H - M.t - M.b)
const line = (pts: [number, number][]) => pts.map(([lo, la], i) => `${i ? 'L' : 'M'}${px(lo).toFixed(1)} ${py(la).toFixed(1)}`).join(' ')

/**
 * Shore hachures: the short ticks a chart engraver ran inland of the coastline instead of filling the land. Each tick
 * is struck to the left of the direction of travel, so both coasts are traced with the land on the left and no polygon
 * has to be closed — which is what went wrong when the land was filled.
 */
function hachures(pts: [number, number][], step = 13, len = 4.5): string {
  const sp = pts.map(([lo, la]) => [px(lo), py(la)] as [number, number])
  const out: string[] = []
  let carry = 0
  for (let i = 0; i < sp.length - 1; i++) {
    const [x1, y1] = sp[i], [x2, y2] = sp[i + 1]
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy)
    if (L < 0.01) continue
    const ux = dx / L, uy = dy / L, nx = uy, ny = -ux
    for (let d = carry; d < L; d += step) {
      const x = x1 + ux * d, y = y1 + uy * d
      out.push(`M${x.toFixed(1)} ${y.toFixed(1)} l ${(nx * len).toFixed(1)} ${(ny * len).toFixed(1)}`)
    }
    carry = step - ((L - carry) % step)
  }
  return out.join(' ')
}

/**
 * China: the Yangtze mouth north along the Jiangsu shore, east round the Shandong peninsula, west into the Bohai as
 * far as Tianjin, north round the gulf, south down the Liaodong peninsula to Dalian and back up to the Yalu.
 * Traced with the land always on the left, so the hachures fall inland the whole way.
 */
const CHINA: [number, number][] = [
  [121.5, 31.6], [121.0, 32.5], [120.5, 33.5], [120.0, 34.3], [119.3, 34.8],
  [119.2, 35.2], [119.6, 35.5], [120.0, 35.9], [120.4, 36.1], [121.0, 36.4], [121.7, 36.6],
  [122.5, 36.9], [122.7, 37.4], [122.0, 37.5], [121.2, 37.6], [120.3, 37.8], [119.5, 37.4],
  [118.9, 38.1], [118.4, 38.2], [117.9, 38.4], [117.6, 38.8], [117.7, 39.1],
  [118.2, 39.2], [119.0, 39.4], [119.8, 39.9], [120.9, 40.2],
  [121.3, 39.5], [121.6, 39.0], [121.9, 38.9], [122.5, 39.4], [123.2, 39.7], [123.8, 39.9], [124.3, 40.0],
]
/** Korea: the Yalu south down the west coast, round the southern capes at Mokpo and Busan, north to Wonsan. */
const KOREA: [number, number][] = [
  [124.4, 40.0], [124.9, 39.8], [125.3, 39.6], [125.0, 38.8], [125.4, 38.2], [126.1, 37.8],
  [126.4, 37.5], [126.2, 37.0], [126.5, 36.7], [126.3, 36.3], [126.5, 35.9], [126.4, 35.4],
  [126.2, 34.8], [126.5, 34.3], [127.3, 34.4], [127.8, 34.7], [128.4, 34.9], [128.7, 35.1],
  [129.1, 35.1], [129.4, 35.5], [129.5, 36.0], [129.4, 36.5], [129.2, 37.0], [128.8, 37.8],
  [128.4, 38.5], [128.3, 38.8],
]
/** Interior: the rail corridor's country, drawn only as a border so the sheet stays a chart. */
const BORDER_MN: [number, number][] = [[104, 41.8], [107.5, 42.2], [110.2, 42.6], [111.9, 43.6], [114.5, 45.4], [117.4, 46.6], [119.7, 46.6]]

/** dx/dy are the offset of the label block from the node, in plate units; the sub sits 12 below the name. */
type Node = { k: string; lon: number; lat: number; name: string; sub: string; hot?: boolean; anchor: 'start' | 'end'; dx: number; dy: number }
const NODES: Node[] = [
  { k: 'ub', lon: 106.9, lat: 47.9, name: DEAL.corridor.origin, sub: "renderer's gate · advance nil", anchor: 'start', dx: 13, dy: 0 },
  { k: 'zy', lon: 111.9, lat: 43.6, name: DEAL.corridor.border, sub: 'border · rail · ≤ 40%', anchor: 'start', dx: 13, dy: 0 },
  { k: 'tj', lon: 117.7, lat: 39.1, name: DEAL.corridor.port, sub: 'bonded terminal · ≤ 80%', hot: true, anchor: 'end', dx: -13, dy: 22 },
  { k: 'bs', lon: 129.0, lat: 35.1, name: DEAL.corridor.destination, sub: 'discharge · LC paid', hot: true, anchor: 'start', dx: 20, dy: 2 },
]
const RAIL: [number, number][] = [[106.9, 47.9], [108.4, 46.2], [110.2, 44.6], [111.9, 43.6], [113.1, 41.8], [113.9, 40.9], [115.5, 40.4], [116.4, 39.9], [117.7, 39.1]]
const COURSE = `M${px(117.7)} ${py(39.1)} C ${px(121.0)} ${py(38.5)}, ${px(122.6)} ${py(36.8)}, ${px(124.8)} ${py(35.6)} S ${px(127.4)} ${py(34.4)}, ${px(129.0)} ${py(35.1)}`

/** Soundings: fathoms, scattered in the water the way a surveyor's leadline left them. */
const SOUNDINGS: [number, number, number][] = [
  [122.8, 38.4, 18], [124.6, 38.0, 33], [125.6, 36.6, 46],
  [123.8, 33.4, 58], [125.4, 33.0, 72], [128.4, 33.6, 84],
  [121.4, 33.2, 24], [120.6, 34.2, 16],
]

/** A 32-point compass rose: eight principal points filled, eight half-points, sixteen by-points as ticks. */
function CompassRose({ x, y, r }: { x: number; y: number; r: number }) {
  const pts = Array.from({ length: 32 }, (_, i) => (i / 32) * Math.PI * 2 - Math.PI / 2)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="chart-rose" r={r} />
      <circle className="chart-rose" r={r * 0.72} strokeOpacity="0.35" />
      <circle className="chart-rose" r={r * 0.2} />
      {pts.map((t, i) => {
        const major = i % 8 === 0, half = i % 4 === 0, len = major ? r : half ? r * 0.82 : r * 0.72
        if (major || half) {
          const w = major ? 0.09 : 0.055
          return (
            <path key={i} className="chart-rose-fill" fillOpacity={major ? 0.5 : 0.28}
              d={`M${(Math.cos(t) * len).toFixed(1)} ${(Math.sin(t) * len).toFixed(1)}
                  L${(Math.cos(t + w) * r * 0.2).toFixed(1)} ${(Math.sin(t + w) * r * 0.2).toFixed(1)}
                  L${(Math.cos(t - w) * r * 0.2).toFixed(1)} ${(Math.sin(t - w) * r * 0.2).toFixed(1)} Z`} />
          )
        }
        return <line key={i} className="chart-rose" x1={Math.cos(t) * r * 0.88} y1={Math.sin(t) * r * 0.88} x2={Math.cos(t) * r} y2={Math.sin(t) * r} strokeOpacity="0.4" />
      })}
      {/* the north point, drawn long as the engravers did */}
      <path className="chart-rose-fill" fillOpacity="0.85" d={`M0 ${-r * 1.24} L${r * 0.1} ${-r * 0.2} L${-r * 0.1} ${-r * 0.2} Z`} />
      <text x="0" y={-r * 1.34} textAnchor="middle" className="eng-lbl-strong" style={{ fontSize: 9 }}>N</text>
    </g>
  )
}

export default function CorridorChart() {
  const u = useId().replace(/:/g, '')
  // The rose lives in the empty north-east of the sheet, clear of the corridor and of the Busan legend.
  const roseX = px(132.0), roseY = py(46.0)
  return (
    <svg className="eng" viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label="A chart of the corridor: rail from Ulaanbaatar through Zamyn-Üüd to Tianjin, then the sea leg across the Yellow Sea to Busan, with the advance rate marked at each stage.">
      <defs>
        <HatchDefs uid={u} />
        <clipPath id={`${u}-plate`}><rect x={M.l} y={M.t} width={W - M.l - M.r} height={H - M.t - M.b} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="var(--field)" />

      <g clipPath={`url(#${u}-plate)`}>
        <rect x={M.l} y={M.t} width={W - M.l - M.r} height={H - M.t - M.b} className="chart-sea" />

        {/* graticule, every two degrees */}
        {Array.from({ length: 15 }, (_, i) => LON0 + 1 + i * 2).map((lo) => <line key={'x' + lo} className="chart-grat" x1={px(lo)} y1={M.t} x2={px(lo)} y2={H - M.b} />)}
        {Array.from({ length: 9 }, (_, i) => 34 + i * 2).map((la) => <line key={'y' + la} className="chart-grat" x1={M.l} y1={py(la)} x2={W - M.r} y2={py(la)} />)}

        {/* rhumb lines from the rose */}
        {Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2).map((t, i) => (
          <line key={i} className="chart-rhumb" x1={roseX} y1={roseY} x2={roseX + Math.cos(t) * 1600} y2={roseY + Math.sin(t) * 1600} />
        ))}

        {/* coastlines, with shore hachures struck inland instead of a tinted fill */}
        {[CHINA, KOREA].map((c, i) => (
          <path key={i} d={hachures(c, 7.5, 5.5)} fill="none" stroke="var(--ink)" strokeWidth="0.5" strokeOpacity="0.34" />
        ))}
        {[CHINA, KOREA].map((c, i) => <path key={'c' + i} d={line(c)} className="chart-coast" />)}
        <path d={line(BORDER_MN)} fill="none" stroke="var(--ink)" strokeWidth="0.6" strokeOpacity="0.45" strokeDasharray="7 3 2 3" />

        {/* the ten-fathom contour, running offshore of the Chinese coast */}
        <path className="chart-contour" d={line([[123.4, 32.8], [123.8, 34.0], [123.6, 35.2], [124.2, 36.2], [124.6, 37.2], [124.2, 38.2]])} />

        {/* soundings */}
        {SOUNDINGS.map(([lo, la, d]) => <text key={`${lo}${la}`} className="eng-num" x={px(lo)} y={py(la)} textAnchor="middle">{d}</text>)}

        <CompassRose x={roseX} y={roseY} r={26} />

        {/* rail leg: a permanent-way line with ties */}
        <path className="chart-rail" d={line(RAIL)} />
        {RAIL.slice(0, -1).map(([lo, la], i) => {
          const [lo2, la2] = RAIL[i + 1]
          const n = 7
          return Array.from({ length: n }, (_, j) => {
            const t = (j + 0.5) / n
            const x = px(lo + (lo2 - lo) * t), y = py(la + (la2 - la) * t)
            const ang = Math.atan2(py(la2) - py(la), px(lo2) - px(lo)) + Math.PI / 2
            return <line key={`${i}-${j}`} className="chart-rail-tie" x1={x - Math.cos(ang) * 3} y1={y - Math.sin(ang) * 3} x2={x + Math.cos(ang) * 3} y2={y + Math.sin(ang) * 3} />
          })
        })}

        {/* sea leg */}
        <path className="chart-course" d={COURSE} />
        <text className="eng-lbl" x={px(120.3)} y={py(35.8)} transform={`rotate(19 ${px(120.3)} ${py(35.8)})`}>COURSE 118° · 4 DAYS</text>

        {/* nodes */}
        {NODES.map((n) => {
          const x = px(n.lon) + n.dx, y = py(n.lat) + n.dy, a = n.anchor
          return (
            <g key={n.k}>
              <circle className={'chart-node' + (n.hot ? ' chart-node-hot' : '')} cx={px(n.lon)} cy={py(n.lat)} r={n.hot ? 4.5 : 3.5} />
              {n.hot && <circle className="chart-rose" cx={px(n.lon)} cy={py(n.lat)} r="9" strokeOpacity="0.5" />}
              <text className="eng-lbl-strong" x={x} y={y} textAnchor={a}>{n.name}</text>
              <text className="eng-lbl" x={x} y={y + 12} textAnchor={a}>{n.sub}</text>
            </g>
          )
        })}

        {/* country names, letterspaced as on a chart. The sea names are left off: the water is the subject here. */}
        <text className="eng-lbl" x={px(106.2)} y={py(45.8)} style={{ letterSpacing: '.34em' }}>MONGOLIA</text>
        <text className="eng-lbl" x={px(110.0)} y={py(37.4)} style={{ letterSpacing: '.34em' }}>CHINA</text>
        <text className="eng-lbl" x={px(126.9)} y={py(39.4)} style={{ letterSpacing: '.34em' }}>KOREA</text>

        {/* scale bar, chequered in the old way, set in the open water east of the corridor */}
        <g transform={`translate(${px(130.2)} ${py(33.3)})`}>
          <text className="eng-lbl" x="0" y="-8">NAUTICAL MILES</text>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 31} y="0" width="31" height="5" fill={i % 2 ? 'var(--ink)' : 'none'} fillOpacity="0.5" stroke="var(--ink)" strokeWidth="0.5" strokeOpacity="0.7" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => <text key={i} className="eng-num" x={i * 31} y="16" textAnchor="middle">{i * 50}</text>)}
        </g>
      </g>

      {/* neat line and graduated border */}
      <rect x={M.l} y={M.t} width={W - M.l - M.r} height={H - M.t - M.b} fill="none" stroke="var(--ink)" strokeWidth="1" />
      <rect x={M.l - 6} y={M.t - 6} width={W - M.l - M.r + 12} height={H - M.t - M.b + 12} fill="none" stroke="var(--ink)" strokeWidth="0.5" strokeOpacity="0.6" />
      {Array.from({ length: LON1 - LON0 + 1 }, (_, i) => LON0 + i).map((lo) => (
        <g key={'t' + lo}>
          <line x1={px(lo)} y1={M.t - 6} x2={px(lo)} y2={M.t} stroke="var(--ink)" strokeWidth={lo % 2 ? 0.4 : 0.8} strokeOpacity="0.7" />
          <line x1={px(lo)} y1={H - M.b} x2={px(lo)} y2={H - M.b + 6} stroke="var(--ink)" strokeWidth={lo % 2 ? 0.4 : 0.8} strokeOpacity="0.7" />
          {lo % 4 === 0 && <text className="eng-num" x={px(lo)} y={H - M.b + 16} textAnchor="middle">{lo}°E</text>}
        </g>
      ))}
      {Array.from({ length: 17 }, (_, i) => 33 + i).map((la) => (
        <g key={'u' + la}>
          <line x1={M.l - 6} y1={py(la)} x2={M.l} y2={py(la)} stroke="var(--ink)" strokeWidth={la % 2 ? 0.4 : 0.8} strokeOpacity="0.7" />
          <line x1={W - M.r} y1={py(la)} x2={W - M.r + 6} y2={py(la)} stroke="var(--ink)" strokeWidth={la % 2 ? 0.4 : 0.8} strokeOpacity="0.7" />
          {la % 4 === 0 && <text className="eng-num" x={M.l - 10} y={py(la) + 3} textAnchor="end">{la}°N</text>}
        </g>
      ))}

      {/* title block */}
      <g transform={`translate(${M.l + 10} ${H - M.b - 92})`}>
        <rect className="chart-title-box" x="0" y="0" width="356" height="82" />
        <text className="eng-lbl-strong" x="12" y="20">CARGO CREDIT · SHEET CN-001</text>
        <line x1="12" y1="28" x2="344" y2="28" stroke="var(--ink)" strokeWidth="0.5" strokeOpacity="0.5" />
        <text className="eng-lbl" x="12" y="42">ULAANBAATAR — ZAMYN-ÜÜD — TIANJIN — BUSAN</text>
        <text className="eng-lbl" x="12" y="56">MERCATOR · SOUNDINGS IN FATHOMS · SEA LEG UNDER eBL</text>
        <text className="eng-lbl" x="12" y="70" style={{ fill: 'var(--pencil)' }}>SCHEMATIC · NOT TO BE USED FOR NAVIGATION</text>
      </g>
    </svg>
  )
}
