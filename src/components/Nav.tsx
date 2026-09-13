import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import ThemeSwitcher from '../theme/ThemeSwitcher'

/**
 * The mark is a chop: a red seal with the initials, the double rule of a rubber stamp. It is the same object that appears
 * on every signed document on the site, which is the point: the brand is the signature.
 */
export function Mark({ size = 28, className = 'mark' }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="4" fill="var(--chop)" />
      <rect x="7.5" y="7.5" width="49" height="49" rx="2" fill="none" stroke="#fff" strokeWidth="2" />
      <text x="32" y="44" textAnchor="middle" fill="#fff" fontFamily="var(--display)" fontWeight="800" fontSize="32" fontStretch="75%" letterSpacing="-1.5">CC</text>
    </svg>
  )
}

/** The wordmark: mark, then the name set condensed and tight. */
export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="brand" style={{ fontSize: size }}>
      <Mark size={Math.round(size * 1.27)} />
      <span>Cargo Credit</span>
    </span>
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
        <Link to="/" className="brand" onClick={() => setOpen(false)} aria-label="Cargo Credit, overview">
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
          <Link to="/desk" className="btn sm primary hide-sm">Issue a cargo note</Link>
          <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h16M1 7h16M1 13h16" /></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
