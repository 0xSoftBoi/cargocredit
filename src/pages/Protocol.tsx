import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Crumbs from '../components/Crumbs'
import Diagram from '../components/Diagram'
import AttestationGauge from '../graphics/AttestationGauge'
import Waterfall from '../graphics/Waterfall'
import Jurisdictions from '../graphics/Jurisdictions'
import { usePageMeta } from '../lib/seo'

const SRC = 'https://github.com/0xSoftBoi/cargocredit/blob/main/contracts/src/'

/** Contract inventory: what each contract does and who may call its state-changing functions. */
const CONTRACTS: [string, string, string, string][] = [
  ['CargoFactory', 'Creates a cargo: deploys its controller, notes and transfer hook, takes the first-loss cover, sets roles, lists the deal', 'createCargo', 'Registered issuers'],
  ['AdvanceController', 'Holds subscriptions and cover, takes the lien, makes advances within the attested limit, runs the waterfall', 'subscribe, requestLien, drawdown, triggerRedemption, settle, claim', 'Per function (see roles)'],
  ['CargoNote', 'Senior or junior ERC-20 (6 decimals) with a face value and legal final; calls the hook on every transfer', 'transfer, mint, burn', 'Holders; controller mints'],
  ['NoteTransferHook', 'Enforces eligibility per tranche profile and the freeze list on every transfer, primary and secondary', 'setMode, setTrancheProfile, freeze', 'Platform approver'],
  ['IssuerRegistry', 'Register of admitted issuers', 'approveIssuer, deactivateIssuer', 'Platform approver'],
  ['LPRegistry', 'Register of admitted liquidity providers: tier, jurisdiction, US-person flag; nonce-protected signature approvals', 'approveLP, setUSPerson, deactivateLP', 'Platform approver'],
  ['AttestationRegistry', 'Register of attestor keys by role; verifies EIP-712 attestations and records which documents a cargo has', 'registerAttestor, attest', 'Registrar; attestors'],
  ['LienRegistry', 'One live lien per salted cargo commitment; reveals only whether a lien is live and who holds it', 'requestLien, releaseLien', 'Authorised controllers'],
  ['Honk verifier', 'Verifies zero-knowledge proofs of a valid attestation set (68 public inputs); immutable at deployment', 'verify', 'Called by the controller'],
]

const ROLES: [string, string, string][] = [
  ['Issuer', 'Admin and operator of its own controller', 'Takes the lien, draws advances within the limit, triggers redemption, proposes hook / LP-registry / attestor-root changes (effective after 48 hours)'],
  ['Platform approver', 'Approver in the registries; admin and manager of each hook; emergency role on each controller', 'Admits and deactivates issuers and LPs, sets US-person flags, freezes addresses, suspends the ZK path'],
  ['Attestor', 'Key registered to one role', 'Signs attestations over documents of that role only'],
  ['Liquidity provider', 'Active entry in LPRegistry', 'Subscribes, holds and transfers notes within its tranche profile, claims at settlement'],
  ['Any address', 'None', 'Triggers redemption after legal final; calls settle once redemption is funded'],
]

const LIFECYCLE: [string, string, string, string][] = [
  ['Create', 'CargoFactory.createCargo', 'Issuer', 'Controller, notes and hook deployed; cover of at least 200 bps transferred in; roles assigned'],
  ['Lien', 'AdvanceController.requestLien', 'Issuer', 'Lien on the cargo commitment held by the controller; a second lien on the same commitment reverts'],
  ['Attest', 'AttestationRegistry.attest, or submitZKProof', 'Attestors / issuer', 'Documents recorded; advance rate recomputed'],
  ['Subscribe', 'AdvanceController.subscribe', 'Approved LP', 'USDT in, senior and junior notes minted at face; minimums enforced'],
  ['Advance', 'AdvanceController.drawdown', 'Issuer', 'USDT to the trader, capped by rate × contract value, 90% LTV and paid-out, with a live lien'],
  ['Trigger', 'triggerRedemption / triggerRedemptionAfterLegalFinal', 'Issuer / any address after legal final', 'Coupon accrual stops; waterfall becomes payable'],
  ['Settle', 'AdvanceController.settle', 'Any address', 'Waterfall computed once and recorded'],
  ['Claim', 'claim, claimCover, claimFee', 'Holders, issuer, manager', 'Each party withdraws its recorded share once'],
  ['Release', 'AdvanceController.releaseLien', 'Issuer', 'Lien released; only possible after settlement'],
]

const GATES: [string, string, string][] = [
  ['No assay or no letter of credit', '0%', 'Quality and payment unproven'],
  ['Assay + LC + rail consignment note', '40%', 'Carriage proven, not title'],
  ['Assay + LC + bonded terminal receipt', '80%', 'Located under customs control, to the SPV’s order'],
  ['Assay + LC + electronic bill of lading', '80%', 'Document of title to the SPV’s order'],
]

const MODES: [string, string, string][] = [
  ['Evidence on-chain', 'Each attestation, by document and signer', 'A proof that a valid set exists; documents stay private'],
  ['What an LP can inspect', 'Every signature and document hash', 'The proven rate, its expiry and the cargo commitment'],
  ['Validity', 'Until revoked', 'Rate valid 7 days; proof inputs no older than 1 day'],
  ['Indicative cost', 'About 30,000 gas per attestation', 'About USD 200 per week in verification gas'],
  ['Suspension', '—', 'Emergency role can suspend the ZK path'],
]

const CONTROLS: [string, string, string, string][] = [
  ['Document altered after signing', 'The document hash changes and the EIP-712 signature no longer verifies', 'AttestationRegistry', 'forge'],
  ['Same cargo pledged twice', 'A second lien on a live commitment reverts; advances require the controller’s own live lien', 'LienRegistry, AdvanceController', 'lien'],
  ['Borrower attests its own cargo', 'The signer is not registered for the document’s role; the attestation is rejected', 'AttestationRegistry', 'self'],
  ['Notes reach an ineligible holder', 'The hook reverts any transfer to an unapproved, ineligible or frozen address', 'NoteTransferHook', ''],
  ['Issuer disappears before redemption', 'Any address may trigger redemption after legal final', 'AdvanceController', ''],
  ['Silent change of rules', 'Hook, LP registry and attestor root changes take effect 48 hours after proposal', 'AdvanceController', ''],
]

const STATUS: [string, string][] = [
  ['Contracts', 'Written and tested (more than 100 Foundry tests); unaudited'],
  ['Zero-knowledge circuit', 'Written in Noir with tests; verifier generated; unaudited'],
  ['Onboarding', 'Applications and manual review live; verification provider pending'],
  ['Deployment', 'No factory deployed on mainnet; no notes issued'],
  ['Legal structure', 'Indicative; counsel sign-off required in each jurisdiction before the first issue'],
]

const SECTIONS: [string, string][] = [
  ['overview', 'Overview'], ['contracts', 'Contracts'], ['roles', 'Roles and permissions'], ['lifecycle', 'Lifecycle'],
  ['pricing', 'Advance rate'], ['modes', 'Attestation modes'], ['waterfall', 'Waterfall'], ['controls', 'Controls'], ['legal', 'Legal structure'], ['status', 'Implementation status'],
]

export default function Protocol() {
  usePageMeta('Protocol', 'Technical reference for the Cargo Credit protocol: contracts, roles and permissions, cargo lifecycle, advance-rate rules, attestation modes, waterfall and controls.')
  const [active, setActive] = useState('overview')
  useEffect(() => {
    const io = new IntersectionObserver((es) => { const v = es.find((e) => e.isIntersecting); if (v) setActive(v.target.id) }, { rootMargin: '-30% 0px -60% 0px' })
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Issuance'], ['Protocol']]} />
          <div className="xp-title">
            <div><h1>Protocol</h1><p className="xp-sub">Technical reference to the contracts in contracts/src. Where this page and the code differ, the code governs.</p></div>
            <div className="xp-actions"><a className="btn sm" href="https://github.com/0xSoftBoi/cargocredit/tree/main/contracts" target="_blank" rel="noreferrer">Source code</a><Link to="/desk" className="btn sm">Attestation desk</Link></div>
          </div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap rb">
          <nav className="rb-toc" aria-label="Sections">
            <b>Contents</b>
            {SECTIONS.map(([id, t], i) => <a key={id} href={'#' + id} className={active === id ? 'on' : ''} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }}>{i + 1}. {t}</a>)}
          </nav>
          <div>
            <section id="overview" className="rb-part">
              <h2>1. Overview</h2>
              <p className="xp-p" style={{ marginTop: 14 }}>Cargo Credit runs on Ethereum mainnet. A registered issuer creates one cargo at a time through CargoFactory, which deploys a per-cargo AdvanceController, a senior and a junior CargoNote and a NoteTransferHook, and takes the issuer’s first-loss cover in the same transaction. Inspectors, terminals, carriers and banks sign the documents they issue as EIP-712 attestations from keys registered to their role; the controller limits advances to the rate those attestations support. On settlement the controller pays out through a fixed waterfall. The same code governs every issuer and every cargo.</p>
            </section>

            <section id="contracts" className="rb-part">
              <h2>2. Contracts</h2>
              <div className="dtable-wrap" style={{ marginTop: 14 }}>
                <table className="dtable">
                  <thead><tr><th>Contract</th><th>Purpose</th><th>State-changing functions</th><th>Called by</th></tr></thead>
                  <tbody>{CONTRACTS.map(([c, p, f, w]) => <tr key={c}><td className="nowrap">{c === 'Honk verifier' ? c : <a href={SRC + c + '.sol'} target="_blank" rel="noreferrer" className="mono">{c}</a>}</td><td>{p}</td><td className="mono" style={{ fontSize: 12.5 }}>{f}</td><td className="muted">{w}</td></tr>)}</tbody>
                </table>
              </div>
            </section>

            <section id="roles" className="rb-part">
              <h2>3. Roles and permissions</h2>
              <p className="xp-p" style={{ marginTop: 14 }}>At creation the factory grants the roles below and renounces its own. It keeps no privilege over a deployed cargo.</p>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Party</th><th>On-chain role</th><th>May</th></tr></thead>
                  <tbody>{ROLES.map(([p, r, m]) => <tr key={p}><td className="nowrap">{p}</td><td>{r}</td><td className="muted">{m}</td></tr>)}</tbody>
                </table>
              </div>
            </section>

            <section id="lifecycle" className="rb-part">
              <h2>4. Lifecycle of a cargo</h2>
              <div className="dtable-wrap" style={{ marginTop: 14 }}>
                <table className="dtable">
                  <thead><tr><th>#</th><th>Stage</th><th>Function</th><th>Caller</th><th>Effect</th></tr></thead>
                  <tbody>{LIFECYCLE.map(([s, f, c, e], i) => <tr key={s}><td className="mono muted">{String(i + 1).padStart(2, '0')}</td><td className="nowrap">{s}</td><td className="mono" style={{ fontSize: 12.5 }}>{f}</td><td>{c}</td><td className="muted">{e}</td></tr>)}</tbody>
                </table>
              </div>
            </section>

            <section id="pricing" className="rb-part">
              <h2>5. Advance rate</h2>
              <p className="xp-p" style={{ marginTop: 14 }}>The rate depends only on which documents carry a valid attestation from the right role. The borrower’s credit is not an input. Two caps apply on top: 90% of landed cost (MAX_LTV) and the amount the trader has paid out.</p>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Attested documents</th><th className="r">Advance</th><th>Reason</th></tr></thead>
                  <tbody>{GATES.map(([d, a, r]) => <tr key={d}><td>{d}</td><td className="r mono">{a}</td><td className="muted">{r}</td></tr>)}</tbody>
                </table>
              </div>
              <div style={{ marginTop: 22 }}><AttestationGauge /></div>
            </section>

            <section id="modes" className="rb-part">
              <h2>6. Attestation modes</h2>
              <p className="xp-p" style={{ marginTop: 14 }}>The issuer chooses per cargo between direct attestation and a zero-knowledge proof of the same gates (Noir circuit, UltraHonk verifier).</p>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th /><th>Direct</th><th>Zero-knowledge</th></tr></thead>
                  <tbody>{MODES.map(([k, d, z]) => <tr key={k}><td>{k}</td><td>{d}</td><td>{z}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="xp-fine">Costs are estimates at recent gas prices and move with the network.</p>
            </section>

            <section id="waterfall" className="rb-part">
              <h2>7. Waterfall</h2>
              <p className="xp-p" style={{ marginTop: 14 }}>settle() pays, in order: senior principal and coupon accrued to the trigger; junior principal; the issuer’s first-loss cover; then the residual, 85% to junior holders pro rata and 15% to the manager. Losses fall in the reverse order: cover, then junior, then senior.</p>
              <div className="xp-box" style={{ padding: 'clamp(10px, 2vw, 20px)' }}><Diagram min={620}><Waterfall /></Diagram></div>
            </section>

            <section id="controls" className="rb-part">
              <h2>8. Controls against known failure modes</h2>
              <div className="dtable-wrap" style={{ marginTop: 14 }}>
                <table className="dtable">
                  <thead><tr><th>Failure mode</th><th>Control</th><th>Enforced in</th><th /></tr></thead>
                  <tbody>{CONTROLS.map(([f, c, w, d]) => <tr key={f}><td>{f}</td><td className="muted">{c}</td><td className="mono" style={{ fontSize: 12.5 }}>{w}</td><td className="nowrap">{d && <Link to={`/desk?check=${d}`}>Demonstrate</Link>}</td></tr>)}</tbody>
                </table>
              </div>
            </section>

            <section id="legal" className="rb-part">
              <h2>9. Legal structure</h2>
              <p className="xp-p" style={{ marginTop: 14 }}>Indicative. Counsel in each jurisdiction signs off before the first issuer deploys. See the <Link to="/legal">legal framework</Link>.</p>
              <Jurisdictions />
            </section>

            <section id="status" className="rb-part">
              <h2>10. Implementation status</h2>
              <table className="spec compact" style={{ marginTop: 14 }}>
                <tbody>{STATUS.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
              </table>
              <p className="xp-fine">Changes are announced by <Link to="/notices">notice</Link>. Audit reports, when they exist, are published under <Link to="/reports">audit and attestation reports</Link>.</p>
            </section>
          </div>
        </div>
      </section>
    </main>
  )
}
