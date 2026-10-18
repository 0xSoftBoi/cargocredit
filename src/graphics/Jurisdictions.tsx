import './graphics.css'
import { Link } from 'react-router-dom'

const J = [
  {
    flag: 'HK', name: 'Hong Kong', role: 'The issuance perimeter', col: 'var(--amber)',
    points: [
      ['Offerings', 'Notes are not offered to the HK public. Any HK holders are professional investors under the SFO; the SFC treats tokenised securities as securities with a technology wrapper (Nov 2023 circulars).'],
      ['Security', 'Where a cargo\'s facility takes HK-law security, the charge is registered at the Companies Registry under the Companies Ordinance (Cap. 622) within one month of creation, or it is void against a liquidator.'],
      ['Licensing', 'Arranging issuance for third-party issuers is regulated activity (SFO Type 1): onboarding HK issuers is gated on a licensed partner or a licence.'],
    ],
  },
  {
    flag: 'CH', name: 'Switzerland', role: 'The ledger security', col: 'var(--chf)',
    points: [
      ['Form', 'Ledger-based securities under the DLT Act (CO art. 973d ff., in force 2021): the note token is the security, transferred by ledger entry, no certificate.'],
      ['Prospectus', 'FinSA art. 36 exemptions: offers under CHF 8m in twelve months, or to fewer than 500 investors, or to professional clients.'],
      ['Investors', 'KYC/AML on every wallet; transfers restricted to verified holders (ERC-3643).'],
    ],
  },
  {
    flag: 'SG', name: 'Singapore', role: 'The facility law', col: 'var(--ok)',
    points: [
      ['Facility', 'Advances are made under Singapore-law facility agreements; the issuer is lender of record, holds the security and the eBL, and is the enforcement party.'],
      ['Offers', 'SFA s.272A small-offer (≤ S$5m in twelve months) and s.272B private-placement (≤ 50 persons) exemptions for any Singapore holders; MAS tokenisation guidance observed.'],
      ['Documents', 'Electronic Transactions Act (2021 amendments, MLETR): an eBL issued on a compliant platform is a document of title. Sale contracts under English or Singapore law; disputes at SIAC.'],
      ['Sanctions', 'Origin attestation on every cargo; OFAC, EU and UK screening on all counterparties. Counsel signs off before the first cargo of any issuer.'],
    ],
  },
]

export default function Jurisdictions() {
  return (
    <div className="grid cols-3">
      {J.map((j) => (
        <div key={j.flag} className="card ink" style={{ borderTop: `3px solid ${j.col}`, padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
            <h3 style={{ fontSize: 20 }}>{j.name}</h3>
            <span className="mono" style={{ fontSize: 11, color: j.col, letterSpacing: '.1em' }}>{j.role.toUpperCase()}</span>
          </div>
          <dl style={{ margin: 0, display: 'grid', gap: 10 }}>
            {j.points.map(([k, v]) => (
              <div key={k}>
                <dt style={{ fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--muted)', letterSpacing: '.06em', textTransform: 'uppercase' }}>{k}</dt>
                <dd style={{ margin: '3px 0 0', fontSize: 14, color: 'var(--ink-2)' }}>{v}</dd>
              </div>
            ))}
          </dl>
          <Link to="/legal" className="small" style={{ display: 'inline-block', marginTop: 14, color: j.col }}>Full framework →</Link>
        </div>
      ))}
    </div>
  )
}
