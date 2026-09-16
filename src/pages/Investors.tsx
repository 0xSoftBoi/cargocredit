import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import TrancheStack from '../graphics/TrancheStack'
import InvestorGate from '../components/InvestorGate'
import DealCard from '../components/DealCard'
import NoteFacts from '../components/NoteFacts'
import MarketContext from '../components/MarketContext'
import TrackRecord from '../components/TrackRecord'
import Documents from '../components/Documents'
import Disclaimer from '../components/Disclaimer'
import CashFlows from '../viz/charts/CashFlows'
import Diagram from '../components/Diagram'
import Fold from '../components/Fold'
import { useLeadRate } from '../lib/useLeadRate'
import { BASE, MARKET, deal, type Deal } from '../lib/note'
import { DEAL, P } from '../deals'

const n = (v: number) => Math.round(v).toLocaleString('en-CH')
const terms = (m: Deal, fail: Deal, leadRate: number): [string, string][] => [
  ['Instrument', 'Cargo Note 001, a CHF-denominated ledger-based security under the Swiss DLT Act (CO art. 973d ff.), issued as an ERC-3643 token on Ethereum'],
  ['The trade', `${n(m.tonnes)} t of ${DEAL.trade.commodity}, bought at ${P.producer.name}'s gate in ${P.producer.where}, railed to ${DEAL.corridor.port} in ${m.units} ${DEAL.trade.unit} containers, shipped to ${DEAL.corridor.destination} and sold to ${P.offtaker.note} at US$${n(BASE.salePerT)}/t CFR under a sight LC for US$${n(BASE.cargoUsd)}. That price is ${Math.abs(m.vsMarker).toFixed(0)}% ${m.vsMarker < 0 ? 'below' : 'above'} the ${DEAL.marker.commodity} marker of US$${n(DEAL.marker.value)}/t (${DEAL.marker.asOf}) and is evidenced by the LC. Landed cost about US$${n(m.landed)} on the public container rail quote and an assumed purchase price; ${P.trader.name} funds at least 10% of it from its own cash`],
  ['Size', `Note CHF ${n(m.total)}, of which senior CHF ${n(m.senior)} subscribed in ZCHF and junior CHF ${n(m.junior)} (${BASE.juniorPct}%) posted by ${P.founder.name}. At the ${MARKET.usdchf.asOf} ECB reference rate of ${BASE.usdchf0} it funds a facility limit of US$${n(m.limit)} (${(m.ltv * 100).toFixed(0)}% of the LC contract value, capped at 80% and at 90% of landed cost)`],
  ['Facility', `USD, for ${P.trader.name}'s account, self-liquidating; each drawing is paid to the payee (renderer, railway, terminal, carrier) against its document, never to the borrower. Drawn per attestation: ${m.draws.map((d) => `US$${n(d.amount)} on ${d.stage === 'smgs' ? 'the rail consignment note' : 'the warehouse receipt and assay'} (day ${d.day})`).join(', ')}. Interest ${BASE.rate}% p.a. ACT/360 on drawn balances with a ${BASE.minDays}-day minimum interest period; arrangement fee ${BASE.feePct}% of contract value, once. All-in US$${n(m.allIn)}, ${m.allInPct.toFixed(1)}% of the loan for ${m.loanDays} days`],
  ['Tenor', `Expected redemption day ${m.redeemDay}: the LC pays on day ${m.lcDay} and the note settles a week later. Legal final maturity day ${m.legalFinal}. One 30-day extension if the cargo is in enforcement, disclosed on-chain`],
  ['Coupon', `Frankencoin lead rate + ${BASE.spread}% (${m.coupon.toFixed(2)}% p.a. at the ${leadRate.toFixed(2)}% lead rate), ACT/365, accruing from closing to the redemption date and paid in ZCHF from collections. No interim redemptions, no secondary liquidity promised`],
  ['Borrower', `${P.trader.name}: ${P.trader.note}. Buys in ${P.producer.where}, sells to ${P.offtaker.note} under an LC`],
  ['Lender of record', `${P.issuer.name} (${P.issuer.where}). USD facility to ${P.trader.name} under Singapore law; fixed and floating charge over cargo and receivable registered at the HK Companies Registry. Under review: an SPV that is both secured lender and beneficiary of the sale credit is the seller in the bank's eyes; the legal shape (loan with assignment of proceeds, purchase and resale, or a transferable credit) is decision D1 in the execution plan and is taken with counsel before documents are drafted`],
  ['Payment instrument', `Sight documentary credit issued by ${P.bank.name}, ${DEAL.credit.form}, ${DEAL.credit.confirmed ? 'confirmed' : 'unconfirmed'}; rules ${DEAL.credit.rules}; sanctions clause ${DEAL.credit.sanctionsClause}; ${DEAL.credit.documentsRequired.length} documents required, ${DEAL.credit.documentsRequired.filter((d) => d.source === 'attestation').length} of them signed on the desk. Fields marked unknown stay unknown until the draft credit is seen. If the first presentation is discrepant and cured the model pays ${DEAL.terms.cureDays} days late; documents refused and sent on collection pay ${DEAL.terms.collectionDays} days late without a bank undertaking; if nobody pays against the documents the goods are sold at the marker less ${DEAL.terms.liquidationHaircut}%, which leaves the senior ${(fail.seniorCover * 100).toFixed(0)}% covered and impairs it past a ${fail.haircutBreakeven.toFixed(0)}% haircut`],
  ['Attestors', `${P.inspector.name} (${P.inspector.note}; inspection and assay), ${P.terminal.name} (tank receipt), ${P.carrier.name} via an MLETR eBL platform (title), ${P.bank.name} (LC). Each signs from a registered key; each paid per document in ZCHF`],
  ['Borrowing base', '≤ 80% of contract value in the Tianjin bonded zone or at sea under an eBL to the SPV\'s order; ≤ 40% on rail under a consignment note; 0% at the plant gate. Never more than the trader has actually paid out; never more than 90% of landed cost'],
  ['Repayment', `Korean offtaker LC payable to the SPV, never through the borrower. The SPV retains principal, interest and fee (US$${n(m.repayDue)} in the base case, covered ${m.collateralCover.toFixed(2)}× by the LC) and releases the remainder to ${P.trader.name}. Collections converted to ZCHF via a licensed Swiss on-ramp`],
  ['FX', `Loan in USD, note in CHF. At close the SPV sells the expected USD repayment forward for CHF. The forward (${m.forward.toFixed(4)} against spot ${BASE.usdchf0}) is priced off SOFR ${MARKET.sofr.value}%, SARON ${MARKET.saron.value}% and a cross-currency basis of ${MARKET.basisBps.value} bp calibrated to market forward points of ${MARKET.fwdPoints.asOf}; it costs CHF ${n(m.hedgeCost)} and is a stated line. Booked on a date that does not straddle a quarter-end. Any unhedged residue is carried by the junior`],
  ['Waterfall', 'Expenses · senior coupon · senior principal · junior principal · residual 85% junior, 15% manager. Transaction costs (about US$5,000) borne by the issuer for CN-001, for the borrower\'s account from series one'],
  ['Investor eligibility', 'Switzerland: FinSA art. 36 exemption (offer under CHF 8m). Singapore: SFA s.272A/272B. Hong Kong: professional investors only. US: Reg D 506(c) with on-chain accreditation attestation, or excluded. KYC on every wallet'],
  ['Sanctions', 'Origin attestation on every lot; no Russian, Iranian or DPRK origin or transit; OFAC/EU/UK/KR screening on all counterparties including Chinese transit parties'],
  ['Governing law', 'Singapore (facility and notes), Hong Kong (security), Switzerland (form of the security). Disputes: SIAC'],
]

const risks: [string, string, string][] = [
  ['Sanctions exposure', 'fatal', 'counsel before cargo one; origin attestation at the producer\'s gate; screening of Chinese transit and Korean offtake counterparties'],
  ['Attestor collusion with the trader', 'high', 'attestors independent of the borrower; registered keys; two-inspector rule above US$1m; audit rights; published record'],
  ['FX: USD loan vs CHF note', 'high', 'expected repayment sold forward at close, cost stated; unhedged residue in the junior; break-even shown in the calculator'],
  ['Late LC payment', 'med', 'coupon keeps accruing to redemption; borrower pays interest to the day it repays; legal final day 90 plus one 30-day extension'],
  ['Offtaker non-payment', 'high', 'LC or bank guarantee to the SPV; Korean bank pre-check; no payment through the borrower'],
  ['Documentary discrepancy: the credit pays only against complying documents', 'high', 'the credit\'s document list is the attestation set; the SPV presents through a document-checking bank; eUCP agreed with the issuing bank before close; cure, collection and failure cases in the calculator'],
  ['Unconfirmed credit: exposure to one issuing bank', 'high', 'confirmation by an approved bank or the issuing bank on a published list; credit insurance from series one; shown as unconfirmed until it is not'],
  ['Cargo released at discharge against a letter of indemnity', 'high', 'booking and sale contract prohibit release against an LOI other than the SPV\'s; discharge terminal notified; presentation timed so payment and release coincide'],
  ['Terminal hold-up or collusion at the bonded tank farm', 'high', 'collateral management agreement: receipts to the SPV\'s order, release on its instruction, fees fixed, inspector at intake and release; terminal accreditation standard'],
  ['Enforcement in Mongolia (18–36 mo)', 'high', 'plant-gate leg attestation-only; security perfected in HK and at Tianjin; advance 0 until the cargo is bonded'],
  ['Duplicate financing', 'high', 'MonetaGo check + own commitment registry; one cargo, one lien'],
  ['Liquidity mismatch', 'fatal', 'closed-end notes; no redemption window; stated first'],
  ['ZCHF depth', 'med', 'first issuance is 0.2% of supply; series ≤ 10%; soft-circled in ZCHF before close'],
  ['Single-borrower concentration', 'high', 'disclosed; junior first-loss; size cap; Korean sale contract assigned'],
  ['Smart-contract risk', 'med', 'minimal contracts: registry, note, escrow, waterfall; audited before series one; no upgradeable proxies holding funds'],
]

const steps: [string, string][] = [
  ['Self-certify', 'Confirm your jurisdiction and investor category. Retail and unverified US persons are not admitted.'],
  ['KYC the wallet', 'Identity, source of funds and sanctions screening by a licensed provider; the wallet is whitelisted on the ERC-3643 note.'],
  ['Read the documents', 'Term sheet, information memorandum, subscription agreement. Counsel-reviewed definitive versions replace the drafts below.'],
  ['Subscribe in ZCHF', 'Subscribe at par through the issuance desk once five attestations are signed. Allocation closes on the fifth signature.'],
  ['Paid at redemption', 'The Korean offtaker\'s LC pays the SPV; the SPV keeps what it is owed and releases the rest to the trader; collections convert to ZCHF at the forward; the waterfall pays senior coupon, senior principal, then junior, on-chain.'],
]

export default function Investors() {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const fail = deal({ ...BASE, lcOutcome: 'failed' }, leadRate)
  const rows = terms(m, fail, leadRate)
  return (
    <main>
      <InvestorGate>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap split top" style={{ position: 'relative' }}>
          <div>
            <div className="eyebrow">For investors · first issuance</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>Small on purpose. The point is a <em>clean record.</em></h1>
            <p className="lede" style={{ marginTop: 22 }}>
              One cargo of biofuel feedstock for {P.trader.note?.split(';')[0]}: {n(m.tonnes)} t of {DEAL.trade.commodityShort.split(',')[0]} at US${n(BASE.salePerT)}/t, {DEAL.corridor.origin} to {DEAL.corridor.destination} via {DEAL.corridor.port}. A CHF {n(m.total)} note subscribed in ZCHF funds a facility of about US${n(m.limit)} against a US$100,000 letter of credit, founder junior beneath, five signed attestations before drawdown, repaid the day the LC pays. Every signature, every payment and the waterfall published.
            </p>
            <div className="btn-row" style={{ marginTop: 28 }}>
              <Link className="btn primary" to={DEAL.contactHref}>Register interest</Link>
              <a href="#facts" className="btn ghost">Note facts</a>
              <a href="#documents" className="btn ghost">Documents</a>
            </div>
            <div className="grid cols-3" style={{ marginTop: 36 }}>
              <div className="stat"><div className="num" style={{ color: 'var(--chf)', fontSize: 'clamp(24px,2.2vw,30px)' }}>CHF 51.2k</div><div className="lbl">senior in ZCHF, lead rate + 9.5%, expected 40 days, legal final 90</div></div>
              <div className="stat"><div className="num" style={{ color: 'var(--amber)', fontSize: 'clamp(24px,2.2vw,30px)' }}>{m.collateralCover.toFixed(2)}×</div><div className="lbl">LC cover of everything the borrower owes; 20% founder junior beneath the senior</div></div>
              <div className="stat"><div className="num" style={{ color: 'var(--ok)', fontSize: 'clamp(24px,2.2vw,30px)' }}>5</div><div className="lbl">signed attestations from four independent parties before a franc is drawn</div></div>
            </div>
          </div>
          <Reveal delay={1}><DealCard link={false} /></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Note facts</div>
            <h2 className="h2">The first page of the term sheet, in the labels the industry uses.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 32 }}><NoteFacts /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow chf">Cash flows</div>
            <h2 className="h2">Francs in on day zero. Dollars out as the attestors sign. Francs back the week the LC pays.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><CashFlows leadRate={leadRate} /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">How to invest</div>
            <h2 className="h2">Five steps, none of them a redemption window.</h2>
            <ol className="steps" style={{ marginTop: 24 }}>
              {steps.map(([t, d], i) => <li key={t}><span className="steps-n">0{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}
            </ol>
          </Reveal>
          <Reveal delay={1}><div className="card ink" style={{ padding: 'clamp(12px, 2vw, 24px)' }}><Diagram min={620}><TrancheStack /></Diagram></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow chf">Market context</div>
            <h2 className="h2">Where the target sits against what the industry publishes.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Trade finance is short-dated, self-liquidating and secured by the goods, which is why banks report default rates in basis points. Our coupon is priced for a single borrower, a single cargo and no track record, which is why it sits where direct lending does.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 32 }}><MarketContext /></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><TrackRecord /></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Eligibility criteria, per cargo</div>
            <h2 className="h2">No signature, no drawdown.</h2></Reveal>
          <div className="grid cols-5" style={{ marginTop: 32 }}>
            {[
              ['Registered security', 'HK-law charge from the trader over the cargo and the receivable, registered at the Companies Registry; SPV named on the warehouse receipt and eBL.'],
              ['Transport document', 'Electronic SMGS/CIM note on rail; English-law eBL from an MLETR platform once loaded at Tianjin. Signed by the carrier.'],
              ['Independent inspection', `Survey and assay on every lot by ${P.inspector.note}, signed by the inspector: quantity and the parameters the buyer's specification names.`],
              ['Location attestation', 'Bonded warehouse receipt signed by the terminal, or the carrier\'s eBL at sea. Never the trader.'],
              ['Payment instrument', `${P.offtaker.name}'s irrevocable documentary credit (UCP 600) or demand guarantee (URDG 758 or ISP98) payable to the SPV, issued by ${P.bank.name}; confirmed by an approved bank or the issuing bank on the published list; no open-ended sanctions clause; required documents equal the attestation set. MonetaGo duplicate-financing check clear.`],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}><div className="card" style={{ height: '100%' }}><div style={{ fontFamily: 'var(--serif)', fontSize: 34, color: 'var(--ok)', lineHeight: 1 }}>{i + 1}</div><h3 style={{ marginTop: 8 }}>{t}</h3><p>{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Documents</div>
            <h2 className="h2">Every document, with its real status.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '50ch' }}>Drafts are drafts. Nothing here is definitive until counsel in each jurisdiction has signed off, and the badge will say so when they have.</p>
            <div className="btn-row" style={{ marginTop: 22 }}>
              <Link to="/frankencoin#calculator" className="btn chf">Note calculator</Link>
              <Link to="/desk" className="btn ghost">Issuance desk</Link>
            </div>
          </Reveal>
          <Reveal delay={1}><Documents /></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow muted">Indicative terms · long form</div>
            <h2 className="h2">For counsel, not for distribution.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><Fold summary={`${rows.length} terms, long form`} hint="tap to expand"><div className="table-wrap">
            <table className="table stack"><tbody>
              {rows.map(([k, v]) => <tr key={k}><td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{k}</td><td style={{ color: 'var(--ink-2)' }}>{v}</td></tr>)}
            </tbody></table>
          </div></Fold></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad" style={{ color: 'var(--bad)' }}>Risk register, abridged</div>
            <h2 className="h2">What can go wrong, and what we do about it.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><Fold summary={`${risks.length} risks and their mitigations`} hint="tap to expand"><div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Risk</th><th>Impact</th><th>Mitigation</th></tr></thead>
              <tbody>
                {risks.map(([r, i, m]) => <tr key={r}><td style={{ fontWeight: 600 }}>{r}</td><td data-label="Impact" className={i === 'fatal' ? 'bad' : i === 'high' ? 'amber' : ''}>{i}</td><td data-label="Mitigation" style={{ color: 'var(--ink-2)' }}>{m}</td></tr>)}
              </tbody>
            </table>
          </div></Fold></div></Reveal>
          <Reveal delay={2}><p className="small muted" style={{ marginTop: 16 }}>Sanctions counsel is engaged before any cargo is touched; Swiss counsel confirms the ledger-based security and FinSA exemption; HK counsel drafts the trader's security package; Singapore counsel drafts the facility and the notes.</p></Reveal>
        </div>
      </section>

      <section className="section" style={{ background: 'linear-gradient(180deg, transparent, rgba(227,199,124,0.05))' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <Reveal>
            <h2 className="h2" style={{ margin: '0 auto' }}>Register interest in {DEAL.name}.</h2>
            <p className="lede" style={{ margin: '18px auto 0', maxWidth: '54ch' }}>CHF 51,200 senior, lead rate + 9.5%, expected 40 days with a 90-day legal final, founder first-loss beneath, an LC that covers the loan {m.collateralCover.toFixed(2)} times, five strangers' signatures on the cargo. Professional and accredited investors only; definitive documents and KYC before any subscription. No liquidity, and we say so first.</p>
            <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
              <Link className="btn primary" to={DEAL.contactHref}>{DEAL.contactLabel}</Link>
              <Link to="/frankencoin" className="btn chf">How ZCHF subscription works</Link>
            </div>
            <div style={{ marginTop: 26, display: 'grid', justifyItems: 'center' }}><Disclaimer /></div>
          </Reveal>
        </div>
        <style>{`
          .steps{list-style:none;margin:0;padding:0;display:grid;gap:0}
          .steps li{display:grid;grid-template-columns:44px 1fr;gap:14px;padding:16px 0;border-top:1px solid var(--line)}
          .steps li:last-child{border-bottom:1px solid var(--line)}
          .steps-n{font-family:var(--display);font-size:26px;color:var(--lime);line-height:1}
          .steps b{display:block;font-weight:600;font-size:15.5px}
          .steps p{color:var(--muted);font-size:14.5px;margin-top:4px;max-width:52ch}
        `}</style>
      </section>
      </InvestorGate>
    </main>
  )
}
