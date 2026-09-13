/**
 * Cargo Note deal model.
 *
 * Structured the way transactional commodity trade finance is structured (docs/19-deal-structure.md):
 *
 *  1. Self-liquidating. The facility funds one identified purchase and is repaid from that cargo's sale proceeds,
 *     which the buyer's bank pays to the lender, never to the borrower. The lender keeps what it is owed and
 *     releases the remainder (the trader's margin) to the trader.
 *  2. Borrowing base. What can be drawn at any moment is an advance rate per collateral stage against the fixed
 *     sale-contract value under the LC, and never more than the trader's actual funding need. Draws happen when a
 *     registered attestor signs the document that moves the cargo into the next stage.
 *  3. Cost of carry. Interest accrues on what is actually drawn, for the days it is out, ACT/360 (the USD money-market
 *     convention), with a minimum interest period per drawing. An arrangement fee is charged once per transaction.
 *  4. Two maturities. The note has an expected maturity (LC collection plus settlement) and a legal final maturity.
 *     The senior coupon accrues ACT/365 (Frankencoin's savings convention) to the day the note is actually redeemed.
 *  5. Currency. The loan is USD, the note is CHF. The SPV sells the expected USD repayment forward for CHF at close;
 *     the forward is priced off the USD and CHF money-market rates and its cost is a line item, not a hope.
 *  6. Waterfall at redemption: expenses, senior interest, senior principal, junior principal, residual 85% junior /
 *     15% manager.
 *
 * Every figure is an assumption until Interasia's contract prices replace it. Nothing here is a quote.
 */

// ---------------------------------------------------------------------------------------------------------------
// The trade: what Interasia buys, moves and sells. Per-tonne, USD. Sources and reasoning in docs/19-deal-structure.md.
// ---------------------------------------------------------------------------------------------------------------

export interface Trade {
  commodity: string
  tonnes: number
  /** Fixed sale price under the offtaker's LC, CFR Busan. Korean industrial pellet imports landed at ~US$122–140/t in mid-2025. */
  salePerT: number
  /** Purchase price FCA plant gate, Mongolia. */
  purchasePerT: number
  /** Rail Ulaanbaatar → Zamyn-Üüd → Tianjin, including transloading at the gauge break. */
  railPerT: number
  /** Bonded terminal in/out, storage and container stuffing at Tianjin. */
  handlingPerT: number
  /** Ocean Tianjin → Busan, containerised. */
  oceanPerT: number
  /** Cargo insurance, % of sale value. */
  insurancePct: number
}

export const CN001_TRADE: Trade = {
  commodity: 'industrial wood pellets (biofuel), ENplus A1 equivalent',
  tonnes: 625, salePerT: 160, purchasePerT: 90, railPerT: 35, handlingPerT: 5, oceanPerT: 14, insurancePct: 0.3,
}

export type CostKey = 'purchase' | 'rail' | 'handling' | 'ocean' | 'insurance'

/** Transaction costs per cargo, USD: the five signatures and the paperwork. Borne by the issuer for CN-001, by the borrower from series one. */
export const COSTS = { attestation: 2_500, legal: 1_500, servicing: 1_000 } as const
export const COST_LABELS: Record<keyof typeof COSTS, string> = { attestation: 'Attestation (SGS, terminal, carrier, bank)', legal: 'Legal, HK charge filing, MonetaGo check', servicing: 'Servicing and monitoring' }

// ---------------------------------------------------------------------------------------------------------------
// The schedule: where the cargo is, who signs, what the trader has to pay that day, what may be drawn.
// ---------------------------------------------------------------------------------------------------------------

export interface Milestone { key: string; day: number; label: string; who: string; advance?: number; pays?: CostKey[] }

export const SCHEDULE: Milestone[] = [
  { key: 'close', day: 0, label: 'Note closes · HK charge registered · LC confirmed', who: 'Companies Registry · KEB Hana', advance: 0 },
  { key: 'smgs', day: 2, label: 'SMGS consignment note signed · supplier paid', who: 'rail carrier', advance: 40, pays: ['purchase'] },
  { key: 'bonded', day: 11, label: 'Assay and warehouse receipt signed · rail and handling paid', who: 'SGS Tianjin · bonded terminal', advance: 80, pays: ['rail', 'handling'] },
  { key: 'ebl', day: 20, label: 'eBL issued to the SPV’s order · ocean freight and insurance paid', who: 'ocean carrier · MLETR platform', advance: 80, pays: ['ocean', 'insurance'] },
  { key: 'discharge', day: 24, label: 'Discharged at Busan', who: 'terminal' },
  { key: 'present', day: 26, label: 'Documents presented under the LC', who: 'SPV → KEB Hana' },
  { key: 'lc', day: 33, label: 'LC paid to the SPV · facility repaid', who: 'KEB Hana', advance: 0 },
  { key: 'redeem', day: 40, label: 'Note redeemed · waterfall paid in ZCHF', who: 'note contract' },
  { key: 'final', day: 90, label: 'Legal final maturity', who: 'term sheet' },
]

export const LEGS = [
  { name: 'Plant gate · Mongolia', from: 0, to: 2 },
  { name: 'Rail · Zamyn-Üüd → Tianjin', from: 2, to: 11 },
  { name: 'Tianjin bonded terminal', from: 11, to: 20 },
  { name: 'At sea · Tianjin → Busan (eBL)', from: 20, to: 24 },
  { name: 'Discharged · LC presentation and payment', from: 24, to: 33 },
  { name: 'Conversion to ZCHF · redemption', from: 33, to: 40 },
  { name: 'Extension window to legal final', from: 40, to: 90 },
]

export const LEGAL_FINAL = 90
export const EXTENSION = 30
export const SETTLEMENT_DAYS = 7
export const CARRY = 0.15

// ---------------------------------------------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------------------------------------------

export interface DealInputs {
  /** Fixed sale-contract value under the LC, USD. Scales the whole trade. */
  cargoUsd: number
  /** Landed cost (purchase + rail + handling + ocean + insurance) as % of sale value. */
  landedPct: number
  /** Advance cap in the bonded zone or at sea, % of contract value. */
  advanceCap: number
  /** Borrower rate, % p.a., ACT/360 on drawn balances. */
  rate: number
  /** Arrangement fee, % of contract value, once per transaction. */
  feePct: number
  /** Minimum interest period per drawing, days. */
  minDays: number
  /** Junior first-loss, % of the note. */
  juniorPct: number
  /** Senior spread over the Frankencoin lead rate, % p.a. */
  spread: number
  /** USD/CHF spot at close (CHF per USD). */
  usdchf0: number
  /** Sell the expected USD repayment forward for CHF at close. */
  hedge: boolean
  /** USD and CHF money-market rates, % p.a.; they price the forward. */
  usdRate: number
  chfRate: number
  /**
   * Cross-currency basis on the CHF leg, basis points p.a. Covered interest parity has not held since 2008 (Du, Tepper
   * and Verdelhan 2018; Borio et al. 2016): market forwards sit off the rate-differential forward by the basis, which
   * for CHF against USD is usually negative (dollars are dear in the swap market) and widens at quarter-ends.
   */
  basisBps: number
  /** Move of USD against CHF by redemption, % (affects unhedged exposure only). */
  fxMove: number
  /** Shortfall on LC collections, % of contract value (quality claim, short delivery, non-payment). */
  loss: number
  /** Day the LC pays. Later than the schedule = delay. */
  lcDay: number
  /** Who bears the transaction costs. */
  costsBorneBy: 'issuer' | 'borrower'
}

const BASE_LANDED_PCT = (() => {
  const t = CN001_TRADE
  const landed = t.tonnes * (t.purchasePerT + t.railPerT + t.handlingPerT + t.oceanPerT) + t.tonnes * t.salePerT * (t.insurancePct / 100)
  return (landed / (t.tonnes * t.salePerT)) * 100
})()

/** Cargo Note 001, base case. SOFR ≈ 3.6% and SARON ≈ 0% in September 2026 (FRED, SNB). */
export const CN001: DealInputs = {
  cargoUsd: 100_000, landedPct: BASE_LANDED_PCT, advanceCap: 80, rate: 14, feePct: 0.75, minDays: 30, juniorPct: 20, spread: 9.5,
  usdchf0: 0.8, hedge: true, usdRate: 3.6, chfRate: 0, basisBps: -25, fxMove: 0, loss: 0, lcDay: 33, costsBorneBy: 'issuer',
}

/** A series-scale cargo: same structure, US$2m, costs for the borrower's account. */
export const SERIES_CARGO: DealInputs = { ...CN001, cargoUsd: 2_000_000, costsBorneBy: 'borrower' }

export const LEAD_RATE_FALLBACK = 1
export const SUPPLY_FALLBACK = 31_000_000

// ---------------------------------------------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------------------------------------------

export interface Draw { day: number; amount: number; stage: string; days: number; chargedDays: number; interest: number }

export function deal(i: DealInputs, leadRate: number, supply = SUPPLY_FALLBACK) {
  const t = CN001_TRADE
  const scale = i.cargoUsd / (t.tonnes * t.salePerT)
  const tonnes = t.tonnes * scale
  const costScale = i.landedPct / BASE_LANDED_PCT
  // --- the trade
  const cost: Record<CostKey, number> = {
    purchase: tonnes * t.purchasePerT * costScale,
    rail: tonnes * t.railPerT * costScale,
    handling: tonnes * t.handlingPerT * costScale,
    ocean: tonnes * t.oceanPerT * costScale,
    insurance: i.cargoUsd * (t.insurancePct / 100) * costScale,
  }
  const landed = Object.values(cost).reduce((a, b) => a + b, 0)
  const grossMargin = i.cargoUsd - landed

  // --- timing
  const lcDay = Math.max(i.lcDay, SCHEDULE.find((m) => m.key === 'present')!.day)
  const redeemDay = Math.min(lcDay + SETTLEMENT_DAYS, LEGAL_FINAL + EXTENSION)
  const extended = redeemDay > LEGAL_FINAL

  // --- borrowing base and drawdowns: draw up to the stage cap, never beyond what the trader has had to pay so far
  const limit = i.cargoUsd * (i.advanceCap / 100)
  const draws: Draw[] = []
  let outstanding = 0, need = 0
  for (const m of SCHEDULE) {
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
  const costsUsd = COSTS.attestation + COSTS.legal + COSTS.servicing
  const borrowerCosts = i.costsBorneBy === 'borrower' ? costsUsd : 0
  const repayDue = loan + interest + fee + borrowerCosts
  const traderEquity = Math.max(0, landed - loan)

  // --- collections and application of proceeds (USD)
  const collections = i.cargoUsd * (1 - i.loss / 100)
  const repaid = Math.min(collections, repayDue)
  const lenderShortfall = repayDue - repaid
  const borrowerRemainder = collections - repaid
  const traderNet = borrowerRemainder - traderEquity
  const usdToNote = Math.max(0, repaid - borrowerCosts)

  // --- the note (CHF)
  const total = limit * i.usdchf0
  const junior = total * (i.juniorPct / 100)
  const senior = total - junior
  const coupon = leadRate + i.spread
  const seniorInterest = senior * (coupon / 100) * (redeemDay / 365)
  const seniorDue = senior + seniorInterest

  // --- FX: forward priced off the two money-market rates plus the cross-currency basis; hedge the expected USD repayment
  const T = redeemDay / 360
  const forward = i.usdchf0 * (1 + (i.chfRate / 100 + i.basisBps / 10_000) * T) / (1 + (i.usdRate / 100) * T)
  const spot1 = i.usdchf0 * (1 + i.fxMove / 100)
  const hedgeNotional = i.hedge ? loan + interest + fee : 0
  const hedgeCost = hedgeNotional * (i.usdchf0 - forward)
  // the SPV converts what it actually received at spot and settles the forward on the notional
  const chfIn = usdToNote * spot1 + hedgeNotional * (forward - spot1)
  const usdchf1 = usdToNote > 0 ? chfIn / usdToNote : spot1

  // --- waterfall
  const expenses = i.costsBorneBy === 'issuer' ? costsUsd * i.usdchf0 : 0
  let avail = chfIn
  const expensesPaid = Math.min(avail, expenses); avail -= expensesPaid
  const afterExpenses = avail
  const seniorInterestPaid = Math.min(avail, seniorInterest); avail -= seniorInterestPaid
  const seniorPrincipalPaid = Math.min(avail, senior); avail -= seniorPrincipalPaid
  const seniorPaid = seniorInterestPaid + seniorPrincipalPaid
  const juniorPrincipalPaid = Math.min(avail, junior); avail -= juniorPrincipalPaid
  const residual = Math.max(0, avail)
  const managerCarry = residual * CARRY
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
  // break-evens for the senior, with the hedge off: how far the dollar can fall, how much of the LC can go unpaid
  const usdBase = loan + interest + fee
  const fxBreakeven = usdBase > 0 ? ((seniorDue + expenses) / (usdBase * i.usdchf0) - 1) * 100 : 0
  // smallest USD the note can receive and still pay the senior, given the forward already booked on the notional
  const minUsd = (seniorDue + expenses - hedgeNotional * (forward - spot1)) / spot1 + borrowerCosts
  const lossBreakeven = Math.max(0, (1 - minUsd / i.cargoUsd) * 100)

  return {
    tonnes, cost, landed, grossMargin, grossMarginPct: (grossMargin / i.cargoUsd) * 100,
    lcDay, redeemDay, extended, legalFinal: LEGAL_FINAL,
    limit, draws, loan, firstDraw, loanDays, interest, fee, costsUsd, borrowerCosts, repayDue, traderEquity, traderEquityPct,
    collections, repaid, lenderShortfall, borrowerRemainder, traderNet, traderNetPct: (traderNet / i.cargoUsd) * 100, usdToNote,
    total, senior, junior, coupon, seniorInterest, seniorDue,
    forward, spot1, hedgeNotional, hedgeCost, chfIn, usdchf1,
    expenses, expensesPaid, afterExpenses, seniorInterestPaid, seniorPrincipalPaid, seniorPaid, juniorPrincipalPaid, residual, managerCarry, juniorBack, juniorReturn, juniorReturnPa, seniorCover,
    allIn, allInPct: loan > 0 ? (allIn / loan) * 100 : 0, allInPa, ltv, collateralCover, fxBreakeven, lossBreakeven,
    shareOfSupply: (total / supply) * 100,
  }
}

export type Deal = ReturnType<typeof deal>

/** Senior coverage (%) across a USD/CHF move range with the hedge off, for a given LC shortfall. */
export function coverageCurve(i: DealInputs, leadRate: number, moves: number[], loss: number) {
  return moves.map((fxMove) => deal({ ...i, hedge: false, fxMove, loss }, leadRate).seniorCover * 100)
}

/** Cash flows of Cargo Note 001 in CHF, base case. Positive = into the SPV / note contract. Sums to zero. */
export function cashFlows(leadRate: number) {
  const m = deal(CN001, leadRate)
  const usd = (v: number) => `US$${Math.round(v).toLocaleString('en-CH')}`
  const flows = [
    { day: 0, label: 'Senior subscription', sub: 'ZCHF from noteholders at par', value: m.senior },
    { day: 0, label: 'Junior subscription', sub: 'ZCHF from the founder, first loss', value: m.junior },
    ...m.draws.map((d) => ({ day: d.day, label: `Drawdown ${d.stage === 'smgs' ? 'one · on rail' : 'two · bonded and assayed'}`, sub: `${usd(d.amount)} to Interasia at USD/CHF ${CN001.usdchf0.toFixed(2)}`, value: -d.amount * CN001.usdchf0 })),
    { day: m.lcDay, label: 'Facility repaid from the LC', sub: `${usd(m.usdToNote)} of the ${usd(m.collections)} LC, converted at the forward ${m.forward.toFixed(4)}`, value: m.chfIn },
    { day: m.redeemDay, label: 'Transaction costs', sub: 'five signatures and the paperwork, borne by the issuer for CN-001', value: -m.expensesPaid },
    { day: m.redeemDay, label: 'Senior coupon', sub: `${m.coupon.toFixed(2)}% p.a. × ${m.redeemDay}/365`, value: -m.seniorInterestPaid },
    { day: m.redeemDay, label: 'Senior principal', sub: 'in ZCHF, at par', value: -m.seniorPrincipalPaid },
    { day: m.redeemDay, label: 'Junior principal and residual', sub: 'what is left after the senior, less the manager’s 15% of any residual', value: -m.juniorBack },
  ]
  if (m.managerCarry > 0) flows.push({ day: m.redeemDay, label: 'Manager carry', sub: '15% of the residual', value: -m.managerCarry })
  return flows
}

/** Corridor schedule for the timeline: legs, advance steps and events, derived from SCHEDULE. */
export const corridor = {
  end: LEGAL_FINAL,
  legs: LEGS,
  steps: SCHEDULE.filter((m) => m.advance !== undefined && m.day > 0).map((m) => ({ day: m.day, advance: m.advance! })),
  events: SCHEDULE.map((m) => ({ day: m.day, label: m.label, who: m.who })),
}

/** Per-cargo economics for the note, from the model: revenue lines, cost lines, net before losses. */
export function unitEconomics(leadRate: number) {
  const panel = (title: string, i: DealInputs) => {
    const m = deal(i, leadRate)
    const items = [
      { label: `Interest ${i.rate}% p.a. · ${m.loanDays} days`, value: m.interest },
      { label: `Arrangement fee ${i.feePct}% · once`, value: m.fee },
      { label: COST_LABELS.attestation, value: -COSTS.attestation },
      { label: COST_LABELS.legal, value: -COSTS.legal },
      { label: COST_LABELS.servicing, value: -COSTS.servicing },
    ]
    const net = items.reduce((a, b) => a + b.value, 0)
    return { title, items, net, m, borne: i.costsBorneBy }
  }
  return {
    first: panel(`US$${(CN001.cargoUsd / 1000).toFixed(0)}k first cargo`, CN001),
    series: panel(`US$${(SERIES_CARGO.cargoUsd / 1e6).toFixed(0)}m series cargo`, SERIES_CARGO),
  }
}

/** Series one, aggregated: n cargoes of the series size, run two at a time over a 90-day series. */
export function seriesOne(leadRate: number, cargoes = 4, concurrent = 2, expectedLossPa = 2) {
  const m = deal(SERIES_CARGO, leadRate)
  const total = m.total * concurrent
  const senior = m.senior * concurrent, junior = m.junior * concurrent
  const seniorCoupon = senior * (m.coupon / 100) * (LEGAL_FINAL / 365)
  const revenueUsd = (m.interest + m.fee) * cargoes
  const servicingUsd = COSTS.servicing * cargoes
  const avgOutstanding = (m.draws.reduce((a, d) => a + d.amount * d.days, 0) * cargoes) / LEGAL_FINAL
  const expectedLossUsd = avgOutstanding * (expectedLossPa / 100) * (LEGAL_FINAL / 360)
  const fx = SERIES_CARGO.usdchf0
  const toJunior = revenueUsd * fx - seniorCoupon - servicingUsd * fx - expectedLossUsd * fx
  const carry = Math.max(0, toJunior) * CARRY
  const juniorNet = toJunior - carry
  return {
    cargoes, concurrent, total, senior, junior, coupon: m.coupon, seniorCoupon, revenueUsd, servicingUsd, avgOutstanding, expectedLossPa, expectedLossUsd,
    toJunior, carry, juniorNet, juniorReturn: (juniorNet / junior) * 100, juniorReturnPa: (juniorNet / junior) * 100 * (365 / LEGAL_FINAL),
    utilisation: avgOutstanding / (total / fx),
  }
}
