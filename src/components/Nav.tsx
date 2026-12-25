import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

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
 * Left: the platform under one menu (as a venue lists its products), then the marketplace, Learn and Contact.
 * Right: Log in and the one action, Get in touch. The phone panel carries everything, including the waitlists,
 * application status, legal and docs, so nothing is lost.
 */
const platform = [
  { to: '/about', label: 'About', d: 'Why trade finance needs a market' },
  { to: '/trade', label: 'Trade', d: 'A live book for every tranche' },
  { to: '/settlement', label: 'Issuance and settlement', d: 'Cargo in, notes out, and back' },
  { to: '/reserves', label: 'Proof of reserves', d: 'Every note reconciled on-chain' },
  { to: '/protocol', label: 'Protocol', d: 'Advances, liens, notes, waterfall' },
  { to: '/desk', label: 'Attestation demo', d: 'Sign the documents yourself' },
]
const links = [
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/learn', label: 'Learn' },
  { to: '/investors', label: 'For LPs' },
  { to: '/contact', label: 'Contact' },
]
const more = [
  { to: '/dashboard', label: 'Log in · dashboard' },
  { to: '/waitlist', label: 'Issue notes' },
  { to: '/waitlist/lp', label: 'Provide liquidity' },
  { to: '/status', label: 'Application status' },
  { to: '/reports', label: 'Auditor reports' },
  { to: '/legal', label: 'Legal' },
  { to: '/docs', label: 'Docs' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const close = () => { setOpen(false); setMenu(false) }
  // Lock page scroll while the phone menu is open; close on Escape.
  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    if (!open && !menu) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setMenu(false) } }
    const onDown = (e: PointerEvent) => { if (menu && menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); document.body.classList.remove('menu-open') }
  }, [open, menu])
  const platformActive = platform.some((p) => pathname.startsWith(p.to))
  return (
    <header className="nav">
      <div className="wrap nav-grid">
        <nav id="primary-nav" className={'nav-links' + (open ? ' open' : '')} aria-label="Primary">
          <div className="nav-dd" ref={menuRef} onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)}>
            <button className={'nav-dd-btn' + (platformActive ? ' active' : '')} aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Platform <svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true"><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
            </button>
            <div className={'nav-dd-panel' + (menu ? ' open' : '')} role="menu">
              {platform.map((l) => (
                <NavLink key={l.to} to={l.to} role="menuitem" className={({ isActive }) => (isActive ? 'active' : '')} onClick={close}>
                  <b>{l.label}</b><span>{l.d}</span>
                </NavLink>
              ))}
            </div>
          </div>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')} onClick={close}>{l.label}</NavLink>
          ))}
          {more.map((l) => (
            <NavLink key={l.to} to={l.to} end className={({ isActive }) => 'only-sm' + (isActive ? ' active' : '')} onClick={close}>{l.label}</NavLink>
          ))}
          <div className="nav-panel-foot">
            <Link to="/contact" className="btn primary" onClick={close}>Get in touch</Link>
            <Link to="/dashboard" className="btn" onClick={close}>Log in</Link>
          </div>
        </nav>
        <Link to="/" className="brand nav-mark" onClick={close} aria-label="Cargo Credit, overview">
          <Mark />
          <span>Cargo Credit</span>
        </Link>
        <div className="nav-cta">
          <NavLink to="/dashboard" className={({ isActive }) => 'nav-text hide-sm' + (isActive ? ' active' : '')}>Log in</NavLink>
          <Link to="/contact" className="btn sm primary hide-sm">Get in touch</Link>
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
