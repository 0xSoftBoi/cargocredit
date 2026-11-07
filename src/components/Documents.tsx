import { Link } from 'react-router-dom'

/** Documents list in the "Resources" register product pages use, with honest status badges. */
const docs: { t: string; d: string; to: string; s: 'Draft' | 'Counsel review' | 'Published' | 'Built' }[] = [
  { t: 'Per-cargo terms template', d: 'Indicative terms for a cargo issuance: cover, waterfall, covenants, redemption', to: '/docs/11-series-one-term-sheet', s: 'Draft' },
  { t: 'Information memorandum', d: 'Executive summary, marketplace, structure, participant roles', to: '/docs/00-executive-summary', s: 'Draft' },
  { t: 'Raise structure', d: 'Issuer registry, tranches, USDT subscription and redemption mechanics', to: '/docs/06-raise-structure', s: 'Draft' },
  { t: 'Risk register', d: 'Risks ranked by impact with the mitigation for each', to: '/docs/12-risk-register', s: 'Published' },
  { t: 'Legal framework', d: 'Swiss, Singapore and Hong Kong treatment, exemptions, licensing', to: '/legal', s: 'Counsel review' },
  { t: 'Sanctions counsel brief', d: 'Origin, transit and counterparty screening for each cargo', to: '/docs/14-sanctions-counsel-brief', s: 'Counsel review' },
  { t: 'Attestation schema', d: 'EIP-712 types, roles, advance function, lien commitment', to: '/docs/16-attestation-schema', s: 'Built' },
  { t: 'Unit economics', d: 'Per-cargo margin, attestor costs, issuer break-even', to: '/docs/10-unit-economics', s: 'Draft' },
  { t: 'Private credit conventions', d: 'What real products publish, with sources, and how this site follows them', to: '/docs/18-private-credit-conventions', s: 'Published' },
]

export default function Documents() {
  return (
    <div className="dlist" id="documents">
      {docs.map((d) => (
        <Link key={d.t} to={d.to} className="dlist-row">
          <span className="dlist-ico" aria-hidden="true"><svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1 1h10l6 6v14H1z" /><path d="M11 1v6h6M4 11h10M4 15h10" /></svg></span>
          <span><b>{d.t}</b><span className="dlist-d">{d.d}</span></span>
          <span className={'dlist-s ' + d.s.toLowerCase().replace(' ', '-')}>{d.s}</span>
        </Link>
      ))}
      <style>{`
        .dlist{display:grid;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;background:var(--panel)}
        .dlist-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line);transition:background .15s ease}
        .dlist-row:last-child{border-bottom:0}
        .dlist-row:hover{background:var(--panel-2)}
        .dlist-ico{color:var(--muted);display:inline-flex}
        .dlist-row b{display:block;font-weight:500;font-size:15px;color:var(--ink)}
        .dlist-d{display:block;font-size:13px;color:var(--muted);margin-top:2px}
        .dlist-s{font-family:var(--mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:5px 9px;border-radius:5px;border:1px solid var(--line-2);color:var(--muted);white-space:nowrap}
        .dlist-s.draft{color:var(--amber);border-color:rgba(242,184,75,.4)}
        .dlist-s.counsel-review{color:var(--chf);border-color:rgba(169,187,220,.4)}
        .dlist-s.published,.dlist-s.built{color:var(--lime);border-color:rgba(227,199,124,.4)}
        @media(max-width:520px){.dlist-row{grid-template-columns:auto minmax(0,1fr)}.dlist-s{grid-column:2;justify-self:start}}
      `}</style>
    </div>
  )
}
