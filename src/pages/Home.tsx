import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Ticker from '../components/Ticker'
import AttestationGauge from '../graphics/AttestationGauge'
import Jurisdictions from '../graphics/Jurisdictions'
import { ArtFlow, ArtGrid, ArtHero, ArtPlanes } from '../graphics/art'
import Tombstone from '../components/Tombstone'

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="section hero" style={{ paddingTop: 'clamp(64px, 9vw, 120px)', paddingBottom: 'clamp(40px, 6vw, 80px)', overflow: 'hidden' }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <div className="split hero-split">
            <div>
              <div className="eyebrow">Private credit · one cargo at a time</div>
              <h1 className="h-display">Where cargo <em>clears.</em></h1>
              <p className="lede" style={{ marginTop: 24 }}>
                Senior secured notes against a single identified cargo, issued in Swiss francs and subscribed in ZCHF, underwritten by what independent parties have signed rather than by the borrower's name. Institutional structure, published record, no redemption window.
              </p>
              <div className="btn-row" style={{ marginTop: 32 }}>
                <Link to="/desk" className="btn primary">Issue a cargo note</Link>
                <a href="https://github.com/0xSoftBoi" target="_blank" rel="noreferrer" className="btn">Speak to Toma</a>
              </div>
              <div style={{ marginTop: 40 }}>
                <div className="mono" style={{ fontSize: 12, letterSpacing: '.14em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 10 }}>I want to</div>
                <div className="btn-row">
                  <Link to="/desk" className="btn sm">Issue</Link>
                  <Link to="/desk#attest" className="btn sm">Attest</Link>
                  <Link to="/investors" className="btn sm">Investor access</Link>
                  <Link to="/protocol" className="btn sm">Understand the protocol</Link>
                </div>
              </div>
            </div>
            <Reveal delay={1}>
              <div className="hero-art">
                <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)', background: 'var(--bg-2)' }}><ArtHero /></div>
                <div className="hero-tomb"><Tombstone compact /></div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Ticker />

      {/* LATEST */}
      <section className="section tight">
        <div className="wrap">
          <div className="latest">
            <Link to="/investors"><span className="tag">First issuance · Cargo Note 001</span><b>US$100,000 of biofuel, Mongolia to Korea, as a CHF 64,000 note subscribed in ZCHF</b><span className="muted small">Read the indicative terms →</span></Link>
            <Link to="/frankencoin"><span className="tag">Frankencoin · live</span><b>ZCHF supply, equity, reserve and the savings lead rate, read from mainnet on every load</b><span className="muted small">See the live reads →</span></Link>
            <Link to="/desk?check=forge"><span className="tag">Protocol · demo</span><b>Forge one character of a bill of lading and watch the EIP-712 signature fail in your browser</b><span className="muted small">Run the check →</span></Link>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" style={{ paddingTop: 'clamp(40px, 6vw, 80px)' }}>
        <div className="wrap">
          <Reveal>
            <h2 className="h2" style={{ maxWidth: '18ch' }}>Underwriting without the <em>trade-offs</em></h2>
            <p className="lede" style={{ marginTop: 16 }}>Cargo Credit binds the documents a cargo already generates to one lien, one note and one repayment, creating credit for traders the banks abandoned, without giving the lender the trader's book or the trader the lender's trust.</p>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature" style={{ marginTop: 40 }}>
              <div className="art"><ArtGrid /></div>
              <div>
                <h3>Attestations fit for a registered lender</h3>
                <p>Every document is hashed and signed as EIP-712 typed data by the party that issued it: the inspector, the terminal, the carrier, the bank. A signature from the wrong role is rejected by the protocol before it reaches pricing. The trader signs nothing about its own cargo.</p>
                <div className="btn-row" style={{ marginTop: 20 }}><Link to="/desk" className="btn sm">Sign five documents</Link></div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature rev">
              <div className="art"><ArtPlanes /></div>
              <div>
                <h3>One cargo, one lien, one note</h3>
                <p>A salted commitment goes on-chain; the cargo description does not. A registrar rejects a second lien on a live commitment with "already pledged" and nothing else. Each note is closed-end and term-matched to its cargo, so there is no redemption window to break.</p>
                <div className="btn-row" style={{ marginTop: 20 }}><Link to="/desk#lien" className="btn sm">Try the double pledge</Link></div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature">
              <div className="art"><ArtFlow /></div>
              <div>
                <h3>Issued in francs, subscribed in ZCHF</h3>
                <p>Every note is a Swiss ledger-based security, denominated in CHF and subscribed, serviced and repaid in ZCHF at a spread over the Frankencoin lead rate. Dollars go out to the trader against the cargo; the Korean offtaker's letter of credit pays the SPV; francs come back at maturity.</p>
                <div className="btn-row" style={{ marginTop: 20 }}><Link to="/frankencoin" className="btn sm chf">Size a note</Link></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ACTIONS */}
      <section className="section">
        <div className="wrap">
          <Reveal><h2 className="h2">The same rules for <em>every trader</em></h2>
            <p className="lede" style={{ marginTop: 14 }}>Interasia's first US$100,000 cargo and a stranger's twentieth are underwritten by the same function. That is what makes it a protocol rather than a fund.</p></Reveal>
          <div className="actions" style={{ marginTop: 40 }}>
            {[
              ['issue', 'Issue', 'Register a cargo, collect five signed attestations, and issue a CHF note to verified ZCHF holders. Advance up to 80% of assay-adjusted value, set by the signatures and where the cargo sits.', '/desk', 'Open the issuance desk'],
              ['attest', 'Attest', 'Inspectors, terminals, carriers and banks sign the documents they already issue, from a registered key, and are paid per signature in ZCHF. No integration beyond a wallet.', '/desk#attest', 'See the attestor registry'],
              ['invest', 'Invest', 'Professional and accredited investors subscribe in ZCHF at par, earn a spread over the Frankencoin lead rate, and are repaid from the offtaker\'s letter of credit. Closed-end, private, and we say so first.', '/investors', 'Investor access'],
            ].map(([k, t, d, to, cta]) => (
              <Reveal key={k} delay={1}><Link to={to} className="action"><span className="k">{k}</span><div><h3>{t}</h3><p style={{ marginTop: 10 }}>{d}</p></div><span className="btn sm noarrow" style={{ justifySelf: 'start' }}>{cta} →</span></Link></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* STATS BAND */}
      <section className="section tight">
        <div className="wrap">
          <div className="grid cols-4">
            <Reveal delay={1}><div className="stat"><div className="num" style={{ color: 'var(--bad)' }}>$5bn+</div><div className="lbl">bank exposure to two Singapore frauds in 2020. Forged documents, cargo pledged twice</div></div></Reveal>
            <Reveal delay={2}><div className="stat"><div className="num">2 banks</div><div className="lbl">left commodity finance. Traders between US$50m and US$1bn turnover lost their lines</div></div></Reveal>
            <Reveal delay={3}><div className="stat"><div className="num" style={{ color: 'var(--lime)' }}>5</div><div className="lbl">signatures from four independent parties before a franc is drawn on any cargo</div></div></Reveal>
            <Reveal delay={4}><div className="stat"><div className="num" style={{ color: 'var(--chf)' }}>US$100k</div><div className="lbl">first cargo. Small on purpose. The point is a published record</div></div></Reveal>
          </div>
        </div>
      </section>

      {/* TRY IT */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Try the underwriting</div>
            <h2 className="h2">Five attestations set the advance rate. <em>Remove one.</em></h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '60ch' }}>The trader's credit does not appear anywhere in this function. All five, in the Tianjin bonded zone or at sea under an eBL: advance up to 80%. Under a rail consignment note only: 40%. At the plant gate in Mongolia with no assay: nothing.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><AttestationGauge /></div></Reveal>
        </div>
      </section>

      {/* LAW */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Legal spine</div>
            <h2 className="h2">Three jurisdictions, one note. Each does the job it is best at.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Hong Kong for the trader and the security. Switzerland for the note and the currency. Singapore for the lender, the documents and enforcement. Indicative; counsel in each place signs off before the first cargo.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><Jurisdictions /></div></Reveal>
          <Reveal delay={2}><div className="btn-row" style={{ marginTop: 28 }}>
            <Link to="/legal" className="btn">The full legal framework</Link>
            <Link to="/protocol" className="btn ghost">The corridor, the economics, the roadmap</Link>
          </div></Reveal>
        </div>
      </section>

      {/* GOVERNANCE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Structure and governance</div>
            <h2 className="h2">Who does what, and under which law.</h2></Reveal>
          <Reveal delay={1}><div className="table-wrap" style={{ marginTop: 32 }}>
            <table className="table">
              <thead><tr><th>Role</th><th>Party</th><th>Jurisdiction · law</th><th>Status</th></tr></thead>
              <tbody>
                {[
                  ['Issuer and lender of record', 'Zero 1 Labs Cargo Credit Pte. Ltd.', 'Singapore · SFA, facility under Singapore law', 'Incorporation in progress'],
                  ['Borrower', 'Interasia (Hong Kong)', 'Hong Kong · charge under Cap. 622', 'Anchor borrower, series 001'],
                  ['Form of the note', 'Ledger-based security, ERC-3643', 'Switzerland · CO art. 973d, FinSA art. 36', 'Counsel to confirm'],
                  ['Inspection and assay', 'SGS or Intertek, Tianjin', 'PRC bonded zone · signed survey report', 'To be appointed'],
                  ['Title and location', 'Bonded terminal · ocean carrier (MLETR eBL)', 'PRC · UK ETDA / SG ETA', 'To be appointed'],
                  ['Payment instrument', 'Korean offtaker bank', 'Korea · UCP 600', 'Per cargo'],
                  ['KYC / AML and custody', 'Licensed provider', 'Switzerland or Singapore', 'To be appointed'],
                  ['Lien registry', 'Protocol registrar; commitments mirrored to MonetaGo', 'On-chain · Singapore TFR', 'Built; MonetaGo access requested'],
                  ['Sanctions and securities counsel', 'CH · SG · HK · US', 'Three jurisdictions', 'Engagement before cargo one'],
                ].map((r) => (
                  <tr key={r[0]}>{r.map((c, j) => <td key={j} style={j === 0 ? { fontWeight: 600, color: 'var(--ink)' } : j === 3 ? { color: /appointed|progress|confirm|before/.test(c) ? 'var(--amber)' : 'var(--ink-2)' } : { color: 'var(--ink-2)' }}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div></Reveal>
          <Reveal delay={2}><p className="small muted" style={{ marginTop: 14 }}>Published so that nothing on this site implies a counterparty that has not yet signed. Statuses update as engagements close.</p></Reveal>
        </div>
      </section>

      {/* CLOSE */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="card ink cta-card">
              <div>
                <h2 className="h2" style={{ maxWidth: '22ch' }}>Want to issue on <em>Cargo Credit?</em></h2>
                <p className="lede" style={{ marginTop: 16 }}>Connect with us to learn how to:</p>
                <ul style={{ margin: '14px 0 0', paddingLeft: 18, color: 'var(--ink-2)', display: 'grid', gap: 8 }}>
                  <li>Register a cargo and collect attestations</li>
                  <li>Sign as an inspector, terminal, carrier or bank</li>
                  <li>Access Cargo Note 001 as a professional investor</li>
                  <li>Bring a corridor of your own</li>
                </ul>
              </div>
              <div className="btn-row cta-btns">
                <a className="btn primary" href="https://github.com/0xSoftBoi" target="_blank" rel="noreferrer">Speak to Toma</a>
                <Link to="/docs" className="btn">Read everything</Link>
              </div>
            </div>
          </Reveal>
        </div>
        <style>{`
          .hero-split{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr)}
          .hero-art{position:relative}
          .hero-tomb{position:absolute;right:-8px;bottom:-28px;width:min(420px,88%)}
          @media(max-width:960px){.hero-tomb{position:static;width:auto;margin-top:16px}}
          .cta-card{padding:clamp(28px,5vw,64px);display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:32px;align-items:center}
          .cta-btns{justify-content:flex-end}
          @media(max-width:960px){.hero-split{grid-template-columns:1fr}.cta-card{grid-template-columns:1fr}.cta-btns{justify-content:flex-start}}
        `}</style>
      </section>
    </main>
  )
}
