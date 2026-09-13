import './graphics.css'
import { Link } from 'react-router-dom'
import { P } from '../deals'

const J = [
  {
    flag: 'HK', name: 'Hong Kong', role: 'The trader', col: 'var(--amber)',
    points: [
      ['Borrower', `${P.trader.name} (${P.trader.where}) borrows under a Singapore-law facility; security is a fixed and floating charge over the cargo, the terminal receipt and the Korean receivable.`],
      ['Perfection', 'Charge registered at the Companies Registry under the Companies Ordinance (Cap. 622) within one month of creation, or it is void against a liquidator.'],
      ['Securities', 'Notes are not offered to the HK public. Any HK holders are professional investors under the SFO; SFC treats tokenised securities as securities with a technology wrapper (Nov 2023 circulars).'],
      ['Stablecoin', 'ZCHF is not an HK-licensed fiat-referenced stablecoin under the 2025 Stablecoins Ordinance, so the note is never marketed to HK retail.'],
    ],
  },
  {
    flag: 'CH', name: 'Switzerland', role: 'The note', col: 'var(--chf)',
    points: [
      ['Form', 'A ledger-based security under the DLT Act (CO art. 973d ff., in force 2021): the note token is the security, transferred by ledger entry, no certificate.'],
      ['Prospectus', 'FinSA art. 36 exemptions: offers under CHF 8m in twelve months, or to fewer than 500 investors, or to professional clients. The first issuance is under CHF 100k.'],
      ['Currency', 'Denominated in francs; subscribed, serviced and repaid in ZCHF. Frankencoin is a Swiss-governed, over-collateralised stablecoin, not a bank deposit.'],
      ['Investors', 'Geneva and Zug trade-finance houses, family offices and ZCHF holders. KYC on every wallet; transfers restricted to verified holders (ERC-3643).'],
    ],
  },
  {
    flag: 'SG', name: 'Singapore', role: 'The lender', col: 'var(--ok)',
    points: [
      ['SPV', `${P.issuer.name} is lender of record, holds the security and the eBL, and is the LC beneficiary. Enforcement party.`],
      ['Offers', 'SFA s.272A small-offer (≤ S$5m in twelve months) and s.272B private-placement (≤ 50 persons) exemptions for any Singapore holders; MAS tokenisation guide observed, no key shards held.'],
      ['Documents', 'Electronic Transactions Act (2021 amendments, MLETR): an eBL issued on a compliant platform is a document of title. Sale contracts under English or Singapore law; disputes at SIAC.'],
      ['Sanctions', 'Origin attestation on every lot; OFAC, EU, UK and Korean screening on all counterparties including Chinese transit parties. Counsel signs off before cargo one.'],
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
