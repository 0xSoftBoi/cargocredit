import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Pipeline from '../graphics/Pipeline'
import AttestationGauge from '../graphics/AttestationGauge'
import CorridorChart from '../graphics/engraved/CorridorChart'
import Waterfall from '../graphics/Waterfall'
import FrankencoinFlow from '../graphics/FrankencoinFlow'
import Roadmap from '../graphics/Roadmap'
import Jurisdictions from '../graphics/Jurisdictions'
import { PlateDocuments } from '../graphics/engraved/vignettes'
import CorridorTimeline from '../viz/charts/CorridorTimeline'
import UnitEconomics from '../viz/charts/UnitEconomics'
import { DEAL } from '../deals'

export default function Protocol() {
  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap split" style={{ position: 'relative' }}>
          <div>
            <div className="eyebrow">The protocol</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>From signature to <em>drawdown.</em></h1>
            <p className="lede" style={{ marginTop: 22 }}>
              The borrower registers a cargo. The inspection company, the terminal, the carrier and the issuing bank execute the documents they already produce. The protocol derives the advance rate from those signatures, issues a CHF note to ZCHF holders and redeems it out of the offtaker's letter of credit. The same function applies to every borrower, every cargo and every corridor.
            </p>
            <div className="btn-row" style={{ marginTop: 26 }}>
              <Link to="/desk" className="btn primary">Open the issuance desk</Link>
              <Link to="/docs" className="btn">The document set</Link>
            </div>
          </div>
          <div style={{ overflow: 'hidden', border: '1px solid var(--line)' }}><PlateDocuments /></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Four parties, one function</div>
            <h2 className="h2">The borrower registers. Attestors execute. The protocol prices, issues and redeems.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(14px, 3vw, 32px)' }}><Pipeline /></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 24 }}>
            <Reveal delay={1}><div className="card"><h3>Attestations are signatures</h3><p>Each document is hashed and executed as EIP-712 typed data by its issuer, from a key registered to that role. A signature from a party not registered to the role is rejected: the borrower cannot attest to its own cargo.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>One cargo, one lien</h3><p>The registrar holds salted commitments only. A second lien request against a live commitment is declined as already pledged, and nothing further is disclosed. Commitments are also registered into MonetaGo's duplicate-financing check.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><h3>No discretion in the terms</h3><p>The advance function, the eligibility criteria, the waterfall and the fees are expressed in code. The first borrower's US$100k cargo and a later borrower's twentieth are underwritten identically. That is the distinction between a protocol and a fund.</p></div></Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Underwriting</div>
            <h2 className="h2">Five attestations per cargo determine the advance rate. Withdraw one.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '62ch' }}>With all five obtained, in the Tianjin bonded zone or afloat under an electronic bill of lading, the advance is up to 80% of contract value. Under a rail consignment note alone, 40%. At the plant gate in Mongolia without an assay, nil.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><AttestationGauge /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad">Three checks</div>
            <h2 className="h2">Three failure modes that have cost the market billions, declined in the browser.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 40 }}>
            {[
              ['Hin Leong', 'Forged documents', 'Amend one character of an executed bill of lading. The hash changes, the EIP-712 signature ceases to verify, and the document drops out of the advance function.', 'forge'],
              ['Agritrade', 'Double pledge', 'Two lenders request a lien against the same salted commitment. The second is declined as already pledged, and learns nothing further.', 'lien'],
              ['Goldfinch', 'Self-reporting', 'The borrower executes its own assay with its own key. The signatory is not a registered inspector, so the attestation is rejected before it reaches pricing.', 'self'],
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
            Every on-chain credit protocol to date has lent against the borrower's own representations. Goldfinch wound down on US$18m of defaults; Centrifuge's trade-finance pools defaulted while offering liquidity the underlying assets could not support. Receivables are what Hin Leong forged; the liquidity promise is what broke Centrifuge. Both were design decisions rather than misfortune.
          </p></Reveal>
        </div>
        <style>{`.fraud-card{display:block;transition:transform .2s ease,border-color .2s ease}.fraud-card:hover{transform:translateY(-3px);border-color:var(--line-2)}`}</style>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Legal spine</div>
            <h2 className="h2">Three jurisdictions, one instrument, each selected for what it does best.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Hong Kong for the borrower and the security package. Switzerland for the form of the note and the currency. Singapore for the lender of record, the documents and enforcement. Indicative: counsel in each jurisdiction opines before the first cargo is financed.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><Jurisdictions /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">First corridor</div>
            <h2 className="h2">Mongolia to Korea: rail to Tianjin, bonded, then afloat under a bill of lading. Redeemed on payment of the letter of credit.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36, border: '1px solid var(--line)', background: 'var(--field)' }}><CorridorChart /></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 28 }}>
            <Reveal delay={1}><div className="stat"><div className="num">0%</div><div className="lbl">at the plant gate in Mongolia. Judicial-only enforcement, 18–36 months: attestation only, never relied on</div></div></Reveal>
            <Reveal delay={2}><div className="stat"><div className="num" style={{ color: 'var(--amber)' }}>≤ 80%</div><div className="lbl">in the Tianjin bonded zone under a warehouse receipt, and at sea once an English-law eBL is issued to the SPV's order</div></div></Reveal>
            <Reveal delay={3}><div className="stat"><div className="num" style={{ color: 'var(--chf)' }}>LC</div><div className="lbl">from the Korean offtaker, payable to the SPV. Collections converted to ZCHF to repay the note</div></div></Reveal>
          </div>
          <Reveal delay={2}><div style={{ marginTop: 32 }}><CorridorTimeline /></div></Reveal>
          <Reveal delay={2}><p className="lede" style={{ marginTop: 32 }}>
            Two legs, two bodies of law. On rail through China the consignment note evidences carriage rather than title, so the collateral is the borrower's registered Hong Kong charge together with the terminal's executed warehouse receipt. Once loaded at Tianjin, an electronic bill of lading issued on an MLETR-compliant platform is a document of title under the UK Electronic Trade Documents Act and Singapore's Electronic Transactions Act, and the cargo is financed afloat like any seaborne commodity.
          </p></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow chf">Money flow</div>
            <h2 className="h2">ZCHF in from noteholders. Dollars out to the borrower. Collections in from Korea. ZCHF back at maturity.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 36, padding: 'clamp(10px, 2vw, 24px)' }}><FrankencoinFlow /></div></Reveal>
          <Reveal delay={2}><div className="btn-row" style={{ marginTop: 24 }}>
            <Link to="/frankencoin" className="btn chf">Live ZCHF reads and the note calculator</Link>
          </div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Unit economics</div>
            <h2 className="h2">The margin is underwriting at the cost of five signatures.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '50ch' }}>Assumptions rather than quotations, shown for a US$2m cargo at series scale and priced as a trade-finance desk would price it: interest on drawn balances for the days outstanding, one arrangement fee per cargo, transaction costs for the borrower's account. At US$100k the same structure runs at a loss to the junior, by design: the first issuance is intended to establish a published record, not a return. <Link to="/docs/19-deal-structure" style={{ textDecoration: 'underline' }}>The structure, line by line</Link>.</p>
            <div className="card ink" style={{ marginTop: 24 }}>
              <h3>Protocol economics at scale</h3>
              <ul style={{ margin: '10px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 15, display: 'grid', gap: 6 }}>
                <li>Attestors paid per signed document, in ZCHF, out of the transaction costs the borrower bears</li>
                <li>The borrower pays 14% p.a. ACT/360 on drawn balances plus a 0.75% arrangement fee per cargo, all of which flows into the note's waterfall</li>
                <li>Senior coupon lead rate + 9.5%, ACT/365 to redemption · junior 20% minimum, posted by the trader or a sponsor</li>
                <li>The manager takes 15% of the junior residual and nothing from the senior. No protocol token. Fees, coupons and redemptions are settled in ZCHF</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}><div className="card" style={{ padding: 'clamp(14px, 3vw, 28px)' }}><Waterfall /></div></Reveal>
        </div>
        <div className="wrap" style={{ marginTop: 28 }}>
          <Reveal><UnitEconomics /></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Competition, and a correction</div>
            <h2 className="h2">Document registries exist. Nothing issues against a cargo.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>MonetaGo operates Singapore's Trade Finance Registry and a duplicate-financing check over SWIFT. Komgo has more than 200 bank and trader members. We register our commitments into MonetaGo and treat Komgo as a distribution channel. Neither binds executed documents to a single lien, a single note and a single source of repayment for a borrower the banks will not take.</p></Reveal>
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
          <Reveal delay={2}><p className="muted" style={{ marginTop: 20, maxWidth: '64ch' }}><b style={{ color: 'var(--ink)' }}>The defensible asset is not the registry.</b> It is the attestation record: executed cargo-level evidence bound to liens and loan outcomes, accumulating across borrowers and corridors. No one holds loss data attributable to the party that signed.</p></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Sequence</div>
            <h2 className="h2">One cargo, then a series, then open issuance.</h2>
            <p className="muted" style={{ marginTop: 16, maxWidth: '48ch' }}>Counsel in three jurisdictions opines before a franc is advanced. The first issuance is deliberately small: {DEAL.trade.tonnes} t of biofuel feedstock under a US${DEAL.contractUsd.toLocaleString('en-CH')} letter of credit, one borrower, one corridor, every signature and every payment published. The protocol opens only on that record.</p>
            <div className="card" style={{ marginTop: 24 }}>
              <h3>Kill criteria, stated in advance</h3>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 14.5, display: 'grid', gap: 6 }}>
                <li>Counsel cannot specify an origin evidence standard the attestors are able to meet: discontinue.</li>
                <li>Attestor fees per cargo cannot be brought below US$5k at series scale: license the attestation feed only.</li>
                <li>No inspection company, terminal or bank will execute from a registered key: the market does not want proof, and we stop before raising.</li>
                <li>ZCHF holders will not subscribe even at a spread over the lead rate: issue in USD stablecoins instead, on the same protocol.</li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={1}><div id="roadmap"><Roadmap /></div></Reveal>
        </div>
      </section>
    </main>
  )
}
