import { Link } from 'react-router-dom'
import Disclaimer from '../components/Disclaimer'
import PageHero from '../components/PageHero'
import { PlateVessel } from '../graphics/engraved/vignettes'
import { usePageMeta } from '../lib/seo'

const COMPARE: [string, string, string][] = [
  ['How deals are done', 'Bilateral: phone, email, WhatsApp, a PDF term sheet', 'An open marketplace: every cargo listed, every term on-chain'],
  ['What prices the advance', 'The trader’s balance sheet and the banker’s judgement', 'Signed attestations from the inspector, terminal, carrier and bank'],
  ['Duplicate financing', 'Discovered in court, after the fraud', 'Rejected at registration by the lien registry'],
  ['Who can fund', 'A handful of banks, with minimum tickets in the millions', 'Any approved accredited investor or institution, in USDT'],
  ['Settlement', 'Weeks, through correspondent banks', 'One coded waterfall, run once, claimable by every holder'],
  ['Exit before maturity', 'None in practice', 'A secondary book among approved LPs (through a venue partner)'],
]

const PILLARS: [string, string, string, string, string][] = [
  ['01', 'Trading', 'A live book for every tranche.', 'Depth of market, positions and P&L, with eligibility checked by the note on every transfer.', '/trade'],
  ['02', 'Issuance and settlement', 'Issue and redeem.', 'One cargo in, senior and junior USDT notes out; a coded waterfall when the letter of credit pays.', '/settlement'],
  ['03', 'Compliant structure', 'Backed one-to-one, provably.', 'One cargo, one lien, one controller, reconciled on-chain and attested monthly.', '/reserves'],
]

const STACK: [string, string][] = [
  ['Ethereum mainnet', 'Settlement layer for every note and advance'],
  ['USDT', 'Denomination of notes, subscriptions and advances'],
  ['EIP-712', 'Typed-data signatures over each trade document'],
  ['Noir · Honk', 'Optional zero-knowledge attestation proofs per cargo'],
  ['MLETR eBLs', 'Electronic bills of lading as documents of title'],
  ['UCP 600', 'Letters of credit as the payment instrument'],
  ['Sumsub', 'KYB and KYC onboarding (integration built, account pending)'],
  ['Foundry', 'Contracts and their test suite, run in CI'],
]

export default function About() {
  usePageMeta('About', 'Why commodity trade finance needs a marketplace, and how Cargo Credit builds one: trading, issuance and settlement, and a provable structure.')
  return (
    <main className="pg">
      <PageHero
        kicker="About"
        title="Financing cargo with the paperwork it already carries."
        lede="Commodity trade finance is a multi-trillion-dollar market run on bilateral relationships, opaque pricing and documents that can be pledged twice. Cargo Credit puts it on a marketplace: issuance, pricing, settlement and secondary trading, each one enforced in code."
        actions={<><Link to="/contact" className="btn primary">Get in touch</Link><Link to="/learn" className="btn">Learn how it works</Link></>}
        art={<PlateVessel />} />

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">The problem</h2><Link to="/learn/the-trade-finance-gap" className="sec-act">Read the insight</Link></div>
          <h3 className="pg-statement">Small and mid-sized commodity traders are refused finance more often than any other borrower, and the deals that are done are priced by relationship, not by evidence.</h3>
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th /><th>Today’s market</th><th>Cargo Credit</th></tr></thead>
              <tbody>{COMPARE.map(([k, a, b]) => <tr key={k}><td>{k}</td><td data-label="Today’s market" className="muted">{a}</td><td data-label="Cargo Credit">{b}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">What we build</h2></div>
          <div className="pillars">
            {PILLARS.map(([n, k, t, d, to]) => (
              <Link key={n} to={to} className="pillar">
                <span className="block-n">{n}</span><span className="pillar-k">{k}</span><h3>{t}</h3><p>{d}</p><span className="sec-act">Learn more</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Built on</h2><a href="https://github.com/0xSoftBoi/cargocredit" target="_blank" rel="noreferrer" className="sec-act">Read the code</a></div>
          <p className="muted small" style={{ marginBottom: 18 }}>The standards and infrastructure the protocol uses. None of these is a partner or endorser.</p>
          <ul className="stack-strip">
            {STACK.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <div>
            <div className="sec-head"><h2 className="sec-label">The company</h2></div>
            <h3 className="pg-statement">Zero 1 Labs, from Singapore, Hong Kong and Zürich.</h3>
          </div>
          <div className="prose" style={{ fontSize: 15.5 }}>
            <p>Cargo Credit is built by Zero 1 Labs. The first corridor is Mongolian rendered fats moving by rail through Tianjin to Busan, chosen because its documents are standard, its offtakers pay by letter of credit, and its traders are under-served by banks.</p>
            <p>We are pre-launch and say so: the contracts are unaudited, onboarding is not live, and no notes have been deployed. Backers and press will be named here once there is something true to say. The full position is on the <Link to="/legal">Legal</Link> page and in the <Link to="/docs/12-risk-register">risk register</Link>.</p>
          </div>
        </div>
      </section>

      <section className="close-band on-midnight" style={{ padding: 'clamp(64px,8vw,120px) 0' }}>
        <div className="wrap close-grid">
          <h2 className="h-display" style={{ color: 'var(--on-midnight)' }}>Trade finance on infrastructure built for it.</h2>
          <div className="btn-row"><Link to="/contact" className="btn light">Get in touch</Link><Link to="/marketplace" className="btn">Browse the marketplace</Link></div>
        </div>
      </section>

      <section className="section tight"><div className="wrap"><Disclaimer /></div></section>
    </main>
  )
}
