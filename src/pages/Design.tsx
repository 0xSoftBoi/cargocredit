import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Tombstone from '../components/Tombstone'
import CargoJourney, { type JourneyDrive } from '../graphics/journey/CargoJourney'
import JourneyDivider from '../graphics/journey/JourneyDivider'
import { SCENE_STYLES, THEMES, useTheme, type SceneStyle } from '../theme/ThemeContext'

/**
 * Design lab: every theme and every scene variation on one page, so the choice can be made by looking rather than
 * by describing. Selections persist in the browser and apply site-wide.
 */
export default function Design() {
  const { theme, setTheme, scene, setScene } = useTheme()
  const [drive, setDrive] = useState<JourneyDrive>('loop')
  const [at, setAt] = useState(0.43)

  return (
    <main>
      <section className="section" style={{ paddingBottom: 32 }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative' }}>
          <div className="eyebrow">Design lab</div>
          <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)', maxWidth: '16ch' }}>One site. Five registers. <em>Pick by looking.</em></h1>
          <p className="lede" style={{ marginTop: 22 }}>
            Every theme below swaps the same token vocabulary; every component, chart and illustration on the site follows. The cargo journey is the global motif: one tank container from the renderer's gate to Busan, with the five documents stamped where they are signed. Three drawing styles, two drives. Whatever you choose here is what the whole site uses, on this browser, until you change it.
          </p>
        </div>
      </section>

      {/* THEMES */}
      <section className="section tight">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Theme</div>
            <h2 className="h2">The register the site speaks in.</h2></Reveal>
          <div className="lab-themes" style={{ marginTop: 28 }}>
            {THEMES.map((t) => (
              <button key={t.id} type="button" className={'lab-theme' + (t.id === theme ? ' on' : '')} onClick={() => setTheme(t.id)} aria-pressed={t.id === theme}
                style={{ '--sw0': t.swatch[0], '--sw1': t.swatch[1], '--sw2': t.swatch[2], '--sw3': t.swatch[3] } as React.CSSProperties}>
                <span className="lab-swatch">
                  <span className="lab-sw-bg"><span className="lab-sw-h" /><span className="lab-sw-p" /><span className="lab-sw-btn" /><span className="lab-sw-fr" /></span>
                </span>
                <span className="lab-theme-t"><b>{t.name}</b><span>{t.register}</span></span>
                <span className="lab-theme-d">{t.blurb}</span>
                <span className="lab-theme-k">{t.dark ? 'dark' : 'light'} · {t.swatch[1]} · {t.swatch[2]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SCENE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">The cargo journey</div>
            <h2 className="h2">Train, border, bonded terminal, crane, ship, dock. Five stamps on the way.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>The same scene in three drawings. Loop plays a 28-second cycle; scroll scrubs the cycle as the scene passes through the viewport; still freezes a frame. Every actor moves on transform and opacity only, and the scene respects reduced-motion settings.</p></Reveal>
          <div className="lab-controls" style={{ marginTop: 24 }}>
            <div className="lab-seg" role="group" aria-label="Drawing style">
              {SCENE_STYLES.map((s) => <button key={s.id} type="button" aria-pressed={scene === s.id} onClick={() => setScene(s.id)}>{s.name}</button>)}
            </div>
            <div className="lab-seg" role="group" aria-label="Drive">
              {(['loop', 'scroll', 'still'] as JourneyDrive[]).map((d) => <button key={d} type="button" aria-pressed={drive === d} onClick={() => setDrive(d)}>{d}</button>)}
            </div>
            {drive === 'still' && <label className="field" style={{ minWidth: 220 }}>Frame · {Math.round(at * 100)}%<input type="range" min={0} max={1} step={0.005} value={at} onChange={(e) => setAt(Number(e.target.value))} /></label>}
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>{SCENE_STYLES.find((s) => s.id === scene)?.blurb}</p>
          <div className="lab-scene" style={{ marginTop: 18 }} key={`${scene}-${drive}`}>
            <CargoJourney style={scene} drive={drive} at={at} />
          </div>
        </div>
      </section>

      {/* THREE STYLES SIDE BY SIDE */}
      <section className="section tight">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Side by side</div>
            <h2 className="h2">The same frame, three ways.</h2></Reveal>
          <div className="lab-three" style={{ marginTop: 24 }}>
            {SCENE_STYLES.map((s) => (
              <button key={s.id} type="button" className={'lab-three-item' + (scene === s.id ? ' on' : '')} onClick={() => setScene(s.id as SceneStyle)} aria-pressed={scene === s.id}>
                <div className="lab-three-scene"><CargoJourney style={s.id} drive="still" at={0.445} caption={false} /></div>
                <b>{s.name}</b><span>{s.blurb}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT IS USED */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Where it lives</div>
            <h2 className="h2">A hero, a strip under the nav, a divider between sections.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>The hero plays the loop. The strip under the navigation is the same journey compressed to one line: the container moves as you scroll, the ticks light up as the documents are signed. Dividers carry the rail-to-wave motif between sections.</p></Reveal>
          <div style={{ marginTop: 28, display: 'grid', gap: 18 }}>
            <div className="card ink" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="mono small muted" style={{ padding: '12px 18px', borderBottom: '1px solid var(--line)' }}>Section divider · rail → sea</div>
              <div style={{ padding: '18px 0' }}><JourneyDivider mode="both" /></div>
              <div className="mono small muted" style={{ padding: '12px 18px', borderTop: '1px solid var(--line)' }}>Section divider · sea</div>
              <div style={{ padding: '18px 0' }}><JourneyDivider mode="sea" /></div>
            </div>
          </div>
        </div>
      </section>

      {/* SPECIMENS */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Specimens</div>
            <h2 className="h2">Type, buttons, cards and the tombstone in the current theme.</h2></Reveal>
          <div className="split top" style={{ marginTop: 32 }}>
            <div style={{ display: 'grid', gap: 24 }}>
              <div>
                <div className="h-display" style={{ fontSize: 'clamp(40px, 5vw, 64px)' }}>Where cargo <em>clears.</em></div>
                <p className="lede" style={{ marginTop: 12 }}>Senior secured notes against a single identified cargo, issued in Swiss francs and subscribed in ZCHF.</p>
                <p className="mono small muted" style={{ marginTop: 10 }}>CHF 64’000 · LEAD + 9.50% · 40 D EXPECTED · 90 D LEGAL FINAL · 1.32× COVERED</p>
              </div>
              <div className="btn-row">
                <button className="btn primary">Issue a cargo note</button>
                <button className="btn">Contact the desk</button>
                <button className="btn chf">Size a note</button>
                <button className="btn ghost">Read everything</button>
              </div>
              <div className="btn-row">
                <span className="pill"><span className="dot" />Signed · verified</span>
                <span className="pill amber"><span className="dot" />Pre-launch</span>
                <span className="pill bad"><span className="dot" />Rejected · already pledged</span>
                <span className="pill chf"><span className="dot" />ZCHF</span>
              </div>
              <div className="grid cols-3">
                <div className="stat"><div className="num">80%</div><div className="lbl">advance in the bonded zone</div></div>
                <div className="stat"><div className="num" style={{ color: 'var(--amber)' }}>40%</div><div className="lbl">on rail under a consignment note</div></div>
                <div className="stat"><div className="num" style={{ color: 'var(--chf)' }}>CHF</div><div className="lbl">every note, every coupon</div></div>
              </div>
              <div className="table-wrap"><table className="table"><thead><tr><th>Document</th><th>Signer</th><th>Status</th></tr></thead><tbody>
                <tr><td>Assay</td><td>the Inspector</td><td className="ok">signed</td></tr>
                <tr><td>eBL</td><td>the ocean carrier</td><td className="amber">pending</td></tr>
                <tr><td>Assay, second copy</td><td>the Trader</td><td className="bad">rejected · wrong role</td></tr>
              </tbody></table></div>
            </div>
            <div><Tombstone /></div>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <div className="card ink" style={{ display: 'flex', justifyContent: 'space-between', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <div><b>Current selection:</b> <span className="muted">{THEMES.find((t) => t.id === theme)?.name} theme · {SCENE_STYLES.find((s) => s.id === scene)?.name} scene. Stored in this browser only.</span></div>
            <div className="btn-row"><Link to="/" className="btn primary">See it on the home page</Link><Link to="/docs/22-design-benchmark" className="btn ghost">The research behind it</Link></div>
          </div>
        </div>
      </section>

      <style>{`
        .lab-themes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
        .lab-theme{display:grid;gap:10px;text-align:left;padding:14px;border-radius:var(--radius);border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer;font:inherit;transition:border-color .2s ease,transform .2s ease}
        .lab-theme:hover{transform:translateY(-3px);border-color:var(--line-2)}
        .lab-theme.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-dim)}
        .lab-swatch{display:block;border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,.12)}
        .lab-sw-bg{display:block;background:var(--sw0);height:96px;position:relative}
        .lab-sw-h{position:absolute;left:12px;top:14px;width:58%;height:10px;border-radius:3px;background:var(--sw3)}
        .lab-sw-p{position:absolute;left:12px;top:32px;width:80%;height:5px;border-radius:3px;background:var(--sw3);opacity:.45}
        .lab-sw-btn{position:absolute;left:12px;bottom:14px;width:52px;height:18px;border-radius:5px;background:var(--sw1)}
        .lab-sw-fr{position:absolute;right:12px;bottom:14px;width:26px;height:18px;border-radius:5px;background:var(--sw2)}
        .lab-theme-t b{display:block;font-family:var(--display);font-weight:400;font-size:22px}
        .lab-theme-t span{font-size:12.5px;color:var(--muted)}
        .lab-theme-d{font-size:13px;color:var(--muted);line-height:1.45}
        .lab-theme-k{font-family:var(--mono);font-size:10.5px;letter-spacing:.06em;color:var(--faint)}
        @media(max-width:1100px){.lab-themes{grid-template-columns:repeat(3,minmax(0,1fr))}}
        @media(max-width:700px){.lab-themes{grid-template-columns:1fr 1fr}}
        @media(max-width:460px){.lab-themes{grid-template-columns:1fr}}
        .lab-controls{display:flex;gap:14px;flex-wrap:wrap;align-items:end}
        .lab-seg{display:inline-flex;border:1px solid var(--line-2);border-radius:8px;overflow:hidden}
        .lab-seg button{background:transparent;border:0;color:var(--ink-2);font:500 13px var(--font);padding:9px 14px;cursor:pointer;text-transform:capitalize}
        .lab-seg button+button{border-left:1px solid var(--line)}
        .lab-seg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
        .lab-scene{border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;background:var(--art-bg);height:clamp(240px,34vw,440px)}
        .lab-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
        .lab-three-item{display:grid;gap:8px;text-align:left;padding:10px;border-radius:var(--radius);border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer;font:inherit}
        .lab-three-item.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-dim)}
        .lab-three-item b{font-family:var(--display);font-weight:400;font-size:20px;padding:0 6px}
        .lab-three-item span{font-size:13px;color:var(--muted);padding:0 6px 6px}
        .lab-three-scene{border-radius:9px;overflow:hidden;background:var(--art-bg);height:150px;border:1px solid var(--line)}
        @media(max-width:900px){.lab-three{grid-template-columns:1fr}}
      `}</style>
    </main>
  )
}
