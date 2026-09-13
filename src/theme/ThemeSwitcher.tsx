import { useTheme } from './ThemeContext'

/** Original / carbon toggle: the same document, on paper or as the carbon copy. */
export default function ThemeSwitcher() {
  const { copy, toggle } = useTheme()
  const carbon = copy === 'carbon'
  return (
    <button type="button" className="copy-toggle" role="switch" aria-checked={carbon} aria-label={carbon ? 'Carbon copy. Switch to the original on paper' : 'Original on paper. Switch to the carbon copy'} title={carbon ? 'Carbon copy' : 'Original'} onClick={toggle}>
      <span className="copy-toggle-k">{carbon ? 'Carbon' : 'Original'}</span>
      <span className="copy-toggle-sw"><i /></span>
      <style>{`
        .copy-toggle{display:inline-flex;align-items:center;gap:8px;padding:0;border:0;background:transparent;color:var(--pencil);cursor:pointer;font:inherit}
        .copy-toggle:hover{color:var(--ink)}
        .copy-toggle-k{font-family:var(--mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase}
        .copy-toggle-sw{position:relative;width:30px;height:16px;border:1px solid var(--rule);border-radius:1px;background:var(--field)}
        .copy-toggle-sw i{position:absolute;top:2px;left:2px;width:10px;height:10px;background:var(--rule);transition:transform .2s ease}
        .copy-toggle[aria-checked="true"] .copy-toggle-sw i{transform:translateX(14px)}
        @media(max-width:860px){.copy-toggle-k{display:none}}
      `}</style>
    </button>
  )
}
