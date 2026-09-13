import { CN001, COSTS, MARKET, deal } from '../lib/note'
import { useLeadRate } from '../lib/useLeadRate'

/**
 * "Note facts" in the fund-facts register managers use on product pages (structure, share class, minimum, distributions,
 * liquidity, valuation, fees, eligibility, benchmark), set on paper so it reads like the first page of a term sheet.
 */
export default function NoteFacts() {
  const { leadRate, live } = useLeadRate()
  const m = deal(CN001, leadRate)
  const n = (v: number) => Math.round(v).toLocaleString('en-CH')
  const costs = COSTS.attestation + COSTS.legal + COSTS.servicing
  const facts: [string, string][] = [
    ['Instrument', 'Senior secured cargo note, ledger-based security (CO art. 973d), ERC-3643'],
    ['Structure', 'Closed-end, single-cargo, self-liquidating SPV note. No fund, no pool'],
    ['Asset class', 'Trade finance · commodity cargo · transactional'],
    ['Denomination', 'CHF · subscribed, serviced and repaid in ZCHF'],
    ['Note size', `CHF ${n(m.total)}, fixed at issue. Buys a US$${n(m.limit)} facility at the ${MARKET.usdchf.asOf} reference rate of ${CN001.usdchf0} (${Math.round(m.ltv * 100)}% of the US$${n(CN001.cargoUsd)} LC; cap 80%, and 90% of landed cost)`],
    ['Senior / junior', `CHF ${n(m.senior)} / CHF ${n(m.junior)} · junior is first loss, held by the founder`],
    ['Collateral', `${n(m.tonnes)} t rendered animal fat (biofuel feedstock) in ${m.units} ISO tanks, sold to a Korean offtaker at US$${n(CN001.salePerT)}/t CFR Busan under a sight LC (${m.vsMarker.toFixed(0)}% against the ${MARKET.marker.commodity} marker of US$${n(MARKET.marker.value)}/t, ${MARKET.marker.asOf}). Landed cost US$${n(m.landed)} on the public container rail quote and an assumed purchase price; trader funds US$${n(m.traderEquity)} of it`],
    ['Facility', `USD, to Interasia, drawn per attestation: ${m.draws.map((d) => `US$${n(d.amount)} on day ${d.day}`).join(', ')}. ${CN001.rate}% p.a. ACT/360 on drawn balances, ${CN001.minDays}-day minimum interest period, ${CN001.feePct}% arrangement fee once. LTV ${Math.round(m.ltv * 100)}%, LC covers ${m.collateralCover.toFixed(2)}× what is owed`],
    ['Target coupon', `Frankencoin lead rate + ${CN001.spread.toFixed(2)}% p.a., senior · ${m.coupon.toFixed(2)}% at the ${live ? 'live' : 'assumed'} lead rate of ${leadRate.toFixed(2)}%`],
    ['Benchmark', 'Frankencoin savings lead rate, read from mainnet · coupon accrues ACT/365'],
    ['Term', `Expected redemption day ${m.redeemDay} (LC paid day ${m.lcDay} plus settlement) · legal final day ${m.legalFinal} · one 30-day extension in enforcement, disclosed on-chain`],
    ['Distributions', 'Principal and coupon at redemption, from the LC collections, converted at the forward booked at close'],
    ['FX', `USD leg sold forward for CHF at close, priced off SOFR ${MARKET.sofr.value}%, SARON ${MARKET.saron.value}% and a ${MARKET.basisBps.value} bp basis calibrated to market forward points (forward ${m.forward.toFixed(4)} vs spot ${CN001.usdchf0}, cost CHF ${n(m.hedgeCost)}); any unhedged residue sits in the junior`],
    ['Liquidity', 'None. No redemption window, no secondary market promised'],
    ['Valuation', 'Par until redemption; collateral marked by signed assay and location attestations'],
    ['Minimum subscription', 'CHF 5,000 equivalent in ZCHF · indicative, subject to counsel'],
    ['Fees', `No management fee. Manager carry 15% of any junior residual. Transaction costs (US$${n(costs)}: attestation, legal and registry, servicing) borne by the issuer for CN-001; for the borrower's account from series one`],
    ['Waterfall', 'Expenses · senior coupon · senior principal · junior principal · residual 85% junior, 15% manager'],
    ['Eligibility', 'Professional / accredited investors: FinSA art. 36 (CH), SFA s.272A/272B (SG), professional investors (HK), Reg D 506(c) (US)'],
    ['Subscription', 'KYC on the wallet, then subscribe in ZCHF at par through the issuance desk'],
    ['Documents', 'Term sheet, information memorandum, subscription agreement, facility agreement, security package: drafts below'],
  ]
  return (
    <div className="paper" id="facts">
      <div className="paper-head">
        <div>
          <div className="paper-eyebrow">Note facts · indicative</div>
          <h3>Cargo Note 001</h3>
        </div>
        <div className="paper-meta">Zero 1 Labs Cargo Credit Pte. Ltd.<br />Singapore · September 2026 · Draft 0.4</div>
      </div>
      <dl className="paper-grid">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="paper-foot">
        Indicative and subject to definitive documents, counsel review and KYC. Prices, freight and dwell times are assumptions until Interasia's contracts replace them. Not an offer or solicitation; for informational purposes only. An investment in a cargo note involves a high degree of risk and may be considered speculative.
      </p>
      <style>{`
        .paper{background:#f4f0e7;color:#151310;border-radius:var(--radius);padding:clamp(22px,3.4vw,40px);border:1px solid rgba(0,0,0,.08);box-shadow:0 30px 80px rgba(0,0,0,.35)}
        .paper-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-end;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid #151310}
        .paper-eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a6d1f;margin-bottom:8px}
        .paper h3{font-family:var(--display);font-weight:400;font-size:clamp(30px,3.4vw,44px);line-height:1;color:#151310}
        .paper-meta{font-family:var(--mono);font-size:11.5px;line-height:1.5;color:#5d5a52;text-align:right}
        .paper-grid{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:0 40px}
        .paper-grid div{display:grid;grid-template-columns:150px 1fr;gap:14px;padding:11px 0;border-bottom:1px solid rgba(0,0,0,.12)}
        .paper-grid dt{font-size:12.5px;color:#5d5a52;font-weight:500}
        .paper-grid dd{margin:0;font-size:14px;color:#151310;line-height:1.45;font-variant-numeric:tabular-nums}
        .paper-foot{margin-top:18px;font-size:12px;color:#5d5a52;max-width:90ch}
        @media(max-width:900px){.paper-grid{grid-template-columns:1fr}.paper-meta{text-align:left}}
        @media(max-width:520px){.paper-grid div{grid-template-columns:1fr;gap:4px}}
      `}</style>
    </div>
  )
}
