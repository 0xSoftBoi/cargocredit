import { usePageMeta } from '../lib/seo'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import AttestationGauge from '../graphics/AttestationGauge'
import { PlateDocuments, PlateTerminal, PlateVessel } from '../graphics/engraved/vignettes'
import CargoJourney from '../graphics/journey/CargoJourney'
import TrackRecord from '../components/TrackRecord'
import Disclaimer from '../components/Disclaimer'
import { DOCS } from '../lib/issuance'
import Faq from '../components/Faq'
import Terminal from '../components/terminal/Terminal'

/**
 * The overview, in the grammar of a regulated venue's front page: one headline, one panel, an index of what the venue
 * does, then a section per subject, each opening with its name on the left and its one action on the right, and a
 * closing band. The claims are the marketplace's own; the layout and the engraving are the house style.
 */

const INDEX: { k: string; t: string; d: string; to: string }[] = [
  { k: 'Browse', t: 'Marketplace', d: 'Per-cargo notes, read from CargoFactory', to: '/marketplace' },
  { k: 'Issue', t: 'Issuers', d: 'Institutions only: KYB, then per-cargo notes', to: '/waitlist' },
  { k: 'Invest', t: 'Liquidity', d: 'Accredited investors and institutions, in USDT', to: '/waitlist/lp' },
  { k: 'Attest', t: 'Attestation', d: 'Inspectors, terminals, carriers and banks sign from registered keys', to: '/desk' },
  { k: 'Read', t: 'Protocol', d: 'Advances, liens, notes and the waterfall', to: '/protocol' },
  { k: 'Trade', t: 'Trade', d: 'A live book per tranche, among approved LPs', to: '/trade' },
  { k: 'Settle', t: 'Settlement', d: 'Issue and redeem from one interface', to: '/settlement' },
  { k: 'Verify', t: 'Reserves', d: 'Every note reconciled against its cargo, on-chain', to: '/reserves' },
]

/** The demo cargo's five documents, in the order they are signed along the corridor. Read from the desk demo's data. */
const REGISTER = ['lc', 'smgs', 'receipt', 'assay', 'ebl'].map((k) => {
  const d = DOCS.find((x) => x.key === k)!
  return { key: k, ref: d.sample.split(' · ')[0], who: d.who, gate: d.gate, date: d.sample.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? '' }
})

const STEPS: [string, string, string][] = [
  ['01', 'Attest', 'Inspectors, terminals, carriers and banks sign an EIP-712 attestation over each document they already issue, from registered keys. A signature from the wrong role is rejected before it reaches pricing.'],
  ['02', 'Advance', 'Advances are drawn per attestation against the cargo, up to 80% of contract value — never more than the borrower has actually paid out. Optional ZK privacy per cargo via Noir/Honk, about $200/week in gas; direct attestation mode otherwise.'],
  ['03', 'Notes', 'The issuer deploys a per-cargo AdvanceController plus senior and junior USDT notes via CargoFactory, posting a 200bps first-loss cover at creation. KYC-verified LPs subscribe in USDT.'],
  ['04', 'Redeem', 'The waterfall pays senior, then junior, then the cover back, then the 85/15 residual. After the notes’ legal final, redemption is permissionless — anyone can trigger it.'],
]

const ROLES: [string, string, string, string][] = [
  ['Issuers', 'Institutions only. Pass KYB, deploy per-cargo AdvanceController and senior/junior notes through CargoFactory, post 200bps first-loss cover at creation.', '/waitlist', 'Join the issuer waitlist'],
  ['Liquidity providers', 'Accredited investors and institutions. Pass KYC, subscribe in USDT, paid senior → junior → cover back, then 85/15 residual. Cover absorbs the first loss because it is paid last.', '/waitlist/lp', 'Join the LP waitlist'],
  ['Attestors', 'Inspectors, terminals, carriers and banks sign an EIP-712 attestation over each document they already issue, from keys registered to their role. Try it in the desk demo.', '/desk', 'Open the issuance desk'],
]

export default function Home() {
  usePageMeta('Cargo Credit', 'An open marketplace for cargo-backed credit on Ethereum: per-cargo senior and junior USDT notes, priced from signed attestations, with first-loss cover and an on-chain waterfall.')
  return (
    <main className="home">
      {/* ---- the headline, then the panel ---- */}
      <section className="hero-a">
        <div className="wrap">
          <div className="hero-a-top">
            <h1 className="h-display">The open market for<br />cargo-backed credit.</h1>
            <p className="hero-a-lede">Verified issuers raise against one identified cargo at a time. Accredited liquidity providers fund it in USDT. Every advance is priced from the signatures of the inspectors, terminals, carriers and banks who handled the cargo — not from the borrower's credit.</p>
          </div>
          <div className="mid-panel on-midnight">
            <div className="mid-top">
            <div className="mid-copy">
              <h2 className="mid-h">Underwritten by what independent parties signed.</h2>
              <ul className="mid-verbs">
                <li><Link to="/waitlist">Issue</Link> per-cargo USDT notes through CargoFactory.</li>
                <li><Link to="/desk">Attest</Link> the documents you already issue, from a registered key.</li>
                <li><Link to="/waitlist/lp">Subscribe</Link> in USDT as a KYC-verified liquidity provider.</li>
              </ul>
              <div className="btn-row">
                <Link to="/marketplace" className="btn light">Browse the marketplace</Link>
                <Link to="/investors" className="btn">Investor access</Link>
              </div>
            </div>
            <aside className="reg" aria-label="Attestation register for the demo cargo">
              <div className="reg-head"><span>Attestation register</span><span>Demo cargo</span></div>
              <p className="reg-cargo">100 t rendered animal fat · Ulaanbaatar → Busan</p>
              <ol className="reg-list">
                {REGISTER.map((r, i) => (
                  <li key={r.key} className="reg-row">
                    <span className="reg-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="reg-ref">{r.ref}<small>{r.who}</small></span>
                    <span className="reg-gate">{r.gate}<small>{r.date}</small></span>
                  </li>
                ))}
              </ol>
              <div className="reg-foot"><span>Simulated keys · no note issued</span><Link to="/desk">Sign them in the desk</Link></div>
            </aside>
            </div>
            <div className="mid-scene"><CargoJourney drive="loop" /></div>
          </div>
        </div>
      </section>

      {/* ---- the index ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">The marketplace</h2><Link to="/marketplace" className="sec-act">Browse the marketplace</Link></div>
          <div className="ix-grid">
            {INDEX.map((i) => (
              <Link key={i.t} to={i.to} className="ix"><span className="ix-k">{i.k}</span><span className="ix-t">{i.t}</span><span className="ix-d">{i.d}</span></Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---- how it works ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">How it works</h2><Link to="/protocol" className="sec-act">The protocol, in full</Link></div>
          <h3 className="sec-statement">From documents to repayment in four steps.</h3>
          <ol className="steps-4">
            {STEPS.map(([n, t, d]) => (
              <li key={n}><span className="st-n">{n}</span><h4>{t}</h4><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---- built for institutions ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Built for institutions</h2><Link to="/trade" className="sec-act">Open the terminal</Link></div>
          <h3 className="sec-statement">A live book for every tranche, with positions, depth and transfer checks enforced by the note itself.</h3>
          <Terminal compact />
          <p className="small muted" style={{ marginTop: 12 }}>Simulated market, generated in your browser. Notes are ERC-20s on Ethereum: any custody stack that signs Ethereum transactions can hold them. <Link to="/docs/25-api-and-connectivity" style={{ textDecoration: 'underline' }}>API and connectivity</Link>.</p>
        </div>
      </section>

      {/* ---- underwriting ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Underwriting</h2><Link to="/desk" className="sec-act">Try the desk</Link></div>
          <h3 className="sec-statement">Signed attestations set the advance rate. The borrower's credit does not appear anywhere in this function.</h3>
          <Reveal><AttestationGauge /></Reveal>
        </div>
      </section>

      {/* ---- participants ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Participants</h2><Link to="/waitlist" className="sec-act">Join a waitlist</Link></div>
          <h3 className="sec-statement">Three roles. One registry.</h3>
          <div className="roles">
            {ROLES.map(([t, d, to, cta]) => (
              <Link key={t} to={to} className="role"><h4>{t}</h4><p>{d}</p><span className="sec-act">{cta}</span></Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---- built on ---- */}
      <section className="section tight">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Built on open standards</h2><Link to="/about" className="sec-act">About</Link></div>
          <ul className="eco">
            <li>Ethereum<small>Settlement</small></li><li>USDT<small>Denomination</small></li><li>EIP-712<small>Attestations</small></li>
            <li>Noir · Honk<small>ZK proofs</small></li><li>MLETR eBLs<small>Title</small></li><li>UCP 600<small>Letters of credit</small></li>
          </ul>
          <p className="small muted" style={{ marginTop: 10 }}>Standards the protocol implements. None is a partner or endorser.</p>
        </div>
      </section>

      {/* ---- the protocol ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">The protocol</h2><Link to="/protocol" className="sec-act">The protocol, in full</Link></div>
          <h3 className="sec-statement">Document-grounded, auditable credit.</h3>
          <div className="ev-grid">
            {[
              { t: 'EIP-712 attestations', d: 'Every document is signed by the party that issued it — inspector, terminal, carrier, bank — as an EIP-712 attestation over the document’s hash. Signatures bind the cargo, the registry root, the domain and freshness. The trader signs nothing about its own cargo.', art: <PlateDocuments /> },
              { t: 'One cargo, one lien', d: 'A salted commitment goes on-chain; the cargo description does not. The registry rejects a second lien on a live commitment — duplicate financing fails at registration, not in court. Notes are closed-end and term-matched to their cargo, so there is no redemption window to break.', art: <PlateTerminal /> },
              { t: 'Optional ZK privacy per cargo', d: 'Cargoes that need attestation privacy prove a valid attestation set in Noir/Honk without revealing the documents. At roughly $200 per week in gas, the gate is per cargo: ZK mode where privacy is worth the cost, direct attestation mode otherwise.', art: <PlateVessel /> },
            ].map((e, i) => (
              <Reveal key={e.t} delay={(i + 1) as 1 | 2 | 3}><div className="ev">
                <h3>{e.t}</h3>
                <p>{e.d}</p>
                <div className="ev-art">{e.art}</div>
              </div></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- status, stated plainly ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head ruled"><h2 className="sec-label">Status, stated plainly</h2><Link to="/legal#important" className="sec-act">Important information</Link></div>
          <div className="plain">
            <div><h4>Unaudited contracts</h4><p>The contracts are unaudited. No security audit has been performed; do not treat the code as production-hardened.</p></div>
            <div><h4>Onboarding pending</h4><p>Sumsub onboarding is not live yet — no Sumsub account exists. Waitlist → Sumsub KYB/KYC → manual review → on-chain approval is the design, not yet the reality.</p></div>
            <div><h4>No notes deployed yet</h4><p>No cargo notes have been deployed. The marketplace reads CargoFactory.listDeals(); until an issuer deploys, it reads empty.</p></div>
          </div>
          <div style={{ marginTop: 'clamp(48px, 6vw, 80px)' }}><TrackRecord /></div>
        </div>
      </section>

      {/* ---- the closing band ---- */}
      <section className="close-band on-midnight">
        <div className="wrap close-grid">
          <h2 className="h-display">Issue, or fund the cargoes.</h2>
          <div>
            <p>Two waitlists, one registry. Issuers are institutions, KYB'd, deploying per-cargo notes through CargoFactory. Liquidity providers are accredited investors and institutions, KYC'd, subscribing in USDT. Attestors sign from registered keys.</p>
            <div className="btn-row" style={{ marginTop: 18 }}>
              <Link to="/contact" className="btn light">Get in touch</Link>
              <Link to="/waitlist" className="btn">Join the issuer waitlist</Link>
              <Link to="/waitlist/lp" className="btn">Join the LP waitlist</Link>
            </div>
          </div>
        </div>
        <svg className="close-rules" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1={118 - i * 9.5} x2="1600" y2={118 - i * 9.5} stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.22 - i * 0.018} />)}
        </svg>
      </section>

      <Faq title="Frequently asked" items={[
        { q: 'What is Cargo Credit?', a: 'An open marketplace for cargo-backed credit on Ethereum. KYB-verified issuers raise against one identified cargo at a time through per-cargo senior and junior USDT notes; accredited investors and institutions fund them; advances are priced from documents signed by the inspectors, terminals, carriers and banks who handled the cargo.' },
        { q: 'How does settlement work?', a: 'When the offtaker’s letter of credit pays, proceeds return to the cargo’s own controller and a coded waterfall runs once: senior principal and coupon, junior principal, the issuer’s cover back, then the residual 85/15. Each holder claims their share on-chain.' },
        { q: 'Who can access the platform?', a: 'Issuers are institutions that pass KYB. Liquidity providers are accredited investors and institutions that pass KYC or KYB and are registered on-chain. Notes can only be held by, and transferred between, approved LPs.' },
        { q: 'How are reserves and custody handled?', a: 'Each cargo’s USDT sits in its own AdvanceController contract, not with the operator and not pooled. Each cargo holds one live lien in the registry. Proof of reserves reads all of it from the chain; monthly independent attestations are planned and not yet engaged.' },
        { q: 'What is the minimum size?', a: 'There is no protocol minimum for an issuance; the economics favour cargoes from about USD 100,000. LP minimums are USD 200,000 for accredited individuals and USD 1,000,000 for institutions.' },
        { q: 'Is it live?', a: 'Not yet. The contracts are unaudited, Sumsub onboarding is not live, and no cargo notes have been deployed. The marketplace, terminal and reserves pages say so wherever it matters.' },
      ]} action={<Link to="/learn" className="sec-act">Learn more</Link>} />

      <section className="section tight">
        <div className="wrap"><Disclaimer /></div>
      </section>

      <style>{`
        .home .section + .section{border-top:0}
        .hero-a{padding:clamp(40px,5.5vw,84px) 0 0}
        .hero-a-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,360px);gap:40px;align-items:end;margin-bottom:clamp(28px,3.4vw,48px)}
        .hero-a-lede{font-size:15.5px;line-height:1.6;color:var(--ink-2);padding-bottom:10px;margin:0}
        .mid-panel{border-radius:2px;overflow:hidden}
        [data-theme="carbon"] .mid-panel{box-shadow:inset 0 0 0 1px var(--line-2)}
        .mid-top{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(300px,.85fr);gap:clamp(24px,4vw,64px);align-items:start;padding:clamp(32px,5vw,72px) clamp(24px,5vw,72px) clamp(14px,2vw,28px)}
        .mid-copy{padding:0}
        .reg{border:1px solid var(--on-midnight-line);font-family:var(--mono);color:var(--on-midnight-2);margin-top:6px}
        .reg-head{display:flex;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid var(--on-midnight-line);font-size:10px;letter-spacing:.18em;text-transform:uppercase}
        .reg-head span:first-child{color:var(--on-midnight)}
        .reg-cargo{margin:0;padding:12px 16px 4px;font-size:11.5px;letter-spacing:.02em;color:var(--on-midnight)}
        .reg-list{list-style:none;margin:0;padding:4px 16px 8px}
        .reg-row{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:12px;align-items:baseline;padding:10px 0;border-bottom:1px solid var(--on-midnight-line)}
        .reg-row:last-child{border-bottom:0}
        .reg-n{font-size:10px;letter-spacing:.12em;opacity:.7}
        .reg-ref{font-size:12.5px;color:var(--on-midnight);display:grid;gap:3px;min-width:0}
        .reg-ref small,.reg-gate small{font-size:10px;letter-spacing:.08em;color:var(--on-midnight-2)}
        .reg-gate{display:grid;gap:3px;text-align:right;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--on-midnight)}
        .reg-gate::before{content:'';justify-self:end;width:7px;height:7px;border:1px solid currentColor;transform:rotate(45deg);margin-bottom:2px}
        .reg-foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px 16px;padding:12px 16px;border-top:1px solid var(--on-midnight-line);font-size:10px;letter-spacing:.14em;text-transform:uppercase}
        .reg-foot a{color:var(--on-midnight);text-decoration:underline;text-underline-offset:3px}
        @media (max-width:900px){.mid-top{grid-template-columns:1fr}}
        .mid-h{font-weight:300;font-size:clamp(32px,4.6vw,66px);letter-spacing:-.034em;line-height:1.02;color:var(--on-midnight);max-width:17ch}
        .mid-verbs{list-style:none;margin:clamp(20px,2.4vw,32px) 0 clamp(22px,2.6vw,34px);padding:0;display:grid;gap:4px;font-size:clamp(16px,1.5vw,20px);font-weight:340;color:var(--on-midnight-2)}
        .mid-verbs a{color:var(--on-midnight);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
        .mid-verbs a:hover{text-decoration-thickness:2px}
        .mid-scene .jy{height:clamp(220px,24vw,360px)}
        @media (max-width:700px){.mid-scene .jy{height:auto}}
        .btn.light{background:var(--on-midnight);color:var(--midnight);border-color:var(--on-midnight)}
        .btn.light:hover{background:#fff;color:var(--midnight);border-color:#fff}
        .ix-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(28px,3.4vw,44px) clamp(24px,3vw,40px)}
        .ix{display:grid;gap:6px;align-content:start;color:var(--ink)}
        .ix-k{font-family:var(--mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--pencil)}
        .ix-t{font-family:var(--display);font-weight:300;font-size:clamp(36px,4vw,58px);letter-spacing:-.032em;line-height:1.02}
        .ix-d{font-size:12.5px;color:var(--pencil);max-width:34ch}
        .ix:hover .ix-t{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.12em}
        .sec-statement{font-family:var(--display);font-weight:340;font-size:clamp(22px,2.3vw,32px);letter-spacing:-.022em;line-height:1.18;max-width:46ch;margin:0 0 clamp(24px,3vw,40px)}
        .steps-4{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(20px,2.4vw,32px)}
        .steps-4 li{border-top:1.5px solid var(--rule);padding-top:14px}
        .st-n{display:block;font-family:var(--display);font-weight:300;font-size:clamp(34px,3.4vw,48px);letter-spacing:-.03em;line-height:1;color:var(--navy)}
        .steps-4 h4{margin-top:12px;font-family:var(--display);font-weight:400;font-size:20px;letter-spacing:-.012em}
        .steps-4 p{margin-top:8px;font-size:13.5px;line-height:1.6;color:var(--pencil)}
        .roles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
        .role{display:grid;gap:10px;align-content:start;border:1px solid var(--line);background:var(--field);padding:22px 22px 20px;color:var(--ink);transition:border-color .15s ease}
        .role:hover{border-color:var(--line-2)}
        .role h4{font-family:var(--display);font-weight:400;font-size:21px;letter-spacing:-.014em}
        .role p{font-size:13.5px;line-height:1.6;color:var(--pencil)}
        .ev-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,2.4vw,32px)}
        .ev h3{font-family:var(--display);font-weight:360;font-size:clamp(19px,1.6vw,22px);letter-spacing:-.016em;line-height:1.22;max-width:24ch}
        .ev p{margin-top:10px;font-size:13.5px;line-height:1.6;color:var(--pencil);max-width:46ch}
        .ev-art{margin-top:18px;border:1px solid var(--line);background:var(--field)}
        .plain{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,2.4vw,32px)}
        .plain h4{font-family:var(--display);font-weight:500;font-size:17px}
        .plain p{margin-top:8px;font-size:13.5px;line-height:1.6;color:var(--pencil)}
        .close-band{position:relative;overflow:hidden;padding:clamp(72px,9vw,140px) 0 clamp(96px,11vw,170px);margin-top:clamp(40px,5vw,80px)}
        .close-band .h-display{color:var(--on-midnight)}
        .close-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:40px;align-items:end;position:relative;z-index:1}
        .close-grid p{color:var(--on-midnight-2);font-size:15px;line-height:1.6;max-width:46ch}
        .close-rules{position:absolute;left:0;right:0;bottom:0;width:100%;height:120px;color:var(--on-midnight)}
        @media(max-width:960px){
          .hero-a-top{grid-template-columns:1fr;gap:16px}
          .ix-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
          .steps-4{grid-template-columns:repeat(2,minmax(0,1fr))}
          .ev-grid,.roles,.plain,.close-grid{grid-template-columns:1fr}
        }
        @media(max-width:560px){.ix-grid,.steps-4{grid-template-columns:1fr}}
      `}</style>
    </main>
  )
}
