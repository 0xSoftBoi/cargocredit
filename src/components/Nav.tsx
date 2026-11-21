import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

/**
 * The mark is a seal: the initials within the double rule of a hand stamp, in navy. It is the same object that appears
 * wherever an instrument has been executed, which is the point: the mark and the signature are one device.
 */
export function Mark({ size = 28, className = 'mark' }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2.5" y="2.5" width="59" height="59" rx="2" fill="none" stroke="var(--navy)" strokeWidth="2" />
      <rect x="8" y="8" width="48" height="48" rx="1" fill="none" stroke="var(--navy)" strokeWidth="1" />
      <text x="32" y="43" textAnchor="middle" fill="var(--navy)" fontFamily="var(--display)" fontWeight="500" fontSize="27" fontStretch="98%" letterSpacing="0.5">CC</text>
    </svg>
  )
}

/** The wordmark: seal, then the name set at reading weight with a little air. */
export function Wordmark({ size = 20 }: { size?: number }) {
  return (
    <span className="brand" style={{ fontSize: size }}>
      <Mark size={Math.round(size * 1.35)} />
      <span>Cargo Credit</span>
    </span>
  )
}

/** Left: the product, as Architect lists its markets. Right: the two things a visitor comes to do. */
const links = [
  { to: '/investors', label: 'Notes' },
  { to: '/desk', label: 'Issuance' },
  { to: '/protocol', label: 'Protocol' },
  { to: '/frankencoin', label: 'Live data' },
  { to: '/specs', label: 'Specs & fees' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <header className="nav">
      <div className="wrap nav-grid">
        <nav className={'nav-links' + (open ? ' open' : '')} aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')} onClick={close}>{l.label}</NavLink>
          ))}
          <NavLink to="/docs" className={({ isActive }) => 'only-sm' + (isActive ? ' active' : '')} onClick={close}>Docs</NavLink>
          <NavLink to="/legal" className={({ isActive }) => 'only-sm' + (isActive ? ' active' : '')} onClick={close}>Legal</NavLink>
        </nav>
        <Link to="/" className="brand nav-mark" onClick={close} aria-label="Cargo Credit, overview">
          <Mark />
          <span>Cargo Credit</span>
        </Link>
        <div className="nav-cta">
          <NavLink to="/docs" className={({ isActive }) => 'nav-text hide-sm' + (isActive ? ' active' : '')}>Docs</NavLink>
          <Link to="/desk" className="btn sm primary hide-sm">Issue a note</Link>
          <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h16M1 7h16M1 13h16" /></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
