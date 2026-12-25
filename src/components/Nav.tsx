import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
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
      <text x="32" y="43" textAnchor="middle" fill="var(--navy)" fontFamily="var(--brand)" fontWeight="500" fontSize="27" fontStretch="98%" letterSpacing="0.5">CC</text>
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

interface Item { to: string; label: string; d?: string }
interface Group { label: string; cols: { h: string; items: Item[] }[] }

/** The header, in the arrangement exchanges and trading houses use: a utility bar, then the mark and menus by function. */
const MENU: Group[] = [
  {
    label: 'Markets', cols: [
      { h: 'Cargo Notes', items: [
        { to: '/markets/cargo-notes', label: 'Contract specifications', d: 'Terms of the instrument' },
        { to: '/markets/cargo-notes/data', label: 'Market data', d: 'Cargoes and notes outstanding, from the chain' },
        { to: '/markets/cargo-notes/calendar', label: 'Hours and calendar', d: 'When each function operates' },
        { to: '/markets/cargo-notes/fees', label: 'Fees', d: 'Coded and indicative charges' },
      ] },
      { h: 'Trading', items: [
        { to: '/marketplace', label: 'Marketplace', d: 'Every cargo created through the factory' },
        { to: '/trade', label: 'Trade', d: 'Terminal preview and block transfers' },
        { to: '/dashboard', label: 'Portfolio', d: 'Positions, claims and notifications' },
      ] },
    ],
  },
  {
    label: 'Issuance', cols: [
      { h: 'Issuance and settlement', items: [
        { to: '/settlement', label: 'Issue and redeem', d: 'Creation, advances, waterfall' },
        { to: '/protocol', label: 'Protocol', d: 'Contracts and how they fit' },
        { to: '/desk', label: 'Attestation desk', d: 'Sign a cargo’s documents' },
      ] },
      { h: 'Participate', items: [
        { to: '/waitlist', label: 'Apply as an issuer', d: 'Institutions, KYB' },
        { to: '/waitlist/lp', label: 'Apply as a liquidity provider', d: 'Accredited investors and institutions' },
        { to: '/status', label: 'Application status' },
      ] },
    ],
  },
  {
    label: 'Risk and compliance', cols: [
      { h: 'Assurance', items: [
        { to: '/reserves', label: 'Proof of reserves', d: 'Every note reconciled on-chain' },
        { to: '/reports', label: 'Audit and attestation reports' },
        { to: '/security', label: 'Security' },
      ] },
      { h: 'Rules and conduct', items: [
        { to: '/rulebook', label: 'Rulebook', d: 'Draft, not in force' },
        { to: '/compliance', label: 'Compliance and conduct', d: 'KYC, sanctions, sourcing' },
        { to: '/docs/12-risk-register', label: 'Risk register' },
        { to: '/legal', label: 'Legal framework' },
      ] },
    ],
  },
  {
    label: 'Resources', cols: [
      { h: 'Publications', items: [
        { to: '/notices', label: 'Notices', d: 'Changes to rules, contracts and operations' },
        { to: '/documents', label: 'Document library', d: 'Controlled documents and versions' },
        { to: '/learn', label: 'Learn', d: 'Explainers, insights, glossary' },
      ] },
      { h: 'Technical', items: [
        { to: '/docs/25-api-and-connectivity', label: 'API and connectivity' },
        { to: '/docs', label: 'Documentation' },
        { to: '/investors', label: 'Information for LPs' },
      ] },
    ],
  },
]

const UTILITY: Item[] = [
  { to: '/about', label: 'About' },
  { to: '/notices', label: 'Notices' },
  { to: '/documents', label: 'Documents' },
  { to: '/contact', label: 'Contact' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState<number | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const close = () => { setOpen(false); setMenu(null) }
  // Hover opens a group for a mouse on the wide layout only. On touch it would fire just before the tap's click, which
  // would then close the group again; in the phone menu (open) groups open by tap.
  const hover = (e: ReactPointerEvent, gi: number | null) => { if (e.pointerType === 'mouse' && !open) setMenu(gi) }

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const onDown = (e: PointerEvent) => { if (barRef.current && !barRef.current.contains(e.target as Node)) setMenu(null) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); document.body.classList.remove('menu-open') }
  }, [open])

  const activeGroup = MENU.findIndex((g) => g.cols.some((c) => c.items.some((i) => i.to !== '/' && pathname.startsWith(i.to.split('#')[0]))))

  return (
    <header className="hdr">
      <div className="hdr-util">
        <div className="wrap hdr-util-in">
          <span className="hdr-status"><i aria-hidden="true" />Ethereum mainnet · Pre-launch: no notes deployed</span>
          <nav aria-label="Utility">
            {UTILITY.map((u) => <NavLink key={u.to} to={u.to} onClick={close}>{u.label}</NavLink>)}
            <NavLink to="/dashboard" onClick={close}>Log in</NavLink>
          </nav>
        </div>
      </div>
      <div className="hdr-main" ref={barRef}>
        <div className="wrap hdr-main-in">
          <Link to="/" className="brand" onClick={close} aria-label="Cargo Credit, home"><Mark /><span>Cargo Credit</span></Link>
          <nav id="primary-nav" className={'hdr-nav' + (open ? ' open' : '')} aria-label="Primary">
            {MENU.map((g, gi) => (
              <div key={g.label} className={'hdr-grp' + (menu === gi ? ' on' : '')} onPointerEnter={(e) => hover(e, gi)} onPointerLeave={(e) => hover(e, null)}>
                <button className={'hdr-btn' + (activeGroup === gi ? ' active' : '')} aria-expanded={menu === gi} aria-controls={'hdr-mega-' + gi} onClick={() => setMenu(menu === gi ? null : gi)}>
                  {g.label}<svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true"><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
                </button>
                <div className="hdr-mega" id={'hdr-mega-' + gi}>
                  <div className="wrap hdr-mega-in">
                    {g.cols.map((c) => (
                      <div key={c.h} className="hdr-col">
                        <h3>{c.h}</h3>
                        {c.items.map((i) => (
                          <NavLink key={i.to} to={i.to} end onClick={close}><b>{i.label}</b>{i.d && <span>{i.d}</span>}</NavLink>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            <div className="hdr-mobile-util">
              {UTILITY.map((u) => <NavLink key={u.to} to={u.to} onClick={close}>{u.label}</NavLink>)}
              <NavLink to="/dashboard" onClick={close}>Log in</NavLink>
            </div>
          </nav>
          <div className="hdr-cta">
            <Link to="/contact" className="btn sm primary hdr-contact" onClick={close}>Contact the desk</Link>
            <button className="nav-burger" aria-label={open ? 'Close menu' : 'Menu'} aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen((o) => !o)}>
              {open
                ? <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 2l14 14M16 2L2 16" /></svg>
                : <svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h16M1 7h16M1 13h16" /></svg>}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
