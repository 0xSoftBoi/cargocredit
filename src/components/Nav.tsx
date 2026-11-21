import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

/**
 * The mark is a seal: the initials within the double rule of a hand stamp, in navy. It is the same object that appears
 * wherever an instrument has been executed, which is the point: the mark and the signature are one device.
 */
export function Mark({ size = 28, className = 'mark' }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} style={{ width: size, height: size }} viewBox="0 0 64 64" aria-hidden="true">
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

/**
 * Left: the marketplace's products, as a regulated venue lists its markets. Right: Docs and the one action. Everything
 * else main's nav carried (dashboard, both waitlists, application status, legal) stays in the phone panel and the
 * footer, so nothing is lost and the bar stays short enough to centre the mark.
 */
const links = [
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/protocol', label: 'Protocol' },
  { to: '/investors', label: 'For LPs' },
  { to: '/desk', label: 'Attestation demo' },
  { to: '/dashboard', label: 'Dashboard' },
]
const more = [
  { to: '/waitlist', label: 'Issue notes' },
  { to: '/waitlist/lp', label: 'Provide liquidity' },
  { to: '/status', label: 'Application status' },
  { to: '/legal', label: 'Legal' },
  { to: '/docs', label: 'Docs' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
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
      <div className="wrap nav-grid">
        <nav id="primary-nav" className={'nav-links' + (open ? ' open' : '')} aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')} onClick={close}>{l.label}</NavLink>
          ))}
          {more.map((l) => (
            <NavLink key={l.to} to={l.to} end className={({ isActive }) => 'only-sm' + (isActive ? ' active' : '')} onClick={close}>{l.label}</NavLink>
          ))}
          <div className="nav-panel-foot">
            <Link to="/waitlist" className="btn primary" onClick={close}>Issue a cargo note</Link>
            <Link to="/investors" className="btn" onClick={close}>Investor access</Link>
          </div>
        </nav>
        <Link to="/" className="brand nav-mark" onClick={close} aria-label="Cargo Credit, overview">
          <Mark />
          <span>Cargo Credit</span>
        </Link>
        <div className="nav-cta">
          <NavLink to="/docs" className={({ isActive }) => 'nav-text hide-sm' + (isActive ? ' active' : '')}>Docs</NavLink>
          <Link to="/waitlist" className="btn sm primary hide-sm">Issue a cargo note</Link>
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
