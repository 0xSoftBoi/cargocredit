import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import AttestationGauge from '../graphics/AttestationGauge'
import Jurisdictions from '../graphics/Jurisdictions'
import { ArtFlow, ArtGrid, ArtHero, ArtPlanes } from '../graphics/art'
import TrackRecord from '../components/TrackRecord'
import Disclaimer from '../components/Disclaimer'
import Fold from '../components/Fold'

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="section hero" style={{ paddingTop: 'clamp(64px, 9vw, 120px)', paddingBottom: 'clamp(40px, 6vw, 80px)', overflow: 'hidden' }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <div className="split hero-split">
            <div>
              <div className="eyebrow">Open marketplace · Ethereum</div>
              <h1 className="h-display">The open market for <em>cargo-backed credit.</em></h1>
              <p className="lede" style={{ marginTop: 24 }}>
                KYB-verified issuers deploy per-cargo AdvanceController and senior/junior USDT notes through CargoFactory. KYC'd liquidity providers subscribe in USDT. Advances are priced from signed EIP-712 attestations by registered inspectors, terminals, carriers and banks — underwritten by what independent parties signed, not by the borrower's name.
              </p>
              <div className="btn-row" style={{ marginTop: 32 }}>
                <Link to="/marketplace" className="btn primary">Browse the marketplace</Link>
                <Link to="/waitlist" className="btn">Join the issuer waitlist</Link>
              </div>
              <div style={{ marginTop: 40 }}>
                <div className="mono" style={{ fontSize: 12, letterSpacing: '.14em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 10 }}>I am</div>
                <div className="btn-row">
                  <Link to="/waitlist" className="btn sm">an issuer</Link>
                  <Link to="/waitlist/lp" className="btn sm">a liquidity provider</Link>
                  <Link to="/desk" className="btn sm">an attestor</Link>
                  <Link to="/investors" className="btn sm">investor access</Link>
                </div>
              </div>
            </div>
            <Reveal delay={1}>
              <div className="hero-art" style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)', background: 'var(--bg-2)' }}><ArtHero /></div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" style={{ paddingTop: 'clamp(40px, 6vw, 80px)' }}>
        <div className="wrap">
          <Reveal>
            <div className="eyebrow">How it works</div>
            <h2 className="h2" style={{ maxWidth: '20ch' }}>From documents to repayment in <em>four steps.</em></h2>
          </Reveal>
          <div className="grid cols-4" style={{ marginTop: 36 }}>
            {[
              ['01 · Attest', 'Inspectors, terminals, carriers and banks sign the documents they already issue as EIP-712 typed data, from registered keys. A signature from the wrong role is rejected before it reaches pricing.'],
              ['02 · Advance', 'Advances are drawn per attestation against the cargo, up to 80% of contract value — never more than the borrower has actually paid out. Optional ZK privacy per cargo via Noir/Honk, about $200/week in gas; direct attestation mode otherwise.'],
              ['03 · Notes', 'The issuer deploys a per-cargo AdvanceController plus senior and junior USDT notes via CargoFactory, posting a 200bps first-loss cover at creation. KYC-verified LPs subscribe in USDT.'],
              ['04 · Redeem', 'The waterfall pays cover, then junior, then senior, then 85/15 residual. After the notes’ legal final, redemption is permissionless — anyone can trigger it.'],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                <div className="card" style={{ height: '100%' }}>
                  <div style={{ fontFamily: 'var(--display)', fontSize: 34, color: 'var(--lime)', lineHeight: 1 }}>{t.split(' ')[0]}</div>
                  <h3 style={{ marginTop: 8 }}>{t.split(' · ')[1]}</h3>
                  <p>{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={1}>
            <div style={{ marginTop: 36 }}>
              <div className="eyebrow muted">Advance function, live demo</div>
              <p className="muted" style={{ marginTop: 10, maxWidth: '60ch' }}>Signed attestations set the advance rate. The borrower's credit does not appear anywhere in this function.</p>
              <div style={{ marginTop: 24 }}><AttestationGauge /></div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PARTICIPANTS */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="eyebrow">Participants</div>
            <h2 className="h2">Three roles. One registry.</h2>
          </Reveal>
          <div className="actions" style={{ marginTop: 40 }}>
            {[
              ['issuer', 'Issuers', 'Institutions only. Pass KYB, deploy per-cargo AdvanceController and senior/junior notes through CargoFactory, post 200bps first-loss cover at creation.', '/waitlist', 'Join the issuer waitlist'],
              ['lp', 'Liquidity providers', 'Accredited investors and institutions. Pass KYC, subscribe in USDT, paid cover → junior → senior, then 85/15 residual.', '/waitlist/lp', 'Join the LP waitlist'],
              ['attestor', 'Attestors', 'Inspectors, terminals, carriers and banks sign documents from registered keys in the issuance desk demo. Register a key, sign, get paid per signature.', '/desk', 'Open the issuance desk'],
            ].map(([k, t, d, to, cta]) => (
              <Reveal key={k} delay={1}><Link to={to} className="action"><span className="k">{k}</span><div><h3>{t}</h3><p style={{ marginTop: 10 }}>{d}</p></div><span className="btn sm noarrow" style={{ justifySelf: 'start' }}>{cta} →</span></Link></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROTOCOL STRIP */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="eyebrow">Protocol</div>
            <h2 className="h2" style={{ maxWidth: '20ch' }}>Document-grounded, <em>auditable</em> credit.</h2>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature" style={{ marginTop: 40 }}>
              <div className="art"><ArtGrid /></div>
              <div>
                <h3>EIP-712 attestations</h3>
                <p>Every document is hashed and signed as EIP-712 typed data by the party that issued it — inspector, terminal, carrier, bank. Signatures bind the cargo, the registry root, the domain and freshness. The trader signs nothing about its own cargo.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature rev">
              <div className="art"><ArtPlanes /></div>
              <div>
                <h3>One cargo, one lien</h3>
                <p>A salted commitment goes on-chain; the cargo description does not. The registry rejects a second lien on a live commitment — duplicate financing fails at registration, not in court. Notes are closed-end and term-matched to their cargo, so there is no redemption window to break.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature">
              <div className="art"><ArtFlow /></div>
              <div>
                <h3>Optional ZK privacy per cargo</h3>
                <p>Cargoes that need attestation privacy prove a valid attestation set in Noir/Honk without revealing the documents. At roughly $200 per week in gas, the gate is per cargo: ZK mode where privacy is worth the cost, direct attestation mode otherwise.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={2}>
            <div className="btn-row" style={{ marginTop: 28 }}>
              <Link to="/protocol" className="btn">The protocol, in full</Link>
              <Link to="/desk" className="btn ghost">Try the desk</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TRACK RECORD */}
      <section className="section tight">
        <div className="wrap"><Reveal><Fold summary="Track record" hint="no notes issued yet"><TrackRecord /></Fold></Reveal></div>
      </section>

      {/* LAW */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Legal spine</div>
            <h2 className="h2">Three jurisdictions, one note. Each does the job it is best at.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Hong Kong for the trader and the security. Switzerland for the note. Singapore for the lender, the documents and enforcement. Indicative; counsel in each place signs off before the first cargo.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><Jurisdictions /></div></Reveal>
          <Reveal delay={2}><div className="btn-row" style={{ marginTop: 28 }}>
            <Link to="/legal" className="btn">The full legal framework</Link>
            <Link to="/protocol" className="btn ghost">The corridor, the economics, the roadmap</Link>
          </div></Reveal>
        </div>
      </section>

      {/* HONEST STATUS */}
      <section className="section tight">
        <div className="wrap">
          <Reveal>
            <div className="card" style={{ borderColor: 'var(--amber)' }}>
              <div className="eyebrow" style={{ color: 'var(--amber)' }}>Status, stated plainly</div>
              <div className="grid cols-3" style={{ marginTop: 18 }}>
                <div><h3>Unaudited contracts</h3><p className="muted">The contracts are unaudited. No security audit has been performed; do not treat the code as production-hardened.</p></div>
                <div><h3>Onboarding pending</h3><p className="muted">Sumsub onboarding is not live yet — no Sumsub account exists. Waitlist → Sumsub KYB/KYC → manual review → on-chain approval is the design, not yet the reality.</p></div>
                <div><h3>No notes deployed yet</h3><p className="muted">No cargo notes have been deployed. The marketplace reads CargoFactory.listDeals(); until an issuer deploys, it reads empty.</p></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CLOSE */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="card ink cta-card">
              <div>
                <h2 className="h2" style={{ maxWidth: '22ch' }}>Issue on Cargo Credit, or <em>fund the cargoes.</em></h2>
                <p className="lede" style={{ marginTop: 16 }}>Two waitlists, one registry:</p>
                <ul style={{ margin: '14px 0 0', paddingLeft: 18, color: 'var(--ink-2)', display: 'grid', gap: 8 }}>
                  <li>Issuers — institutions, KYB'd, deploy per-cargo notes via CargoFactory</li>
                  <li>LPs — accredited investors and institutions, KYC'd, subscribe in USDT</li>
                  <li>Attestors — inspectors, terminals, carriers and banks sign from registered keys</li>
                </ul>
              </div>
              <div className="btn-row cta-btns">
                <Link className="btn primary" to="/waitlist">Join the issuer waitlist</Link>
                <Link to="/waitlist/lp" className="btn">Join the LP waitlist</Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><Disclaimer /></div></Reveal>
        </div>
        <style>{`
          .hero-split{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr)}
          .hero-art{padding:clamp(12px,2vw,24px)}
          .cta-card{padding:clamp(28px,5vw,64px);display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:32px;align-items:center}
          .cta-btns{justify-content:flex-end}
          @media(max-width:960px){.hero-split{grid-template-columns:minmax(0,1fr)}.cta-card{grid-template-columns:1fr}.cta-btns{justify-content:flex-start}}
        `}</style>
      </section>
    </main>
  )
}
