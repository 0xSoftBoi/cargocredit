import { useState } from 'react'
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
  { to: '/protocol', label: 'Protocol' },
  { to: '/desk', label: 'Issuance desk' },
  { to: '/frankencoin', label: 'Frankencoin' },
  { to: '/investors', label: 'First issuance' },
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
          <Link to="/desk" className="btn sm hide-sm">Issue a cargo note</Link>
          <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h16M1 7h16M1 13h16" /></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
