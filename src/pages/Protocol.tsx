import { usePageMeta } from '../lib/seo'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Pipeline from '../graphics/Pipeline'
import AttestationGauge from '../graphics/AttestationGauge'
import Waterfall from '../graphics/Waterfall'
import Roadmap from '../graphics/Roadmap'
import Jurisdictions from '../graphics/Jurisdictions'
import { PlateDocuments } from '../graphics/engraved/vignettes'
import Diagram from '../components/Diagram'

export default function Protocol() {
  usePageMeta('Protocol', 'How Cargo Credit works: EIP-712 attestations, the lien registry, per-cargo advance controllers, senior and junior notes and the coded waterfall.')
  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap split" style={{ position: 'relative' }}>
          <div>
            <div className="eyebrow">The protocol</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>The Cargo Credit protocol</h1>
            <p className="lede" style={{ marginTop: 22 }}>
              CargoCredit is an open marketplace on Ethereum. KYB-verified issuers deploy per-cargo advance facilities with senior and junior USDT notes through CargoFactory. Inspectors, terminals, carriers and banks sign the documents they already issue; the protocol prices the advance from those signatures and settles the waterfall on-chain. Same function for every issuer and every cargo.
            </p>
            <div className="btn-row" style={{ marginTop: 26 }}>
              <Link to="/desk" className="btn primary">Open the issuance desk</Link>
              <Link to="/docs" className="btn">Read the documents</Link>
            </div>
            <p className="small muted" style={{ marginTop: 18 }}>Honest status: the contracts are unaudited, Sumsub onboarding is not live yet, and no cargo notes have been deployed.</p>
          </div>
          <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)' }}><PlateDocuments /></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Four parties, one function</div>
            <h2 className="h2">The issuer registers a cargo. Attestors sign. The protocol prices, issues and repays.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 40 }}><Pipeline /></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 24 }}>
            <Reveal delay={1}><div className="card"><h3>Attestations are signatures</h3><p>Each document is hashed, and the party that issued it signs an EIP-712 attestation over that hash, from a key registered to that role. A signature from the wrong role is rejected, and issuers are not registered as attestors.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>One cargo, one lien</h3><p>A registrar keeps salted commitments. A second lien request on a live commitment is rejected with "already pledged" and nothing else. Registering commitments with an outside duplicate-financing check, such as MonetaGo’s, is planned; no integration exists yet.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><h3>Same rules for everyone</h3><p>Advance function, eligibility, waterfall and fees live in code. The first issuer's cargo and a stranger's twentieth are underwritten identically. That is what makes it a protocol rather than a fund.</p></div></Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Underwriting</div>
            <h2 className="h2">Five attestations per cargo set the advance rate. Try removing one.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '60ch' }}>All five, in a bonded zone or at sea under an eBL: advance up to 80%. Under a rail consignment note only: 40%. With no assay: nothing.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><AttestationGauge /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow amber">Attestation privacy</div>
            <h2 className="h2">Zero-knowledge per cargo. Optional, priced honestly.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '52ch' }}>
              Per cargo, the issuer can choose to hide the attestation evidence behind a zero-knowledge proof: the same gates — assay, letter of credit, bill of lading, warehouse receipt, rail consignment note — proved in circuit without publishing the documents. Built in Noir, verified on-chain with a Honk verifier.
            </p>
            <div className="card" style={{ marginTop: 24 }}>
              <h3>The tradeoff, stated once</h3>
              <ul style={{ margin: '10px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 15, display: 'grid', gap: 6 }}>
                <li>ZK mode costs roughly US$200 per week per cargo in proof verification gas.</li>
                <li>Direct attestation mode costs ~30k gas per attestation and every attestation stays on-chain permanently.</li>
                <li>Whether a cargo runs ZK or direct attestation is a per-cargo choice: ZK where the documents cannot be published, direct where they can.</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="card"><div className="eyebrow" style={{ marginBottom: 8 }}>Direct mode</div><p className="small muted">Documents are signed in the open. Every attestation is public evidence, inspectable by any LP and every future issuer.</p></div>
              <div className="card"><div className="eyebrow amber" style={{ marginBottom: 8 }}>ZK mode</div><p className="small muted">The five gates are proved in circuit. Attestors sign privately; the chain sees a proof that the rules were met, not the documents.</p></div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Marketplace mechanics</div>
            <h2 className="h2">CargoFactory: any verified issuer deploys a deal. The market reads them from one view.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>
              An issuer that has passed KYB deploys a per-cargo deal through CargoFactory: one AdvanceController, one senior note and one junior note, both USDT-denominated ERC-20. LPs subscribe in USDT once their accreditation is verified. The marketplace reads every live deal from <span className="mono">listDeals()</span> — the issuer gets the operator role on its own deal, and nothing else.
            </p></Reveal>
          <div className="grid cols-3" style={{ marginTop: 28 }}>
            <Reveal delay={1}><div className="card"><h3>Issuers</h3><p>Join the waitlist, pass Sumsub KYB, clear manual review, get approved on-chain. Then deploy per-cargo AdvanceController + senior/junior USDT notes, and set the coupon and legal final per cargo.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>LPs</h3><p>Accredited investors and institutions pass KYC, register a tier, and subscribe to cargo notes in USDT. Note terms are set by the issuer; the protocol enforces the advance cap, the cover and the waterfall.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><h3>Attestors</h3><p>Inspectors, terminals, carriers and banks register a key to a role and sign the documents they already issue. Signature from the wrong role, or from a key that is not registered, is rejected before it reaches pricing.</p></div></Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow amber">First-loss cover</div>
            <h2 className="h2">The issuer posts 200 bps before anyone else is asked.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '52ch' }}>
              At creation the issuer posts a first-loss cover of 200 basis points — 2% of the facility — in USDT, pulled atomically when the cargo deal is created. It is paid out last in the waterfall, which is what makes it first-loss: whatever the notes do not need comes back to the issuer. The LP notes never absorb a loss the cover could take.
            </p>
            <div className="card" style={{ marginTop: 24 }}>
              <h3>Why it is first</h3>
              <p className="small muted" style={{ margin: '8px 0 0' }}>The cover is the issuer's money at risk before the senior and junior notes: because it is paid last, losses land there first — then on junior, then on senior. Coded into the AdvanceController, not a covenant in a side letter.</p>
            </div>
          </Reveal>
          <Reveal delay={1}><div className="card" style={{ padding: 'clamp(14px, 3vw, 28px)' }}><Diagram min={620}><Waterfall /></Diagram></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">The coded waterfall</div>
            <h2 className="h2">Senior, then junior, then the cover. Then an 85/15 residual.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>
              Repayment proceeds through three deterministic steps — <span className="mono">triggerRedemption</span>, then <span className="mono">settle</span>, then <span className="mono">claim</span> — and pays in order: senior principal and coupon, junior principal, the issuer's cover back, then the residual: 85% to junior holders pro-rata, 15% to the manager. Paying the cover last is what makes it absorb the first loss. After the notes' legal final, redemption can be triggered permissionlessly — the protocol does not depend on the operator being online.
            </p></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad">Three checks</div>
            <h2 className="h2">Three frauds that cost the industry billions, rejected in one browser tab.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 40 }}>
            {[
              ['Hin Leong', 'Forged documents', 'Edit one character of a signed bill of lading. The hash changes, the EIP-712 signature no longer verifies, the document drops out of the advance function.', 'forge'],
              ['Agritrade', 'Double pledge', 'Two lenders request a lien on the same salted commitment. The second is rejected. It learns "already pledged" and nothing else.', 'lien'],
              ['Goldfinch', 'Self-reporting', 'The issuer signs its own assay with its own key. The signer is not a registered inspector; the attestation is rejected before it reaches pricing.', 'self'],
            ].map(([a, b, c, s], i) => (
              <Reveal key={a} delay={(i + 1) as 1 | 2 | 3}>
                <Link to={`/desk?check=${s}`} className="card fraud-card">
                  <div className="mono" style={{ fontSize: 12, color: 'var(--bad)', letterSpacing: '.08em' }}>{a.toUpperCase()}</div>
                  <h3 style={{ marginTop: 8 }}>{b}</h3>
                  <p>{c}</p>
                  <span className="small" style={{ display: 'inline-block', marginTop: 14, color: 'var(--lime)' }}>Run it →</span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal delay={2}><p className="lede" style={{ marginTop: 36 }}>
            Every on-chain credit protocol before this lent against a borrower's word: Goldfinch wound down on US$18m of defaults; Centrifuge's trade-finance pools defaulted while promising liquidity the assets could not support. Receivables are what Hin Leong forged. Liquidity promises are what broke Centrifuge. Both are design choices, not bad luck.
          </p></Reveal>
        </div>
        <style>{`.fraud-card{display:block;transition:transform .2s ease,border-color .2s ease}.fraud-card:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.3)}`}</style>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Legal spine</div>
            <h2 className="h2">Each jurisdiction does the job it is best at.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Indicative; counsel in each place signs off before the first issuer deploys. Notes are USDT-denominated ERC-20 on Ethereum — no fiat currency peg of our own anywhere in the stack.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><Jurisdictions /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Competition, and a correction</div>
            <h2 className="h2">Document registries exist. Nothing issues against a cargo.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>MonetaGo runs Singapore's Trade Finance Registry and a duplicate-financing check over SWIFT. Komgo has 200-plus banks and traders. We plan to register our commitments with MonetaGo and to treat Komgo as a sales channel; neither integration exists yet. What neither does is bind signed documents to one lien, one note and one repayment, for a trader a bank will not touch.</p></Reveal>
          <Reveal delay={1}><div className="table-wrap" style={{ marginTop: 32 }}>
            <table className="table stack">
              <thead><tr><th></th><th>MonetaGo</th><th>Komgo / Trakk</th><th>Centrifuge / Maple</th><th style={{ color: 'var(--lime)' }}>Cargo Credit</th></tr></thead>
              <tbody>
                {[
                  ['Not financed twice', 'yes', 'partial', 'no', 'yes, salted commitment'],
                  ['Documents signed by issuer', 'hash only', 'tracing', 'no', 'yes, EIP-712 by role'],
                  ['Per-cargo note', 'no', 'no', 'pooled', 'yes, one cargo one note'],
                  ['Advance set without borrower credit', 'n/a', 'n/a', 'no', 'yes'],
                  ['Currency', 'n/a', 'n/a', 'USD stablecoins', 'USDT (ERC-20)'],
                  ['Lends', 'no', 'no', 'yes', 'yes'],
                ].map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, j) => (
                      <td key={j} data-label={['', 'MonetaGo', 'Komgo / Trakk', 'Centrifuge / Maple', 'Cargo Credit'][j]} className={j === 0 ? '' : /^yes|USDT/.test(c) ? 'ok' : c === 'no' ? 'bad' : 'amber'} style={j === 0 ? { fontWeight: 600 } : undefined}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div></Reveal>
          <Reveal delay={2}><p className="muted" style={{ marginTop: 20, maxWidth: '64ch' }}><b style={{ color: 'var(--ink)' }}>The moat is not the registry.</b> It is the attestation dataset: signed cargo-level evidence bound to liens and loan outcomes, accumulating across traders and corridors. Nobody has loss data tied to who signed what.</p></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Sequence</div>
            <h2 className="h2">One issuer. Then a series. Then anyone.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '48ch' }}>The venue opens issuer by issuer: waitlist, Sumsub KYB, manual review, on-chain approval. The first deployments are deliberately small and every signature and every payment is published. Honest status: the contracts are unaudited, Sumsub is not live yet, and no cargo notes have been deployed — the protocol opens on the record, not before it.</p>
            <div className="card" style={{ marginTop: 24 }}>
              <h3>Kill criteria, said now</h3>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 14.5, display: 'grid', gap: 6 }}>
                <li>Counsel cannot define an origin evidence standard the attestors can meet → stop.</li>
                <li>Attestor fees per cargo cannot get under US$5k at series scale → sell the attestation feed only.</li>
                <li>No inspector, terminal or bank will sign from a registered key → the market does not want proof; stop before raising.</li>
                <li>KYC'd LPs will not subscribe to USDT cargo notes even at a spread over the coupon → the deal does not price; stop before deploying more.</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}><div id="roadmap"><Roadmap /></div></Reveal>
        </div>
      </section>
    </main>
  )
}
