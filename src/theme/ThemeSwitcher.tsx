import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { THEMES, useTheme } from './ThemeContext'

/** Compact theme menu for the nav: four swatches, a link to the design lab. */
export default function ThemeSwitcher() {
  const { theme, setTheme, meta } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDoc); document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <div className="tsw" ref={ref}>
      <button type="button" className="tsw-btn" aria-haspopup="menu" aria-expanded={open} aria-label={`Theme: ${meta.name}`} onClick={() => setOpen((o) => !o)}>
        <span className="tsw-dots">{meta.swatch.map((c, i) => <i key={i} style={{ background: c }} />)}</span>
        <span className="tsw-name">{meta.name}</span>
      </button>
      {open && (
        <div className="tsw-menu" role="menu">
          {THEMES.map((t) => (
            <button key={t.id} type="button" role="menuitemradio" aria-checked={t.id === theme} className={'tsw-item' + (t.id === theme ? ' on' : '')} onClick={() => { setTheme(t.id); setOpen(false) }}>
              <span className="tsw-dots">{t.swatch.map((c, i) => <i key={i} style={{ background: c }} />)}</span>
              <span><b>{t.name}</b><span>{t.register}</span></span>
            </button>
          ))}
          <Link to="/design" className="tsw-lab" onClick={() => setOpen(false)}>Design lab: compare every variation →</Link>
        </div>
      )}
      <style>{`
        .tsw{position:relative}
        .tsw-btn{display:inline-flex;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;border:1px solid var(--line-2);background:transparent;color:var(--ink-2);cursor:pointer;font-size:13px}
        .tsw-btn:hover{color:var(--ink);border-color:var(--accent-line)}
        .tsw-dots{display:inline-flex;gap:2px}
        .tsw-dots i{width:9px;height:9px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}
        .tsw-menu{position:absolute;right:0;top:calc(100% + 8px);width:280px;background:var(--bg-2);border:1px solid var(--line-2);border-radius:12px;padding:6px;box-shadow:var(--shadow);z-index:60;display:grid;gap:2px}
        .tsw-item{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;text-align:left;padding:9px 10px;border-radius:8px;border:0;background:transparent;color:var(--ink);cursor:pointer;font:inherit}
        .tsw-item:hover{background:var(--panel-2)}
        .tsw-item.on{background:var(--accent-dim);outline:1px solid var(--accent-line)}
        .tsw-item b{display:block;font-weight:600;font-size:13.5px}
        .tsw-item span span{display:block;font-size:12px;color:var(--muted)}
        .tsw-lab{display:block;padding:10px;margin-top:2px;border-top:1px solid var(--line);font-size:12.5px;color:var(--accent)}
        @media(max-width:860px){.tsw-name{display:none}}
      `}</style>
    </div>
  )
}
