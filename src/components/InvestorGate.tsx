import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

/**
 * Investor access gate. Offers of the note are made only under exemptions that forbid public solicitation
 * (FinSA art. 36 CH; SFA s.272A/272B/274/275 SG; C(WUMP)O 17th Schedule HK; Reg D 506(c) / Reg S US).
 * The gate records a self-certification in localStorage only. It is not KYC; KYC happens before subscription.
 */
export type Jurisdiction = 'CH' | 'SG' | 'HK' | 'US' | 'OTHER'
export type Category = 'professional' | 'retail'
export interface Access { j: Jurisdiction; c: Category; at: number }

const KEY = 'cc.investor-access.v1'

export function readAccess(): Access | null {
  try { const v = localStorage.getItem(KEY); return v ? (JSON.parse(v) as Access) : null } catch { return null }
}
function writeAccess(a: Access | null) {
  try { a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY) } catch { /* private mode */ }
}

export const J: Record<Jurisdiction, { name: string; pro: string; basis: string }> = {
  CH: { name: 'Switzerland', pro: 'Professional or institutional client under FinSA art. 4, or a private client who has opted out under art. 5', basis: 'Offer exempt from the prospectus requirement under FinSA art. 36 (fewer than 500 investors / below CHF 8m in 12 months / professional clients)' },
  SG: { name: 'Singapore', pro: 'Accredited or institutional investor under SFA s.4A', basis: 'Offer made under SFA s.274/275 (institutional and accredited investors) or s.272B (private placement to no more than 50 persons in 12 months); no prospectus lodged with MAS' },
  HK: { name: 'Hong Kong', pro: 'Professional investor under SFO Schedule 1 Part 1 and the Securities and Futures (Professional Investor) Rules', basis: 'Offer made only to professional investors, an exemption in the 17th Schedule of the Companies (Winding Up and Miscellaneous Provisions) Ordinance; no SFC authorisation sought' },
  US: { name: 'United States', pro: 'Accredited investor under Rule 501(a) of Regulation D', basis: 'Offer made only under Rule 506(c) of Regulation D with verification of accredited status; the notes are not registered under the Securities Act' },
  OTHER: { name: 'Other (non-US)', pro: 'Institutional or professional investor under the law of your home jurisdiction', basis: 'Offer made under Regulation S outside the United States, subject to the private-offering rules of your jurisdiction' },
}

export default function InvestorGate({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const [access, setAccess] = useState<Access | null | undefined>(undefined)
  const [j, setJ] = useState<Jurisdiction>('CH')
  const [c, setC] = useState<Category>('professional')
  const [ack, setAck] = useState(false)

  useEffect(() => { setAccess(readAccess()) }, [])

  if (access === undefined) return null
  if (access && access.c === 'professional') {
    return (
      <>
        <div className="wrap gate-bar">
          <span className="pill"><span className="dot" />access: {J[access.j].name} · {J[access.j].pro.split(' under ')[0].toLowerCase()}</span>
          <button className="btn sm ghost" onClick={() => { writeAccess(null); setAccess(null) }}>Change</button>
        </div>
        {children}
        <style>{`.gate-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px var(--gutter) 0}`}</style>
      </>
    )
  }

  const restricted = access && access.c === 'retail'
  return (
    <section className={'section' + (compact ? ' tight' : '')}>
      <div className="wrap">
        <div className="card ink gate" style={{ maxWidth: 760, margin: '0 auto', padding: 'clamp(24px, 4vw, 40px)' }}>
          <div className="eyebrow amber">Investor access</div>
          <h2 className="h2" style={{ maxWidth: '26ch' }}>This information is for professional and accredited investors only.</h2>
          <p className="muted" style={{ marginTop: 14 }}>
            Cargo notes are offered only under exemptions that do not permit public solicitation: FinSA art. 36 in Switzerland, SFA s.272B/274/275 in Singapore, the professional-investor exemption in Hong Kong, and Regulation D 506(c) or Regulation S elsewhere. Please confirm where you are and what kind of investor you are. This is a self-certification for access to information; identity verification (KYC/AML) takes place before any subscription.
          </p>
          {restricted ? (
            <div className="card" style={{ marginTop: 20, borderColor: 'rgba(255,92,92,0.4)' }}>
              <b style={{ color: 'var(--bad)' }}>Not available.</b>
              <p style={{ marginTop: 6 }}>Cargo notes are not offered to retail investors in any jurisdiction, and are not offered to US persons who are not verified accredited investors. You can still read the <Link to="/protocol" style={{ color: 'var(--lime)' }}>protocol</Link>, the <Link to="/legal" style={{ color: 'var(--lime)' }}>legal framework</Link> and the <Link to="/docs" style={{ color: 'var(--lime)' }}>documents</Link>.</p>
              <div className="btn-row" style={{ marginTop: 14 }}><button className="btn sm" onClick={() => { writeAccess(null); setAccess(null) }}>Start again</button></div>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); const a = { j, c, at: Date.now() }; writeAccess(a); setAccess(a) }} style={{ marginTop: 22, display: 'grid', gap: 14 }}>
              <label className="field">Where are you resident or incorporated?
                <select value={j} onChange={(e) => setJ(e.target.value as Jurisdiction)}>
                  {(Object.keys(J) as Jurisdiction[]).map((k) => <option key={k} value={k}>{J[k].name}</option>)}
                </select>
              </label>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button type="button" className={'toggle' + (c === 'professional' ? ' on' : '')} onClick={() => setC('professional')}><span className="box">{c === 'professional' ? '✓' : ''}</span><span style={{ display: 'grid' }}><b>Professional / accredited</b><span>{J[j].pro}</span></span></button>
                <button type="button" className={'toggle' + (c === 'retail' ? ' on' : '')} onClick={() => setC('retail')}><span className="box">{c === 'retail' ? '✓' : ''}</span><span style={{ display: 'grid' }}><b>Retail / other</b><span>I do not meet the definition above</span></span></button>
              </div>
              <p className="small muted">Basis of any offer to you: {J[j].basis}.</p>
              <label className="toggle" style={{ alignItems: 'flex-start' }}>
                <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} style={{ marginTop: 3 }} />
                <span className="small" style={{ color: 'var(--ink-2)' }}>I confirm the above is true, I am accessing this information on my own initiative, I understand nothing here is an offer, investment advice or a recommendation, and I have read the <Link to="/legal" style={{ color: 'var(--lime)' }}>important information</Link>.</span>
              </label>
              <div className="btn-row">
                <button type="submit" className="btn primary" disabled={!ack}>Continue</button>
                <Link to="/" className="btn ghost">Back</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
