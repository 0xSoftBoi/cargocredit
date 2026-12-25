import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Crumbs from '../components/Crumbs'
import { usePageMeta } from '../lib/seo'

type Rule = [string, string]
interface Part { n: string; title: string; rules: Rule[] }

/** Draft rulebook. Each rule either restates what a contract enforces (cited) or states an operator obligation. */
const PARTS: Part[] = [
  { n: '1', title: 'Definitions and interpretation', rules: [
    ['1.1', '“Cargo” means one identified consignment of a physical commodity, identified on-chain by a salted commitment.'],
    ['1.2', '“Controller” means the AdvanceController deployed for a Cargo by CargoFactory.'],
    ['1.3', '“Notes” means the senior and junior CargoNote tokens of a Cargo; “Holder” means an address holding Notes.'],
    ['1.4', '“Approved LP” means an address registered and active in LPRegistry; “Issuer” means an address registered in IssuerRegistry.'],
    ['1.5', '“Attestor” means an address registered for a role (inspector, terminal, carrier, bank) in the attestor registry.'],
    ['1.6', 'Where these Rules and a deployed contract differ, the contract governs, and the Operator shall amend these Rules by Notice.'],
  ] },
  { n: '2', title: 'Participants', rules: [
    ['2.1', 'Issuers shall be legal entities that have passed know-your-business review and been admitted by a named reviewer.'],
    ['2.2', 'Liquidity providers shall be accredited individuals or institutions that have passed know-your-customer or know-your-business review, sanctions screening and an eligibility review of their exemption basis.'],
    ['2.3', 'Identity verification informs admission and does not decide it. Every admission and refusal is recorded with the reviewer’s identity.'],
    ['2.4', 'The Operator may deactivate an Approved LP. A deactivated address cannot receive or send restricted Notes.'],
  ] },
  { n: '3', title: 'Issuance', rules: [
    ['3.1', 'A Cargo is created only by an Issuer, through CargoFactory.createCargo(), which deploys the Controller and both Notes.'],
    ['3.2', 'The Issuer shall post first-loss cover of not less than 200 basis points of landed cost in the same transaction (CargoFactory.MIN_COVER_BPS). Creation without cover fails.'],
    ['3.3', 'Before any advance, the Issuer shall have the Controller take the Cargo’s lien in the Controller’s own name. A second lien on a live commitment is rejected (LienRegistry).'],
    ['3.4', 'The senior coupon rate, face value and legal final are fixed at creation and cannot be changed afterwards.'],
  ] },
  { n: '4', title: 'Subscription', rules: [
    ['4.1', 'Only Approved LPs may subscribe. Minimum subscription is USD 200,000 for accredited individuals and USD 1,000,000 for institutions (AdvanceController.MIN_INVESTMENT_*).'],
    ['4.2', 'Subscriptions are paid in USDT and Notes are minted one-for-one against face value.'],
  ] },
  { n: '5', title: 'Attestation and advances', rules: [
    ['5.1', 'A document counts towards an advance only if attested by an Attestor registered for the role that issues that document. The Operator shall not register a trader as an Attestor. The registry checks the signer’s role, not its connection to the Cargo.'],
    ['5.2', 'No advance may be made without an attested assay and an attested letter of credit.'],
    ['5.3', 'Advances are limited to 40% of contract value on a rail consignment note, and to 80% on title by electronic bill of lading or bonded terminal receipt (ADVANCE_TRANSIT, ADVANCE_CAP).'],
    ['5.4', 'Advances shall never exceed 90% of landed cost (MAX_LTV) or the amount the trader has paid out, and require a live lien held by the Controller.'],
    ['5.5', 'Where an Issuer elects zero-knowledge pricing, a verified proof sets the advance rate for seven days (ZK_RATE_VALIDITY), and the emergency role may suspend that path.'],
  ] },
  { n: '6', title: 'Transfers', rules: [
    ['6.1', 'Notes may be transferred only between Approved LPs satisfying the tranche profile of the Note: any Approved LP; non-US persons; accredited individuals; or institutions (NoteTransferHook).'],
    ['6.2', 'The approver named when the Cargo was created, which manages its transfer hook, may freeze an address for a Note where required by law or sanctions. Transfers to or from a frozen address fail.'],
    ['6.3', 'No secondary market is promised. Order-matched trading, if offered, will be operated by a licensed venue partner under its own rules.'],
  ] },
  { n: '7', title: 'Redemption and settlement', rules: [
    ['7.1', 'The Issuer may trigger redemption when proceeds have been received. This is a rule of conduct: the Controller accepts the Issuer’s trigger at any time and does not check for proceeds. After legal final, any address may trigger it.'],
    ['7.2', 'On settlement the Controller pays, in order: senior principal and accrued coupon; junior principal; the Issuer’s cover; and the residual, 85% to junior Holders and 15% to the manager (the Controller’s fee recipient).'],
    ['7.3', 'Each Holder claims its own share once. The lien is released only after settlement.'],
  ] },
  { n: '8', title: 'Governance and amendments', rules: [
    ['8.1', 'Changes to a Controller’s transfer hook, LP registry and attestor registry root take effect 48 hours after they are proposed (ADMIN_DELAY).'],
    ['8.2', 'The Operator shall announce every amendment to these Rules by Notice, stating the reference, the date and the effective date.'],
    ['8.3', 'These Rules are a draft for comment. They are not in force and create no rights or obligations.'],
  ] },
]

export default function Rulebook() {
  usePageMeta('Rulebook (draft)', 'Draft rulebook of the Cargo Credit marketplace: participants, issuance, subscription, attestation and advances, transfers, redemption and governance.')
  const [active, setActive] = useState('1')
  useEffect(() => {
    const io = new IntersectionObserver((es) => { const v = es.find((e) => e.isIntersecting); if (v) setActive(v.target.id.replace('part-', '')) }, { rootMargin: '-30% 0px -60% 0px' })
    document.querySelectorAll('.rb-part').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Risk and compliance'], ['Rulebook']]} />
          <div className="xp-title">
            <div><h1>Rulebook</h1><p className="xp-sub">Document CC-RB-001 · Version 0.1 · Draft for comment · Not in force</p></div>
            <div className="xp-actions"><button className="btn sm" onClick={() => window.print()}>Print</button><Link to="/contact" className="btn sm">Submit a comment</Link></div>
          </div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap rb">
          <nav className="rb-toc" aria-label="Parts">
            <b>Contents</b>
            {PARTS.map((p) => <a key={p.n} href={'#part-' + p.n} className={active === p.n ? 'on' : ''} onClick={(e) => { e.preventDefault(); document.getElementById('part-' + p.n)?.scrollIntoView({ behavior: 'smooth' }) }}>{p.n}. {p.title}</a>)}
          </nav>
          <div>
            <div className="rb-draft">Draft. These Rules are published for comment and have no legal effect. They restate the behaviour of the unaudited contracts and the Operator’s intended practice.</div>
            {PARTS.map((p) => (
              <section key={p.n} id={'part-' + p.n} className="rb-part">
                <h2>Part {p.n}. {p.title}</h2>
                <ol>{p.rules.map(([n, t]) => <li key={n}><span className="rb-n">{n}</span><p>{t}</p></li>)}</ol>
              </section>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
