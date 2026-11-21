import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Ticker from '../components/Ticker'
import AttestationGauge from '../graphics/AttestationGauge'
import Jurisdictions from '../graphics/Jurisdictions'
import { PlateDocuments, PlateTerminal, PlateVessel } from '../graphics/engraved/vignettes'
import CargoJourney from '../graphics/journey/CargoJourney'
import JourneyDivider from '../graphics/journey/JourneyDivider'
import Tombstone from '../components/Tombstone'
import { BASE, deal } from '../lib/note'
import { useLeadRate } from '../lib/useLeadRate'
import TrackRecord from '../components/TrackRecord'
import Disclaimer from '../components/Disclaimer'
import { DEAL, P } from '../deals'

/**
 * The four figures that decide whether a reader keeps reading, set as ruled fields with the date they were struck.
 * The coupon tracks the live lead rate, so the row is read from the same model as the certificate, never typed in.
 */
function HeroFigures() {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const figures: [string, string, string][] = [
    ['Coupon', `${m.coupon.toFixed(2)}%`, 'p.a., senior'],
    ['Advance', `≤ ${BASE.advanceCap}%`, 'of contract value'],
    ['Tenor', `${m.redeemDay} d`, `${m.legalFinal} d legal final`],
    ['Cover', `${m.collateralCover.toFixed(2)}×`, 'cargo to senior'],
  ]
  return (
    <dl className="hero-figs">
      {figures.map(([k, v, note]) => (
        <div key={k}><dt>{k}</dt><dd>{v}</dd><span>{note}</span></div>
      ))}
    </dl>
  )
}

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="section hero" style={{ paddingTop: 'clamp(40px, 6vw, 72px)', paddingBottom: 0, overflow: 'hidden' }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <div className="split hero-split">
            <div>
              <div className="eyebrow">01 · Transactional trade finance · Swiss francs</div>
              <h1 className="h-display">Credit secured on the <em>cargo.</em></h1>
              <p className="lede" style={{ marginTop: 24 }}>
                Senior secured, self-liquidating notes denominated in Swiss francs and subscribed in ZCHF, each secured on one identified cargo. The advance rate is derived from attestations executed by the inspection company, the terminal, the carrier and the issuing bank. The borrower's balance sheet does not enter the calculation, and there is no redemption window before maturity.
              </p>
              <div className="btn-row" style={{ marginTop: 28 }}>
                <Link to="/desk" className="btn primary">Issue a cargo note</Link>
                <Link to={DEAL.contactHref} className="btn">{DEAL.contactLabel}</Link>
              </div>
              {/* The terms of the first issuance, ruled as fields. They belong above the fold, and they square the
                  column against the certificate, which is the taller of the two by some 200px. */}
              <HeroFigures />
            </div>
            <Reveal delay={1}><div className="hero-tomb"><Tombstone compact /></div></Reveal>
          </div>
        </div>
        {/* the journey: full-bleed, the container goes from the renderer's gate to Busan while the stamps land */}
        <div className="hero-journey" style={{ marginTop: 'clamp(22px, 3vw, 40px)' }}>
          <CargoJourney drive="loop" />
          <div className="wrap hero-journey-cap">
            <span className="hero-want">
              <span className="mono">Access</span>
              <Link to="/desk" className="btn sm">Issue</Link>
              <Link to="/desk#attest" className="btn sm">Attest</Link>
              <Link to="/investors" className="btn sm">Subscribe</Link>
              <Link to="/protocol" className="btn sm">Protocol</Link>
            </span>
            <Link to="/brand" className="mono hero-change">Ulaanbaatar → Zamyn-Üüd → Tianjin → Busan · house style →</Link>
          </div>
        </div>
      </section>

      <Ticker />

      {/* LATEST */}
      <section className="section tight">
        <div className="wrap">
          <div className="latest">
            <Link to="/investors"><span className="tag">First issuance · Cargo Note 001</span><b>{DEAL.trade.tonnes} t of biofuel feedstock at US${DEAL.trade.salePerT.toLocaleString('en-CH')}/t, {P.producer.where} to {P.offtaker.where} under a US${DEAL.contractUsd.toLocaleString('en-CH')} LC, funded by a CHF {DEAL.terms.noteChf.toLocaleString('en-CH')} note subscribed in ZCHF</b><span className="muted small">Read the indicative terms →</span></Link>
            <Link to="/frankencoin"><span className="tag">Frankencoin · live</span><b>ZCHF supply, equity, reserve and the savings lead rate, read from mainnet on every load</b><span className="muted small">See the live reads →</span></Link>
            <Link to="/desk?check=forge"><span className="tag">Protocol · demo</span><b>Forge one character of a bill of lading and watch the EIP-712 signature fail in your browser</b><span className="muted small">Run the check →</span></Link>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" style={{ paddingTop: 'clamp(40px, 6vw, 80px)' }}>
        <div className="wrap">
          <Reveal>
            <h2 className="h2" style={{ maxWidth: '20ch' }}>Underwritten to the documents, not the <em>obligor</em></h2>
            <p className="lede" style={{ marginTop: 16 }}>Each facility is secured on the documents a cargo already generates and bound to a single lien, a single note and a single source of repayment. It extends credit to traders the correspondent banks have exited, without requiring the lender to underwrite the borrower's book or the borrower to disclose it.</p>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature" style={{ marginTop: 40 }}>
              <div className="art"><PlateDocuments /></div>
              <div>
                <h3>Evidence executed by the party that issued it</h3>
                <p>Each document is hashed and executed as EIP-712 typed data by its issuer: the inspection company, the tank terminal, the ocean carrier, the issuing bank. A signature from a party not registered to that role is rejected before it reaches the pricing function. The borrower attests to nothing concerning its own cargo.</p>
                <div className="btn-row" style={{ marginTop: 20 }}><Link to="/desk" className="btn sm">Execute five documents</Link></div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature rev">
              <div className="art"><PlateTerminal /></div>
              <div>
                <h3>One cargo, one lien, one note</h3>
                <p>A salted commitment is registered on-chain; the cargo particulars are not. A second lien request against a live commitment is declined as already pledged, and the enquiring lender learns nothing further. Each note is closed-end and term-matched to its cargo, so there is no redemption window to gate.</p>
                <div className="btn-row" style={{ marginTop: 20 }}><Link to="/desk#lien" className="btn sm">Try the double pledge</Link></div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature">
              <div className="art"><PlateVessel /></div>
              <div>
                <h3>Denominated in francs, subscribed in ZCHF</h3>
                <p>Each note is a Swiss ledger-based security denominated in CHF and subscribed, serviced and redeemed in ZCHF at a spread over the Frankencoin lead rate. Dollars are advanced to the borrower against the cargo; the Korean offtaker's letter of credit pays the issuer; francs are returned at maturity.</p>
                <div className="btn-row" style={{ marginTop: 20 }}><Link to="/frankencoin" className="btn sm chf">Size a note</Link></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ACTIONS */}
      <section className="section">
        <div className="wrap">
          <Reveal><h2 className="h2">One advance function, applied without <em>discretion</em></h2>
            <p className="lede" style={{ marginTop: 14 }}>The first borrower's US$100,000 cargo and a later borrower's twentieth are underwritten by the same function on the same terms. That is the distinction between a protocol and a fund.</p></Reveal>
          <div className="actions" style={{ marginTop: 40 }}>
            {[
              ['issue', 'Issue', 'Register a cargo, procure five executed attestations and issue a CHF note to verified ZCHF holders. Advance up to 80% of assay-adjusted contract value, determined by the signatures obtained and the location of the goods.', '/desk', 'Open the issuance desk'],
              ['attest', 'Attest', 'Inspection companies, terminals, carriers and issuing banks execute the documents they already produce from a registered key, and are remunerated per signature in ZCHF. No integration beyond a wallet.', '/desk#attest', 'The attestor registry'],
              ['invest', 'Invest', 'Professional and accredited investors subscribe in ZCHF at par, earn a spread over the Frankencoin lead rate and are repaid out of the offtaker\'s letter of credit. Closed-end, privately placed and illiquid, disclosed before the coupon is quoted.', '/investors', 'Investor access'],
            ].map(([k, t, d, to, cta]) => (
              <Reveal key={k} delay={1}><Link to={to} className="action"><span className="k">{k}</span><div><h3>{t}</h3><p style={{ marginTop: 10 }}>{d}</p></div><span className="btn sm noarrow" style={{ justifySelf: 'start' }}>{cta} →</span></Link></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* OFFERINGS */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">04 · Offerings</div>
            <h2 className="h2">One note now. A series next. Then anyone's cargo.</h2></Reveal>
          <div className="offers" style={{ marginTop: 36 }}>
            {[
              { k: 'CN-001', t: 'Cargo Note 001', s: 'Single-cargo senior secured note · CHF', o: 'Seeks to return principal and a coupon of lead rate + 9.50% out of one biofuel-feedstock cargo, Mongolia to Korea, redeemed on payment of the offtaker\'s letter of credit.', f: [['Size', 'CHF 64,000'], ['Term', '40 d expected · 90 d final'], ['Junior', '20% · founder'], ['Status', 'Pre-launch']], to: '/investors', cta: 'For investors', st: 'amber' },
              { k: 'Series 1', t: 'Cargo Notes 002–005', s: 'Programme of single-cargo notes · CHF', o: 'Seeks to repeat the first note three to four times on the same corridor with the same attestors, raising CHF 2–3m in ZCHF against successive cargoes of the same borrower.', f: [['Size', 'CHF 2–3m'], ['Term', '90-day series · cargo-matched'], ['Junior', '≥ 20% · sponsor'], ['Status', 'After CN-001 repays']], to: '/protocol#roadmap', cta: 'Roadmap', st: '' },
              { k: 'Protocol', t: 'Open issuance', s: 'Any KYC-verified trader · any registered attestor', o: 'Seeks to admit any KYC-verified borrower to register a cargo, procure executed attestations and issue under the same advance function and waterfall, once the venue is licensed.', f: [['Size', 'Per cargo'], ['Term', 'Cargo-matched'], ['Junior', '≥ 20% · issuer'], ['Status', 'Licence-gated']], to: '/desk', cta: 'For traders', st: 'chf' },
            ].map((c) => (
              <Reveal key={c.k} delay={1}><Link to={c.to} className="offer">
                <div className="offer-top"><span className="k">{c.k}</span><span className={'pill ' + c.st}><span className="dot" />{c.f[3][1]}</span></div>
                <h3>{c.t}</h3>
                <div className="offer-s">{c.s}</div>
                <p>{c.o}</p>
                <dl>{c.f.slice(0, 3).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
                <span className="btn sm noarrow" style={{ justifySelf: 'start' }}>{c.cta} →</span>
              </Link></Reveal>
            ))}
          </div>
        </div>
      </section>

      <JourneyDivider mode="both" />

      {/* TRACK RECORD */}
      <section className="section tight" style={{ borderTop: 0 }}>
        <div className="wrap"><Reveal><TrackRecord /></Reveal></div>
      </section>

      {/* TRY IT */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">06 · Underwriting</div>
            <h2 className="h2">The advance rate is a function of five signatures. <em>Withdraw one.</em></h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '62ch' }}>The borrower's credit standing appears nowhere in this function. With all five obtained, in the Tianjin bonded zone or afloat under an electronic bill of lading, the advance is up to 80% of contract value. Under a rail consignment note alone, 40%. At the plant gate in Mongolia without an assay, nil.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><AttestationGauge /></div></Reveal>
        </div>
      </section>

      {/* LAW */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">07 · Legal spine</div>
            <h2 className="h2">Three jurisdictions, one instrument, each selected for what it does best.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Hong Kong for the borrower and the security package. Switzerland for the form of the note and the currency. Singapore for the lender of record, the documents and enforcement. Indicative: counsel in each jurisdiction opines before the first cargo is financed.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 36 }}><Jurisdictions /></div></Reveal>
          <Reveal delay={2}><div className="btn-row" style={{ marginTop: 28 }}>
            <Link to="/legal" className="btn">The legal framework</Link>
            <Link to="/protocol" className="btn ghost">Corridor, economics and sequence</Link>
          </div></Reveal>
        </div>
      </section>

      {/* GOVERNANCE */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">08 · Structure and governance</div>
            <h2 className="h2">Who does what, and under which law.</h2></Reveal>
          <Reveal delay={1}><div className="table-wrap" style={{ marginTop: 32 }}>
            <table className="table">
              <thead><tr><th>Role</th><th>Party</th><th>Jurisdiction · law</th><th>Status</th></tr></thead>
              <tbody>
                {[
                  ['Issuer and lender of record', `${P.issuer.name}`, 'Singapore · SFA, facility under Singapore law', 'Incorporation in progress'],
                  ['Borrower', `${P.trader.name}: ${P.trader.note}`, 'Hong Kong · charge under Cap. 622', 'Anchor borrower, series 001'],
                  ['Form of the note', 'Ledger-based security, ERC-3643', 'Switzerland · CO art. 973d, FinSA art. 36', 'Counsel to confirm'],
                  ['Inspection and assay', `${P.inspector.name}: ${P.inspector.note}`, 'PRC bonded zone · signed survey report', 'To be appointed'],
                  ['Title and location', 'Bonded terminal · ocean carrier (MLETR eBL)', 'PRC · UK ETDA / SG ETA', 'To be appointed'],
                  ['Payment instrument', `${P.bank.name}`, 'Korea · UCP 600', 'Per cargo'],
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
                <h2 className="h2" style={{ maxWidth: '22ch' }}>Enquiries to the <em>desk.</em></h2>
                <p className="lede" style={{ marginTop: 16 }}>We can advise on:</p>
                <ul style={{ margin: '14px 0 0', paddingLeft: 18, color: 'var(--ink-2)', display: 'grid', gap: 8 }}>
                  <li>Registering a cargo and procuring attestations</li>
                  <li>Executing as an inspection company, terminal, carrier or issuing bank</li>
                  <li>Access to {DEAL.name} as a professional investor</li>
                  <li>Introducing a corridor</li>
                </ul>
              </div>
              <div className="btn-row cta-btns">
                <Link className="btn primary" to={DEAL.contactHref}>{DEAL.contactLabel}</Link>
                <Link to="/docs" className="btn">The document set</Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><Disclaimer /></div></Reveal>
        </div>
        <style>{`
          .offers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
          .offer{display:grid;grid-template-rows:auto auto auto 1fr auto auto;gap:12px;padding:26px;border-radius:var(--radius);border:1px solid var(--line);background:var(--bg-2);transition:border-color .2s ease,transform .2s ease}
          .offer:hover{border-color:rgba(227,199,124,.6);transform:translateY(-3px)}
          .offer-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
          .offer .k{font-family:var(--mono);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--lime)}
          .offer h3{font-family:var(--display);font-size:28px;font-weight:400}
          .offer-s{font-size:13px;color:var(--muted);margin-top:-6px}
          .offer p{color:var(--muted);font-size:14.5px}
          .offer dl{margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding-top:14px;border-top:1px solid var(--line)}
          .offer dt{font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint)}
          .offer dd{margin:3px 0 0;font-size:13.5px;color:var(--ink-2);font-variant-numeric:tabular-nums}
          @media(max-width:900px){.offers{grid-template-columns:1fr}}
          /* The two columns are a ruled row of a form: the eyebrow and the certificate's top edge start on the same
             line. Hanging them from the bottom instead left a hand's width of dead paper above the headline, because
             the certificate is the taller column by some 200px. */
          .hero-split{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);align-items:start}
          .hero-tomb{justify-self:end;width:min(440px,100%)}
          .hero-figs{margin:clamp(34px,4vw,52px) 0 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border-top:1px solid var(--rule)}
          .hero-figs>div{padding:14px 16px 0 0}
          .hero-figs>div+div{padding-left:18px;border-left:1px solid var(--line)}
          .hero-figs dt{font-family:var(--mono);font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--pencil)}
          .hero-figs dd{margin:7px 0 0;font-family:var(--display);font-weight:420;font-stretch:99%;letter-spacing:-.015em;font-size:clamp(20px,2.2vw,27px);line-height:1;color:var(--ink);font-variant-numeric:tabular-nums}
          .hero-figs span{display:block;margin-top:6px;font-family:var(--mono);font-size:9.5px;letter-spacing:.1em;color:var(--faint)}
          @media(max-width:600px){.hero-figs{grid-template-columns:repeat(2,minmax(0,1fr))}.hero-figs>div:nth-child(3){border-left:0;padding-left:0}.hero-figs>div:nth-child(n+3){border-top:1px solid var(--line);margin-top:14px}}
          .hero-journey{position:relative;border-top:1px solid var(--rule);background:var(--art-bg)}
          .hero-journey .jy{height:clamp(210px,23vw,350px)}
          .hero-journey-cap{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-block:12px;border-top:1px solid var(--rule)}
          .hero-want{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
          .hero-want .mono{font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--pencil);margin-right:6px}
          .hero-change{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--pencil)}
          .hero-change:hover{color:var(--ink)}
          @media(max-width:960px){.hero-tomb{justify-self:stretch;width:auto;margin-top:8px}}
          .cta-card{padding:clamp(28px,5vw,64px);display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:32px;align-items:center}
          .cta-btns{justify-content:flex-end}
          @media(max-width:960px){.hero-split{grid-template-columns:1fr}.cta-card{grid-template-columns:1fr}.cta-btns{justify-content:flex-start}}
        `}</style>
      </section>
    </main>
  )
}
