import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { DEAL } from '../../deals'

/**
 * Global journey strip: sits under the nav on every page. A tiny tank container moves along a rail-then-sea line as the
 * page scrolls; five ticks mark where each document is signed. Cheap: one transform per scroll frame.
 */
const DOCS = [
  { key: 'smgs', at: 0.06, short: 'SMGS' },
  { key: 'assay', at: 0.40, short: 'Assay' },
  { key: 'receipt', at: 0.46, short: 'Receipt' },
  { key: 'ebl', at: 0.62, short: 'eBL' },
  { key: 'lc', at: 0.93, short: 'LC' },
]

export default function JourneyStrip() {
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const tick = () => {
      raf = 0
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      const p = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0
      el.style.setProperty('--sp', p.toFixed(4))
      let n = 0
      for (const d of DOCS) if (p >= d.at) n++
      el.dataset.signed = String(n)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf) }
  }, [pathname])

  return (
    <div className="jstrip" ref={ref} aria-hidden="true" title="Scroll: the cargo moves from the renderer's gate to Busan; ticks are the five documents.">
      <div className="jstrip-track">
        <span className="jstrip-rail" />
        <span className="jstrip-sea" />
        {DOCS.map((d) => <span key={d.key} className="jstrip-tick" style={{ left: `${d.at * 100}%` }}><i>{d.short}</i></span>)}
        <span className="jstrip-box"><svg viewBox="0 0 28 12" width="28" height="12"><rect x=".75" y=".75" width="26.5" height="10.5" rx="1.5" /><rect x="4" y="3" width="20" height="6" rx="3" /></svg></span>
      </div>
      <span className="jstrip-lbl jstrip-l"><b>{DEAL.corridor.origin}</b></span>
      <span className="jstrip-lbl jstrip-r"><b>{DEAL.corridor.destination}</b></span>
      <style>{`
        .jstrip{position:sticky;top:68px;z-index:49;height:22px;background:var(--nav-bg);backdrop-filter:blur(14px);border-bottom:1px solid var(--line);display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;padding-inline:var(--gutter)}
        .jstrip-track{position:relative;height:22px;grid-column:2}
        .jstrip-rail{position:absolute;left:0;width:60%;top:11px;height:0;border-top:1px dashed var(--line-2)}
        .jstrip-sea{position:absolute;left:60%;right:0;top:9px;height:4px;background:repeating-linear-gradient(90deg,transparent 0 6px,var(--line-2) 6px 7px);opacity:.9;mask-image:linear-gradient(90deg,#000 80%,transparent)}
        [data-theme="manifest"] .jstrip-sea,[data-theme="slate"] .jstrip-sea,[data-theme="ledger"] .jstrip-sea{background:radial-gradient(circle at 3px 3px,var(--line-2) 1px,transparent 1.5px) 0 0/8px 4px}
        .jstrip-tick{position:absolute;top:7px;width:8px;height:8px;margin-left:-4px;border-radius:50%;border:1px solid var(--line-2);background:var(--bg);transition:background .3s ease,border-color .3s ease}
        .jstrip-tick i{position:absolute;top:10px;left:50%;transform:translateX(-50%);font:10px var(--mono);letter-spacing:.08em;color:var(--faint);font-style:normal;opacity:0;transition:opacity .2s ease}
        .jstrip:hover .jstrip-tick i{opacity:1}
        .jstrip[data-signed="1"] .jstrip-tick:nth-of-type(3),.jstrip[data-signed="2"] .jstrip-tick:nth-of-type(-n+4),.jstrip[data-signed="3"] .jstrip-tick:nth-of-type(-n+5),.jstrip[data-signed="4"] .jstrip-tick:nth-of-type(-n+6),.jstrip[data-signed="5"] .jstrip-tick{background:var(--accent);border-color:var(--accent)}
        .jstrip-box{position:absolute;top:5px;left:calc(var(--sp,0) * 100%);margin-left:-14px;width:28px;height:12px;will-change:left}
        .jstrip-box svg{display:block}
        .jstrip-box rect:first-child{fill:var(--accent);stroke:none}
        .jstrip-box rect:last-child{fill:none;stroke:var(--accent-ink);stroke-opacity:.6;stroke-width:1}
        .jstrip-lbl{font:10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--faint);white-space:nowrap}
        .jstrip-l{grid-column:1}.jstrip-r{grid-column:3}
        @media(max-width:600px){.jstrip-lbl{display:none}.jstrip{grid-template-columns:1fr}.jstrip-track{grid-column:1}}
        @media(prefers-reduced-motion:reduce){.jstrip-box{transition:none}}
      `}</style>
    </div>
  )
}
