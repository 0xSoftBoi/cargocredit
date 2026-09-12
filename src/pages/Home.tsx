import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import HeroChain from '../graphics/HeroChain'
import Pipeline from '../graphics/Pipeline'
import AttestationGauge from '../graphics/AttestationGauge'
import CorridorMap from '../graphics/CorridorMap'
import Waterfall from '../graphics/Waterfall'
import FrankencoinFlow from '../graphics/FrankencoinFlow'
import Roadmap from '../graphics/Roadmap'
import Jurisdictions from '../graphics/Jurisdictions'

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="section hero" style={{ paddingTop: 'clamp(56px, 8vw, 96px)', overflow: 'hidden' }}>
        <div className="bg-grid" />
        <div className="glow" style={{ width: 620, height: 420, background: '#1f7a5c', top: -160, left: '50%', transform: 'translateX(-50%)' }} />
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <div className="split" style={{ alignItems: 'center' }}>
            <div>
              <div className="eyebrow">A protocol for traders · first cargo US$100k</div>
              <h1 className="h-display">Issue a note against <em>a cargo.</em></h1>
              <p className="lede" style={{ marginTop: 22 }}>
                Cargo Credit lets a trader turn one identified cargo into a Swiss-franc note, subscribed in ZCHF, priced by what independent parties have signed about that cargo rather than by the trader's name.
                First issuance: Interasia (Hong Kong), biofuel, Ulaanbaatar to Busan via Tianjin. Then any verified trader, same rules.
              </p>
              <div className="btn-row" style={{ marginTop: 30 }}>
                <Link to="/desk" className="btn primary">Issue a cargo note (demo)</Link>
                <Link to="/frankencoin" className="btn chf">Subscribed in ZCHF</Link>
                <Link to="/investors" className="btn ghost">First issuance</Link>
              </div>
              <div className="btn-row" style={{ marginTop: 26 }}>
                <span className="pill"><span className="dot" />pure software · EIP-712 attestations</span>
                <span className="pill amber"><span className="dot" />HK · Swiss · Singapore law</span>
                <span className="pill chf"><span className="dot" />ZCHF · live mainnet reads</span>
              </div>
            </div>
            <Reveal delay={1}><HeroChain /></Reveal>
          </div>
        </div>
      </section>

      {/* THE GAP */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad" style={{ color: 'var(--bad)' }}>The gap</div>
            <h2 className="h2">Mid-tier traders lost their bank lines in 2020 and never got them back.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 40 }}>
            <Reveal delay={1}><div className="card ink pad-lg"><div className="num bad">$5bn+</div><h3>Two Singapore frauds</h3><p>Combined bank exposure to Hin Leong and Agritrade. Forged bills of lading, invoices and bank statements; cargo pledged twice or not there at all.</p></div></Reveal>
            <Reveal delay={2}><div className="card ink pad-lg"><div className="num">2 banks</div><h3>Left the market</h3><p>ABN Amro and BNP Paribas exited commodity finance. Lines concentrated around Vitol, Trafigura and Glencore; traders between US$50m and US$1bn turnover were abandoned.</p></div></Reveal>
            <Reveal delay={3}><div className="card ink pad-lg"><div className="num amber">Aug 2026</div><h3>Still happening</h3><p>Vitol and Cargill halted Radiant World over falsified invoices. Document-hash registries exist. Nothing binds the documents to a specific cargo, a specific lien and a specific repayment.</p></div></Reveal>
          </div>
          <Reveal delay={2}><p className="lede" style={{ marginTop: 36 }}>
            A bank cannot afford to underwrite a US$100k cargo, so it lends only to names that need no underwriting. A protocol whose underwriting cost is a handful of signatures can serve the entire tier the banks abandoned, one cargo at a time.
          </p></Reveal>
        </div>
      </section>

      {/* WHY ON-CHAIN FAILED */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Prior on-chain attempts</div>
            <h2 className="h2">Every on-chain credit protocol lent against a borrower's word.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 40 }}>
            <Reveal delay={1}><div className="card"><span className="idx">01</span><h3>Goldfinch</h3><p>Over US$100m originated, about US$18m in defaults. One borrower diverted US$1.9m of a US$5m loan to its parent. Governance voted to wind down, June 2026.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><span className="idx">02</span><h3>Centrifuge trade finance</h3><p>Harbor Trade Credit 2: every remaining asset in default since April 2023. Maker had been funding redemptions by letting the issuer draw new debt.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><span className="idx">03</span><h3>The pattern</h3><p>Pools of receivables reported by the borrower. Nothing signed by anyone else. Liquidity promised that the assets could not support.</p></div></Reveal>
          </div>
          <Reveal delay={2}><p className="serif" style={{ marginTop: 36, fontSize: 'clamp(22px, 2.6vw, 30px)', color: 'var(--ink-2)', maxWidth: '40ch' }}>
            Receivables are what Hin Leong forged. Liquidity promises are what broke Centrifuge. Both are design choices, not bad luck.
          </p></Reveal>
        </div>
      </section>

      {/* THESIS */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Thesis</div>
            <h2 className="h2">One cargo, one note. Priced by signatures the trader cannot produce.</h2>
            <p className="muted" style={{ marginTop: 18, maxWidth: '48ch' }}>Each row answers one prior failure: Hin Leong (collateral), Goldfinch (repayment routing), Centrifuge (liquidity), and the trader's fear of exposure (privacy).</p>
          </Reveal>
          <Reveal delay={1}>
            <dl className="thesis">
              {[
                ['Collateral', 'A specific, identified cargo with a salted commitment on-chain. Never a receivable, never a pool.'],
                ['Attestation', 'Inspector, terminal, carrier and bank each sign the document they issued. The trader signs nothing about the cargo.'],
                ['Advance rate', 'A function of those signatures and where the cargo sits. The trader\'s credit does not set it, for Interasia or for anyone after.'],
                ['Repayment', 'Routed from the Korean offtaker\'s LC to the SPV. Never through the borrower.'],
                ['Currency', 'Notes issued in CHF as Swiss ledger-based securities and subscribed in ZCHF. The loan is in dollars; the FX leg is hedged or buffered, and disclosed.'],
                ['Liquidity', 'Closed-end, term-matched notes. No redemption window, by design.'],
                ['Privacy', 'On-chain: commitments, hashes, the note, the waterfall. Off-chain, encrypted to the lender: the documents, the route, the counterparties.'],
              ].map(([k, v]) => (
                <div key={k} className="thesis-row"><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </Reveal>
        </div>
        <style>{`.thesis{margin:0;display:grid;gap:0}.thesis-row{display:grid;grid-template-columns:140px 1fr;gap:16px;padding:18px 0;border-top:1px solid var(--line)}.thesis-row:last-child{border-bottom:1px solid var(--line)}.thesis dt{font-weight:600;color:var(--ok)}.thesis dd{margin:0;color:var(--ink-2)}@media(max-width:520px){.thesis-row{grid-template-columns:1fr;gap:4px}}`}</style>
      </section>

      {/* PIPELINE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">The protocol</div>
            <h2 className="h2">The trader registers. Attestors sign. The protocol prices, issues and repays.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(14px, 3vw, 32px)' }}><Pipeline /></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 24 }}>
            <Reveal delay={1}><div className="card"><h3>Attestations are signatures</h3><p>Each document is hashed and signed as EIP-712 typed data by the party that issued it, from a key registered to that role. A signature from the wrong role is rejected: the trader cannot attest to its own cargo.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>One cargo, one lien</h3><p>A registrar keeps salted commitments. A second lien request on a live commitment is rejected with "already pledged" and nothing else. Commitments are also registered into MonetaGo's duplicate-financing check.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><h3>Same rules for everyone</h3><p>Advance function, eligibility, waterfall and fees live in code. Interasia's first US$100k cargo and a stranger's twentieth are underwritten identically. That is what makes it a protocol rather than a fund.</p></div></Reveal>
          </div>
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
          <Reveal><div className="eyebrow bad" style={{ color: 'var(--bad)' }}>Live demo</div>
            <h2 className="h2">Three frauds that cost the industry billions, rejected in one browser tab.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 40 }}>
            {[
              ['Hin Leong', 'Forged documents', 'Edit one character of a signed bill of lading. The hash changes, the EIP-712 signature no longer verifies, the document drops out of the advance function.', 'forge'],
              ['Agritrade', 'Double pledge', 'Two lenders request a lien on the same salted commitment. The second is rejected. It learns "already pledged" and nothing else.', 'lien'],
              ['Goldfinch', 'Self-reporting', 'The trader signs its own assay with its own key. The signer is not a registered inspector; the attestation is rejected before it reaches pricing.', 'self'],
            ].map(([a, b, c, s], i) => (
              <Reveal key={a} delay={(i + 1) as 1 | 2 | 3}>
                <Link to={`/desk?check=${s}`} className="card fraud-card">
                  <div className="lbl-mono" style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--bad)', letterSpacing: '.08em' }}>{a.toUpperCase()}</div>
                  <h3 style={{ marginTop: 8 }}>{b}</h3>
                  <p>{c}</p>
                  <span className="muted small" style={{ display: 'inline-block', marginTop: 14, color: 'var(--ok)' }}>Run it →</span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal delay={2}><p className="serif muted" style={{ marginTop: 30, fontSize: 22 }}>Closer: anyone in the room verifies the signatures on their own phone. Nobody is trusting us.</p></Reveal>
        </div>
        <style>{`.fraud-card{display:block;transition:transform .2s ease,border-color .2s ease}.fraud-card:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.25)}`}</style>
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
          <Reveal delay={2}><p className="lede" style={{ marginTop: 32 }}>
            Two legs, two kinds of law. On rail through China the consignment note proves carriage, not title, so the collateral is Interasia's registered HK charge plus the terminal's signed warehouse receipt. Once loaded at Tianjin, an electronic bill of lading issued on an MLETR platform is a document of title under the UK Electronic Trade Documents Act and Singapore's Electronic Transactions Act, and the cargo is financed at sea like any seaborne commodity. The bonded port is where all five signatures line up.
          </p></Reveal>
        </div>
      </section>

      {/* FRANKENCOIN */}
      <section className="section" style={{ background: 'linear-gradient(180deg, transparent, rgba(255,77,109,0.05), transparent)' }}>
        <div className="wrap">
          <Reveal><div className="eyebrow chf">Frankencoin</div>
            <h2 className="h2">Issued in Swiss francs. Subscribed in ZCHF.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>
              The unit of account for commodity trade finance in Geneva and Zug is the franc. Frankencoin puts the franc on-chain as an over-collateralised, oracle-free stablecoin with a governed savings rate. Every note on the protocol is a CHF ledger-based security under the Swiss DLT Act, subscribed and repaid in ZCHF, priced as a spread over the Frankencoin lead rate.
            </p></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(10px, 2vw, 24px)' }}><FrankencoinFlow /></div></Reveal>
          <Reveal delay={2}><div className="btn-row" style={{ marginTop: 24 }}>
            <Link to="/frankencoin" className="btn chf">Live ZCHF reads and the note calculator</Link>
            <a className="btn ghost" href="https://docs.frankencoin.com" target="_blank" rel="noreferrer">Frankencoin docs ↗</a>
          </div></Reveal>
        </div>
      </section>

      {/* ECONOMICS */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Unit economics</div>
            <h2 className="h2">The edge is underwriting for the price of five signatures.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '50ch' }}>Assumptions, not quotes, shown for a US$2m cargo at series scale. At US$100k the same structure runs at a loss and is meant to: the first issuance buys a published record, not a return. Real dwell times at Tianjin, assay pricing per lot and the Korean buyer's bank terms come from Interasia.</p>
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
              <thead><tr><th></th><th>MonetaGo</th><th>Komgo / Trakk</th><th>Centrifuge / Maple</th><th style={{ color: 'var(--ok)' }}>Cargo Credit</th></tr></thead>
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
      <section className="section" style={{ background: 'linear-gradient(180deg, transparent, rgba(61,220,151,0.06))' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <Reveal>
            <h2 className="h-display" style={{ fontSize: 'clamp(34px, 5.4vw, 64px)', maxWidth: '18ch', margin: '0 auto' }}>A trader's word can be forged. Five strangers' signatures <em>cannot.</em></h2>
            <p className="lede" style={{ margin: '24px auto 0', maxWidth: '52ch' }}>What we are asking for: an inspector, a terminal and a bank willing to sign from a registered key, and ZCHF subscribers for the first US$100,000 cargo.</p>
            <div className="btn-row" style={{ justifyContent: 'center', marginTop: 30 }}>
              <Link to="/investors" className="btn primary">First issuance</Link>
              <Link to="/desk" className="btn">Issue a cargo note</Link>
              <Link to="/docs" className="btn ghost">Read everything</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
