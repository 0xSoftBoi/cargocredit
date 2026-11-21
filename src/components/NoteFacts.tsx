import { BASE, MARKET, costsUsd, deal } from '../lib/note'
import { DEAL, P } from '../deals'
import { useLeadRate } from '../lib/useLeadRate'

/**
 * "Note facts" in the fund-facts register managers use on product pages (structure, share class, minimum, distributions,
 * liquidity, valuation, fees, eligibility, benchmark), set on paper so it reads like the first page of a term sheet.
 * Every value comes from the deal spec and the model.
 */
export default function NoteFacts() {
  const { leadRate, live } = useLeadRate()
  const m = deal(BASE, leadRate)
  const fail = deal({ ...BASE, lcOutcome: 'failed' }, leadRate)
  const n = (v: number) => Math.round(v).toLocaleString('en-CH')
  const t = DEAL.terms
  const facts: [string, string][] = [
    ['Instrument', 'Senior secured cargo note, ledger-based security (CO art. 973d), ERC-3643'],
    ['Structure', 'Closed-end, single-cargo, self-liquidating SPV note. No fund, no pool'],
    ['Asset class', 'Trade finance · commodity cargo · transactional'],
    ['Denomination', `${DEAL.terms.noteCcy} · subscribed, serviced and repaid in ZCHF. The trade, the facility and the letter of credit are all in dollars, so the note is swapped: that costs ${m.fxDragPa.toFixed(2)}% a year and makes the senior's cost of funds ${m.swappedSeniorCostPa.toFixed(2)}% in dollars against a ${DEAL.terms.rate.toFixed(2)}% borrower rate. A dollar note would cost ${(m.swappedSeniorCostPa - m.fxDragPa + MARKET.sofr.value - leadRate).toFixed(2)}%. See 26-currency`],
    ['Note size', `CHF ${n(m.total)}, fixed at issue. Buys a US$${n(m.limit)} facility at the ${MARKET.usdchf.asOf} reference rate of ${BASE.usdchf0} (${Math.round(m.ltv * 100)}% of the US$${n(BASE.cargoUsd)} LC; cap ${t.advanceCap}%, and ${Math.round((1 - t.minTraderEquity) * 100)}% of landed cost)`],
    ['Senior / junior', `CHF ${n(m.senior)} / CHF ${n(m.junior)} · junior is first loss, held by ${P.founder.name}`],
    ['Collateral', `${n(m.tonnes)} t of ${DEAL.trade.commodityShort} in ${m.units} ${DEAL.trade.unit}s, sold to ${P.offtaker.note} at US$${n(BASE.salePerT)}/t CFR ${DEAL.corridor.destination} under a sight LC (${Math.abs(m.vsMarker).toFixed(0)}% ${m.vsMarker < 0 ? 'below' : 'above'} the ${DEAL.marker.commodity} marker of US$${n(DEAL.marker.value)}/t, ${DEAL.marker.asOf}). Landed cost US$${n(m.landed)}; ${P.trader.name} funds US$${n(m.traderEquity)} of it`],
    ['Borrower', `${P.trader.name}: ${P.trader.note}`],
    ['Payment instrument', `Sight documentary credit from ${P.bank.name}, ${DEAL.credit.form}, ${DEAL.credit.confirmed ? 'confirmed' : 'unconfirmed'} · rules ${DEAL.credit.rules} · sanctions clause ${DEAL.credit.sanctionsClause} · ${DEAL.credit.documentsRequired.length} documents required, ${DEAL.credit.documentsRequired.filter((d) => d.source === 'attestation').length} signed on the desk. If nobody pays against the documents, the goods sold at the marker less ${DEAL.terms.liquidationHaircut}% cover the senior ${(fail.seniorCover * 100).toFixed(0)}%`],
    ['Control of the goods', `The bonded stage is advanced against custody, not against a receipt. Required: ${DEAL.collateral.control === 'cma' ? 'a collateral management agreement under which the keeper attorns to the SPV, releases only on its instruction, is insured including infidelity cover, and gives the SPV access' : DEAL.collateral.control}. Status: ${DEAL.collateral.executed ? 'executed' : 'not signed'}. Until it is signed the bonded stage is modelled at the in-transit rate of ${DEAL.terms.advanceInTransit}% and the trader carries US$${n(deal({ ...BASE, collateralControl: 'none' }, leadRate).peakFundingGap)} of its own working capital`],
    ['Facility', `USD, for ${P.trader.name}'s account, each drawing paid to the payee against its document, drawn per attestation: ${m.draws.map((d) => `US$${n(d.amount)} on day ${d.day}`).join(', ')}. ${t.rate}% p.a. ACT/360 on drawn balances, ${t.minDays}-day minimum interest period, ${t.feePct}% arrangement fee once. LTV ${Math.round(m.ltv * 100)}%, LC covers ${m.collateralCover.toFixed(2)}× what is owed`],
    ['Target coupon', `Frankencoin lead rate + ${t.spread.toFixed(2)}% p.a., senior · ${m.coupon.toFixed(2)}% at the ${live ? 'live' : 'assumed'} lead rate of ${leadRate.toFixed(2)}%`],
    ['Benchmark', 'Frankencoin savings lead rate, read from mainnet · coupon accrues ACT/365'],
    ['Term', `Expected redemption day ${m.redeemDay} (LC paid day ${m.lcDay} plus settlement) · legal final day ${m.legalFinal} · one ${t.extension}-day extension in enforcement, disclosed on-chain`],
    ['Distributions', 'Principal and coupon at redemption, from the LC collections, converted at the forward booked at close'],
    ['FX', `USD leg sold forward for CHF at close, priced off SOFR ${MARKET.sofr.value}%, SARON ${MARKET.saron.value}% and a ${MARKET.basisBps.value} bp basis calibrated to market forward points (forward ${m.forward.toFixed(4)} vs spot ${BASE.usdchf0}, cost CHF ${n(m.hedgeCost)}); any unhedged residue sits in the junior`],
    ['Liquidity', 'None. No redemption window, no secondary market promised'],
    ['Valuation', 'Par until redemption; collateral marked by signed assay and location attestations'],
    ['Minimum subscription', `${t.minimumSubscription} · indicative, subject to counsel`],
    ['Fees', `No management fee. ${P.manager.name} takes ${Math.round(t.carry * 100)}% of any junior residual. Transaction costs (US$${n(costsUsd(DEAL))}: attestation, legal and registry, servicing) borne by ${t.costsBorneBy === 'issuer' ? 'the issuer' : 'the borrower'} for ${DEAL.id}; for the borrower's account from series one`],
    ['Waterfall', `Expenses · senior coupon · senior principal · junior principal · residual ${Math.round((1 - t.carry) * 100)}% junior, ${Math.round(t.carry * 100)}% manager`],
    ['Eligibility', 'Professional / accredited investors: FinSA art. 36 (CH), SFA s.272A/272B (SG), professional investors (HK), Reg D 506(c) (US)'],
    ['Subscription', 'KYC on the wallet, then subscribe in ZCHF at par through the issuance desk'],
    ['Documents', 'Term sheet, information memorandum, subscription agreement, facility agreement, security package: drafts below'],
  ]
  return (
    <div className="paper" id="facts">
      <div className="paper-head">
        <div>
          <div className="paper-eyebrow">Note facts · indicative</div>
          <h3>{DEAL.name}</h3>
        </div>
        <div className="paper-meta">{P.issuer.name}<br />{P.issuer.where} · September 2026 · {DEAL.draft}</div>
      </div>
      <dl className="paper-grid">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="paper-foot">
        Indicative and subject to definitive documents, counsel review and KYC. Counterparties are described by role and named only once they have signed. Prices, freight and dwell times are assumptions until the trader's contracts replace them. Not an offer or solicitation; for informational purposes only. An investment in a cargo note involves a high degree of risk and may be considered speculative.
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
