import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b1b1b" stroke="rgba(255,255,255,0.1)" />
      <circle cx="18" cy="32" r="6" fill="none" stroke="#3DDC97" strokeWidth="3" />
      <circle cx="32" cy="32" r="6" fill="none" stroke="#3DDC97" strokeWidth="3" />
      <circle cx="46" cy="32" r="6" fill="#3DDC97" />
      <path d="M24 32h2M38 32h2" stroke="#3DDC97" strokeWidth="3" />
    </svg>
  )
}

const links = [
  { to: '/', label: 'Overview' },
  { to: '/exchange', label: 'Exchange' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/protocol', label: 'Protocol' },
  { to: '/investors', label: 'For LPs' },
  { to: '/desk', label: 'Attestation demo' },
  { to: '/waitlist', label: 'Issue notes', secondary: true },
  { to: '/waitlist/lp', label: 'Provide liquidity', secondary: true },
  { to: '/status', label: 'Application status', secondary: true },
  { to: '/legal', label: 'Legal', secondary: true },
  { to: '/docs', label: 'Docs' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  // Lock page scroll while the phone menu is open; close on Escape.
  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('menu-open') }
  }, [open])
  return (
    <header className="nav">
      <div className="wrap">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <Mark />
          <span>Cargo Credit</span>
        </Link>
        <nav id="primary-nav" className={'nav-links' + (open ? ' open' : '')} aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => [isActive ? 'active' : '', 'secondary' in l ? 'nav-secondary' : ''].join(' ').trim()} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          <div className="nav-panel-foot">
            <Link to="/waitlist" className="btn primary" onClick={() => setOpen(false)}>Issue a cargo note</Link>
            <Link to="/investors" className="btn" onClick={() => setOpen(false)}>Investor access</Link>
            <p className="small" style={{ color: 'var(--faint)', margin: 0 }}>Zero 1 Labs · Singapore / Hong Kong / Zürich</p>
          </div>
        </nav>
        <div className="nav-cta">
          <Link to="/waitlist" className="btn sm hide-sm">Issue a cargo note</Link>
          <button className="nav-burger" aria-label={open ? 'Close menu' : 'Menu'} aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen((o) => !o)}>
            {open
              ? <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 2l14 14M16 2L2 16" /></svg>
              : <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h16M1 7h16M1 13h16" /></svg>}
          </button>
        </div>
      </div>
    </header>
  )
}
