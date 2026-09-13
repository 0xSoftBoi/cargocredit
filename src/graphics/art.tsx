import './graphics.css'

/**
 * Procedural line art in the Canton register: thin monochrome strokes on near-black, repetition and isometric
 * perspective, one lime or violet accent stroke. Everything is generated, nothing is bitmap.
 */

const W = 690, H = 480

/** Stacked isometric planes receding into a dense fan of lines: one cargo, one note, one waterfall. */
export function ArtPlanes({ accent = 'var(--lime)' }: { accent?: string }) {
  const planes = Array.from({ length: 9 }, (_, i) => i)
  const fan = Array.from({ length: 60 }, (_, i) => i)
  return (
    <svg className="gfx" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Stacked wireframe planes receding into a dense fan of lines">
      <rect width={W} height={H} fill="var(--art-bg)" />
      <g className="draw">
      {planes.map((i) => {
        const x = 60 + i * 44, o = 0.35 + (i / 9) * 0.55
        const d = `M${x} ${140 + i * 2} l 120 -28 l 0 190 l -120 28 z`
        return <path key={i} d={d} fill="none" stroke={i === 5 ? accent : 'var(--art-stroke)'} strokeOpacity={i === 5 ? 0.9 : o} strokeWidth={i === 5 ? 1.4 : 1} pathLength={1} />
      })}
      {fan.map((i) => {
        const x = 470 + i * 3.4, o = 0.15 + (i / 60) * 0.6
        return <path key={i} d={`M${x} ${112 - i * 0.5} l 0 190 l 60 26`} fill="none" stroke="var(--art-stroke)" strokeOpacity={o} strokeWidth="0.9" pathLength={1} />
      })}
      <path d="M470 302 l 204 -30" stroke="var(--art-stroke)" strokeOpacity="0.5" strokeWidth="0.9" pathLength={1} />
      </g>
    </svg>
  )
}

/** Isometric grid of translucent squares with two lime-highlighted ones: attestations, one cargo one lien. */
export function ArtGrid({ accent = 'var(--lime)' }: { accent?: string }) {
  const cells: { x: number; y: number; hi?: boolean; z: number }[] = []
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let z = 0; z < 3; z++) {
    cells.push({ x: 60 + c * 150 + r * 34, y: 130 + r * 52 - z * 38 - c * 10, z, hi: (r === 1 && c === 1 && z === 2) || (r === 2 && c === 2 && z === 1) })
  }
  return (
    <svg className="gfx" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Isometric grid of wireframe squares with two highlighted">
      <rect width={W} height={H} fill="var(--art-bg)" />
      <g className="draw">
      {cells.map((c, i) => (
        <path key={i} d={`M${c.x} ${c.y} l 140 -22 l 30 60 l -140 22 z`} fill={c.hi ? 'var(--accent-dim)' : 'none'} stroke={c.hi ? accent : 'var(--art-stroke)'} strokeOpacity={c.hi ? 0.95 : 0.16 + c.z * 0.14} strokeWidth={c.hi ? 1.4 : 0.9} pathLength={1} />
      ))}
      </g>
    </svg>
  )
}

/** Bundled sweeping curves converging into one bright channel, meeting a single wave: ZCHF in, dollars out, ZCHF back. */
export function ArtFlow({ accent = 'var(--violet)' }: { accent?: string }) {
  // three bands of stacked S-curves; the middle band is bright and reaches furthest right, meeting a single wave.
  const band = (cy: number, n: number, bright: boolean, reach: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1)
      const y0 = cy - 44 + t * 88
      const x1 = 40 + t * 18
      const yEnd = cy - 60 + t * 120
      const o = bright ? 0.35 + Math.sin(t * Math.PI) * 0.6 : 0.1 + Math.sin(t * Math.PI) * 0.22
      return <path key={`${cy}-${i}`} d={`M${x1} ${y0} C ${x1 + 90} ${y0}, ${reach - 140} ${yEnd}, ${reach} ${yEnd}`} fill="none" stroke="var(--art-stroke)" strokeOpacity={o} strokeWidth={bright ? 1 : 0.8} pathLength={1} />
    })
  return (
    <svg className="gfx" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Three bands of bundled curves; the bright middle band meets a single accent wave">
      <rect width={W} height={H} fill="var(--art-bg)" />
      <g className="draw">
      {band(120, 26, false, 380)}
      {band(240, 34, true, 450)}
      {band(360, 26, false, 380)}
      {/* the single wave the bright band meets */}
      <path d="M520 130 c 44 0, 44 55, 88 55 s 44 55, 88 55 s -44 55, -88 55 s -44 55, -88 55" fill="none" stroke={accent} strokeOpacity="0.95" strokeWidth="1.6" pathLength={1} />
      <path d="M500 158 c 44 0, 44 41, 88 41 s 44 41, 88 41 s -44 41, -88 41 s -44 41, -88 41" fill="none" stroke="var(--art-stroke)" strokeOpacity="0.28" strokeWidth="1" pathLength={1} />
      <path d="M540 102 c 44 0, 44 69, 88 69 s 44 69, 88 69 s -44 69, -88 69 s -44 69, -88 69" fill="none" stroke="var(--art-stroke)" strokeOpacity="0.16" strokeWidth="0.9" pathLength={1} />
      </g>
    </svg>
  )
}

/** Hero: a wireframe container in isometric perspective, a stream of thin lines flowing through it, and five document plates behind (plus one dim for the lien). */
export function ArtHero() {
  const stream = Array.from({ length: 36 }, (_, i) => i)
  const plates = [0, 1, 2, 3, 4, 5]
  return (
    <svg className="gfx" viewBox="0 0 900 560" role="img" aria-label="A wireframe cargo container with a stream of lines flowing through it and six document plates behind">
      <defs>
        <linearGradient id="ah-fade" x1="0" x2="1"><stop offset="0" stopColor="var(--art-stroke)" stopOpacity="0" /><stop offset="0.5" stopColor="var(--art-stroke)" stopOpacity="0.9" /><stop offset="1" stopColor="var(--art-stroke)" stopOpacity="0" /></linearGradient>
        <linearGradient id="ah-lime" x1="0" x2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity="0" /><stop offset="0.5" stopColor="var(--accent)" /><stop offset="1" stopColor="var(--franc-2)" stopOpacity="0.2" /></linearGradient>
      </defs>
      {/* stream */}
      <g className="drift">
      {stream.map((i) => {
        const y = 200 + i * 5
        const hot = i === 18
        return <path key={i} d={`M0 ${y + (i % 4) * 2} C 200 ${y}, 260 ${y - 40 + i * 2}, 450 ${y - 20} S 760 ${y + 10}, 900 ${y - 60}`} fill="none" stroke={hot ? 'url(#ah-lime)' : 'url(#ah-fade)'} strokeOpacity={hot ? 1 : 0.1 + (i / 36) * 0.35} strokeWidth={hot ? 1.8 : 0.9} className={hot ? 'hero-beacon' : undefined} />
      })}
      </g>
      {/* plates behind */}
      {plates.map((i) => (
        <path key={i} d={`M${560 + i * 26} ${90 + i * 8} l 150 -30 l 0 120 l -150 30 z`} fill="none" stroke={i === 3 ? 'var(--accent)' : 'var(--art-stroke)'} strokeOpacity={i === 3 ? 0.8 : 0.18 + i * 0.06} strokeWidth={i === 3 ? 1.3 : 0.9} />
      ))}
      {/* container */}
      <g className="draw" stroke="var(--art-stroke)" strokeWidth="1.1" fill="none">
        <path d="M300 250 l 240 -60 l 0 150 l -240 60 z" strokeOpacity="0.9" pathLength={1} />
        <path d="M300 250 l -110 -40 l 0 150 l 110 40" strokeOpacity="0.6" pathLength={1} />
        <path d="M540 190 l -110 -40 l -240 60" strokeOpacity="0.6" pathLength={1} />
        <path d="M430 150 l 0 150" strokeOpacity="0.35" pathLength={1} />
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${322 + i * 20} ${244 - i * 5} l 0 150`} strokeOpacity="0.22" pathLength={1} />)}
        <path d="M300 400 l 240 -60" strokeOpacity="0.9" pathLength={1} />
        <path d="M190 360 l 110 40" strokeOpacity="0.6" pathLength={1} />
      </g>
      <text x="300" y="440" className="lbl-mono" fill="#9a9a9a" fontSize="10.5">ONE CARGO · 100 t BIOFUEL FEEDSTOCK · ULAANBAATAR → TIANJIN → BUSAN</text>
      <text x="560" y="290" className="lbl-mono" fill="#9a9a9a" fontSize="10.5">FIVE SIGNED DOCUMENTS · ONE LIEN · ONE NOTE</text>
    </svg>
  )
}
