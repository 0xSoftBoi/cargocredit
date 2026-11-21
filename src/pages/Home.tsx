import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import AttestationGauge from '../graphics/AttestationGauge'
import { PlateDocuments, PlateTerminal, PlateVessel } from '../graphics/engraved/vignettes'
import CargoJourney from '../graphics/journey/CargoJourney'
import Payoff, { type PayoffKind } from '../graphics/Payoff'
import Tombstone from '../components/Tombstone'
import TrackRecord from '../components/TrackRecord'
import NoteTiles from '../components/NoteTiles'
import CashLedger from '../components/CashLedger'
import { BASE, deal } from '../lib/note'
import { useLeadRate } from '../lib/useLeadRate'
import { DEAL, P } from '../deals'

/**
 * The overview, laid out in the grammar of a regulated venue's front page: one headline, one panel, an index of what
 * the venue does, then a section per product, each opening with its name on the left and its one action on the right,
 * and a closing band. The product is the illustration — the notes as instrument tiles, the certificate, the cash-flow
 * ledger, the advance instrument — and the engraving carries the rest.
 */

const INDEX: { k: string; t: string; d: string; to: string }[] = [
  { k: 'Issue', t: 'Issuance', d: 'Register a cargo and issue a franc note against it', to: '/desk' },
  { k: 'Attest', t: 'Attestation', d: 'Inspector, terminal, carrier and bank sign from registered keys', to: '/desk#attest' },
  { k: 'Invest', t: 'Notes', d: 'Senior secured, in CHF, subscribed and repaid in ZCHF', to: '/investors' },
  { k: 'Verify', t: 'Registry', d: 'One lien per cargo, held as a salted commitment', to: '/desk#lien' },
  { k: 'Read', t: 'Live data', d: 'ZCHF supply, equity and the lead rate, from mainnet', to: '/frankencoin' },
]

export default function Home() {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const tranches: { kind: PayoffKind; t: string; d: string; tags: string[] }[] = [
    { kind: 'senior', t: 'Senior note', d: `Paid after expenses and before anyone else, at the Frankencoin lead rate plus ${BASE.spread.toFixed(2)}%. Capped at par and coupon.`, tags: [`CHF ${Math.round(m.senior).toLocaleString('en-CH')}`, 'ACT/365', 'ZCHF at par'] },
    { kind: 'junior', t: 'Junior · first loss', d: `${BASE.juniorPct}% of the note, posted by ${P.founder.name}. Takes the first loss, and ${100 - Math.round(DEAL.terms.carry * 100)}% of any residual once the senior is whole.`, tags: [`CHF ${Math.round(m.junior).toLocaleString('en-CH')}`, 'Subordinated', 'Residual'] },
    { kind: 'forward', t: 'Currency forward', d: `The dollar repayment is sold forward for francs at close, at ${m.forward.toFixed(4)} against spot ${BASE.usdchf0}. Its cost is a stated line, not a spread.`, tags: ['USD → CHF', 'At close', `CHF ${Math.round(m.hedgeCost).toLocaleString('en-CH')}`] },
  ]

  return (
    <main className="home">
      {/* ---- the headline, then the panel ---- */}
      <section className="hero-a">
        <div className="wrap">
          <div className="hero-a-top">
            <h1 className="h-display">Credit secured<br />on the cargo.</h1>
            <p className="hero-a-lede">Senior secured notes in Swiss francs, each secured on one identified cargo and priced off documents executed by the inspector, the terminal, the carrier and the issuing bank. The borrower's balance sheet does not enter the calculation.</p>
          </div>
          <div className="mid-panel on-midnight">
            <div className="mid-copy">
              <h2 className="mid-h">One cargo. One lien.<br />One note.</h2>
              <ul className="mid-verbs">
                <li><Link to="/desk">Issue</Link> a franc note against one identified cargo.</li>
                <li><Link to="/desk#attest">Attest</Link> the documents you already produce.</li>
                <li><Link to="/investors">Subscribe</Link> in ZCHF, repaid by the letter of credit.</li>
              </ul>
              <Link to="/desk" className="btn light">Issue a note</Link>
            </div>
            <div className="mid-scene"><CargoJourney drive="loop" /></div>
          </div>
        </div>
      </section>

      {/* ---- the index ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">The protocol</h2><Link to="/protocol" className="sec-act">How it works</Link></div>
          <div className="ix-grid">
            {INDEX.map((i) => (
              <Link key={i.t} to={i.to} className="ix"><span className="ix-k">{i.k}</span><span className="ix-t">{i.t}</span><span className="ix-d">{i.d}</span></Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---- notes ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Notes</h2><Link to="/specs" className="sec-act">Note specs</Link></div>
          <h3 className="sec-statement">Senior secured notes in Swiss francs, each on one identified cargo and repaid by its letter of credit.</h3>
          <Reveal><NoteTiles leadRate={leadRate} /></Reveal>
          <div className="notes-detail">
            <Reveal><Tombstone /></Reveal>
            <Reveal delay={1}><CashLedger leadRate={leadRate} /></Reveal>
          </div>
          <div className="sec-more"><Link to="/investors" className="sec-act">Investor terms</Link></div>
        </div>
      </section>

      {/* ---- underwriting ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Underwriting</h2><Link to="/protocol" className="sec-act">How the advance is set</Link></div>
          <h3 className="sec-statement">The advance is a function of five signatures, and the borrower's credit appears nowhere in it. Withdraw one.</h3>
          <Reveal><AttestationGauge /></Reveal>
        </div>
      </section>

      {/* ---- evidence ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">The evidence</h2><Link to="/desk" className="sec-act">Execute five documents</Link></div>
          <div className="ev-grid">
            {[
              { t: 'Executed by the party that issued it.', d: 'Each document is hashed and signed as typed data by its issuer. A signature from a key not registered to that role is rejected before it reaches the pricing function.', art: <PlateDocuments /> },
              { t: 'Held in bond, to the issuer’s order.', d: 'A salted commitment is registered on-chain; the particulars are not. A second lien against a live commitment is declined, and the enquiring lender learns nothing more.', art: <PlateTerminal /> },
              { t: 'Afloat, under an electronic bill of lading.', d: 'Title passes on an MLETR platform to the issuer’s order. The offtaker’s bank pays the issuer, never the borrower, and the note redeems from that payment.', art: <PlateVessel /> },
            ].map((e, i) => (
              <Reveal key={i} delay={(i + 1) as 1 | 2 | 3}><div className="ev">
                <h3>{e.t}</h3>
                <p>{e.d}</p>
                <div className="ev-art">{e.art}</div>
              </div></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- structure ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Structure</h2><Link to="/investors" className="sec-act">The waterfall</Link></div>
          <h3 className="sec-statement">Expenses, the senior, the junior, then the residual, paid in that order out of one letter of credit.</h3>
          <div className="tr-grid">
            {tranches.map((t) => (
              <div key={t.kind} className="tr">
                <Payoff kind={t.kind} />
                <h4>{t.t}</h4>
                <p>{t.d}</p>
                <ul>{t.tags.map((g) => <li key={g}>{g}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- governance ---- */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Structure and governance</h2><Link to="/legal" className="sec-act">The legal framework</Link></div>
          <h3 className="sec-statement">Who does what, under which law, and what has not yet been signed.</h3>
          <div className="table-wrap">
            <table className="table gov">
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
                  <tr key={r[0]}>
                    <td className="gov-role">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td>
                    <td><span className={'gov-st' + (/appointed|progress|confirm|before|requested/.test(r[3]) ? ' open' : '')}>{r[3]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="sec-note">Published so that nothing on this site implies a counterparty that has not yet signed. Statuses change as engagements close.</p>
          <div style={{ marginTop: 'clamp(48px, 6vw, 80px)' }}><TrackRecord /></div>
        </div>
      </section>

      {/* ---- the closing band ---- */}
      <section className="close-band on-midnight">
        <div className="wrap close-grid">
          <h2 className="h-display">Bring a cargo.</h2>
          <div>
            <p>We work with commodity traders, inspection companies, bonded terminals, carriers and issuing banks. Tell us the corridor, the cargo and the letter of credit.</p>
            <div className="btn-row" style={{ marginTop: 18 }}>
              <Link to={DEAL.contactHref} className="btn light">{DEAL.contactLabel}</Link>
              <Link to="/docs" className="btn">The document set</Link>
            </div>
          </div>
        </div>
        <svg className="close-rules" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1={118 - i * 9.5} x2="1600" y2={118 - i * 9.5} stroke="currentColor" strokeWidth="0.8" strokeOpacity={0.22 - i * 0.018} />)}
        </svg>
      </section>

      <style>{`
        .home .section + .section{border-top:0}
        .hero-a{padding:clamp(40px,5.5vw,84px) 0 0}
        .hero-a-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,340px);gap:40px;align-items:end;margin-bottom:clamp(28px,3.4vw,48px)}
        .hero-a-lede{font-size:14px;line-height:1.6;color:var(--pencil);padding-bottom:10px}
        .mid-panel{border-radius:2px;overflow:hidden}
        .mid-copy{padding:clamp(32px,5vw,72px) clamp(24px,5vw,72px) clamp(10px,1.5vw,20px)}
        .mid-h{font-weight:300;font-size:clamp(34px,5vw,72px);letter-spacing:-.034em;line-height:1;color:var(--on-midnight);max-width:16ch}
        .mid-verbs{list-style:none;margin:clamp(20px,2.4vw,32px) 0 clamp(22px,2.6vw,34px);padding:0;display:grid;gap:4px;font-size:clamp(16px,1.5vw,20px);font-weight:340;color:var(--on-midnight-2)}
        .mid-verbs a{color:var(--on-midnight);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
        .mid-verbs a:hover{text-decoration-thickness:2px}
        .mid-scene .jy{height:clamp(220px,24vw,360px)}
        .btn.light{background:var(--on-midnight);color:var(--midnight);border-color:var(--on-midnight)}
        .btn.light:hover{background:#fff;color:var(--midnight);border-color:#fff}
        .ix-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(28px,3.4vw,44px) clamp(24px,3vw,40px)}
        .ix{display:grid;gap:6px;color:var(--ink)}
        .ix-k{font-family:var(--mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--pencil)}
        .ix-t{font-family:var(--display);font-weight:300;font-size:clamp(36px,4vw,58px);letter-spacing:-.032em;line-height:1.02}
        .ix-d{font-size:12.5px;color:var(--pencil);max-width:34ch}
        .ix:hover .ix-t{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.12em}
        .sec-statement{font-family:var(--display);font-weight:340;font-size:clamp(22px,2.3vw,32px);letter-spacing:-.022em;line-height:1.18;max-width:46ch;margin:0 0 clamp(24px,3vw,40px)}
        .notes-detail{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(20px,2.4vw,32px);margin-top:clamp(20px,2.4vw,32px);align-items:start}
        .sec-more{display:flex;justify-content:center;margin-top:clamp(28px,3vw,44px)}
        .ev-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,2.4vw,32px)}
        .ev h3{font-family:var(--display);font-weight:360;font-size:clamp(19px,1.6vw,22px);letter-spacing:-.016em;line-height:1.22;max-width:24ch}
        .ev p{margin-top:10px;font-size:13.5px;line-height:1.6;color:var(--pencil);max-width:46ch}
        .ev-art{margin-top:18px;border:1px solid var(--line);background:var(--field)}
        .tr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
        .tr{border:1px solid var(--line);background:var(--field);padding:20px 22px 18px;display:grid;gap:10px;align-content:start}
        .tr .payoff{width:100%;max-width:220px;height:auto;color:var(--ink);margin-bottom:6px}
        .payoff-l{font-family:var(--mono);font-size:7px;letter-spacing:.12em;text-transform:uppercase;fill:var(--faint)}
        .tr h4{font-family:var(--display);font-weight:400;font-size:20px;letter-spacing:-.012em}
        .tr p{font-size:13.5px;line-height:1.55;color:var(--pencil)}
        .tr ul{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 14px}
        .tr li{font-family:var(--mono);font-size:10.5px;color:var(--ink-2)}
        .tr li::before{content:'· ';color:var(--faint)}
        .gov td{color:var(--ink-2);font-size:14px}
        .gov .gov-role{font-weight:500;color:var(--ink)}
        .gov-st{font-family:var(--mono);font-size:11.5px;color:var(--ink-2)}
        .gov-st.open{color:var(--gilt)}
        .sec-note{margin-top:14px;font-size:13px;color:var(--pencil)}
        .close-band{position:relative;overflow:hidden;padding:clamp(72px,9vw,140px) 0 clamp(96px,11vw,170px);margin-top:clamp(40px,5vw,80px)}
        .close-band .h-display{color:var(--on-midnight)}
        .close-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:40px;align-items:end;position:relative;z-index:1}
        .close-grid p{color:var(--on-midnight-2);font-size:15px;line-height:1.6;max-width:44ch}
        .close-rules{position:absolute;left:0;right:0;bottom:0;width:100%;height:120px;color:var(--on-midnight)}
        @media(max-width:960px){
          .hero-a-top{grid-template-columns:1fr;gap:16px}
          .ix-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
          .notes-detail{grid-template-columns:1fr}
          .ev-grid,.tr-grid{grid-template-columns:1fr}
          .close-grid{grid-template-columns:1fr}
        }
        @media(max-width:560px){.ix-grid{grid-template-columns:1fr}}
      `}</style>
    </main>
  )
}
