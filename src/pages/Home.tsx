import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Pipeline from '../graphics/Pipeline'
import AttestationGauge from '../graphics/AttestationGauge'
import CorridorMap from '../graphics/CorridorMap'
import Waterfall from '../graphics/Waterfall'
import FrankencoinFlow from '../graphics/FrankencoinFlow'
import Roadmap from '../graphics/Roadmap'
import Jurisdictions from '../graphics/Jurisdictions'
import { ArtFlow, ArtGrid, ArtHero, ArtPlanes } from '../graphics/art'

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="section hero" style={{ paddingTop: 'clamp(64px, 9vw, 120px)', paddingBottom: 'clamp(40px, 6vw, 80px)', overflow: 'hidden' }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <div className="split hero-split">
            <div>
              <h1 className="h-display">Where cargo <em>clears.</em></h1>
              <p className="lede" style={{ marginTop: 24 }}>
                The power of trade finance meets the real value of a signed document. Cargo Credit lets a trader issue a Swiss-franc note against one identified cargo, subscribed in ZCHF, priced by what independent parties have signed rather than by the trader's name.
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
                  <Link to="/frankencoin" className="btn sm">Subscribe in ZCHF</Link>
                  <Link to="/investors" className="btn sm">Read the first issuance</Link>
                </div>
              </div>
            </div>
            <Reveal delay={1}><div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)', background: '#1b1b1b' }}><ArtHero /></div></Reveal>
          </div>
        </div>
      </section>

      {/* LATEST */}
      <section className="section tight" style={{ borderTop: '1px solid var(--line)' }}>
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
              ['subscribe', 'Subscribe', 'KYC-verified wallets subscribe in ZCHF at par, earn a spread over the Frankencoin lead rate, and are repaid from the offtaker\'s letter of credit. Closed-end, and we say so first.', '/investors', 'Read Cargo Note 001'],
            ].map(([k, t, d, to, cta]) => (
              <Reveal key={k} delay={1}><Link to={to} className="action"><span className="k">{k}</span><div><h3>{t}</h3><p style={{ marginTop: 10 }}>{d}</p></div><span className="btn sm noarrow" style={{ justifySelf: 'start' }}>{cta} →</span></Link></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* THE GAP */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad">The gap</div>
            <h2 className="h2">Mid-tier traders lost their bank lines in 2020 and never got them back.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 40 }}>
            <Reveal delay={1}><div className="card ink pad-lg"><div className="num bad">$5bn+</div><h3>Two Singapore frauds</h3><p>Combined bank exposure to Hin Leong and Agritrade. Forged bills of lading, invoices and bank statements; cargo pledged twice or not there at all.</p></div></Reveal>
            <Reveal delay={2}><div className="card ink pad-lg"><div className="num">2 banks</div><h3>Left the market</h3><p>ABN Amro and BNP Paribas exited commodity finance. Lines concentrated around Vitol, Trafigura and Glencore; traders between US$50m and US$1bn turnover were abandoned.</p></div></Reveal>
            <Reveal delay={3}><div className="card ink pad-lg"><div className="num amber">Aug 2026</div><h3>Still happening</h3><p>Vitol and Cargill halted Radiant World over falsified invoices. Document-hash registries exist. Nothing binds the documents to a specific cargo, a specific lien and a specific repayment.</p></div></Reveal>
          </div>
          <Reveal delay={2}><p className="lede" style={{ marginTop: 36 }}>
            A bank cannot afford to underwrite a US$100k cargo, so it lends only to names that need no underwriting. A protocol whose underwriting cost is a handful of signatures can serve the entire tier the banks abandoned, one cargo at a time. Every on-chain credit protocol before it lent against a borrower's word: Goldfinch wound down on US$18m of defaults, Centrifuge's trade-finance pools defaulted while promising liquidity the assets could not support.
          </p></Reveal>
        </div>
      </section>

      {/* PIPELINE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">The protocol</div>
            <h2 className="h2">The trader registers. Attestors sign. The protocol prices, issues and repays.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(14px, 3vw, 32px)' }}><Pipeline /></div></Reveal>
        </div>
      </section>

      {/* FIVE ATTESTATIONS */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Underwriting</div>
            <h2 className="h2">Five attestations per cargo set the advance rate. Try removing one.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '60ch' }}>All five, in the Tianjin bonded zone or at sea under an eBL: advance up to 80%. Under a rail consignment note only: 40%. At the plant gate in Mongolia with no assay: nothing.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><AttestationGauge /></div></Reveal>
        </div>
      </section>

      {/* THREE CHECKS */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad">Live demo</div>
            <h2 className="h2">Three frauds that cost the industry billions, rejected in one browser tab.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 40 }}>
            {[
              ['Hin Leong', 'Forged documents', 'Edit one character of a signed bill of lading. The hash changes, the EIP-712 signature no longer verifies, the document drops out of the advance function.', 'forge'],
              ['Agritrade', 'Double pledge', 'Two lenders request a lien on the same salted commitment. The second is rejected. It learns "already pledged" and nothing else.', 'lien'],
              ['Goldfinch', 'Self-reporting', 'The trader signs its own assay with its own key. The signer is not a registered inspector; the attestation is rejected before it reaches pricing.', 'self'],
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
        </div>
        <style>{`.fraud-card{display:block;transition:transform .2s ease,border-color .2s ease}.fraud-card:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.3)}`}</style>
      </section>

      {/* LAW */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Legal spine</div>
            <h2 className="h2">Three jurisdictions, one note. Each does the job it is best at.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Hong Kong for the trader and the security. Switzerland for the note and the currency. Singapore for the lender, the documents and enforcement. Indicative; counsel in each place signs off before the first cargo.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><Jurisdictions /></div></Reveal>
        </div>
      </section>

      {/* CORRIDOR */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">First corridor</div>
            <h2 className="h2">Mongolia to Korea: rail to Tianjin, bonded, then by sea under a bill of lading.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 8 }}><CorridorMap /></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 28 }}>
            <Reveal delay={1}><div className="stat"><div className="num">0%</div><div className="lbl">at the plant gate in Mongolia. Judicial-only enforcement, 18–36 months: attestation only, never relied on</div></div></Reveal>
            <Reveal delay={2}><div className="stat"><div className="num" style={{ color: 'var(--amber)' }}>≤ 80%</div><div className="lbl">in the Tianjin bonded zone under a warehouse receipt, and at sea once an English-law eBL is issued to the SPV's order</div></div></Reveal>
            <Reveal delay={3}><div className="stat"><div className="num" style={{ color: 'var(--chf)' }}>LC</div><div className="lbl">from the Korean offtaker, payable to the SPV. Collections converted to ZCHF to repay the note</div></div></Reveal>
          </div>
        </div>
      </section>

      {/* FRANKENCOIN */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow chf">Frankencoin</div>
            <h2 className="h2">Issued in Swiss francs. Subscribed in <em style={{ color: 'var(--chf)' }}>ZCHF.</em></h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>
              The unit of account for commodity trade finance in Geneva and Zug is the franc. Frankencoin puts the franc on-chain as an over-collateralised, oracle-free stablecoin with a governed savings rate. Every note on the protocol is a CHF ledger-based security under the Swiss DLT Act, priced as a spread over the Frankencoin lead rate.
            </p></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(10px, 2vw, 24px)' }}><FrankencoinFlow /></div></Reveal>
          <Reveal delay={2}><div className="btn-row" style={{ marginTop: 24 }}>
            <Link to="/frankencoin" className="btn chf">Live ZCHF reads and the note calculator</Link>
            <a className="btn ghost" href="https://docs.frankencoin.com" target="_blank" rel="noreferrer">Frankencoin docs</a>
          </div></Reveal>
        </div>
      </section>

      {/* ECONOMICS */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Unit economics</div>
            <h2 className="h2">The edge is underwriting for the price of five signatures.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '50ch' }}>Assumptions, not quotes, shown for a US$2m cargo at series scale. At US$100k the same structure runs at a loss and is meant to: the first issuance buys a published record, not a return.</p>
            <div className="card ink" style={{ marginTop: 24 }}>
              <h3>Protocol economics at scale</h3>
              <ul style={{ margin: '10px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 15, display: 'grid', gap: 6 }}>
                <li>Attestors paid per signed document, in ZCHF, by the issuance</li>
                <li>Protocol fee 0.5% of each note at issuance + 10% of junior residual</li>
                <li>Senior coupon lead rate + 9–10% · junior 20% minimum, posted by the trader or a sponsor</li>
                <li>No protocol token. Fees, coupons and repayments are all ZCHF</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}><div className="card" style={{ padding: 'clamp(14px, 3vw, 28px)' }}><Waterfall /></div></Reveal>
        </div>
      </section>

      {/* COMPETITION */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Competition, and a correction</div>
            <h2 className="h2">Document registries exist. Nothing issues against a cargo.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>MonetaGo runs Singapore's Trade Finance Registry and a duplicate-financing check over SWIFT. Komgo has 200-plus banks and traders. We register our commitments into MonetaGo and treat Komgo as a sales channel. What neither does is bind signed documents to one lien, one note and one repayment, for a trader a bank will not touch.</p></Reveal>
          <Reveal delay={1}><div className="table-wrap" style={{ marginTop: 32 }}>
            <table className="table">
              <thead><tr><th></th><th>MonetaGo</th><th>Komgo / Trakk</th><th>Centrifuge / Maple</th><th style={{ color: 'var(--lime)' }}>Cargo Credit</th></tr></thead>
              <tbody>
                {[
                  ['Not financed twice', 'yes', 'partial', 'no', 'yes, salted commitment'],
                  ['Documents signed by issuer', 'hash only', 'tracing', 'no', 'yes, EIP-712 by role'],
                  ['Per-cargo note', 'no', 'no', 'pooled', 'yes, one cargo one note'],
                  ['Advance set without borrower credit', 'n/a', 'n/a', 'no', 'yes'],
                  ['Currency', 'n/a', 'n/a', 'USD stablecoins', 'CHF · ZCHF'],
                  ['Lends', 'no', 'no', 'yes', 'yes'],
                ].map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, j) => (
                      <td key={j} className={j === 0 ? '' : /^yes|CHF/.test(c) ? 'ok' : c === 'no' ? 'bad' : 'amber'} style={j === 0 ? { fontWeight: 600 } : undefined}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div></Reveal>
          <Reveal delay={2}><p className="muted" style={{ marginTop: 20, maxWidth: '64ch' }}><b style={{ color: 'var(--ink)' }}>The moat is not the registry.</b> It is the attestation dataset: signed cargo-level evidence bound to liens and loan outcomes, accumulating across traders and corridors. Nobody has loss data tied to who signed what.</p></Reveal>
        </div>
      </section>

      {/* ROADMAP */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Sequence</div>
            <h2 className="h2">One cargo. Then a series. Then anyone.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '48ch' }}>Counsel in three jurisdictions before a franc is lent. The first issuance is deliberately small: US$100,000 of biofuel, one trader, one corridor, every signature and every payment published. The protocol opens only on that record.</p>
            <div className="card" style={{ marginTop: 24 }}>
              <h3>Kill criteria, said now</h3>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 14.5, display: 'grid', gap: 6 }}>
                <li>Counsel cannot define an origin evidence standard the attestors can meet → stop.</li>
                <li>Attestor fees per cargo cannot get under US$5k at series scale → sell the attestation feed only.</li>
                <li>No inspector, terminal or bank will sign from a registered key → the market does not want proof; stop before raising.</li>
                <li>ZCHF holders will not subscribe even at a spread over the lead rate → issue in USD stablecoins instead, same protocol.</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}><Roadmap /></Reveal>
        </div>
      </section>

      {/* CLOSE */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="card ink" style={{ padding: 'clamp(28px, 5vw, 64px)', display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: 32, alignItems: 'center' }}>
              <div>
                <h2 className="h2" style={{ maxWidth: '22ch' }}>Want to issue on <em>Cargo Credit?</em></h2>
                <p className="lede" style={{ marginTop: 16 }}>Connect with us to learn how to:</p>
                <ul style={{ margin: '14px 0 0', paddingLeft: 18, color: 'var(--ink-2)', display: 'grid', gap: 8 }}>
                  <li>Register a cargo and collect attestations</li>
                  <li>Sign as an inspector, terminal, carrier or bank</li>
                  <li>Subscribe to Cargo Note 001 in ZCHF</li>
                  <li>Bring a corridor of your own</li>
                </ul>
              </div>
              <div className="btn-row" style={{ justifyContent: 'flex-end' }}>
                <a className="btn primary" href="https://github.com/0xSoftBoi" target="_blank" rel="noreferrer">Speak to Toma</a>
                <Link to="/docs" className="btn">Read everything</Link>
              </div>
            </div>
          </Reveal>
        </div>
        <style>{`.hero-split{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr)}@media(max-width:960px){.hero-split{grid-template-columns:1fr}}@media(max-width:900px){.card.ink[style*="grid-template-columns"]{grid-template-columns:1fr!important}.card.ink .btn-row{justify-content:flex-start!important}}`}</style>
      </section>
    </main>
  )
}
