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
 *     The senior coupon accrues ACT/365 (Frankencoin's savings convention) to the day the note is actually redeemed.
 *  5. Currency. The loan is USD, the note is CHF. The SPV sells the expected USD repayment forward for CHF at close;
 *     the forward is priced off the USD and CHF money-market rates plus the cross-currency basis.
 *  6. Waterfall at redemption: expenses, senior interest, senior principal, junior principal, residual split
 *     junior / manager.
 *
 * Every figure is an assumption until the trader's contract prices replace it. Nothing here is a quote.
 */
import { DEAL } from '../deals/index.ts'
import type { Collateral, CollateralControl, CostKey, DealSpec } from '../deals/index.ts'
import { MARKET, LEAD_RATE_FALLBACK, SUPPLY_FALLBACK } from './market.ts'

export { MARKET, LEAD_RATE_FALLBACK, SUPPLY_FALLBACK }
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
  /** Note size, in the note's currency, fixed at issue. */
  noteChf: number
  /** The note's currency. 'USD' matches the trade and removes the swap; 'CHF' does not (docs/26-currency.md). */
  noteCcy: 'CHF' | 'USD'
  advanceCap: number
  rate: number
  feePct: number
  minDays: number
  juniorPct: number
  spread: number
  /** USD/CHF spot at close (CHF per USD). */
  usdchf0: number
  hedge: boolean
  usdRate: number
  chfRate: number
  /** Cross-currency basis on the CHF leg, bp p.a. Covered interest parity has not held since 2008. */
  basisBps: number
  /** Move of USD against CHF by redemption, % (unhedged exposure only). */
  fxMove: number
  /** Shortfall on LC collections, % of contract value. */
  loss: number
  /** Day the LC pays. */
  lcDay: number
  costsBorneBy: 'issuer' | 'borrower'
  /**
   * What the credit does (docs/22-trade-finance-canon.md, 4.1, 4.5, 4.18). `paid`: complying presentation, paid on lcDay.
   * `cured`: first presentation discrepant, cured and re-presented; paid after the cure period. `collection`: documents
   * refused and sent on collection (URC 522, documents against payment); the buyer pays against documents without a
   * bank undertaking. `failed`: nobody pays against the documents; the SPV sells the goods at the marker less a haircut.
   */
  lcOutcome: 'paid' | 'cured' | 'collection' | 'failed'
  /** Haircut off the marker on a forced sale, % (failed outcome only). */
  liquidationHaircut: number
  /**
   * Lender control over goods in store. A stage marked `requiresCustody` carries its own advance rate only where the
   * keeper has attorned to the lender (a collateral management agreement) or a holding certificate stands in for a
   * short dwell; under a monitoring agreement or nothing, the stage falls back to the in-transit rate.
   */
  collateralControl: CollateralControl
  /** An independent inspector attends loading at origin, so the first stage is advanced against a sighting rather than a forwarder's signature. */
  loadInspection: boolean
}

export const landedPerT = (spec: DealSpec) => spec.trade.purchasePerT + spec.trade.railPerT + spec.trade.handlingPerT + spec.trade.oceanPerT
export const costsUsd = (spec: DealSpec) => spec.costs.attestation.usd + spec.costs.legal.usd + spec.costs.servicing.usd
const lcDayOf = (spec: DealSpec) => spec.corridor.milestones.find((m) => m.key === spec.corridor.lcKey)!.day
const presentDayOf = (spec: DealSpec) => spec.corridor.milestones.find((m) => m.key === 'present')?.day ?? lcDayOf(spec)

/**
 * The control the lender actually has, as opposed to the one the term sheet requires. An agreement that is not
 * executed, or that does not contain attornment and release on the lender's instruction, is not custody whatever it is
 * called (docs/24-bank-standards.md, section 2).
 */
export const effectiveControl = (c: Collateral): CollateralControl =>
  c.executed && c.attornment && c.releaseOnLenderInstruction ? c.control : 'none'

/** Default note size for a cargo: the advance cap converted at spot, rounded to the thousand. */
export const defaultNote = (cargoUsd: number, advanceCap: number, spot: number) => Math.round((cargoUsd * (advanceCap / 100) * spot) / 1000) * 1000

/** Outright forward, CHF per USD: spot adjusted by the CHF and USD money-market rates and the cross-currency basis, ACT/360. */
export function forwardRate(spot: number, usdRate: number, chfRate: number, basisBps: number, days: number) {
  const T = days / 360
  return spot * (1 + (chfRate / 100 + basisBps / 10_000) * T) / (1 + (usdRate / 100) * T)
}

/** The deal's base case: its own terms, the sponsor's trade, market FX and rates. */
export function baseInputs(spec: DealSpec = DEAL): DealInputs {
  const t = spec.terms
  return {
    cargoUsd: spec.contractUsd, salePerT: spec.trade.salePerT, landedPerT: landedPerT(spec), noteChf: t.noteChf, noteCcy: t.noteCcy,
    advanceCap: t.advanceCap, rate: t.rate, feePct: t.feePct, minDays: t.minDays, juniorPct: t.juniorPct, spread: t.spread,
    usdchf0: MARKET.usdchf.value, hedge: true, usdRate: MARKET.sofr.value, chfRate: MARKET.saron.value, basisBps: MARKET.basisBps.value,
    fxMove: 0, loss: 0, lcDay: lcDayOf(spec), costsBorneBy: t.costsBorneBy,
    lcOutcome: 'paid', liquidationHaircut: t.liquidationHaircut, collateralControl: effectiveControl(spec.collateral),
    loadInspection: spec.collateral.loadInspection,
  }
}

/** Note currency per dollar at close: the spot rate for a franc note, one for a dollar note. */
export const noteFx = (i: Pick<DealInputs, 'noteCcy' | 'usdchf0'>) => (i.noteCcy === 'USD' ? 1 : i.usdchf0)

/** A series-scale cargo of the same deal: US$2m, costs for the borrower's account. */
export function seriesInputs(spec: DealSpec = DEAL, cargoUsd = 2_000_000): DealInputs {
  const b = baseInputs(spec)
  return { ...b, cargoUsd, noteChf: defaultNote(cargoUsd, b.advanceCap, noteFx(b)), costsBorneBy: 'borrower' }
}

export const BASE = baseInputs(DEAL)
export const SERIES = seriesInputs(DEAL)
export const AT_MARKER: DealInputs = { ...BASE, salePerT: DEAL.marker.value }
export const TERMS = DEAL.terms

// ---------------------------------------------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------------------------------------------

export interface Draw { day: number; amount: number; stage: string; days: number; chargedDays: number; interest: number }
/** What the trader has had to pay by a milestone against what the facility has funded. The gap is the trader's own working capital. */
export interface FundingGap { day: number; stage: string; need: number; drawn: number; gap: number }

export function deal(i: DealInputs, leadRate: number, supply = SUPPLY_FALLBACK, spec: DealSpec = DEAL) {
  const t = spec.trade, terms = spec.terms
  // --- currency. The trade, the facility and the collection are all in dollars. A franc note therefore has to be
  // swapped, which costs the interest differential plus the cross-currency basis; a dollar note matches the asset and
  // costs nothing to swap. The note's currency also sets the benchmark its coupon is quoted over: the Frankencoin
  // savings lead rate for francs, the USD money-market rate for dollars (docs/26-currency.md).
  const fxExposed = i.noteCcy !== 'USD'
  const fx0 = fxExposed ? i.usdchf0 : 1
  const benchmark = fxExposed ? leadRate : i.usdRate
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
  // Cost lines the issuing bank pays straight out of the credit (transferable credit): never funded, never collected.
  const fromCredit = t.paidFromCredit ?? []
  const fromCreditUsd = fromCredit.reduce((a, k) => a + cost[k], 0)
  const spvContractUsd = i.cargoUsd - fromCreditUsd

  // --- timing: the credit's outcome sets when, and whether, the documents are paid for
  const outcomeDelay = i.lcOutcome === 'cured' ? terms.cureDays : i.lcOutcome === 'collection' ? terms.collectionDays : i.lcOutcome === 'failed' ? terms.cureDays + terms.liquidationDays : 0
  const lcDay = Math.max(i.lcDay, presentDayOf(spec)) + outcomeDelay
  const redeemDay = Math.min(lcDay + terms.settlementDays, terms.legalFinal + terms.extension)
  const extended = redeemDay > terms.legalFinal

  // --- facility limit: what the note buys at spot, capped by the advance rate on contract value and by the trader-equity
  // rule. The equity rule bites on the cost the facility could fund: where the credit pays the producer direct, that
  // money is not the trader's skin in the game and must not count towards it.
  const fundable = landed - fromCreditUsd
  const limit = Math.max(0, Math.min(fx0 > 0 ? i.noteChf / fx0 : 0, i.cargoUsd * (i.advanceCap / 100), fundable * (1 - terms.minTraderEquity)))
  // --- borrowing base and drawdowns: draw up to the stage cap, never beyond what the trader has had to pay so far
  // A stage that depends on the lender holding the goods carries its own advance rate only where the keeper has
  // attorned to the lender under a collateral management agreement, or a holding certificate stands in for a short
  // dwell. Under a monitoring agreement, or nothing, a receipt "to the SPV's order" is paper and the stage falls back
  // to the in-transit rate (docs/24-bank-standards.md, section 2; HFW on Scipion v Vallis).
  const custodyOk = i.collateralControl === 'cma' || i.collateralControl === 'holding-certificate'
  const draws: Draw[] = []
  const fundingGaps: FundingGap[] = []
  let outstanding = 0, need = 0, sighted = false
  for (const m of spec.corridor.milestones) {
    if (m.day >= lcDay) break
    for (const k of m.pays ?? []) if (!fromCredit.includes(k)) need += cost[k]
    // Nothing is advanced until an independent party has seen the goods. A load-port inspection, where the sponsor
    // buys one, makes the first stage a sighting; without it the first sighting is the assay in the bonded zone and
    // the trader funds the purchase from its own cash until then.
    if (m.sighting || (i.loadInspection && m.day > 0)) sighted = true
    if (m.advance !== undefined && sighted) {
      const stageAdvance = m.requiresCustody && !custodyOk ? Math.min(m.advance, terms.advanceInTransit) : m.advance
      const cap = Math.min(limit, i.cargoUsd * (Math.min(stageAdvance, i.advanceCap) / 100))
      const amount = Math.max(0, Math.min(cap, need) - outstanding)
      if (amount > 0) {
        const days = lcDay - m.day, chargedDays = Math.max(days, i.minDays)
        draws.push({ day: m.day, amount, stage: m.key, days, chargedDays, interest: amount * (i.rate / 100) * (chargedDays / 360) })
        outstanding += amount
      }
    }
    fundingGaps.push({ day: m.day, stage: m.key, need, drawn: outstanding, gap: Math.max(0, need - outstanding) })
  }
  const peakFundingGap = fundingGaps.reduce((a, g) => Math.max(a, g.gap), 0)
  const loan = outstanding
  const firstDraw = draws[0]?.day ?? 0
  const loanDays = lcDay - firstDraw
  const interest = draws.reduce((a, d) => a + d.interest, 0)
  // Average outstanding over the life of the loan, so a cost can be annualised money-weighted rather than on the peak.
  const avgOutstanding = loanDays > 0 ? draws.reduce((a, d) => a + d.amount * d.days, 0) / loanDays : 0
  // An arrangement fee is charged on what is arranged. On contract value it is the market's usual basis; on a facility
  // much smaller than the contract (the transferable shape) that basis produces a nonsense annualised cost.
  const fee = (terms.feeBasis === 'facility' ? limit : i.cargoUsd) * (i.feePct / 100)
  const costs = costsUsd(spec)
  const borrowerCosts = i.costsBorneBy === 'borrower' ? costs : 0
  const repayDue = loan + interest + fee + borrowerCosts
  const traderEquity = Math.max(0, landed - fromCreditUsd - loan)

  // --- collections and application of proceeds (USD). Paid, cured or on collection: the contract price less any shortfall.
  //     Failed: a forced sale of the goods at the marker, less the haircut and the costs of selling them.
  // The haircut is taken off the published marker, which sits above the contract price, so a "25% haircut" is a
  // smaller discount to what the buyer had agreed to pay. Both are reported, because only the second is intuitive.
  const liquidationValue = Math.max(0, tonnes * spec.marker.value * (1 - i.liquidationHaircut / 100) - terms.liquidationCostUsd)
  const liquidationDiscountToContract = i.cargoUsd > 0 ? (1 - (tonnes * spec.marker.value * (1 - i.liquidationHaircut / 100)) / i.cargoUsd) * 100 : 0
  const collections = i.lcOutcome === 'failed' ? liquidationValue : spvContractUsd * (1 - i.loss / 100)
  const repaid = Math.min(collections, repayDue)
  const lenderShortfall = repayDue - repaid
  const borrowerRemainder = collections - repaid
  const traderNet = borrowerRemainder - traderEquity
  const usdToNote = Math.max(0, repaid - borrowerCosts)

  // --- the note (CHF): fixed at issue; whatever the limit does not need stays in escrow and is returned at redemption
  const total = i.noteChf
  const unlent = Math.max(0, total - limit * fx0)
  const junior = total * (i.juniorPct / 100)
  const senior = total - junior
  const coupon = benchmark + i.spread
  const seniorInterest = senior * (coupon / 100) * (redeemDay / 365)
  const seniorDue = senior + seniorInterest

  // --- FX: forward priced off the two money-market rates plus the basis; hedge the expected USD repayment
  const forward = fxExposed ? forwardRate(i.usdchf0, i.usdRate, i.chfRate, i.basisBps, redeemDay) : 1
  const spot1 = fxExposed ? i.usdchf0 * (1 + i.fxMove / 100) : 1
  const hedgeNotional = i.hedge ? loan + interest + fee : 0
  const hedgeCost = hedgeNotional * (fx0 - forward)
  const chfIn = usdToNote * spot1 + hedgeNotional * (forward - spot1) + unlent
  const usdchf1 = usdToNote > 0 ? (chfIn - unlent) / usdToNote : spot1

  // --- waterfall
  const expenses = i.costsBorneBy === 'issuer' ? costs * fx0 : 0
  let avail = chfIn
  const expensesPaid = Math.min(avail, expenses); avail -= expensesPaid
  const afterExpenses = avail
  const seniorInterestPaid = Math.min(avail, seniorInterest); avail -= seniorInterestPaid
  const seniorPrincipalPaid = Math.min(avail, senior); avail -= seniorPrincipalPaid
  const seniorPaid = seniorInterestPaid + seniorPrincipalPaid
  const juniorPrincipalPaid = Math.min(avail, junior); avail -= juniorPrincipalPaid
  const residual = Math.max(0, avail)
  const managerCarry = residual * terms.carry
  const juniorBack = juniorPrincipalPaid + residual - managerCarry
  const juniorReturn = junior > 0 ? (juniorBack / junior - 1) * 100 : 0
  // Annualising a one-off loss is meaningless: a −28% cargo is not a −256% p.a. investment. Only gains are annualised.
  const juniorReturnPa = juniorReturn > 0 ? juniorReturn * (365 / redeemDay) : 0
  const seniorCover = seniorDue > 0 ? afterExpenses / seniorDue : 0

  // --- metrics in the register lenders use
  const allIn = interest + fee + borrowerCosts
  const allInPa = avgOutstanding > 0 && loanDays > 0 ? (allIn / avgOutstanding) * (360 / loanDays) * 100 : 0
  const ltv = loan / i.cargoUsd
  const collateralCover = repayDue > 0 ? spvContractUsd / repayDue : 0
  const traderEquityPct = landed > 0 ? traderEquity / landed : 0
  const usdBase = loan + interest + fee
  const fxBreakeven = fxExposed && usdBase > 0 ? ((seniorDue + expenses - unlent) / (usdBase * fx0) - 1) * 100 : 0
  // USD the SPV must collect for the senior to be paid in full, given the hedge already booked
  const minUsd = (seniorDue + expenses - unlent - hedgeNotional * (forward - spot1)) / spot1 + borrowerCosts
  const lossBreakeven = Math.max(0, (1 - minUsd / spvContractUsd) * 100)
  // Haircut off the marker at which a forced sale just covers the senior. Exact when lcOutcome is 'failed' (the hedge
  // settles on that branch's dates); see failureCase() for the number the pages quote.
  const haircutBreakeven = tonnes * spec.marker.value > 0 ? (1 - (minUsd + terms.liquidationCostUsd) / (tonnes * spec.marker.value)) * 100 : 0

  // --- the trader's economics against the industry (Commodities Demystified p.56: "3 percent or less")
  const industryMarginPct = terms.industryMarginPct
  const financeShareOfMargin = grossMargin > 0 ? allIn / grossMargin : Infinity
  // purchase price per tonne at which the trader's net after finance is zero, holding freight and the facility as drawn
  const breakEvenPurchasePerT = tonnes > 0 ? (i.cargoUsd - allIn - (cost.rail + cost.handling + cost.ocean + cost.insurance)) / tonnes : 0
  const netAtIndustryMargin = i.cargoUsd * (industryMarginPct / 100) - allIn

  // --- what the note costs in the trade's own currency (docs/26-currency.md)
  // Selling the expected dollars forward gives up the interest differential plus the cross-currency basis. Expressed
  // as a rate, that is the drag a franc note carries and a dollar note does not.
  const fxDragPa = fxExposed && redeemDay > 0 && fx0 > 0 ? ((fx0 - forward) / fx0) * (360 / redeemDay) * 100 : 0
  // The senior's cost of funds measured in dollars: the coupon it is paid, plus the cost of swapping it into dollars.
  // This is the number to hold against the borrower rate, and for a franc note it is higher than the coupon suggests.
  const swappedSeniorCostPa = coupon + fxDragPa
  // The borrower rate at which interest alone covers the senior's swapped cost, given how long the note lives and how
  // long the money is actually out. Where this exceeds the rate charged, the arrangement fee is carrying the structure.
  const seniorCostUsd = (senior / fx0) * (swappedSeniorCostPa / 100) * (redeemDay / 365)
  const rateToCoverSenior = avgOutstanding > 0 && loanDays > 0 ? (seniorCostUsd / avgOutstanding) * (360 / loanDays) * 100 : 0
  const interestCoversSenior = interest >= seniorCostUsd

  return {
    tonnes, units, cost, landed, grossMargin, grossMarginPct: (grossMargin / i.cargoUsd) * 100, vsMarker, marginOk: (grossMargin / i.cargoUsd) * 100 >= terms.minMarginPct,
    fromCreditUsd, spvContractUsd,
    noteCcy: i.noteCcy, fxExposed, fx0, benchmark, fxDragPa, swappedSeniorCostPa, seniorCostUsd, rateToCoverSenior, interestCoversSenior,
    lcDay, redeemDay, extended, legalFinal: terms.legalFinal, outcomeDelay,
    custodyOk, collateralControl: i.collateralControl, loadInspection: i.loadInspection, fundingGaps, peakFundingGap,
    limit, draws, loan, firstDraw, loanDays, interest, fee, costsUsd: costs, borrowerCosts, repayDue, traderEquity, traderEquityPct,
    collections, liquidationValue, liquidationDiscountToContract, avgOutstanding, repaid, lenderShortfall, borrowerRemainder, traderNet, traderNetPct: (traderNet / i.cargoUsd) * 100, usdToNote,
    total, unlent, senior, junior, coupon, seniorInterest, seniorDue,
    forward, spot1, hedgeNotional, hedgeCost, chfIn, usdchf1,
    expenses, expensesPaid, afterExpenses, seniorInterestPaid, seniorPrincipalPaid, seniorPaid, juniorPrincipalPaid, residual, managerCarry, juniorBack, juniorReturn, juniorReturnPa, seniorCover,
    allIn, allInPct: loan > 0 ? (allIn / loan) * 100 : 0, allInPa, ltv, collateralCover, fxBreakeven, lossBreakeven, haircutBreakeven,
    industryMarginPct, financeShareOfMargin, breakEvenPurchasePerT, netAtIndustryMargin,
    shareOfSupply: fxExposed ? (total / supply) * 100 : 0,
  }
}

/** The failed-credit case for a set of inputs: the goods sold at the marker less the haircut, and the haircut that just covers the senior. */
export function failureCase(i: DealInputs, leadRate: number, supply = SUPPLY_FALLBACK, spec: DealSpec = DEAL) {
  const m = deal({ ...i, lcOutcome: 'failed' }, leadRate, supply, spec)
  return { m, haircutBreakeven: m.haircutBreakeven }
}

export type Deal = ReturnType<typeof deal>

/**
 * The same deal funded in francs and in dollars, side by side (docs/26-currency.md).
 *
 * The trade is in dollars. A franc note must therefore be swapped, and the swap costs the interest differential plus
 * the cross-currency basis. The difference between the two shapes is not a market view: it is the premium the
 * Frankencoin savings rate pays over SARON, plus the basis, and it is paid every year the structure exists.
 *
 * The note is resized so both shapes buy the same facility, so every other line is comparable.
 */
export function currencyShapes(leadRate: number, spec: DealSpec = DEAL, cargoes = 4, concurrent = 2) {
  const rate = MARKET.usdchf.value
  const twinSpec = (s: DealSpec): DealSpec => {
    const toUsd = s.terms.noteCcy === 'CHF'
    const size = toUsd ? s.terms.noteChf / rate : s.terms.noteChf * rate
    return { ...s, id: `${s.id}-${toUsd ? 'USD' : 'CHF'}`, terms: { ...s.terms, noteCcy: toUsd ? 'USD' : 'CHF', noteChf: Math.round(size / 1000) * 1000 } }
  }
  const twin = twinSpec(spec)
  const shape = (s: DealSpec) => {
    const m = deal(baseInputs(s), leadRate, SUPPLY_FALLBACK, s)
    const series = seriesOne(leadRate, cargoes, concurrent, 2, s)
    const sm = deal(seriesInputs(s), leadRate, SUPPLY_FALLBACK, s)
    // Interest earned across the series, in the note's currency, net of the forwards bought to repatriate it.
    const seriesInterest = sm.interest * cargoes * m.fx0 - series.hedgeCostChf
    return { spec: s, ccy: m.noteCcy, m, series, seriesInterest, seniorShortfall: series.seniorCoupon - seriesInterest }
  }
  const a = shape(spec), b = shape(twin)
  const chf = a.ccy === 'CHF' ? a : b
  const usd = a.ccy === 'USD' ? a : b
  return {
    chf, usd,
    /** What the franc costs the structure, per year, over a dollar note: the savings premium over SARON plus the basis. */
    francPremiumPa: chf.m.swappedSeniorCostPa - usd.m.swappedSeniorCostPa,
    savingsPremiumOverSaron: leadRate - MARKET.saron.value,
    basisPa: -MARKET.basisBps.value / 100,
  }
}

/** Senior coverage (%) across a USD/CHF move range with the hedge off, for a given LC shortfall. */export function coverageCurve(i: DealInputs, leadRate: number, moves: number[], loss: number, spec: DealSpec = DEAL) {
  return moves.map((fxMove) => deal({ ...i, hedge: false, fxMove, loss }, leadRate, SUPPLY_FALLBACK, spec).seniorCover * 100)
}

/** Cash flows of the note in CHF, base case. Positive = into the SPV / note contract. Sums to zero. */
export function cashFlows(leadRate: number, spec: DealSpec = DEAL) {
  const b = baseInputs(spec)
  const m = deal(b, leadRate, SUPPLY_FALLBACK, spec)
  const P = spec.parties
  const fx = noteFx(b)
  const usd = (v: number) => `US$${Math.round(v).toLocaleString('en-CH')}`
  const stageLabel = (key: string) => spec.corridor.milestones.find((x) => x.key === key)?.label.split(' · ')[0].toLowerCase() ?? key
  // Disbursements go to the party being paid, against its document, for the trader's account. Cash never passes
  // through the borrower: a commodity is hard to divert and cash is not (docs/22-trade-finance-canon.md, 4.13).
  const payeeOf: Record<CostKey, string> = { purchase: P.producer.name, rail: P.railCarrier.name, handling: P.terminal.name, ocean: P.carrier.name, insurance: 'the cargo insurer' }
  const payees = (key: string) => {
    const pays = spec.corridor.milestones.find((x) => x.key === key)?.pays ?? []
    const names = [...new Set(pays.map((k) => payeeOf[k]))]
    return names.length ? names.join(' and ') : P.trader.name
  }
  const flows = [
    { day: 0, label: 'Senior subscription', sub: 'ZCHF from noteholders at par', value: m.senior },
    { day: 0, label: 'Junior subscription', sub: `ZCHF from ${P.founder.name}, first loss`, value: m.junior },
    ...m.draws.map((d, k) => ({ day: d.day, label: `Drawdown ${k + 1} · ${stageLabel(d.stage)}`, sub: `${usd(d.amount)} to ${payees(d.stage)} for ${P.trader.name}'s account${b.noteCcy === 'USD' ? '' : `, at USD/CHF ${fx.toFixed(4)}`}`, value: -d.amount * fx })),
    { day: m.lcDay, label: 'Facility repaid from the LC', sub: `${usd(m.usdToNote)} of the ${usd(m.collections)} LC, converted at the forward ${m.forward.toFixed(4)}${m.unlent > 0.5 ? `, plus CHF ${Math.round(m.unlent).toLocaleString('en-CH')} never lent` : ''}`, value: m.chfIn },
    { day: m.redeemDay, label: 'Transaction costs', sub: `five signatures and the paperwork, borne by ${b.costsBorneBy === 'issuer' ? 'the issuer' : 'the borrower'}`, value: -m.expensesPaid },
    { day: m.redeemDay, label: 'Senior coupon', sub: `${m.coupon.toFixed(2)}% p.a. × ${m.redeemDay}/365`, value: -m.seniorInterestPaid },
    { day: m.redeemDay, label: 'Senior principal', sub: 'in ZCHF, at par', value: -m.seniorPrincipalPaid },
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
export function unitEconomics(leadRate: number, spec: DealSpec = DEAL) {
  const panel = (title: string, i: DealInputs) => {
    const m = deal(i, leadRate, SUPPLY_FALLBACK, spec)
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

/**
 * Series two as the canon assumes it (docs/22-trade-finance-canon.md, 4.10): a revolving note. During the replenishment
 * period each slot runs cargoes back to back, a repaid cargo replaced by the next eligible one after a gap; during the
 * run-off no new cargo starts and the note amortises as the last ones pay. The senior earns for the whole life; the
 * question is how much of that life a loan is out.
 */
export function seriesRevolving(leadRate: number, o: { replenishmentDays?: number; runOffDays?: number; concurrent?: number; gapDays?: number; expectedLossPa?: number } = {}, spec: DealSpec = DEAL) {
  const replenishmentDays = o.replenishmentDays ?? 180, concurrent = o.concurrent ?? 2, gapDays = o.gapDays ?? 5, expectedLossPa = o.expectedLossPa ?? 2
  const s = seriesInputs(spec)
  const m = deal(s, leadRate, SUPPLY_FALLBACK, spec)
  // Revolving means the LC proceeds fund the next cargo on receipt, not at note redemption: the reuse cycle is the days
  // the loan is out plus the gap to the next drawing. The note itself lives until the last cargo redeems (the run-off).
  const cycle = m.loanDays + gapDays
  const tail = m.redeemDay - m.firstDraw
  const runOffDays = Math.max(o.runOffDays ?? tail, tail)
  const perSlot = Math.max(1, Math.floor((replenishmentDays + gapDays) / cycle))
  const cargoes = perSlot * concurrent
  const days = replenishmentDays + runOffDays
  const total = m.total * concurrent
  const senior = m.senior * concurrent, junior = m.junior * concurrent
  const seniorCoupon = senior * (m.coupon / 100) * (days / 365)
  const revenueUsd = (m.interest + m.fee) * cargoes
  // Costs are only a charge on the note where the issuer bears them. Where they are for the borrower's account they
  // are collected in repayDue and paid straight out again, so deducting them here as well double-counted them.
  const fx = noteFx(s)
  const costsChf = (s.costsBorneBy === 'issuer' ? costsUsd(spec) * cargoes : 0) * fx
  const loanDaysUsd = m.draws.reduce((a, d) => a + d.amount * d.days, 0)
  const avgOutstanding = (loanDaysUsd * cargoes) / days
  const expectedLossUsd = avgOutstanding * (expectedLossPa / 100) * (days / 365)
  // The forward the SPV books on every cargo costs the difference between spot and the forward. Converting the
  // series' revenue at spot and not charging it overstated the junior; the per-cargo model has always booked it.
  const hedgeCostChf = m.hedgeCost * cargoes
  const toJunior = revenueUsd * fx - seniorCoupon - costsChf - expectedLossUsd * fx - hedgeCostChf
  const carry = Math.max(0, toJunior) * spec.terms.carry
  const juniorNet = toJunior - carry
  return {
    replenishmentDays, runOffDays, days, cycle, gapDays, perSlot, concurrent, cargoes, total, senior, junior, coupon: m.coupon, seniorCoupon, revenueUsd, costsChf, avgOutstanding, expectedLossPa, expectedLossUsd, hedgeCostChf,
    toJunior, carry, juniorNet, juniorReturn: (juniorNet / junior) * 100, juniorReturnPa: (juniorNet / junior) * 100 * (365 / days),
    utilisation: avgOutstanding / (total / fx),
    /** The most a slot can be used with this cargo's drawing profile: the staged draws and the gap cap it below 100% however long the note lives. */
    utilisationCeiling: loanDaysUsd / ((total / fx / concurrent) * cycle),
  }
}

/** Series one, aggregated: n cargoes of the series size, run two at a time over one legal-final period. */
export function seriesOne(leadRate: number, cargoes = 4, concurrent = 2, expectedLossPa = 2, spec: DealSpec = DEAL) {
  const s = seriesInputs(spec)
  const m = deal(s, leadRate, SUPPLY_FALLBACK, spec)
  const days = spec.terms.legalFinal
  const total = m.total * concurrent
  const senior = m.senior * concurrent, junior = m.junior * concurrent
  const seniorCoupon = senior * (m.coupon / 100) * (days / 365)
  const revenueUsd = (m.interest + m.fee) * cargoes
  // As in seriesRevolving: costs are a charge on the note only where the issuer bears them, and the forward booked on
  // each cargo is a real CHF cost that must be charged to the series.
  const fx = noteFx(s)
  const costsChf = (s.costsBorneBy === 'issuer' ? costsUsd(spec) * cargoes : 0) * fx
  const avgOutstanding = (m.draws.reduce((a, d) => a + d.amount * d.days, 0) * cargoes) / days
  const expectedLossUsd = avgOutstanding * (expectedLossPa / 100) * (days / 365)
  const hedgeCostChf = m.hedgeCost * cargoes
  const toJunior = revenueUsd * fx - seniorCoupon - costsChf - expectedLossUsd * fx - hedgeCostChf
  const carry = Math.max(0, toJunior) * spec.terms.carry
  const juniorNet = toJunior - carry
  return {
    cargoes, concurrent, total, senior, junior, coupon: m.coupon, seniorCoupon, revenueUsd, costsChf, avgOutstanding, expectedLossPa, expectedLossUsd, hedgeCostChf,
    toJunior, carry, juniorNet, juniorReturn: (juniorNet / junior) * 100, juniorReturnPa: (juniorNet / junior) * 100 * (365 / days),
    utilisation: avgOutstanding / (total / fx),
  }
}
