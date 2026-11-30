import { Link } from 'react-router-dom'
import Crumbs from '../components/Crumbs'
import InvestorGate from '../components/InvestorGate'
import Waterfall from '../graphics/Waterfall'
import Diagram from '../components/Diagram'
import Disclaimer from '../components/Disclaimer'
import { usePageMeta } from '../lib/seo'

const TERMS: [string, string][] = [
  ['Instruments', 'Senior and junior Cargo Notes, issued per cargo'],
  ['Denomination and settlement', 'USDT on Ethereum mainnet; subscriptions at par (1 USDT per unit of face)'],
  ['Minimum subscription', 'USD 200,000 for accredited individuals; USD 1,000,000 for institutions (enforced by the contract)'],
  ['Offering basis', 'United States: Rule 506(c) of Regulation D, accredited status verified. Elsewhere: Regulation S and the local private-placement rules'],
  ['Tranche profiles', 'Set per tranche at creation: any approved LP; non-US persons only; accredited individuals only; institutions only'],
  ['Issuer first-loss cover', 'At least 200 bps of landed cost, held in the controller, paid back only after senior and junior'],
  ['Residual', '85% to junior holders pro rata, 15% to the manager'],
  ['Term and liquidity', 'Closed-end, term-matched to the cargo; no redemption window. Transfers only to other approved LPs; no secondary market is promised'],
  ['Redemption backstop', 'After legal final, any address may trigger redemption'],
]

const ELIGIBILITY: [string, string, string, string][] = [
  ['Accredited individual', 'Rule 501(a) (US) or the equivalent professional-investor test where resident', 'USD 200,000', 'Any approved LP; Reg S (if non-US); 506(c) accredited'],
  ['Institution', 'Fund, family office, trading house or corporate passing know-your-business and suitability review', 'USD 1,000,000', 'Any approved LP; Reg S (if non-US); institutions only'],
  ['Retail investor', 'Not admitted', '—', '—'],
]

const STEPS: [string, string, string][] = [
  ['Application', 'Investor profile, jurisdiction and wallet address through the LP waitlist', 'Open'],
  ['Identity verification', 'Identity, beneficial ownership, source of funds and sanctions screening', 'Provider pending; reviewed by hand'],
  ['Eligibility review', 'A named reviewer confirms the exemption basis (Rule 501(a) category or Reg S status) and the US-person flag', 'Live'],
  ['On-chain registration', 'The approved wallet is registered in LPRegistry with its tier and jurisdiction', 'Live once the registry is deployed'],
  ['Subscription', 'USDT subscribed to a cargo’s senior or junior notes at par', 'No notes deployed'],
]

const TRANCHES: [string, string, string][] = [
  ['Claim on proceeds', 'First: principal and coupon', 'Second: principal, after senior'],
  ['Return', 'Fixed coupon set at creation', 'No coupon; 85% of the residual'],
  ['Loss position', 'After the cover and the junior tranche are exhausted', 'After the cover is exhausted'],
  ['Who it suits', 'Investors seeking a fixed return with two layers of protection', 'Investors accepting earlier losses for the residual'],
]

const RISKS: [string, string, string][] = [
  ['Smart-contract risk', 'High', 'The contracts are unaudited. The code is open for review and tested, but must not be treated as production-hardened.'],
  ['Attestor failure or collusion', 'High', 'Attestors are independent of the borrower and sign from registered keys; every attestation is recorded. A compromised or dishonest attestor remains a real risk; key registration and revocation are the control.'],
  ['Single-cargo concentration', 'High', 'Each note is backed by one cargo. Diversification is achieved only by subscribing to several cargoes.'],
  ['Offtaker or bank non-payment', 'High', 'Repayment depends on the letter of credit. Advances are capped and the issuer’s cover sits ahead of the notes.'],
  ['Enforcement', 'High', 'Security is taken per cargo under local law; cross-border enforcement can be slow and uncertain.'],
  ['Illiquidity', 'High', 'No redemption window and no promised secondary market. Capital is committed until the cargo settles or legal final.'],
  ['Stablecoin risk', 'Medium', 'USDT is a privately issued US-dollar token, not a bank deposit, and not covered by deposit protection.'],
  ['Sanctions', 'Severe', 'Counterparties and cargoes are screened; a breach can freeze a position. Address freezing is enforced at the transfer hook.'],
]

export default function Investors() {
  usePageMeta('Information for liquidity providers', 'Terms, eligibility, onboarding, tranche economics and risk factors for accredited investors and institutions subscribing to Cargo Notes in USDT.')
  return (
    <main className="xp">
      <InvestorGate>
        <section className="xp-head">
          <div className="wrap">
            <Crumbs trail={[['Resources'], ['Information for liquidity providers']]} />
            <div className="xp-title">
              <div><h1>Information for liquidity providers</h1><p className="xp-sub">For accredited investors and institutions only. Not an offer: any offer is made by definitive documents to eligible investors.</p></div>
              <div className="xp-actions"><Link to="/waitlist/lp" className="btn sm primary">Apply as a liquidity provider</Link><Link to="/markets/cargo-notes" className="btn sm">Contract specifications</Link></div>
            </div>
          </div>
        </section>
        <section className="xp-body">
          <div className="wrap xp-grid">
            <div>
              <h2 className="xp-h">Key terms</h2>
              <table className="spec"><tbody>{TERMS.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>

              <h2 className="xp-h">Eligibility</h2>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Investor</th><th>Basis</th><th className="r">Minimum</th><th>Tranche profiles open</th></tr></thead>
                  <tbody>{ELIGIBILITY.map(([i, b, m, t]) => <tr key={i}><td className="nowrap">{i}</td><td className="muted">{b}</td><td className="r mono nowrap">{m}</td><td>{t}</td></tr>)}</tbody>
                </table>
              </div>

              <h2 className="xp-h">Onboarding</h2>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>#</th><th>Step</th><th>What happens</th><th>Status</th></tr></thead>
                  <tbody>{STEPS.map(([s, d, st], i) => <tr key={s}><td className="mono muted">{String(i + 1).padStart(2, '0')}</td><td className="nowrap">{s}</td><td className="muted">{d}</td><td>{st}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="xp-fine">Every admission is decided by a named reviewer. Identity verification informs that decision and does not make it.</p>

              <h2 className="xp-h">Senior and junior notes</h2>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th /><th>Senior</th><th>Junior</th></tr></thead>
                  <tbody>{TRANCHES.map(([k, s, j]) => <tr key={k}><td className="nowrap">{k}</td><td>{s}</td><td>{j}</td></tr>)}</tbody>
                </table>
              </div>
              <div className="xp-box" style={{ marginTop: 14, padding: 'clamp(10px, 2vw, 20px)' }}><Diagram min={620}><Waterfall /></Diagram></div>

              <h2 className="xp-h">Principal risk factors</h2>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Risk</th><th>Severity</th><th>Description and mitigation</th></tr></thead>
                  <tbody>{RISKS.map(([r, s, d]) => <tr key={r}><td className="nowrap">{r}</td><td className={s === 'Severe' ? 'amber' : ''}>{s}</td><td className="muted">{d}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="xp-fine">Abridged. The full list is the <Link to="/docs/12-risk-register">risk register</Link>.</p>

              <h2 className="xp-h">Legends</h2>
              <p className="xp-p">The notes have not been registered under the US Securities Act of 1933 or with any securities regulator. In the United States they are offered only under Rule 506(c) of Regulation D to verified accredited investors, and elsewhere under Regulation S and local private-placement exemptions. They are restricted securities with no public market. An investment may lose all of its value.</p>
              <div style={{ marginTop: 18 }}><Disclaimer /></div>
            </div>
            <aside className="xp-side">
              <div className="xp-box">
                <h3>Apply</h3>
                <ul>
                  <li><Link to="/waitlist/lp">Liquidity provider application</Link></li>
                  <li><Link to="/status">Application status</Link></li>
                  <li><Link to="/contact">Contact the desk</Link></li>
                </ul>
              </div>
              <div className="xp-box">
                <h3>Before subscribing, read</h3>
                <ul>
                  <li><Link to="/markets/cargo-notes">Contract specifications</Link></li>
                  <li><Link to="/rulebook">Rulebook (draft)</Link></li>
                  <li><Link to="/reserves">Proof of reserves</Link></li>
                  <li><Link to="/legal#important">Important information</Link></li>
                  <li><Link to="/docs/12-risk-register">Risk register</Link></li>
                </ul>
              </div>
              <div className="xp-box">
                <h3>Status</h3>
                <dl>
                  <div><dt>Notes deployed</dt><dd>None</dd></div>
                  <div><dt>Contracts</dt><dd>Unaudited</dd></div>
                  <div><dt>Onboarding</dt><dd>Manual review</dd></div>
                </dl>
              </div>
            </aside>
          </div>
        </section>
      </InvestorGate>
    </main>
  )
}
