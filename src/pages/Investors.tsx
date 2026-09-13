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
import { useEffect, useState } from 'react'
import { readStatsLazy as readStats } from '../lib/stats-lazy'
import Fold from '../components/Fold'

const terms: [string, string][] = [
  ['Instrument', 'Cargo Note 001, a CHF-denominated ledger-based security under the Swiss DLT Act (CO art. 973d ff.), issued as an ERC-3643 token on Ethereum'],
  ['Size', 'Cargo value US$100,000 · advance 80% · loan US$80,000 · note CHF 64,000 at USD/CHF 0.80, of which senior CHF 51,200 subscribed in ZCHF and junior CHF 12,800 (20%) posted by the founder'],
  ['Tenor', '90 days from closing. One 30-day extension if the cargo is in enforcement, disclosed on-chain'],
  ['Coupon', 'Frankencoin lead rate + 9.5% (indicatively 10.5% p.a.), paid in ZCHF at maturity from collections. No interim redemptions, no secondary liquidity promised'],
  ['Borrower', 'Interasia (Hong Kong), biofuel trader: buys in Mongolia, sells to a Korean offtaker under an LC'],
  ['Lender of record', 'Zero 1 Labs Cargo Credit Pte. Ltd. (Singapore SPV). USD facility to Interasia under Singapore law; fixed and floating charge over cargo and receivable registered at the HK Companies Registry'],
  ['Attestors', 'SGS Tianjin (inspection and assay), Tianjin bonded terminal (warehouse receipt), the ocean carrier via an MLETR eBL platform (title), KEB Hana or equivalent (LC). Each signs from a registered key; each paid per document in ZCHF'],
  ['Advance', '≤ 80% in the Tianjin bonded zone or at sea under an eBL to the SPV\'s order; ≤ 40% on rail under a consignment note; 0% at the plant gate'],
  ['Repayment', 'Korean offtaker LC payable to the SPV, never through the borrower. Collections converted to ZCHF via a licensed Swiss on-ramp'],
  ['FX', 'Loan in USD, note in CHF. Hedged for the tenor where a bank line allows; otherwise a disclosed FX buffer inside the junior tranche'],
  ['Investor eligibility', 'Switzerland: FinSA art. 36 exemption (offer under CHF 8m). Singapore: SFA s.272A/272B. Hong Kong: professional investors only. US: Reg D 506(c) with on-chain accreditation attestation, or excluded. KYC on every wallet'],
  ['Sanctions', 'Origin attestation on every lot; no Russian, Iranian or DPRK origin or transit; OFAC/EU/UK/KR screening on all counterparties including Chinese transit parties'],
  ['Governing law', 'Singapore (facility and notes), Hong Kong (security), Switzerland (form of the security). Disputes: SIAC'],
]

const risks: [string, string, string][] = [
  ['Sanctions exposure', 'fatal', 'counsel before cargo one; origin attestation at the plant gate; screening of Chinese transit and Korean offtake counterparties'],
  ['Attestor collusion with the trader', 'high', 'attestors independent of the borrower; registered keys; two-inspector rule above US$1m; audit rights; published record'],
  ['FX: USD loan vs CHF note', 'high', 'hedge line for the tenor; disclosed FX buffer in junior; break point shown in the calculator'],
  ['Offtaker non-payment', 'high', 'LC or bank guarantee to the SPV; Korean bank pre-check; no payment through the borrower'],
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
  ['Paid at maturity', 'The Korean offtaker\'s LC pays the SPV; collections convert to ZCHF; the waterfall pays senior, then junior, on-chain.'],
]

export default function Investors() {
  const [leadRate, setLeadRate] = useState(1)
  useEffect(() => { readStats().then((s) => setLeadRate(s.leadRatePct)).catch(() => {}) }, [])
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
              One Interasia cargo of biofuel, Ulaanbaatar to Busan via Tianjin. A CHF 64,000 note subscribed in ZCHF against US$100,000 of cargo, founder junior beneath, five signed attestations before drawdown, repaid from the Korean offtaker's LC. Every signature, every payment and the waterfall published.
            </p>
            <div className="btn-row" style={{ marginTop: 28 }}>
              <a className="btn primary" href="https://github.com/0xSoftBoi" target="_blank" rel="noreferrer">Register interest</a>
              <a href="#facts" className="btn ghost">Note facts</a>
              <a href="#documents" className="btn ghost">Documents</a>
            </div>
            <div className="grid cols-3" style={{ marginTop: 36 }}>
              <div className="stat"><div className="num" style={{ color: 'var(--chf)', fontSize: 'clamp(24px,2.2vw,30px)' }}>CHF 51.2k</div><div className="lbl">senior in ZCHF, 90 days, lead rate + 9.5%</div></div>
              <div className="stat"><div className="num" style={{ color: 'var(--amber)', fontSize: 'clamp(24px,2.2vw,30px)' }}>20%</div><div className="lbl">founder junior first-loss beneath the senior</div></div>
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
            <h2 className="h2">Francs in on day zero. Dollars out the same day. Francs back at maturity.</h2></Reveal>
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
              ['Independent inspection', 'SGS or Intertek survey and assay on every lot, signed by the inspector: quantity, calorific value, moisture, contamination.'],
              ['Location attestation', 'Bonded warehouse receipt signed by the terminal, or the carrier\'s eBL at sea. Never the trader.'],
              ['Payment instrument', 'Korean offtaker LC or bank guarantee payable to the SPV, confirmed by the issuing bank. MonetaGo duplicate-financing check clear.'],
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
          <Reveal delay={1}><div style={{ marginTop: 28 }}><Fold summary="Thirteen terms, long form" hint="tap to expand"><div className="table-wrap">
            <table className="table stack"><tbody>
              {terms.map(([k, v]) => <tr key={k}><td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{k}</td><td style={{ color: 'var(--ink-2)' }}>{v}</td></tr>)}
            </tbody></table>
          </div></Fold></div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad" style={{ color: 'var(--bad)' }}>Risk register, abridged</div>
            <h2 className="h2">What can go wrong, and what we do about it.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><Fold summary="Ten risks and their mitigations" hint="tap to expand"><div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Risk</th><th>Impact</th><th>Mitigation</th></tr></thead>
              <tbody>
                {risks.map(([r, i, m]) => <tr key={r}><td style={{ fontWeight: 600 }}>{r}</td><td data-label="Impact" className={i === 'fatal' ? 'bad' : i === 'high' ? 'amber' : ''}>{i}</td><td data-label="Mitigation" style={{ color: 'var(--ink-2)' }}>{m}</td></tr>)}
              </tbody>
            </table>
          </div></Fold></div></Reveal>
          <Reveal delay={2}><p className="small muted" style={{ marginTop: 16 }}>Sanctions counsel is engaged before any cargo is touched; Swiss counsel confirms the ledger-based security and FinSA exemption; HK counsel drafts the Interasia security package; Singapore counsel drafts the facility and the notes.</p></Reveal>
        </div>
      </section>

      <section className="section" style={{ background: 'linear-gradient(180deg, transparent, rgba(227,199,124,0.05))' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <Reveal>
            <h2 className="h2" style={{ margin: '0 auto' }}>Register interest in Cargo Note 001.</h2>
            <p className="lede" style={{ margin: '18px auto 0', maxWidth: '54ch' }}>CHF 51,200 senior, 90 days, lead rate + 9.5%, founder first-loss beneath, five strangers' signatures on the cargo. Professional and accredited investors only; definitive documents and KYC before any subscription. No liquidity, and we say so first.</p>
            <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
              <a className="btn primary" href="https://github.com/0xSoftBoi" target="_blank" rel="noreferrer">Talk to Toma</a>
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
