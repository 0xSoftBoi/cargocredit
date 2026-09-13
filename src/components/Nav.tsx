import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import ThemeSwitcher from '../theme/ThemeSwitcher'

/** Brand mark: one container, corrugated, with a seal at the door end. Reads at 16 px; takes the theme's accent. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--bg-3)" stroke="var(--line-2)" />
      <g fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinejoin="round">
        <rect x="11" y="21" width="42" height="22" rx="2.5" />
        <path d="M19 21v22M26 21v22M33 21v22M40 21v22" strokeOpacity="0.55" strokeWidth="2" />
      </g>
      <circle cx="47.5" cy="32" r="3.2" fill="var(--accent)" />
    </svg>
  )
}

const links = [
  { to: '/', label: 'Overview' },
  { to: '/desk', label: 'For traders' },
  { to: '/investors', label: 'For investors' },
  { to: '/protocol', label: 'Protocol' },
  { to: '/frankencoin', label: 'Frankencoin' },
  { to: '/legal', label: 'Legal' },
  { to: '/docs', label: 'Docs' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="nav">
      <div className="wrap">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <Mark />
          <span>Cargo Credit</span>
        </Link>
        <nav className={'nav-links' + (open ? ' open' : '')} aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-cta">
          <ThemeSwitcher />
          <Link to="/desk" className="btn sm hide-sm">Issue a cargo note</Link>
          <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h16M1 7h16M1 13h16" /></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
