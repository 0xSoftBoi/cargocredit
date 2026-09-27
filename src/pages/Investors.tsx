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
import { BASE, MARKET, deal, type Deal, BENCHMARK } from '../lib/note'
import { DEAL, P } from '../deals'

const n = (v: number) => Math.round(v).toLocaleString('en-US')
const terms = (m: Deal, benchmark: number): [string, string][] => [
  ['Instrument', 'Cargo Note 001, a USD-denominated secured note of the Singapore SPV, issued as an ERC-3643 token on Ethereum'],
  ['The trade', `${n(m.tonnes)} t of ${DEAL.trade.commodity}, bought at ${P.producer.name}'s gate in ${P.producer.where}, railed to ${DEAL.corridor.port} in ${m.units} ${DEAL.trade.unit} containers, shipped to ${DEAL.corridor.destination} and sold to ${P.offtaker.note} at US$${n(BASE.salePerT)}/t CFR under a sight LC for US$${n(BASE.cargoUsd)}. That price is ${Math.abs(m.vsMarker).toFixed(0)}% ${m.vsMarker < 0 ? 'below' : 'above'} the ${DEAL.marker.commodity} marker of US$${n(DEAL.marker.value)}/t (${DEAL.marker.asOf}) and is evidenced by the LC. Landed cost about US$${n(m.landed)} on the public container rail quote and an assumed purchase price; ${P.trader.name} funds at least 10% of it from its own cash`],
  ['Size', `Note US$${n(m.total)}, of which senior US$${n(m.senior)} subscribed in USDT or USDC and junior US$${n(m.junior)} (${BASE.juniorPct}%) posted by ${P.founder.name} in USDC. It funds a facility limit of US$${n(m.limit)} (${(m.ltv * 100).toFixed(0)}% of the LC contract value, capped at 80% and at 90% of landed cost)`],
  ['Facility', `USD, to ${P.trader.name}, self-liquidating. Drawn per attestation: ${m.draws.map((d) => `US$${n(d.amount)} on ${d.stage === 'smgs' ? 'the rail consignment note' : 'the warehouse receipt and assay'} (day ${d.day})`).join(', ')}. Interest ${BASE.rate}% p.a. ACT/360 on drawn balances with a ${BASE.minDays}-day minimum interest period; arrangement fee ${BASE.feePct}% of contract value, once. All-in US$${n(m.allIn)}, ${m.allInPct.toFixed(1)}% of the loan for ${m.loanDays} days`],
  ['Tenor', `Expected redemption day ${m.redeemDay}: the LC pays on day ${m.lcDay} and the note settles a week later. Legal final maturity day ${m.legalFinal}. One 30-day extension if the cargo is in enforcement, disclosed on-chain`],
  ['Coupon', `SOFR + ${BASE.spread}% (${m.coupon.toFixed(2)}% p.a. at SOFR of ${benchmark.toFixed(2)}%, ${MARKET.sofr.asOf}), fixed at close, ACT/360, accruing from closing to the redemption date and paid from collections in the coin each holder subscribed in. No interim redemptions, no secondary liquidity promised`],
  ['Borrower', `${P.trader.name}: ${P.trader.note}. Buys in ${P.producer.where}, sells to ${P.offtaker.note} under an LC`],
  ['Lender of record', `${P.issuer.name} (${P.issuer.where}). USD facility to ${P.trader.name} under Singapore law; fixed and floating charge over cargo and receivable registered at the HK Companies Registry`],
  ['Attestors', `${P.inspector.name} (${P.inspector.note}; inspection and assay), ${P.terminal.name} (tank receipt), ${P.carrier.name} via an MLETR eBL platform (title), ${P.bank.name} (LC). Each signs from a registered key; each paid per document in USDC`],
  ['Borrowing base', '≤ 80% of contract value in the Tianjin bonded zone or at sea under an eBL to the SPV\'s order; ≤ 40% on rail under a consignment note; 0% at the plant gate. Never more than the trader has actually paid out; never more than 90% of landed cost'],
  ['Repayment', `Korean offtaker LC payable to the SPV, never through the borrower. The SPV retains principal, interest and fee (US$${n(m.repayDue)} in the base case, covered ${m.collateralCover.toFixed(2)}× by the LC) and releases the remainder to ${P.trader.name}. Collections paid out in USDT or USDC through a licensed on/off-ramp`],
  ['FX', 'None. The LC, the loan and the note are all in US dollars. Stablecoin risk (a depeg, an issuer freeze) is handled by making the note a dollar claim: a holder can elect the other coin or a bank wire at redemption'],
  ['Waterfall', 'Expenses · senior coupon · senior principal · Manager origination fee (none on CN-001 or series one; 0.5% of LC value from series two) · junior principal · residual 85% junior, 15% manager. Transaction costs (about US$5,000) borne by the issuer for CN-001, for the borrower\'s account from series one'],
  ['Investor eligibility', 'Offshore: Reg S. Singapore: SFA s.272A/272B. Hong Kong: professional investors only. Switzerland: FinSA art. 36 exemption. US: Reg D 506(c) with verified accreditation, USDC only, or excluded. KYC on every wallet'],
  ['Sanctions', 'Origin attestation on every lot; no Russian, Iranian or DPRK origin or transit; OFAC/EU/UK/KR screening on all counterparties including Chinese transit parties'],
  ['Governing law', 'Singapore (facility and notes), Hong Kong (security). Disputes: SIAC'],
]

const risks: [string, string, string][] = [
  ['Sanctions exposure', 'fatal', 'counsel before cargo one; origin attestation at the producer\'s gate; screening of Chinese transit and Korean offtake counterparties'],
  ['Attestor collusion with the trader', 'high', 'attestors independent of the borrower; registered keys; two-inspector rule above US$1m; audit rights; published record'],
  ['Stablecoin: depeg or issuer freeze', 'med', 'note is a USD claim, not a coin claim; holder may elect the other coin or a wire; SPV holds stablecoin only in transit; wallets screened'],
  ['Late LC payment', 'med', 'coupon keeps accruing to redemption; borrower pays interest to the day it repays; legal final day 90 plus one 30-day extension'],
  ['Offtaker non-payment', 'high', 'LC or bank guarantee to the SPV; Korean bank pre-check; no payment through the borrower'],
  ['Enforcement in Mongolia (18–36 mo)', 'high', 'plant-gate leg attestation-only; security perfected in HK and at Tianjin; advance 0 until the cargo is bonded'],
  ['Duplicate financing', 'high', 'MonetaGo check + own commitment registry; one cargo, one lien'],
  ['Cargo fraud', 'high', 'independent signed attestations; one lien per cargo; from series one, one junior per series so a single fraud does not reach the senior'],
  ['Liquidity mismatch', 'fatal', 'closed-end notes; no redemption window; stated first'],
  ['Stablecoin regulation', 'med', 'USDT offshore only (not GENIUS-permitted in the US, not MiCA-authorised); USDC for US investors; issuer may stop accepting a coin at the next series'],
  ['Single-borrower concentration', 'high', 'disclosed; junior first-loss; size cap; Korean sale contract assigned'],
  ['Smart-contract risk', 'med', 'minimal contracts: registry, note, escrow, waterfall; audited before series one; no upgradeable proxies holding funds'],
]

const steps: [string, string][] = [
  ['Self-certify', 'Confirm your jurisdiction and investor category. Retail and unverified US persons are not admitted.'],
  ['KYC the wallet', 'Identity, source of funds and sanctions screening by a licensed provider; the wallet is whitelisted on the ERC-3643 note.'],
  ['Read the documents', 'Term sheet, information memorandum, subscription agreement. Counsel-reviewed definitive versions replace the drafts below.'],
  ['Subscribe in USDT or USDC', 'Subscribe at par through the issuance desk once five attestations are signed. Allocation closes on the fifth signature.'],
  ['Paid at redemption', 'The Korean offtaker\'s LC pays the SPV; the SPV keeps what it is owed and releases the rest to the trader; the waterfall pays, in the coin each holder subscribed in, senior coupon, senior principal, then junior, on-chain.'],
]

export default function Investors() {
  const benchmark = BENCHMARK
  const m = deal(BASE, benchmark)
  const rows = terms(m, benchmark)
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
              One cargo of biofuel feedstock for {P.trader.note?.split(';')[0]}: {n(m.tonnes)} t of {DEAL.trade.commodityShort.split(',')[0]} at US${n(BASE.salePerT)}/t, {DEAL.corridor.origin} to {DEAL.corridor.destination} via {DEAL.corridor.port}. A US${n(m.total)} note subscribed in USDT or USDC funds a facility of about US${n(m.limit)} against a US$100,000 letter of credit, founder junior beneath, five signed attestations before drawdown, repaid the day the LC pays. Every signature, every payment and the waterfall published.
            </p>
            <div className="btn-row" style={{ marginTop: 28 }}>
              <Link className="btn primary" to={DEAL.contactHref}>Register interest</Link>
              <a href="#facts" className="btn ghost">Note facts</a>
              <a href="#documents" className="btn ghost">Documents</a>
            </div>
            <div className="grid cols-3" style={{ marginTop: 36 }}>
              <div className="stat"><div className="num" style={{ color: 'var(--coin)', fontSize: 'clamp(24px,2.2vw,30px)' }}>US${(m.senior / 1000).toFixed(0)}k</div><div className="lbl">senior in USDT or USDC, SOFR + {BASE.spread}%, expected {m.redeemDay} days, legal final {m.legalFinal}</div></div>
              <div className="stat"><div className="num" style={{ color: 'var(--amber)', fontSize: 'clamp(24px,2.2vw,30px)' }}>{m.collateralCover.toFixed(2)}×</div><div className="lbl">LC cover of everything the borrower owes; 20% founder junior beneath the senior</div></div>
              <div className="stat"><div className="num" style={{ color: 'var(--ok)', fontSize: 'clamp(24px,2.2vw,30px)' }}>5</div><div className="lbl">signed attestations from four independent parties before a dollar is drawn</div></div>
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
          <Reveal><div className="eyebrow coin">Cash flows</div>
            <h2 className="h2">USDT or USDC in on day zero. Dollars out as the attestors sign. The same coin back the week the LC pays.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><CashFlows benchmark={benchmark} /></div></Reveal>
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
          <Reveal><div className="eyebrow coin">Market context</div>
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
              ['Payment instrument', `${P.offtaker.name}'s LC or bank guarantee payable to the SPV, confirmed by ${P.bank.name}. MonetaGo duplicate-financing check clear.`],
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
              <Link to="/stablecoins#calculator" className="btn coin">Note calculator</Link>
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
            <p className="lede" style={{ margin: '18px auto 0', maxWidth: '54ch' }}>US${n(m.senior)} senior, SOFR + {BASE.spread}%, expected {m.redeemDay} days with a {m.legalFinal}-day legal final, founder first-loss beneath, an LC that covers the loan {m.collateralCover.toFixed(2)} times, five strangers' signatures on the cargo. Professional and accredited investors only; definitive documents and KYC before any subscription. No liquidity, and we say so first.</p>
            <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
              <Link className="btn primary" to={DEAL.contactHref}>{DEAL.contactLabel}</Link>
              <Link to="/stablecoins" className="btn coin">How USDT and USDC subscription works</Link>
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
