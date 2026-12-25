import { Link } from 'react-router-dom'
import Crumbs from '../components/Crumbs'
import { usePageMeta } from '../lib/seo'

interface Area { k: string; title: string; body: string[]; status: string }

const AREAS: Area[] = [
  { k: 'kyc', title: 'Know your counterparty', status: 'Review process live; verification provider pending', body: [
    'Every issuer passes know-your-business review and every liquidity provider passes know-your-customer or know-your-business review before admission. Beneficial owners of entities are identified.',
    'Admission is decided by a named reviewer, never by the verification tool alone. Each decision is recorded with the reviewer’s identity and the basis for it, and approved addresses are registered on-chain.',
    'The integration with the verification provider (Sumsub) is built; the provider account is not yet live, so applications are reviewed by hand.',
  ] },
  { k: 'sanctions', title: 'Trade and economic sanctions', status: 'Policy in draft', body: [
    'Counterparties, beneficial owners, vessels, routes and goods will be screened against the sanctions lists of the United Nations, the United States (OFAC), the European Union, the United Kingdom (HM Treasury) and Switzerland (SECO), at admission and on each cargo.',
    'An address can be frozen for a note at the transfer hook, which blocks every transfer to or from it. Wallet-address screening is planned and not yet in place.',
    'Corridors are chosen with sanctions exposure in mind; the first corridor and its counsel brief are documented in the research papers.',
  ] },
  { k: 'aml', title: 'Anti-money laundering', status: 'Policy in draft', body: [
    'Subscriptions and redemptions settle only with approved addresses, and every payment is recorded on a public ledger. Trade documents are checked for consistency with the cargo (quantity, price, route and counterparties) before an advance.',
    'Records of the exemption basis for each US investor (Rule 506(c) category, US-person status) are kept by the onboarding service.',
  ] },
  { k: 'abc', title: 'Anti-bribery and corruption', status: 'Policy in draft', body: [
    'No payment, gift or benefit may be offered to obtain or keep business, including to customs, port, rail or inspection officials. Facilitation payments are prohibited.',
    'Attestors are paid for their documents on their normal terms and never by reference to the advance rate those documents produce.',
  ] },
  { k: 'sourcing', title: 'Responsible sourcing', status: 'Requirements defined per corridor', body: [
    'The first corridor carries rendered animal fat. Each cargo needs the exporter’s veterinary and origin certificates, and, where the offtaker requires it for biofuel use, sustainability certification of the feedstock. Those documents can be attested like any other.',
    'Commodities produced with forced or child labour, or from sanctioned or conflict-affected sources, are not eligible.',
  ] },
  { k: 'data', title: 'Data protection', status: 'In place', body: [
    'Personal data collected at onboarding is used for admission and record-keeping only. The site sets no cookies and runs no analytics. Cargo descriptions are not published on-chain: only a salted commitment is.',
  ] },
  { k: 'speakup', title: 'Raising concerns', status: 'Contact channel', body: [
    'Concerns about conduct, sanctions, fraud or a document can be raised through the contact form, marked for the attention of compliance. An independent whistleblowing line will be set up before launch.',
  ] },
]

export default function Compliance() {
  usePageMeta('Compliance and conduct', 'How Cargo Credit approaches know-your-counterparty, sanctions, anti-money laundering, anti-bribery, responsible sourcing and data protection.')
  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Risk and compliance'], ['Compliance and conduct']]} />
          <div className="xp-title"><div><h1>Compliance and conduct</h1><p className="xp-sub">Document CC-CP-001 · Version 0.1 · Draft. States the controls in place today and those required before launch.</p></div></div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap xp-grid">
          <div>
            {AREAS.map((a) => (
              <section key={a.k} id={a.k} className="cp">
                <div className="cp-head"><h2>{a.title}</h2><span className="tag draft">{a.status}</span></div>
                {a.body.map((p, i) => <p key={i} className="xp-p">{p}</p>)}
              </section>
            ))}
          </div>
          <aside className="xp-side">
            <div className="xp-box">
              <h3>On this page</h3>
              <ul>{AREAS.map((a) => <li key={a.k}><Link to={'#' + a.k}>{a.title}</Link></li>)}</ul>
            </div>
            <div className="xp-box">
              <h3>Related</h3>
              <ul>
                <li><Link to="/rulebook">Rulebook, Part 2: Participants</Link></li>
                <li><Link to="/legal">Legal framework</Link></li>
                <li><Link to="/docs/14-sanctions-counsel-brief">Sanctions counsel brief</Link></li>
                <li><Link to="/security">Security</Link></li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}
