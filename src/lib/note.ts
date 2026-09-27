/**
 * Cargo Note deal model. Spec-driven: every function takes a DealSpec (default: the active deal) and market data.
 *
 * Structured the way transactional commodity trade finance is structured (docs/19-deal-structure.md):
 *
 *  1. Self-liquidating. The facility funds one identified purchase and is repaid from that cargo's sale proceeds,
 *     which the buyer's bank pays to the lender, never to the borrower. The lender keeps what it is owed and
 *     releases the remainder (the trader's margin) to the trader.
 *  2. Borrowing base. What can be drawn at any moment is an advance rate per collateral stage against the fixed
 *     sale-contract value under the LC, never more than the trader's actual funding need, never more than the
 *     note buys at spot, and never more than (1 − minimum trader equity) × landed cost.
 *  3. Cost of carry. Interest accrues on what is actually drawn, for the days it is out, ACT/360, with a minimum
 *     interest period per drawing. An arrangement fee is charged once per transaction.
 *  4. Two maturities. The note has an expected maturity (LC collection plus settlement) and a legal final maturity.
 *     The senior coupon is a spread over SOFR and accrues ACT/360 (the USD money-market convention) to the day the
 *     note is actually redeemed.
 *  5. Currency. The LC, the loan and the note are all USD. Holders subscribe in USDT or USDC and are repaid in the
 *     coin they subscribed in; the SPV converts at par through a licensed on/off-ramp. There is no FX leg to hedge.
 *  6. Waterfall at redemption: expenses, senior interest, senior principal, the Manager's origination fee, junior principal, residual split
 *     junior / manager.
 *
 * Every figure is an assumption until the trader's contract prices replace it. Nothing here is a quote.
 */
import { DEAL } from '../deals/index.ts'
import type { CostKey, DealSpec } from '../deals/index.ts'
import { MARKET, BENCHMARK } from './market.ts'

export { MARKET, BENCHMARK }
export type { CostKey }

// ---------------------------------------------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------------------------------------------

export interface DealInputs {
  /** Fixed sale-contract value under the LC, USD. Scales the whole trade. */
  cargoUsd: number
  /** Sale price under the LC, USD per tonne, delivered. Tonnage = cargoUsd / salePerT. Checked against the marker. */
  salePerT: number
  /** Landed cost before insurance, USD per tonne: purchase + rail + handling + ocean. */
  landedPerT: number
  /** Note size, USD, fixed at issue. */
  noteUsd: number
  advanceCap: number
  rate: number
  feePct: number
  /** Manager's origination fee, % of contract value, paid after senior principal. */
  origFeePct: number
  minDays: number
  juniorPct: number
  spread: number
  /** Shortfall on LC collections, % of contract value. */
  loss: number
  /** Day the LC pays. */
  lcDay: number
  costsBorneBy: 'issuer' | 'borrower'
}

export const landedPerT = (spec: DealSpec) => spec.trade.purchasePerT + spec.trade.railPerT + spec.trade.handlingPerT + spec.trade.oceanPerT
export const costsUsd = (spec: DealSpec) => spec.costs.attestation.usd + spec.costs.legal.usd + spec.costs.servicing.usd
const lcDayOf = (spec: DealSpec) => spec.corridor.milestones.find((m) => m.key === spec.corridor.lcKey)!.day
const presentDayOf = (spec: DealSpec) => spec.corridor.milestones.find((m) => m.key === 'present')?.day ?? lcDayOf(spec)

/** Default note size for a cargo: the advance cap on contract value, rounded to the thousand. */
export const defaultNote = (cargoUsd: number, advanceCap: number) => Math.round((cargoUsd * (advanceCap / 100)) / 1000) * 1000

/** The deal's base case: its own terms and the sponsor's trade. */
export function baseInputs(spec: DealSpec = DEAL): DealInputs {
  const t = spec.terms
  return {
    cargoUsd: spec.contractUsd, salePerT: spec.trade.salePerT, landedPerT: landedPerT(spec), noteUsd: t.noteUsd,
    advanceCap: t.advanceCap, rate: t.rate, feePct: t.feePct, origFeePct: t.origFeePct, minDays: t.minDays, juniorPct: t.juniorPct, spread: t.spread,
    loss: 0, lcDay: lcDayOf(spec), costsBorneBy: t.costsBorneBy,
  }
}

/**
 * The Manager's origination fee, % of each cargo's LC value, from series two on. Series two revolves (capital lent about
 * 85% of the time), which is what pays for it: on a closed-end series at 59% the fee would leave an outside junior about
 * 8% a year, so series one and the first cargo carry none. See src/lib/company.ts.
 */
export const SERIES_TWO_ORIG_FEE_PCT = 0.5

/** A series-one cargo of the same deal: US$2m, costs for the borrower's account, no origination fee. */
export function seriesInputs(spec: DealSpec = DEAL, cargoUsd = 2_000_000): DealInputs {
  const b = baseInputs(spec)
  return { ...b, cargoUsd, noteUsd: defaultNote(cargoUsd, b.advanceCap), costsBorneBy: 'borrower', origFeePct: 0 }
}

export const BASE = baseInputs(DEAL)
export const SERIES = seriesInputs(DEAL)
export const AT_MARKER: DealInputs = { ...BASE, salePerT: DEAL.marker.value }
export const TERMS = DEAL.terms

// ---------------------------------------------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------------------------------------------

export interface Draw { day: number; amount: number; stage: string; days: number; chargedDays: number; interest: number }

export function deal(i: DealInputs, benchmark: number = BENCHMARK, spec: DealSpec = DEAL) {
  const t = spec.trade, terms = spec.terms
  const tonnes = i.salePerT > 0 ? i.cargoUsd / i.salePerT : 0
  const costScale = landedPerT(spec) > 0 ? i.landedPerT / landedPerT(spec) : 0
  // --- the trade
  const cost: Record<CostKey, number> = {
    purchase: tonnes * t.purchasePerT * costScale,
    rail: tonnes * t.railPerT * costScale,
    handling: tonnes * t.handlingPerT * costScale,
    ocean: tonnes * t.oceanPerT * costScale,
    insurance: i.cargoUsd * (t.insurancePct / 100),
  }
  const landed = Object.values(cost).reduce((a, b) => a + b, 0)
  const grossMargin = i.cargoUsd - landed
  const vsMarker = (i.salePerT / spec.marker.value - 1) * 100
  const units = Math.ceil(tonnes / t.tonnesPerUnit)

  // --- timing
  const lcDay = Math.max(i.lcDay, presentDayOf(spec))
  const redeemDay = Math.min(lcDay + terms.settlementDays, terms.legalFinal + terms.extension)
  const extended = redeemDay > terms.legalFinal

  // --- facility limit: the note size, capped by the advance rate on contract value and by the trader-equity rule
  const limit = Math.max(0, Math.min(i.noteUsd, i.cargoUsd * (i.advanceCap / 100), landed * (1 - terms.minTraderEquity)))
  // --- borrowing base and drawdowns: draw up to the stage cap, never beyond what the trader has had to pay so far
  const draws: Draw[] = []
  let outstanding = 0, need = 0
  for (const m of spec.corridor.milestones) {
    if (m.day >= lcDay) break
    for (const k of m.pays ?? []) need += cost[k]
    if (m.advance === undefined) continue
    const cap = Math.min(limit, i.cargoUsd * (Math.min(m.advance, i.advanceCap) / 100))
    const amount = Math.max(0, Math.min(cap, need) - outstanding)
    if (amount <= 0) continue
    const days = lcDay - m.day, chargedDays = Math.max(days, i.minDays)
    draws.push({ day: m.day, amount, stage: m.key, days, chargedDays, interest: amount * (i.rate / 100) * (chargedDays / 360) })
    outstanding += amount
  }
  const loan = outstanding
  const firstDraw = draws[0]?.day ?? 0
  const loanDays = lcDay - firstDraw
  const interest = draws.reduce((a, d) => a + d.interest, 0)
  const fee = i.cargoUsd * (i.feePct / 100)
  const costs = costsUsd(spec)
  const borrowerCosts = i.costsBorneBy === 'borrower' ? costs : 0
  const repayDue = loan + interest + fee + borrowerCosts
  const traderEquity = Math.max(0, landed - loan)

  // --- collections and application of proceeds (USD)
  const collections = i.cargoUsd * (1 - i.loss / 100)
  const repaid = Math.min(collections, repayDue)
  const lenderShortfall = repayDue - repaid
  const borrowerRemainder = collections - repaid
  const traderNet = borrowerRemainder - traderEquity
  const usdToNote = Math.max(0, repaid - borrowerCosts)

  // --- the note (USD, subscribed in USDT or USDC): fixed at issue; whatever the limit does not need stays in escrow and is returned at redemption
  const total = i.noteUsd
  const unlent = Math.max(0, total - limit)
  const junior = total * (i.juniorPct / 100)
  const senior = total - junior
  const coupon = benchmark + i.spread
  const seniorInterest = senior * (coupon / 100) * (redeemDay / 360)
  const seniorDue = senior + seniorInterest

  // --- cash back to the note: the LC collections applied to the facility, plus what was never lent. Same currency, no conversion.
  const cashIn = usdToNote + unlent

  // --- waterfall
  const expenses = i.costsBorneBy === 'issuer' ? costs : 0
  let avail = cashIn
  const expensesPaid = Math.min(avail, expenses); avail -= expensesPaid
  const afterExpenses = avail
  const seniorInterestPaid = Math.min(avail, seniorInterest); avail -= seniorInterestPaid
  const seniorPrincipalPaid = Math.min(avail, senior); avail -= seniorPrincipalPaid
  const seniorPaid = seniorInterestPaid + seniorPrincipalPaid
  const origFee = i.cargoUsd * (i.origFeePct / 100)
  const origFeePaid = Math.min(avail, origFee); avail -= origFeePaid
  const juniorPrincipalPaid = Math.min(avail, junior); avail -= juniorPrincipalPaid
  const residual = Math.max(0, avail)
  const managerCarry = residual * terms.carry
  const juniorBack = juniorPrincipalPaid + residual - managerCarry
  const juniorReturn = junior > 0 ? (juniorBack / junior - 1) * 100 : 0
  const juniorReturnPa = juniorReturn * (365 / redeemDay)
  const seniorCover = seniorDue > 0 ? afterExpenses / seniorDue : 0

  // --- metrics in the register lenders use
  const allIn = interest + fee + borrowerCosts
  const allInPa = loan > 0 && loanDays > 0 ? (allIn / loan) * (360 / loanDays) * 100 : 0
  const ltv = loan / i.cargoUsd
  const collateralCover = repayDue > 0 ? i.cargoUsd / repayDue : 0
  const traderEquityPct = landed > 0 ? traderEquity / landed : 0
  const minUsd = seniorDue + expenses - unlent + borrowerCosts // the origination fee sits below the senior, so it does not move the senior's break-even
  const lossBreakeven = Math.max(0, (1 - minUsd / i.cargoUsd) * 100)

  return {
    tonnes, units, cost, landed, grossMargin, grossMarginPct: (grossMargin / i.cargoUsd) * 100, vsMarker, marginOk: (grossMargin / i.cargoUsd) * 100 >= terms.minMarginPct,
    lcDay, redeemDay, extended, legalFinal: terms.legalFinal,
    limit, draws, loan, firstDraw, loanDays, interest, fee, costsUsd: costs, borrowerCosts, repayDue, traderEquity, traderEquityPct,
    collections, repaid, lenderShortfall, borrowerRemainder, traderNet, traderNetPct: (traderNet / i.cargoUsd) * 100, usdToNote,
    total, unlent, senior, junior, coupon, seniorInterest, seniorDue,
    cashIn,
    expenses, expensesPaid, afterExpenses, seniorInterestPaid, seniorPrincipalPaid, seniorPaid, origFee, origFeePaid, juniorPrincipalPaid, residual, managerCarry, juniorBack, juniorReturn, juniorReturnPa, seniorCover,
    allIn, allInPct: loan > 0 ? (allIn / loan) * 100 : 0, allInPa, ltv, collateralCover, lossBreakeven,
  }
}

export type Deal = ReturnType<typeof deal>

/** Senior coverage (%) across a range of LC shortfalls, for a given junior first-loss share. */
export function coverageCurve(i: DealInputs, benchmark: number, losses: number[], juniorPct: number, spec: DealSpec = DEAL) {
  return losses.map((loss) => deal({ ...i, loss, juniorPct }, benchmark, spec).seniorCover * 100)
}

/** Cash flows of the note in USD, base case. Positive = into the SPV / note contract. Sums to zero. */
export function cashFlows(benchmark: number = BENCHMARK, spec: DealSpec = DEAL) {
  const b = baseInputs(spec)
  const m = deal(b, benchmark, spec)
  const P = spec.parties
  const usd = (v: number) => `US$${Math.round(v).toLocaleString('en-US')}`
  const stageLabel = (key: string) => spec.corridor.milestones.find((x) => x.key === key)?.label.split(' · ')[0].toLowerCase() ?? key
  const flows = [
    { day: 0, label: 'Senior subscription', sub: 'USDT or USDC from noteholders at par', value: m.senior },
    { day: 0, label: 'Junior subscription', sub: `USDC from ${P.founder.name}, first loss`, value: m.junior },
    ...m.draws.map((d, k) => ({ day: d.day, label: `Drawdown ${k + 1} · ${stageLabel(d.stage)}`, sub: `${usd(d.amount)} to ${P.trader.name}`, value: -d.amount })),
    { day: m.lcDay, label: 'Facility repaid from the LC', sub: `${usd(m.usdToNote)} of the ${usd(m.collections)} LC${m.unlent > 0.5 ? `, plus ${usd(m.unlent)} never lent` : ''}`, value: m.cashIn },
    { day: m.redeemDay, label: 'Transaction costs', sub: `five signatures and the paperwork, borne by ${b.costsBorneBy === 'issuer' ? 'the issuer' : 'the borrower'}`, value: -m.expensesPaid },
    { day: m.redeemDay, label: 'Senior coupon', sub: `${m.coupon.toFixed(2)}% p.a. × ${m.redeemDay}/360`, value: -m.seniorInterestPaid },
    { day: m.redeemDay, label: 'Senior principal', sub: 'in the coin subscribed, at par', value: -m.seniorPrincipalPaid },
    { day: m.redeemDay, label: 'Manager origination fee', sub: `${b.origFeePct}% of the LC value, paid only after senior principal`, value: -m.origFeePaid },
    { day: m.redeemDay, label: 'Junior principal and residual', sub: `what is left after the senior, less ${P.manager.name}'s ${Math.round(spec.terms.carry * 100)}% of any residual`, value: -m.juniorBack },
  ]
  if (m.managerCarry > 0) flows.push({ day: m.redeemDay, label: 'Manager carry', sub: `${Math.round(spec.terms.carry * 100)}% of the residual`, value: -m.managerCarry })
  return flows
}

/** Corridor schedule for the timeline: legs, advance steps and events, from the spec. */
export function corridorOf(spec: DealSpec = DEAL) {
  return {
    end: spec.terms.legalFinal,
    legs: spec.corridor.legs,
    steps: spec.corridor.milestones.filter((m) => m.advance !== undefined && m.day > 0).map((m) => ({ day: m.day, advance: m.advance! })),
    events: spec.corridor.milestones.map((m) => ({ day: m.day, label: m.label, who: m.who })),
  }
}
export const corridor = corridorOf(DEAL)

/** Per-cargo economics for the note, from the model: revenue lines, cost lines, net before losses. */
export function unitEconomics(benchmark: number = BENCHMARK, spec: DealSpec = DEAL) {
  const panel = (title: string, i: DealInputs) => {
    const m = deal(i, benchmark, spec)
    const items = [
      { label: `Interest ${i.rate}% p.a. · ${m.loanDays} days`, value: m.interest },
      { label: `Arrangement fee ${i.feePct}% · once`, value: m.fee },
      { label: spec.costs.attestation.label, value: -spec.costs.attestation.usd },
      { label: spec.costs.legal.label, value: -spec.costs.legal.usd },
      { label: spec.costs.servicing.label, value: -spec.costs.servicing.usd },
    ]
    const net = items.reduce((a, b) => a + b.value, 0)
    return { title, items, net, m, borne: i.costsBorneBy }
  }
  const b = baseInputs(spec), s = seriesInputs(spec)
  return {
    first: panel(`US$${(b.cargoUsd / 1000).toFixed(0)}k first cargo`, b),
    series: panel(`US$${(s.cargoUsd / 1e6).toFixed(0)}m series cargo`, s),
  }
}

/** Series one, aggregated: n cargoes of the series size, run two at a time over one legal-final period. */
export function seriesOne(benchmark: number = BENCHMARK, cargoes = 4, concurrent = 2, expectedLossPa = 2, spec: DealSpec = DEAL, origFeePct = 0) {
  const s = { ...seriesInputs(spec), origFeePct }
  const m = deal(s, benchmark, spec)
  const days = spec.terms.legalFinal
  const total = m.total * concurrent
  const senior = m.senior * concurrent, junior = m.junior * concurrent
  const seniorCoupon = senior * (m.coupon / 100) * (days / 360)
  const revenueUsd = (m.interest + m.fee) * cargoes
  const servicingUsd = spec.costs.servicing.usd * cargoes
  const avgOutstanding = (m.draws.reduce((a, d) => a + d.amount * d.days, 0) * cargoes) / days
  const expectedLossUsd = avgOutstanding * (expectedLossPa / 100) * (days / 360)
  const origFeeUsd = s.cargoUsd * (s.origFeePct / 100) * cargoes
  const toJunior = revenueUsd - seniorCoupon - servicingUsd - expectedLossUsd - origFeeUsd
  const carry = Math.max(0, toJunior) * spec.terms.carry
  const juniorNet = toJunior - carry
  return {
    cargoes, concurrent, total, senior, junior, coupon: m.coupon, seniorCoupon, revenueUsd, servicingUsd, origFeeUsd, avgOutstanding, expectedLossPa, expectedLossUsd,
    toJunior, carry, juniorNet, juniorReturn: (juniorNet / junior) * 100, juniorReturnPa: (juniorNet / junior) * 100 * (365 / days),
    utilisation: avgOutstanding / total,
  }
}
