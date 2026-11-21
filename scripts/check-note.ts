/**
 * Runs the deal model and checks its accounting identities. `npm run check:note`.
 * Prints the base-case figures the site quotes, so copy and model can be compared by eye.
 */
import { BASE as CN001, AT_MARKER as CN001_AT_MARKER, MARKET, SERIES as SERIES_CARGO, LEAD_RATE_FALLBACK, SUPPLY_FALLBACK, baseInputs, cashFlows, currencyShapes, deal, failureCase, forwardRate, seriesOne, seriesRevolving, unitEconomics, coverageCurve } from '../src/lib/note.ts'
import { DEAL, cn001Transferable } from '../src/deals/index.ts'
import { advance } from '../src/lib/issuance.ts'
const MK = DEAL.marker

let failures = 0
const check = (name: string, ok: boolean, detail = '') => { if (!ok) { failures++; console.error(`✗ ${name} ${detail}`) } else console.log(`✓ ${name}`) }
const near = (a: number, b: number, tol = 0.01) => Math.abs(a - b) <= tol
const f = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d })

const lead = LEAD_RATE_FALLBACK
const m = deal(CN001, lead)

console.log('\nCargo Note 001 · base case')
console.log(`  trade      ${f(m.tonnes)} t in ${m.units} tanks · sale US$${f(CN001.cargoUsd)} at US$${f(CN001.salePerT)}/t (${f(m.vsMarker, 0)}% vs ${MK.commodity} US$${f(MK.value)}) · landed US$${f(m.landed)} · gross margin US$${f(m.grossMargin)} (${f(m.grossMarginPct, 1)}%)`)
console.log(`  costs      purchase ${f(m.cost.purchase)} · rail ${f(m.cost.rail)} · handling ${f(m.cost.handling)} · ocean ${f(m.cost.ocean)} · insurance ${f(m.cost.insurance)}`)
for (const d of m.draws) console.log(`  draw       day ${d.day} · US$${f(d.amount)} · ${d.stage} · ${d.days} days out, ${d.chargedDays} charged · interest US$${f(d.interest, 2)}`)
console.log(`  facility   note CHF ${f(m.total)} buys US$${f(m.total / CN001.usdchf0)} · limit US$${f(m.limit)} · loan US$${f(m.loan)} · unlent CHF ${f(m.unlent)} · LTV ${f(m.ltv * 100, 1)}% · trader equity US$${f(m.traderEquity)} (${f(m.traderEquityPct * 100, 1)}% of landed)`)
check('facility never exceeds 90% of landed cost', m.loan <= m.landed * 0.9 + 1e-9)
check('note = lent francs + unlent francs', near(m.total, m.limit * CN001.usdchf0 + m.unlent, 1e-6))
console.log(`  cost       interest US$${f(m.interest, 2)} + fee US$${f(m.fee)} = all-in US$${f(m.allIn)} · ${f(m.allInPct, 2)}% of loan · ${f(m.allInPa, 1)}% p.a. equivalent over ${m.loanDays} days`)
console.log(`  coverage   LC US$${f(CN001.cargoUsd)} / repay US$${f(m.repayDue)} = ${f(m.collateralCover, 2)}x · trader keeps US$${f(m.borrowerRemainder)} · trader net US$${f(m.traderNet)} (${f(m.traderNetPct, 1)}%)`)
console.log(`  note       CHF ${f(m.total)} = senior ${f(m.senior)} + junior ${f(m.junior)} · coupon ${f(m.coupon, 2)}% · expected redemption day ${m.redeemDay}, legal final ${m.legalFinal}`)
console.log(`  senior due CHF ${f(m.seniorDue, 2)} (interest ${f(m.seniorInterest, 2)}) · fx forward ${m.forward.toFixed(4)} vs spot ${CN001.usdchf0} · hedge cost CHF ${f(m.hedgeCost, 2)}`)
console.log(`  waterfall  in CHF ${f(m.chfIn, 2)} · expenses ${f(m.expensesPaid)} · senior ${f(m.seniorPaid, 2)} · junior ${f(m.juniorBack, 2)} · carry ${f(m.managerCarry, 2)}`)
console.log(`  results    senior cover ${f(m.seniorCover * 100, 1)}% · junior ${f(m.juniorReturn, 1)}% (${f(m.juniorReturnPa, 1)}% p.a.) · fx break-even ${f(m.fxBreakeven, 1)}% unhedged · loss break-even ${f(m.lossBreakeven, 1)}%`)

console.log('\nChecks')
check('draws never exceed the facility limit', m.loan <= m.limit + 1e-9)
check('draws never exceed what the trader has paid out', m.draws.every((d, k) => m.draws.slice(0, k + 1).reduce((a, x) => a + x.amount, 0) <= m.landed + 1e-9))
check('interest = Σ amount × rate × charged days / 360', near(m.interest, m.draws.reduce((a, d) => a + d.amount * (CN001.rate / 100) * (d.chargedDays / 360), 0), 1e-6))
check('collections are fully applied: repaid + remainder', near(m.repaid + m.borrowerRemainder, m.collections, 1e-6))
check('waterfall conserves cash', near(m.expensesPaid + m.seniorPaid + m.juniorPrincipalPaid + m.residual, m.chfIn, 1e-6))
check('junior + carry = principal + residual', near(m.juniorBack + m.managerCarry, m.juniorPrincipalPaid + m.residual, 1e-6))
check('hedged conversion lands on the forward', near(m.usdchf1, m.forward, 1e-9), `${m.usdchf1} vs ${m.forward}`)
check('senior paid in full in the base case', m.seniorCover >= 1)
check('trader equity ≥ 10% of landed cost', m.traderEquityPct >= 0.10, `${(m.traderEquityPct * 100).toFixed(1)}%`)
check('collateral coverage ≥ 1.15x', m.collateralCover >= 1.15)
const flows = cashFlows(lead)
check('cash flows sum to zero', near(flows.reduce((a, x) => a + x.value, 0), 0, 1e-6), String(flows.reduce((a, x) => a + x.value, 0)))

// --- currency: what the note's denomination costs the structure (docs/26-currency.md)
console.log('\nCurrency')
const cs = currencyShapes(lead)
for (const s of [cs.chf, cs.usd]) {
  console.log(`  ${s.ccy} note   coupon ${f(s.m.coupon, 2)}% = benchmark ${f(s.m.benchmark, 2)} + spread ${f(CN001.spread, 2)} · swap drag ${f(s.m.fxDragPa, 2)}% · senior costs ${f(s.m.swappedSeniorCostPa, 2)}% p.a. in dollars against a ${f(CN001.rate, 2)}% borrower rate`)
  console.log(`             series interest net of the hedge ${s.ccy} ${f(s.seriesInterest)} vs senior coupon ${s.ccy} ${f(s.series.seniorCoupon)} → short ${s.ccy} ${f(s.seniorShortfall)} · junior ${f(s.series.juniorReturn, 1)}% (${f(s.series.juniorReturnPa, 0)}% p.a.)`)
}
console.log(`  the franc costs ${f(cs.francPremiumPa, 2)}% p.a. more: the savings premium over SARON ${f(cs.savingsPremiumOverSaron, 2)}% plus the basis ${f(cs.basisPa, 2)}%`)
check('a dollar note on a dollar trade needs no forward and carries no drag', cs.usd.m.fxDragPa === 0 && cs.usd.m.hedgeCost === 0 && !cs.usd.m.fxExposed)
check('a franc note on a dollar trade does', cs.chf.m.fxDragPa > 0 && cs.chf.m.hedgeCost > 0 && cs.chf.m.fxExposed)
check('the franc premium is the savings premium over SARON plus the basis', Math.abs(cs.francPremiumPa - (cs.savingsPremiumOverSaron + cs.basisPa)) < 0.1, `${cs.francPremiumPa.toFixed(2)} vs ${(cs.savingsPremiumOverSaron + cs.basisPa).toFixed(2)}`)
check('the dollar note lowers the senior cost of funds and lifts the junior', cs.usd.m.swappedSeniorCostPa < cs.chf.m.swappedSeniorCostPa && cs.usd.series.juniorReturn > cs.chf.series.juniorReturn)
check('both shapes buy the same facility, so the comparison is like for like', Math.abs(cs.usd.m.limit - cs.chf.m.limit) / cs.chf.m.limit < 0.01)
// The point of the exercise: matching the currency is necessary and not sufficient.
check('interest alone covers the senior in neither shape at the rate charged', cs.chf.seniorShortfall > 0 && cs.usd.seniorShortfall > 0)
check('the franc note is priced below its own cost of funds', cs.chf.m.swappedSeniorCostPa > CN001.rate && cs.usd.m.swappedSeniorCostPa < CN001.rate)


console.log('\nCollateral control')
const C0 = DEAL.collateral
const checklist = ['attornment', 'releaseOnLenderInstruction', 'lenderMayPayFees', 'professionalIndemnity', 'infidelityCover', 'segregationOrIdentification', 'lenderAccessRight', 'goodsInsuredLenderLossPayee'] as const
const have = checklist.filter((k) => C0[k]).length
console.log(`  required ${C0.control} · executed ${C0.executed ? 'yes' : 'NO'} · ${have} of ${checklist.length} drafting points in place · custody recognised by the model: ${m.custodyOk ? 'yes' : 'no'}`)
console.log(`  gaps       ${m.fundingGaps.map((g) => `day ${g.day}: need US$${f(g.need)} drawn US$${f(g.drawn)}${g.gap > 0.5 ? ` gap US$${f(g.gap)}` : ''}`).join(' · ')}`)
console.log(`  peak funding gap US$${f(m.peakFundingGap)} carried by the trader`)
const noCma = deal({ ...CN001, collateralControl: 'none' }, lead)
const sma = deal({ ...CN001, collateralControl: 'sma' }, lead)
console.log(`  without a CMA the bonded stage falls to ${DEAL.terms.advanceInTransit}%: draws ${noCma.draws.map((d) => `US$${f(d.amount)} day ${d.day}`).join(' + ')} · peak gap US$${f(noCma.peakFundingGap)} · interest US$${f(noCma.interest, 2)}`)
check('a monitoring agreement is not custody: same result as none', near(sma.loan, noCma.loan, 1e-9) && near(sma.peakFundingGap, noCma.peakFundingGap, 1e-9))
const gapAt = (x: typeof m, day: number) => x.fundingGaps.find((g) => g.day === day)?.gap ?? 0
// The base case IS the no-custody case, because nothing is signed. The comparison that matters is what an executed
// agreement would buy.
const withCma = deal({ ...CN001, collateralControl: 'cma' }, lead)
console.log(`  with an executed CMA: draws ${withCma.draws.map((d) => `US$${f(d.amount)} day ${d.day}`).join(' + ')} · day-11 gap US$${f(gapAt(withCma, 11))} · interest US$${f(withCma.interest, 2)}`)
check('the model recognises custody only where an agreement is executed and contains attornment', !m.custodyOk && DEAL.collateral.control === 'cma' && !DEAL.collateral.executed)
check('without custody the bonded stage is capped at the in-transit rate', m.draws[0].amount <= CN001.cargoUsd * (DEAL.terms.advanceInTransit / 100) + 1e-9 && m.draws[0].amount < withCma.draws[0].amount)
check('without custody the balance waits for a document of title', m.draws.length > withCma.draws.length && m.draws.at(-1)!.stage === 'ebl')
// The deferred balance is still charged the 30-day minimum, so the interest line is blind to the delay: weak
// collateral control costs the trader working capital, not the note revenue. Worth knowing before pricing it.
check('the delay is absorbed by the minimum interest period, and shows up as working capital instead', near(m.interest, withCma.interest, 1e-9) && gapAt(m, 11) > gapAt(withCma, 11), `interest ${m.interest.toFixed(2)} vs ${withCma.interest.toFixed(2)}, day-11 gap ${Math.round(gapAt(m, 11))} vs ${Math.round(gapAt(withCma, 11))}`)
check('the executed-agreement flag is honest: nothing is signed yet', C0.executed === false && have === 0)

// --- the protocol's own rule: nothing is advanced before an independent party has seen the goods
const withLoad = deal({ ...CN001, loadInspection: true }, lead)
console.log(`  sighting   load inspection ${CN001.loadInspection ? 'bought' : 'NOT bought'}: first drawing day ${m.draws[0]?.day ?? '(none)'}, trader carries US$${f(m.peakFundingGap)} to then`)
console.log(`             with a load inspection: first drawing day ${withLoad.draws[0]?.day}, peak gap US$${f(withLoad.peakFundingGap)}, interest US$${f(withLoad.interest, 2)}`)
check('no money moves before an independent party has seen the goods', m.draws.every((d) => {
  const ms = DEAL.corridor.milestones
  const upTo = ms.slice(0, ms.findIndex((x) => x.key === d.stage) + 1)
  return upTo.some((x) => x.sighting) || CN001.loadInspection
}))
check('a load inspection pulls the first drawing forward and cuts the trader\'s working capital', withLoad.draws[0].day < m.draws[0].day && withLoad.peakFundingGap < m.peakFundingGap)
check('the desk advance rule and the model agree: an assay is required before any advance', (() => {
  const noAssay = advance({ smgs: true, lc: true, assay: false, receipt: false, ebl: false })
  return noAssay.pct === 0 && m.draws.every((d) => d.stage !== 'smgs')
})())

const unh = deal({ ...CN001, hedge: false }, lead)
check('unhedged at spot equals hedged at forward when rates and basis are zero', near(deal({ ...CN001, hedge: false, usdRate: 0, basisBps: 0 }, lead).chfIn, deal({ ...CN001, usdRate: 0, chfRate: 0, basisBps: 0 }, lead).chfIn, 1e-6))
check('unhedged: a weaker dollar lowers CHF in', deal({ ...CN001, hedge: false, fxMove: -10 }, lead).chfIn < unh.chfIn)
check('hedged: a weaker dollar does not change CHF in', near(deal({ ...CN001, fxMove: -10 }, lead).chfIn, m.chfIn, 1e-6))
// calibration: with the market basis, the model forward reproduces the market forward points of the same day
const pips = (days: number) => (forwardRate(MARKET.fwdPoints.spot, MARKET.sofr.value, MARKET.saron.value, MARKET.basisBps.value, days) - MARKET.fwdPoints.spot) * 10_000
console.log(`  forward    model 1M ${f(pips(30), 1)} pips vs market ${MARKET.fwdPoints.m1} · 3M ${f(pips(90), 1)} vs ${MARKET.fwdPoints.m3} (basis ${MARKET.basisBps.value} bp)`)
check('model forward reproduces the 1-month market points within 3 pips', Math.abs(pips(30) - MARKET.fwdPoints.m1) <= 3)
check('model forward reproduces the 3-month market points within 5 pips', Math.abs(pips(90) - MARKET.fwdPoints.m3) <= 5)
const mk = deal(CN001_AT_MARKER, lead)
console.log(`  at marker  US$${f(MK.value)}/t → ${f(mk.tonnes)} t · landed US$${f(mk.landed)} · margin ${f(mk.grossMarginPct, 1)}% · gate ${mk.marginOk ? 'passes' : 'FAILS'}`)
check('the sponsor price passes the margin gate', m.marginOk)
check('the sponsor price sits at or below the feedstock marker', m.vsMarker <= 0)
check('at the marker price the trade still passes the gate', mk.marginOk)
check('rail at the public container quote is under 20% of cargo value', m.cost.rail / CN001.cargoUsd < 0.2)
check('a more negative CHF basis makes the hedge dearer', deal({ ...CN001, basisBps: -60 }, lead).hedgeCost > deal({ ...CN001, basisBps: 0 }, lead).hedgeCost)
check('zero rates and zero basis put the forward on spot', near(deal({ ...CN001, usdRate: 0, chfRate: 0, basisBps: 0 }, lead).forward, CN001.usdchf0, 1e-12))
const be = deal({ ...CN001, hedge: false, fxMove: m.fxBreakeven }, lead)
check('fx break-even puts senior coverage at 100%', near(be.seniorCover, 1, 1e-6), String(be.seniorCover))
const lb = deal({ ...CN001, loss: m.lossBreakeven }, lead)
check('loss break-even puts senior coverage at 100%', near(lb.seniorCover, 1, 1e-6), String(lb.seniorCover))
check('a loss beyond the junior impairs the senior', deal({ ...CN001, loss: 40 }, lead).seniorCover < 1)
const late = deal({ ...CN001, lcDay: 70 }, lead)
check('a late LC costs the borrower more interest and the note more coupon', late.interest > m.interest && late.seniorInterest > m.seniorInterest)
check('a late LC beyond legal final is flagged as extended', deal({ ...CN001, lcDay: 95 }, lead).extended)
check('coverage curve is monotone in the fx move', (() => { const c = coverageCurve(CN001, lead, [-15, -10, -5, 0, 5, 10], 0); return c.every((v, k) => k === 0 || v >= c[k - 1]) })())

// --- what the credit does: paid, cured, on collection, failed (docs/22-trade-finance-canon.md, 4.1, 4.5, 4.18)
console.log('\nThe credit')
const C = DEAL.credit
console.log(`  terms      ${C.form} · rules ${C.rules} · confirmed ${C.confirmed ? 'yes' : 'no'} · sanctions clause ${C.sanctionsClause} · ${C.documentsRequired.length} documents required, ${C.documentsRequired.filter((d) => d.source === 'attestation').length} of them attested on the desk`)
const cured = deal({ ...CN001, lcOutcome: 'cured' }, lead)
const coll = deal({ ...CN001, lcOutcome: 'collection' }, lead)
const { m: failed, haircutBreakeven: hb } = failureCase(CN001, lead)
console.log(`  cured      paid day ${cured.lcDay} (+${cured.outcomeDelay}) · borrower interest US$${f(cured.interest)} · senior cover ${f(cured.seniorCover * 100, 1)}% · junior ${f(cured.juniorReturn, 1)}%`)
console.log(`  collection paid day ${coll.lcDay} (+${coll.outcomeDelay}) without a bank undertaking · senior cover ${f(coll.seniorCover * 100, 1)}%`)
console.log(`  failed     goods sold day ${failed.lcDay} at US$${f(MK.value)}/t less ${CN001.liquidationHaircut}% and US$${f(DEAL.terms.liquidationCostUsd)} costs = US$${f(failed.liquidationValue)} · lender short US$${f(failed.lenderShortfall)} · senior cover ${f(failed.seniorCover * 100, 1)}% · junior ${f(failed.juniorReturn, 1)}% · senior impaired past a ${f(hb, 1)}% haircut`)
check('a cured presentation costs the borrower more interest and the note more coupon', cured.interest > m.interest && cured.seniorInterest > m.seniorInterest)
check('collection pays later than a complying presentation and before liquidation', coll.lcDay > m.lcDay && failed.lcDay > coll.lcDay)
check('a failed credit at the base haircut still covers the senior on CN-001', failed.seniorCover >= 1, `${(failed.seniorCover * 100).toFixed(1)}%`)
check('haircut break-even puts senior coverage at 100% on the failed branch', near(deal({ ...CN001, lcOutcome: 'failed', liquidationHaircut: hb }, lead).seniorCover, 1, 1e-6))
check('a deeper haircut than the break-even impairs the senior', deal({ ...CN001, lcOutcome: 'failed', liquidationHaircut: hb + 5 }, lead).seniorCover < 1)
if (C.expiryDay !== undefined) check('documents are presented before the credit expires', m.lcDay - DEAL.terms.settlementDays <= C.expiryDay)
else console.log('  (expiry and latest shipment dates unknown until the draft credit is seen: no date checks)')

// --- the trader's economics against the industry norm (docs/22-trade-finance-canon.md, 4.8)
console.log('\nThe trader')
console.log(`  margin     gross ${f(m.grossMarginPct, 1)}% vs industry ${m.industryMarginPct}% · finance takes ${f(m.financeShareOfMargin * 100, 0)}% of the gross margin · break-even purchase price US$${f(m.breakEvenPurchasePerT)}/t (assumed US$${f(DEAL.trade.purchasePerT)}/t) · at a ${m.industryMarginPct}% margin the trader would net US$${f(m.netAtIndustryMargin)} after finance`)
check('finance cost is under half of the gross margin at the sponsor prices', m.financeShareOfMargin < 0.5, `${(m.financeShareOfMargin * 100).toFixed(0)}%`)
check('break-even purchase price lies above the assumed purchase price', m.breakEvenPurchasePerT > DEAL.trade.purchasePerT)
const financeShareAtIndustry = m.allIn / (CN001.cargoUsd * (m.industryMarginPct / 100))
console.log(`             at the industry margin finance would take ${f(financeShareAtIndustry * 100, 0)}% of it`)
check('net at the industry margin = margin less all-in', near(m.netAtIndustryMargin, CN001.cargoUsd * (m.industryMarginPct / 100) - m.allIn, 1e-6))

// --- the transferable-credit shape (docs/22-trade-finance-canon.md, 4.14, shape iii)
const T = cn001Transferable
const tb = baseInputs(T)
const tm = deal(tb, lead, SUPPLY_FALLBACK, T)
console.log(`\n${T.name}`)
console.log(`  bank pays  US$${f(tm.fromCreditUsd)} to the renderer out of the master credit · SPV collects US$${f(tm.spvContractUsd)} · note CHF ${f(tm.total)} buys US$${f(tm.total / tb.usdchf0)} · loan US$${f(tm.loan)} (${tm.draws.map((d) => `${f(d.amount)} day ${d.day}`).join(' + ')})`)
console.log(`  results    all-in US$${f(tm.allIn)} (${f(tm.allInPa, 0)}% p.a. on ${tm.loanDays} days, fee on the ${T.terms.feeBasis}) · cover ${f(tm.collateralCover, 2)}x · senior cover ${f(tm.seniorCover * 100)}% · junior ${f(tm.juniorReturn, 1)}% · trader net US$${f(tm.traderNet)} on US$${f(tm.traderEquity)} own cash`)
check('transferable: the trader still has its own cash in the cargo', tm.traderEquity > 0)
check('transferable: the fee is charged on the facility, not the contract', near(tm.fee, tm.limit * (tb.feePct / 100), 1e-6))
check('transferable: the note never funds the purchase', tm.loan <= tm.landed - tm.fromCreditUsd + 1e-9)
check('transferable: capital need is under a quarter of the plain loan', tm.loan < m.loan / 4)
check('transferable: the trader keeps the same margin after finance, to the dollar of the fee difference', Math.abs((tm.traderNet + tm.allIn) - (m.traderNet + m.allIn)) < 1)
check('transferable: waterfall conserves cash', near(tm.expensesPaid + tm.seniorPaid + tm.juniorPrincipalPaid + tm.residual, tm.chfIn, 1e-6))
console.log(`  at 100k    ${tm.seniorCover < 1 ? 'the senior is impaired' : 'the senior is covered'}: a CHF ${f(tm.total)} note ${tm.expensesPaid > 0 ? `carrying CHF ${f(tm.expensesPaid)} of issuer-borne costs` : ''} earns US$${f(tm.interest + tm.fee)}`)
// the same shape at series scale, costs for the borrower's account, note sized to the logistics need
const ts = { ...tb, cargoUsd: 2_000_000, costsBorneBy: 'borrower' as const }
ts.noteChf = Math.round((2_000_000 * ((T.trade.railPerT + T.trade.handlingPerT + T.trade.oceanPerT) / T.trade.salePerT + T.trade.insurancePct / 100) * ts.usdchf0) / 1000) * 1000
const tsm = deal(ts, lead, SUPPLY_FALLBACK, T)
console.log(`  at 2m      note CHF ${f(tsm.total)} · loan US$${f(tsm.loan)} vs US$${f(deal(SERIES_CARGO, lead).loan)} plain · revenue US$${f(tsm.interest + tsm.fee)} vs US$${f(deal(SERIES_CARGO, lead).interest + deal(SERIES_CARGO, lead).fee)} · senior cover ${f(tsm.seniorCover * 100)}% · junior ${f(tsm.juniorReturn, 1)}% (${f(tsm.juniorReturnPa, 0)}% p.a.) · borrower all-in ${f(tsm.allInPa, 0)}% p.a. on the logistics loan`)
check('transferable at series scale covers the senior', tsm.seniorCover >= 1)

const s = deal(SERIES_CARGO, lead)
console.log(`\nSeries cargo · US$${f(SERIES_CARGO.cargoUsd)}`)
console.log(`  loan US$${f(s.loan)} · interest US$${f(s.interest)} · fee US$${f(s.fee)} · all-in ${f(s.allInPa, 1)}% p.a. · note CHF ${f(s.total)} · senior due CHF ${f(s.seniorDue)} · senior cover ${f(s.seniorCover * 100)}% · junior ${f(s.juniorReturn, 1)}% (${f(s.juniorReturnPa, 0)}% p.a.)`)
check('series: borrower-borne costs reach the lender', s.usdToNote > 0 && near(s.repaid - s.usdToNote, s.borrowerCosts, 1e-6))
const u = unitEconomics(lead)
console.log(`  unit economics · first: net US$${f(u.first.net)} · series: net US$${f(u.series.net)}`)
const so = seriesOne(lead)
console.log(`\nSeries one · ${so.cargoes} cargoes, ${so.concurrent} at a time`)
console.log(`  capital CHF ${f(so.total)} (senior ${f(so.senior)}, junior ${f(so.junior)}) · revenue US$${f(so.revenueUsd)} · senior coupon CHF ${f(so.seniorCoupon)} · hedge CHF ${f(so.hedgeCostChf)} · EL ${so.expectedLossPa}% p.a. = US$${f(so.expectedLossUsd)} · utilisation ${f(so.utilisation * 100)}%`)
console.log(`  to junior CHF ${f(so.toJunior)} · carry CHF ${f(so.carry)} · junior net CHF ${f(so.juniorNet)} = ${f(so.juniorReturn, 1)}% for 90 days (${f(so.juniorReturnPa, 0)}% p.a.)`)

// --- series two, revolving (docs/22-trade-finance-canon.md, 4.10)
for (const r of [seriesRevolving(lead), seriesRevolving(lead, { replenishmentDays: 365 })]) {
  console.log(`\nSeries two, revolving · ${r.replenishmentDays}-day replenishment + ${r.runOffDays}-day run-off = ${r.days} days · ${r.perSlot} cargoes per slot × ${r.concurrent} slots = ${r.cargoes} cargoes (loan out ${r.cycle - r.gapDays} days + ${r.gapDays}-day gap)`)
  console.log(`  capital CHF ${f(r.total)} · revenue US$${f(r.revenueUsd)} · senior coupon CHF ${f(r.seniorCoupon)} · EL US$${f(r.expectedLossUsd)} · utilisation ${f(r.utilisation * 100)}% (ceiling ${f(r.utilisationCeiling * 100)}% with this drawing profile) · junior net CHF ${f(r.juniorNet)} = ${f(r.juniorReturn, 1)}% (${f(r.juniorReturnPa, 0)}% p.a.)`)
  check(`revolving ${r.replenishmentDays}: utilisation above the closed-end series`, r.utilisation > so.utilisation, `${(r.utilisation * 100).toFixed(0)}% vs ${(so.utilisation * 100).toFixed(0)}%`)
  check(`revolving ${r.replenishmentDays}: utilisation below its ceiling`, r.utilisation <= r.utilisationCeiling + 1e-9)
  check(`revolving ${r.replenishmentDays}: run-off covers the last cargo to redemption`, r.runOffDays >= r.cycle - r.gapDays + DEAL.terms.settlementDays)
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
