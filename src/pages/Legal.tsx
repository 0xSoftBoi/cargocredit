import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Jurisdictions from '../graphics/Jurisdictions'
import { ArtPlanes } from '../graphics/art'
import { P } from '../deals'

const rows: { topic: string; ch: string; sg: string; hk: string }[] = [
  { topic: 'What the note is', ch: 'A ledger-based security (Registerwertrecht) under CO art. 973d ff. (DLT Act, in force 1 Feb 2021). An asset token in FINMA\'s classification, so a security.', sg: 'A debenture and therefore a security under the SFA. MAS\'s Guide to Digital Token Offerings applies: a token that is a capital-markets product is regulated as one.', hk: 'A debenture and therefore a security under the SFO. SFC circulars of 2 Nov 2023: tokenised securities are securities with a technology wrapper, regulated as the underlying.' },
  { topic: 'Offer exemption relied on', ch: 'FinSA art. 36: no prospectus for offers to fewer than 500 investors, or to professional clients, or below CHF 8m over 12 months. Cargo Note 001 is US$80,000.', sg: 'SFA s.274 and s.275 (institutional and accredited investors) or s.272B (private placement, no more than 50 persons in 12 months). No prospectus lodged.', hk: 'C(WUMP)O 17th Schedule: offers to professional investors only, or to no more than 50 persons, or with a minimum denomination of HK$500,000. No SFC authorisation.' },
  { topic: 'Marketing rules', ch: 'Advertising must be identifiable as such (FinSA art. 68) and must reference the absence of a prospectus and the basic information document where relevant. This site is labelled accordingly.', sg: 'No advertisement or public solicitation for offers under s.272A/272B (s.272A(4), s.272B(4)). This site does not solicit; investor pages sit behind an access confirmation.', hk: 'Issuing an advertisement to the public for unauthorised securities is an offence under SFO s.103 unless exempt. Investor pages are restricted to professional investors.' },
  { topic: 'Who may hold', ch: 'Professional or institutional clients (FinSA art. 4), or private clients who opted out (art. 5). KYC on every wallet.', sg: 'Accredited or institutional investors (SFA s.4A), or private-placement offerees. KYC on every wallet.', hk: 'Professional investors (SFO Sch. 1 Pt 1; PI Rules). No HK retail. KYC on every wallet.' },
  { topic: 'Transfer restrictions', ch: 'Enforced at the token (ERC-3643 identity registry). Resale only to verified holders.', sg: 'Enforced at the token; s.276 resale restrictions observed for private-placement securities.', hk: 'Enforced at the token; resale only to professional investors.' },
  { topic: 'Currency and stablecoin', ch: 'The note is a USD claim. USDT and USDC are issuer-backed stablecoins, not bank deposits and not covered by depositor protection. Subscription and repayment in either coin are contractual delivery obligations; a holder may elect a bank wire instead.', sg: 'Neither USDT nor USDC is an MAS-regulated single-currency stablecoin under the PS Act framework. Not offered to Singapore retail. Payment-service licensing of the on/off-ramp partner is checked before use.', hk: 'Neither coin is licensed under the Stablecoins Ordinance (in force 1 Aug 2025; the first licences, in 2026, went to HKD issuers). Never offered to HK retail; professional investors may hold them. Fiat ramp via a licensed partner.' },
  { topic: 'Security and enforcement', ch: 'Not used for security. Swiss law governs only the form of the note.', sg: 'Facility agreement and note conditions under Singapore law. SPV is lender of record, LC beneficiary and holder of the eBL. Disputes at SIAC.', hk: 'Fixed and floating charge from the trader over cargo, warehouse receipt and receivable, registered under Companies Ordinance (Cap. 622) Part 8 within one month of creation.' },
  { topic: 'AML / CFT', ch: 'AMLA duties apply to Swiss financial intermediaries in the chain (on-ramp, custody). Origin-of-funds checks on every subscriber.', sg: 'MAS Notices on AML/CFT for capital-markets intermediaries applied by the licensed partners; SPV runs its own KYC/screening on holders and the borrower.', hk: 'AMLO applies to the licensed intermediaries; SPV screens all counterparties, including Chinese transit parties, against OFAC, EU, UK, HK and Korean lists.' },
  { topic: 'Licensing of the platform', ch: 'The SPV issuing its own notes is not a financial institution under FinIA. Operating a venue for third-party issuers would be a DLT trading facility under FinMIA and needs a FINMA licence or a licensed partner.', sg: 'Issuing own securities needs no CMS licence. Arranging or dealing for other traders is a regulated activity: CMS licence or exempt status, or a Recognised Market Operator, before the protocol opens.', hk: 'Issuing own securities needs no licence. Dealing in or arranging securities for others is Type 1 (and possibly Type 7) regulated activity under the SFO. A licensed partner is required before the protocol opens to other traders.' },
  { topic: 'Data and privacy', ch: 'FADP (revised, in force 1 Sep 2023). This site sets no cookies and runs no analytics; access self-certification is stored only in your browser.', sg: 'PDPA. Subscriber data is held by the SPV and its licensed KYC provider; not sold or shared beyond regulatory need.', hk: 'PDPO. Same handling. Attestor signatures on-chain contain hashes and addresses, never personal data.' },
]

export default function Legal() {
  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap split" style={{ position: 'relative' }}>
          <div>
            <div className="eyebrow amber">Legal and regulatory</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>Three jurisdictions. <em>One rulebook.</em></h1>
            <p className="lede" style={{ marginTop: 22 }}>
              How Cargo Credit operates within Swiss, Singapore and Hong Kong law: which law governs which contract, which offer exemptions are relied on, who may hold a note, how it is marketed, and what has to change before the protocol opens to other traders. Indicative and for counsel; nothing here is legal or investment advice.
            </p>
            <div className="btn-row" style={{ marginTop: 26 }}>
              <a href="#framework" className="btn">The framework</a>
              <a href="#important" className="btn ghost">Important information</a>
            </div>
          </div>
          <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)' }}><ArtPlanes accent="var(--amber)" /></div>
        </div>
      </section>

      <section className="section" id="framework">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">Division of labour</div>
            <h2 className="h2">Each jurisdiction does the job it is best at.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 32 }}><Jurisdictions /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow amber">The framework</div>
            <h2 className="h2">Topic by topic, law by law.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Statutory references are given so counsel can check them. Where a point is a design choice rather than a legal requirement, it is stated as one.</p></Reveal>
          <Reveal delay={1}><div className="table-wrap" style={{ marginTop: 32 }}>
            <table className="table legal stack">
              <thead><tr><th style={{ minWidth: 160 }}>Topic</th><th>Switzerland</th><th>Singapore</th><th>Hong Kong</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.topic}><td style={{ fontWeight: 600, color: 'var(--ink)' }}>{r.topic}</td><td data-label="Switzerland">{r.ch}</td><td data-label="Singapore">{r.sg}</td><td data-label="Hong Kong">{r.hk}</td></tr>
                ))}
              </tbody>
            </table>
          </div></Reveal>
        </div>
        <style>{`.legal td{color:var(--ink-2);font-size:14px;line-height:1.55;min-width:240px}`}</style>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Before the first issuance</div>
            <h2 className="h2">What must be true before a dollar is drawn.</h2>
            <ol style={{ marginTop: 18, paddingLeft: 20, color: 'var(--ink-2)', display: 'grid', gap: 10 }}>
              <li>Sanctions counsel has signed off an origin evidence standard for Mongolian biofuel transiting China to Korea, and every counterparty is screened.</li>
              <li>Swiss counsel has confirmed the note as a ledger-based security and the FinSA art. 36 exemption, and the site's advertising labelling.</li>
              <li>Singapore counsel has drafted the facility, the note conditions and the SPV's offer memorandum under s.274/275 or s.272B, with no public solicitation.</li>
              <li>Hong Kong counsel has drafted the trader's security package and confirmed registration mechanics under Cap. 622 Part 8 and the professional-investor perimeter.</li>
              <li>A licensed KYC/AML provider and a licensed USDT/USDC on/off-ramp for the SPV are contracted. {P.manager.name} holds no investor key shards.</li>
              <li>Every noteholder has passed KYC and holds an ERC-3643 identity claim; transfer restrictions are live on the token before minting.</li>
            </ol>
          </Reveal>
          <Reveal delay={1}>
            <div className="card ink pad-lg" style={{ borderColor: 'rgba(242,184,75,0.45)' }}>
              <div className="eyebrow amber" style={{ marginBottom: 10 }}>Before the protocol opens</div>
              <h3 style={{ fontSize: 20 }}>Issuing your own notes is one thing. Running a venue for other traders is a regulated activity in all three places.</h3>
              <p style={{ marginTop: 10 }}>The first issuance and series one are the SPV issuing its own securities. Letting any KYC-verified trader issue through the same contracts means arranging or dealing in securities for others. That is Type 1 regulated activity under the SFO in Hong Kong, a Capital Markets Services activity under the SFA in Singapore, and a DLT trading facility under FinMIA in Switzerland.</p>
              <ul style={{ margin: '12px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 15, display: 'grid', gap: 8 }}>
                <li>Route one: partner with a licensed intermediary in each jurisdiction that onboards issuers and investors; the protocol stays software.</li>
                <li>Route two: obtain a Singapore CMS licence or RMO recognition and a Hong Kong Type 1 licence, or a FINMA DLT trading facility licence, for the operating entity.</li>
                <li>Until one of these is in place, the protocol issues only for the SPV. The open-protocol roadmap step is gated on it and says so.</li>
              </ul>
              <div className="btn-row" style={{ marginTop: 16 }}>
                <Link to="/protocol" className="btn sm">Roadmap</Link>
                <Link to="/docs/06-raise-structure" className="btn sm ghost">Raise structure</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section" id="important">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Important information</div>
            <h2 className="h2">Read before relying on anything on this site.</h2></Reveal>
          <div className="grid cols-2" style={{ marginTop: 32 }}>
            {[
              ['No offer', 'Nothing on this site is an offer to sell, or a solicitation of an offer to buy, any security or financial instrument in any jurisdiction. Any offer of cargo notes will be made only to eligible investors by means of definitive documents, under the exemptions described above, and only in jurisdictions where such an offer is lawful.'],
              ['Advertising notice (Switzerland)', 'This website is advertising within the meaning of art. 68 of the Swiss Financial Services Act. No prospectus under FinSA has been or will be prepared for cargo notes. No basic information document is available. Cargo notes are offered in Switzerland only to professional clients and to private clients who have opted out.'],
              ['Singapore', 'This site has not been registered as a prospectus with the Monetary Authority of Singapore. Cargo notes may not be offered or sold, or be the subject of an invitation for subscription or purchase, and this site may not be circulated or distributed, to persons in Singapore other than institutional investors, accredited investors, or under another exemption in Part 13 of the Securities and Futures Act 2001.'],
              ['Hong Kong', 'The contents of this site have not been reviewed by any regulatory authority in Hong Kong. Cargo notes may not be offered or sold in Hong Kong by means of any document other than to professional investors as defined in the Securities and Futures Ordinance and its subsidiary rules, or in circumstances that do not constitute an offer to the public. Investors are advised to exercise caution and, if in doubt, obtain independent professional advice.'],
              ['United States', 'Cargo notes have not been and will not be registered under the US Securities Act of 1933 and may not be offered or sold in the United States or to US persons except to verified accredited investors under Rule 506(c) of Regulation D, or outside the United States under Regulation S.'],
              ['Risk', 'An investment in a cargo note is illiquid, closed-end and can lose all of its value. There is no redemption window and no secondary market is promised. Repayment depends on a single trader\'s cargo, a single offtaker\'s letter of credit, the stablecoin it is subscribed and repaid in keeping its peg and its issuer not freezing the SPV\'s address, and enforcement in Hong Kong and China. Past or illustrative economics are not a guide to future returns. Numbers on this site are assumptions, not quotes.'],
              ['Not advice', 'Nothing on this site is legal, tax or investment advice. Statutory references are provided for counsel to verify and may be superseded. Neither the issuer nor the manager is a licensed financial institution, intermediary or adviser in any jurisdiction.'],
              ['Privacy', 'This site sets no cookies and runs no analytics. The investor-access confirmation is stored only in your browser. Live blockchain reads are made from your browser directly to a public RPC endpoint. If you connect a wallet, only its address is read; nothing is signed or sent.'],
            ].map(([t, d]) => (
              <Reveal key={t} delay={1}><div className="card" style={{ height: '100%' }}><h3>{t}</h3><p style={{ fontSize: 14.5, lineHeight: 1.6 }}>{d}</p></div></Reveal>
            ))}
          </div>
          <p className="small muted" id="contact" style={{ marginTop: 22 }}>{P.issuer.name} ({P.issuer.where}). Counterparties on this site are described by role and are named only once they have signed. Questions about this notice or the desk: through the investor-access form on the Investors page, or the channel given in the definitive documents. Last reviewed September 2026.</p>
        </div>
      </section>
    </main>
  )
}
