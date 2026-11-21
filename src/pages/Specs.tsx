import { Link } from 'react-router-dom'
import { useLeadRate } from '../lib/useLeadRate'
import { BASE, SERIES, MARKET, costsUsd, deal } from '../lib/note'
import { DEAL, P } from '../deals'

/**
 * Note specifications and the fee schedule, in the form a regulated venue publishes its contract specs: one page, a
 * ruled table per subject, the count on the right, a line of plain explanation, and every figure computed from the
 * same deal model the certificate and the investor page read. Nothing on this page is typed in by hand except the
 * statutory references, which are quoted from the investor terms.
 */

const n = (v: number) => Math.round(v).toLocaleString('en-CH')

export default function Specs() {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const s = deal(SERIES, leadRate)
  const t = DEAL.terms
  const costs = costsUsd(DEAL)

  const notes: { id: string; name: string; sub: string; size: string; tenor: string; coupon: string; advance: string; status: string }[] = [
    { id: DEAL.id, name: DEAL.name, sub: `${DEAL.series} · ${DEAL.corridor.route}`, size: `CHF ${n(m.total)}`, tenor: `${m.redeemDay} d · ${m.legalFinal} d final`, coupon: `${m.coupon.toFixed(2)}%`, advance: `≤ ${t.advanceCap}%`, status: 'Pre-launch' },
    { id: 'S1', name: 'Series one', sub: 'Notes 002–005 · same corridor, cargo-matched', size: `≈ CHF ${n(s.total)}`, tenor: `${s.redeemDay} d · ${s.legalFinal} d final`, coupon: `${s.coupon.toFixed(2)}%`, advance: `≤ ${t.advanceCap}%`, status: `After ${DEAL.id} repays` },
  ]

  const terms: [string, string][] = [
    ['Instrument', `${DEAL.name}, a CHF-denominated ledger-based security under the Swiss DLT Act (CO art. 973d ff.), issued as an ERC-3643 token on Ethereum`],
    ['Issuer', `${P.issuer.name}, ${P.issuer.where}: lender of record, beneficiary of the letter of credit, holder of the security`],
    ['Denomination', 'Swiss francs'],
    ['Subscription and repayment', 'ZCHF, at par'],
    ['Size', `CHF ${n(m.total)}: senior CHF ${n(m.senior)}, junior CHF ${n(m.junior)} (${t.juniorPct}%, first loss, held by ${P.founder.name})`],
    ['Minimum subscription', t.minimumSubscription],
    ['Senior coupon', `Frankencoin lead rate + ${t.spread.toFixed(2)}% p.a. · ${m.coupon.toFixed(2)}% at today's ${leadRate.toFixed(2)}% lead rate`],
    ['Day count', 'ACT/365, accruing from closing to the day of redemption'],
    ['Expected redemption', `Day ${m.redeemDay}: the letter of credit pays on day ${m.lcDay}, settlement ${t.settlementDays} days later`],
    ['Legal final maturity', `Day ${t.legalFinal}, with one ${t.extension}-day extension if the cargo is in enforcement, disclosed on-chain`],
    ['Interim redemption', 'None. Closed-end; no redemption window'],
    ['Borrowing base', `${t.advanceCap}% of contract value in the bonded zone or afloat under an eBL to the issuer's order · ${t.advanceInTransit}% on rail under a consignment note · nil at the plant gate`],
    ['Collateral', `${n(m.tonnes)} t of ${DEAL.trade.commodityShort}, ${DEAL.corridor.route}`],
    ['Security', 'Fixed and floating charge over the cargo and the receivable, registered at the Hong Kong Companies Registry'],
    ['Source of repayment', `${P.offtaker.note}'s letter of credit, payable to the issuer and never through the borrower · covered ${m.collateralCover.toFixed(2)}×`],
    ['Currency hedge', `Expected USD repayment sold forward for CHF at close (${m.forward.toFixed(4)} against spot ${BASE.usdchf0})`],
    ['Eligible investors', 'Professional, accredited or institutional investors only, under the exemptions set out on the Legal page · KYC on every wallet'],
    ['Transfer', 'Between verified wallets only; no secondary market is promised'],
    ['Listing · ISIN', 'Not listed · none assigned'],
    ['Governing law', 'Singapore (facility and notes) · Hong Kong (security) · Switzerland (form of the security) · disputes at SIAC'],
    ['Status', `${DEAL.draft}. No instrument has been issued`],
  ]

  const fees: { k: string; sub: string; who: string; basis: string; cn: string; series: string }[] = [
    { k: 'Senior coupon', sub: 'paid to senior holders', who: 'Issuer → holders', basis: `Lead rate + ${t.spread.toFixed(2)}% p.a., ACT/365`, cn: `${m.coupon.toFixed(2)}%`, series: `${s.coupon.toFixed(2)}%` },
    { k: 'Interest on drawings', sub: 'on drawn balances only', who: 'Borrower → issuer', basis: `${t.rate}% p.a., ACT/360, ${t.minDays}-day minimum per drawing`, cn: `US$${n(m.interest)}`, series: `${t.rate}%` },
    { k: 'Arrangement fee', sub: 'once per transaction', who: 'Borrower → issuer', basis: `${t.feePct}% of contract value`, cn: `US$${n(m.fee)}`, series: `${t.feePct}%` },
    { k: 'Transaction costs', sub: `attestation US$${n(DEAL.costs.attestation.usd)} · legal US$${n(DEAL.costs.legal.usd)} · servicing US$${n(DEAL.costs.servicing.usd)}`, who: `${t.costsBorneBy === 'issuer' ? 'Issuer' : 'Borrower'}, then borrower`, basis: 'At cost', cn: `US$${n(costs)}`, series: 'At cost' },
    { k: 'Currency forward', sub: 'a stated line, not a spread', who: 'Issuer', basis: `SOFR ${MARKET.sofr.value}%, SARON ${MARKET.saron.value}%, basis ${MARKET.basisBps.value} bp`, cn: `CHF ${n(m.hedgeCost)}`, series: 'At market' },
    { k: 'Manager carry', sub: 'after senior and junior principal', who: 'Residual → manager', basis: `${Math.round(t.carry * 100)}% of any residual`, cn: m.managerCarry > 0 ? `CHF ${n(m.managerCarry)}` : 'Nil in base case', series: `${Math.round(t.carry * 100)}%` },
    { k: 'Subscription · redemption', sub: 'charged to investors', who: '—', basis: 'None charged by the issuer', cn: 'Nil', series: 'Nil' },
  ]

  return (
    <main>
      <section className="section" style={{ paddingTop: 'clamp(48px, 6vw, 88px)' }}>
        <div className="wrap">
          <h1 className="h-display">Note specifications.</h1>

          <div className="sec-head ruled" style={{ marginTop: 'clamp(40px, 5vw, 72px)' }}>
            <h2 className="sec-label">Notes</h2>
            <span className="sec-count">1 pre-launch · 1 planned</span>
          </div>
          <p className="spec-desc">Size, tenor, coupon and advance for every note on the protocol. The coupon floats on the Frankencoin lead rate, read from mainnet on every load.</p>
          <div className="spec-scroll">
            <table className="spec-table">
              <thead><tr><th>Note</th><th>Size</th><th>Tenor</th><th>Coupon</th><th>Advance</th><th>Status</th></tr></thead>
              <tbody>
                {notes.map((r) => (
                  <tr key={r.id}>
                    <td><b>{r.name}</b><span>{r.id} · {r.sub}</span></td>
                    <td className="m">{r.size}</td><td className="m">{r.tenor}</td><td className="m">{r.coupon}</td><td className="m">{r.advance}</td><td className="m">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sec-head ruled" id="terms" style={{ marginTop: 'clamp(64px, 8vw, 112px)' }}>
            <h2 className="sec-label">{DEAL.name} · terms</h2>
            <span className="sec-count">{DEAL.draft}</span>
          </div>
          <p className="spec-desc">The particulars of the first note, as they stand in the draft documents. Where the definitive documents differ, the documents govern.</p>
          <dl className="spec-dl">
            {terms.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>

          <div className="sec-head ruled" id="fees" style={{ marginTop: 'clamp(64px, 8vw, 112px)' }}>
            <h2 className="sec-label">Fee schedule</h2>
            <span className="sec-count">Per note</span>
          </div>
          <p className="spec-desc">Every charge in the transaction, who pays it and to whom. The borrower's costs fall on the borrower; the investor pays none to the issuer.</p>
          <div className="spec-scroll">
            <table className="spec-table">
              <thead><tr><th>Charge</th><th>Paid</th><th>Basis</th><th>{DEAL.id}</th><th>Series one</th></tr></thead>
              <tbody>
                {fees.map((r) => (
                  <tr key={r.k}>
                    <td><b>{r.k}</b><span>{r.sub}</span></td>
                    <td className="m">{r.who}</td><td>{r.basis}</td><td className="m">{r.cn}</td><td className="m">{r.series}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="spec-note">Ethereum network fees on subscription and redemption are paid by the sender. A wallet, custodian or on-ramp you use may charge its own fees. {DEAL.id} figures are the base case at today's lead rate and the {MARKET.usdchf.asOf} reference rate; they are assumptions, not quotes.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap spec-ask">
          <h2 className="h1"><b>Questions about the terms?</b><br />The desk will walk you through them.</h2>
          <div>
            <p className="muted">Tell us which note and which jurisdiction you invest from, and we will take you through eligibility, the documents and the waterfall.</p>
            <div className="btn-row" style={{ marginTop: 16 }}>
              <Link to={DEAL.contactHref} className="btn">{DEAL.contactLabel}</Link>
              <Link to="/investors" className="btn ghost">Investor terms</Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .spec-desc{color:var(--pencil);font-size:14px;max-width:70ch;margin:-14px 0 26px}
        .spec-scroll{overflow-x:auto}
        .spec-table{width:100%;border-collapse:collapse;min-width:720px}
        .spec-table th{font-family:var(--mono);font-size:10px;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:var(--pencil);text-align:left;padding:0 16px 10px 0;border-bottom:1px solid var(--rule)}
        .spec-table td{padding:16px 16px 16px 0;border-bottom:1px solid var(--line);vertical-align:top;font-size:14px;color:var(--ink-2)}
        .spec-table td b{display:block;font-weight:500;font-size:15px;color:var(--ink)}
        .spec-table td span{display:block;margin-top:3px;font-size:12.5px;color:var(--pencil)}
        .spec-table td.m{font-family:var(--mono);font-size:13px;color:var(--ink);white-space:nowrap}
        .spec-dl{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(24px,4vw,56px)}
        .spec-dl>div{display:grid;grid-template-columns:minmax(150px,.75fr) minmax(0,1.6fr);gap:16px;padding:14px 0;border-bottom:1px solid var(--line)}
        .spec-dl dt{font-family:var(--mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--pencil);padding-top:2px}
        .spec-dl dd{margin:0;font-size:14px;color:var(--ink);line-height:1.55}
        .spec-note{color:var(--pencil);font-size:13px;max-width:78ch;margin-top:22px}
        .spec-ask{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:40px;align-items:end}
        @media(max-width:900px){.spec-dl{grid-template-columns:1fr}.spec-ask{grid-template-columns:1fr}}
        @media(max-width:560px){.spec-dl>div{grid-template-columns:1fr;gap:4px}}
      `}</style>
    </main>
  )
}
