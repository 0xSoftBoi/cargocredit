import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Pipeline from '../graphics/Pipeline'
import AttestationGauge from '../graphics/AttestationGauge'
import CorridorMap from '../graphics/CorridorMap'
import Waterfall from '../graphics/Waterfall'
import StablecoinFlow from '../graphics/StablecoinFlow'
import Roadmap from '../graphics/Roadmap'
import Jurisdictions from '../graphics/Jurisdictions'
import { ArtGrid } from '../graphics/art'
import CorridorTimeline from '../viz/charts/CorridorTimeline'
import UnitEconomics from '../viz/charts/UnitEconomics'
import Diagram from '../components/Diagram'
import { DEAL } from '../deals'

export default function Protocol() {
  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap split" style={{ position: 'relative' }}>
          <div>
            <div className="eyebrow">The protocol</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>Signatures in. <em>Credit out.</em></h1>
            <p className="lede" style={{ marginTop: 22 }}>
              The trader registers a cargo. Inspectors, terminals, carriers and banks sign the documents they already issue. The protocol prices the advance from those signatures, issues a USD note to USDT and USDC holders, and repays it from the offtaker's letter of credit. Same function for every trader, every cargo, every corridor.
            </p>
            <div className="btn-row" style={{ marginTop: 26 }}>
              <Link to="/desk" className="btn primary">Open the issuance desk</Link>
              <Link to="/docs" className="btn">Read the documents</Link>
            </div>
          </div>
          <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)' }}><ArtGrid /></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Four parties, one function</div>
            <h2 className="h2">The trader registers. Attestors sign. The protocol prices, issues and repays.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(14px, 3vw, 32px)' }}><Diagram min={760}><Pipeline /></Diagram></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 24 }}>
            <Reveal delay={1}><div className="card"><h3>Attestations are signatures</h3><p>Each document is hashed and signed as EIP-712 typed data by the party that issued it, from a key registered to that role. A signature from the wrong role is rejected: the trader cannot attest to its own cargo.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>One cargo, one lien</h3><p>A registrar keeps salted commitments. A second lien request on a live commitment is rejected with "already pledged" and nothing else. Commitments are also registered into MonetaGo's duplicate-financing check.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><h3>Same rules for everyone</h3><p>Advance function, eligibility, waterfall and fees live in code. The first trader's US$100k cargo and a stranger's twentieth are underwritten identically. That is what makes it a protocol rather than a fund.</p></div></Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Underwriting</div>
            <h2 className="h2">Five attestations per cargo set the advance rate. Try removing one.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '60ch' }}>All five, in the Tianjin bonded zone or at sea under an eBL: advance up to 80%. Under a rail consignment note only: 40%. At the plant gate in Mongolia with no assay: nothing.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><AttestationGauge /></div></Reveal>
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
          <Reveal delay={2}><p className="lede" style={{ marginTop: 36 }}>
            Every on-chain credit protocol before this lent against a borrower's word: Goldfinch wound down on US$18m of defaults; Centrifuge's trade-finance pools defaulted while promising liquidity the assets could not support. Receivables are what Hin Leong forged. Liquidity promises are what broke Centrifuge. Both are design choices, not bad luck.
          </p></Reveal>
        </div>
        <style>{`.fraud-card{display:block;transition:transform .2s ease,border-color .2s ease}.fraud-card:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.3)}`}</style>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Legal spine</div>
            <h2 className="h2">Three jurisdictions, one note. Each does the job it is best at.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Hong Kong for the trader and the security. Switzerland for the note and the currency. Singapore for the lender, the documents and enforcement. Indicative; counsel in each place signs off before the first cargo.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><Jurisdictions /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">First corridor</div>
            <h2 className="h2">Mongolia to Korea: rail to Tianjin, bonded, then by sea under a bill of lading. Repaid the day the LC pays.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 8 }}><Diagram min={720}><CorridorMap /></Diagram></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 28 }}>
            <Reveal delay={1}><div className="stat"><div className="num">0%</div><div className="lbl">at the plant gate in Mongolia. Judicial-only enforcement, 18–36 months: attestation only, never relied on</div></div></Reveal>
            <Reveal delay={2}><div className="stat"><div className="num" style={{ color: 'var(--amber)' }}>≤ 80%</div><div className="lbl">in the Tianjin bonded zone under a warehouse receipt, and at sea once an English-law eBL is issued to the SPV's order</div></div></Reveal>
            <Reveal delay={3}><div className="stat"><div className="num" style={{ color: 'var(--coin)' }}>LC</div><div className="lbl">from the Korean offtaker, payable to the SPV. Collections paid out in USDT or USDC to repay the note</div></div></Reveal>
          </div>
          <Reveal delay={2}><div style={{ marginTop: 32 }}><CorridorTimeline /></div></Reveal>
          <Reveal delay={2}><p className="lede" style={{ marginTop: 32 }}>
            Two legs, two kinds of law. On rail through China the consignment note proves carriage, not title, so the collateral is the trader's registered HK charge plus the terminal's signed warehouse receipt. Once loaded at Tianjin, an electronic bill of lading issued on an MLETR platform is a document of title under the UK Electronic Trade Documents Act and Singapore's Electronic Transactions Act, and the cargo is financed at sea like any seaborne commodity.
          </p></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow coin">Money flow</div>
            <h2 className="h2">USDT or USDC in from noteholders. Dollars out to the trader. Dollars in from Korea. The same coin back at maturity.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(10px, 2vw, 24px)' }}><Diagram min={760}><StablecoinFlow /></Diagram></div></Reveal>
          <Reveal delay={2}><div className="btn-row" style={{ marginTop: 24 }}>
            <Link to="/stablecoins" className="btn coin">Live USDT and USDC reads and the note calculator</Link>
          </div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Unit economics</div>
            <h2 className="h2">The edge is underwriting for the price of five signatures.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '50ch' }}>Assumptions, not quotes, shown for a US$2m cargo at series scale and priced the way a trade-finance desk prices it: interest on what is drawn for the days it is out, one arrangement fee per cargo, costs for the borrower's account. At US$100k the same structure runs at a loss to the junior and is meant to: the first issuance buys a published record, not a return. <Link to="/docs/19-deal-structure" style={{ textDecoration: 'underline' }}>The structure, line by line</Link>.</p>
            <div className="card ink" style={{ marginTop: 24 }}>
              <h3>Protocol economics at scale</h3>
              <ul style={{ margin: '10px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 15, display: 'grid', gap: 6 }}>
                <li>Attestors paid per signed document, in USDC, out of the transaction costs the borrower bears</li>
                <li>Borrower pays 14% p.a. ACT/360 on drawn balances plus a 0.75% arrangement fee per cargo; all of it flows into the note's waterfall. From series two the Manager takes 0.5% of each LC value, paid after senior principal</li>
                <li>Senior coupon SOFR + 7%, ACT/360 to redemption · junior 20% minimum, posted by the trader or a sponsor</li>
                <li>Manager takes 15% of the junior residual and nothing from the senior. No protocol token. Fees, coupons and repayments are all in USD stablecoins</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}><div className="card" style={{ padding: 'clamp(14px, 3vw, 28px)' }}><Diagram min={620}><Waterfall /></Diagram></div></Reveal>
        </div>
        <div className="wrap" style={{ marginTop: 28 }}>
          <Reveal><UnitEconomics /></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Competition, and a correction</div>
            <h2 className="h2">Document registries exist. Nothing issues against a cargo.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>MonetaGo runs Singapore's Trade Finance Registry and a duplicate-financing check over SWIFT. Komgo has 200-plus banks and traders. We register our commitments into MonetaGo and treat Komgo as a sales channel. What neither does is bind signed documents to one lien, one note and one repayment, for a trader a bank will not touch.</p></Reveal>
          <Reveal delay={1}><div className="table-wrap" style={{ marginTop: 32 }}>
            <table className="table stack">
              <thead><tr><th></th><th>MonetaGo</th><th>Komgo / Trakk</th><th>Centrifuge / Maple</th><th style={{ color: 'var(--lime)' }}>Cargo Credit</th></tr></thead>
              <tbody>
                {[
                  ['Not financed twice', 'yes', 'partial', 'no', 'yes, salted commitment'],
                  ['Documents signed by issuer', 'hash only', 'tracing', 'no', 'yes, EIP-712 by role'],
                  ['Per-cargo note', 'no', 'no', 'pooled', 'yes, one cargo one note'],
                  ['Advance set without borrower credit', 'n/a', 'n/a', 'no', 'yes'],
                  ['Currency', 'n/a', 'n/a', 'USD stablecoins', 'USD · USDT / USDC'],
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
            <h2 className="h2">One cargo. Then a series. Then anyone.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '48ch' }}>Counsel in three jurisdictions before a dollar is lent. The first issuance is deliberately small: {DEAL.trade.tonnes} t of biofuel feedstock under a US${DEAL.contractUsd.toLocaleString('en-CH')} LC, one trader, one corridor, every signature and every payment published. The protocol opens only on that record.</p>
            <div className="card" style={{ marginTop: 24 }}>
              <h3>Kill criteria, said now</h3>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 14.5, display: 'grid', gap: 6 }}>
                <li>Counsel cannot define an origin evidence standard the attestors can meet → stop.</li>
                <li>Attestor fees per cargo cannot get under US$5k at series scale → sell the attestation feed only.</li>
                <li>No inspector, terminal or bank will sign from a registered key → the market does not want proof; stop before raising.</li>
                <li>Stablecoin holders will not subscribe even at SOFR + 7% on a secured, LC-backed note → the market doesn't want the product; stop before series two.</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}><div id="roadmap"><Roadmap /></div></Reveal>
        </div>
      </section>
    </main>
  )
}
