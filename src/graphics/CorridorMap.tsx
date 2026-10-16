import './graphics.css'

/** Schematic corridor map: origin → transit (rail) → bonded port → sea → buyer. Illustrative geometry; not a live corridor. Equirectangular, lon 101–131, lat 33–50. */
const W = 960, H = 460
const px = (lon: number) => 20 + ((lon - 101) / (131 - 101)) * (W - 40)
const py = (lat: number) => 20 + (H - 60) - ((lat - 33) / (50 - 33)) * (H - 60)

type P = { n: string; lon: number; lat: number; k?: 'mine' | 'border' | 'buyer' | 'city' | 'port'; anchor?: 'end' }
const pts: Record<string, P> = {
  ulaanbaatar: { n: 'Origin · plant gate', lon: 106.9, lat: 47.9, k: 'mine' },
  sainshand: { n: 'Rail waypoint', lon: 110.1, lat: 44.9, k: 'city' },
  zamyn: { n: 'Border crossing', lon: 111.9, lat: 43.6, k: 'border' },
  jining: { n: 'Rail waypoint', lon: 113.1, lat: 41.0, k: 'city' },
  beijing: { n: 'Rail waypoint', lon: 116.4, lat: 39.9, k: 'city' },
  tianjin: { n: 'Bonded port', lon: 117.7, lat: 39.0, k: 'border' },
  incheon: { n: 'Buyer port A', lon: 126.6, lat: 37.5, k: 'buyer' },
  busan: { n: 'Buyer port B', lon: 129.0, lat: 35.1, k: 'buyer', anchor: 'end' },
  ulsan: { n: 'Buyer · processing', lon: 129.35, lat: 36.0, k: 'city', anchor: 'end' },
}
const rail: [string, string][] = [
  ['ulaanbaatar', 'sainshand'], ['sainshand', 'zamyn'], ['zamyn', 'jining'], ['jining', 'beijing'], ['beijing', 'tianjin'],
]
const railFlow = ['ulaanbaatar', 'sainshand', 'zamyn', 'jining', 'beijing', 'tianjin']
const seaPath = `M${px(117.7).toFixed(1)} ${py(39.0).toFixed(1)} C ${px(121).toFixed(1)} ${py(38.6).toFixed(1)}, ${px(122.5).toFixed(1)} ${py(37.2).toFixed(1)}, ${px(124).toFixed(1)} ${py(35.6).toFixed(1)} S ${px(127.5).toFixed(1)} ${py(34.6).toFixed(1)}, ${px(129.0).toFixed(1)} ${py(35.1).toFixed(1)}`
const seaAlt = `M${px(117.7).toFixed(1)} ${py(39.0).toFixed(1)} C ${px(121).toFixed(1)} ${py(38.8).toFixed(1)}, ${px(123.5).toFixed(1)} ${py(37.6).toFixed(1)}, ${px(126.6).toFixed(1)} ${py(37.5).toFixed(1)}`

export default function CorridorMap() {
  const path = (ks: string[]) => ks.map((k, i) => `${i ? 'L' : 'M'}${px(pts[k].lon).toFixed(1)} ${py(pts[k].lat).toFixed(1)}`).join(' ')
  return (
    <svg className="gfx" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Schematic illustrative corridor: cargo moves by rail from origin through a border crossing to a bonded port, then by sea to the buyer.">
      <defs>
        <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.08)" /></pattern>
      </defs>
      <rect width={W} height={H} fill="url(#dots)" />
      {/* sea wash */}
      <path d={`M${px(118.5)} ${py(39.6)} C ${px(121)} ${py(40)}, ${px(122.5)} ${py(38)}, ${px(121.5)} ${py(36)} S ${px(124)} ${py(33.2)}, ${px(126.5)} ${py(33)} L ${px(131)} ${py(33)} L ${px(131)} ${py(36.5)} C ${px(128)} ${py(37.2)}, ${px(126)} ${py(38.5)}, ${px(124.5)} ${py(40)} Z`} fill="rgba(61,120,220,0.06)" />
      {/* region labels */}
      <text x={px(103)} y={py(46.5)} className="lbl-mono" fill="var(--faint)" fontSize="13">ORIGIN</text>
      <text x={px(107)} y={py(38.5)} className="lbl-mono" fill="var(--faint)" fontSize="13">TRANSIT</text>
      <text x={px(122.6)} y={py(36.2)} className="lbl-mono" fill="var(--faint)" fontSize="12">SEA LEG</text>
      <text x={px(127.2)} y={py(39.2)} className="lbl-mono" fill="var(--faint)" fontSize="13">BUYER</text>
      {/* rail */}
      {rail.map(([a, b]) => (
        <line key={a + b} className="map-rail" x1={px(pts[a].lon)} y1={py(pts[a].lat)} x2={px(pts[b].lon)} y2={py(pts[b].lat)} stroke="var(--line-2)" strokeWidth="1.5" />
      ))}
      <path d={path(railFlow)} fill="none" stroke="var(--ok)" strokeOpacity="0.35" strokeWidth="2" />
      {[0, 1, 2].map((j) => (
        <circle key={j} r="3.5" fill="var(--ok)"><animateMotion dur="8s" repeatCount="indefinite" begin={`${j * 2.7}s`} path={path(railFlow)} /></circle>
      ))}
      {/* sea */}
      <path d={seaPath} fill="none" stroke="var(--amber)" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="6 5" />
      <path d={seaAlt} fill="none" stroke="var(--amber)" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="3 6" />
      {[0, 1].map((j) => (
        <circle key={j} r="3.5" fill="var(--amber)"><animateMotion dur="6s" repeatCount="indefinite" begin={`${j * 3}s`} path={seaPath} /></circle>
      ))}
      <text x={px(121.3)} y={py(37.9)} className="lbl-mono" fill="var(--amber)" fontSize="10.5">SEA LEG · eBL, ENGLISH LAW</text>
      {/* nodes */}
      {Object.values(pts).map((p) => {
        const x = px(p.lon), y = py(p.lat)
        const col = p.k === 'border' ? 'var(--amber)' : p.k === 'mine' ? 'var(--ok)' : p.k === 'buyer' ? 'var(--chf)' : 'var(--muted)'
        const end = p.anchor === 'end'
        return (
          <g key={p.n}>
            {p.k === 'border' && <circle className="map-pulse" cx={x} cy={y} r="6" fill="none" stroke="var(--amber)" strokeWidth="1.5" />}
            <circle cx={x} cy={y} r={p.k === 'city' ? 3 : 5} fill={p.k === 'city' ? 'var(--bg)' : col} stroke={col} strokeWidth="2" />
            <text x={end ? x - 9 : x + 9} y={y + (p.k === 'border' ? -8 : 4)} textAnchor={end ? 'end' : 'start'} fontSize={p.k === 'border' ? 12.5 : 11.5} fontWeight={p.k === 'border' ? 600 : 400} fill={p.k === 'border' ? 'var(--ink)' : 'var(--muted)'}>{p.n}</text>
          </g>
        )
      })}
      {/* legend */}
      <g transform={`translate(20 ${H - 90})`}>
        <rect width="330" height="74" rx="10" fill="rgba(11,16,22,0.85)" stroke="var(--line)" />
        <circle cx="16" cy="18" r="5" fill="var(--ok)" /><text x="28" y="22" className="lbl" fontSize="12">plant gate · attestation only, 0%</text>
        <circle cx="16" cy="38" r="5" fill="var(--amber)" /><text x="28" y="42" className="lbl" fontSize="12">border and bonded port · the financing window</text>
        <circle cx="16" cy="58" r="5" fill="var(--chf)" /><text x="28" y="62" className="lbl" fontSize="12">buyer port · LC payable to the issuer</text>
      </g>
      <text x={W - 20} y={H - 14} textAnchor="end" className="lbl-mono" fill="var(--faint)" fontSize="10">SCHEMATIC · ILLUSTRATIVE · NOT A LIVE CORRIDOR</text>
    </svg>
  )
}
