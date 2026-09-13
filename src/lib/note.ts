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
  /** Fixed sale price under the offtaker's LC, CFR Busan, USD/t. The sponsor's stated unit value: US$1,000/t. */
  salePerT: number
  /** Purchase price FCA renderer's gate, Mongolia. Assumed. */
  purchasePerT: number
  /** Rail Ulaanbaatar → Zamyn-Üüd → Tianjin in ISO tank containers: the public 40HQ quote (US$3,162) spread over a 21 t tank. */
  railPerT: number
  /** Bonded tank storage, heating and handling at Tianjin. Assumed. */
  handlingPerT: number
  /** Ocean Tianjin → Busan, ISO tanks: short-sea box rate over 21 t. */
  oceanPerT: number
  /** Cargo insurance, % of sale value. */
  insurancePct: number
  /** Tonnes per ISO tank container. */
  tonnesPerUnit: number
}

export const CN001_TRADE: Trade = {
  commodity: 'rendered animal fat (tallow), biofuel feedstock for biodiesel, HVO and SAF',
  tonnes: 100, salePerT: 1000, purchasePerT: 730, railPerT: 150, handlingPerT: 15, oceanPerT: 10, insurancePct: 0.3, tonnesPerUnit: 21,
}

/**
 * Market data the model is checked against. Dated, sourced, read in September 2026 (docs/21-market-data.md).
 * The trade assumptions above are the sponsor's; these are the market's. Where they disagree the calculator says so.
 */
export const MARKET = {
  usdchf: { value: 0.8153, asOf: '2026-09-11', source: 'ECB reference rate (Frankfurter)' },
  usdkrw: { value: 1342.79, asOf: '2026-09-11', source: 'ECB reference rate (Frankfurter)' },
  sofr: { value: 3.62, asOf: '2026-09-10', source: 'Federal Reserve Bank of New York' },
  saron: { value: -0.06, asOf: '2026-08 average', source: 'SNB data portal' },
  /** Market forward points, pips, on spot 0.8162: the CIP forward from SOFR and SARON needs a basis of about −45 bp to reproduce them. */
  fwdPoints: { spot: 0.8162, m1: -27.74, m3: -85.28, asOf: '2026-09-11', source: 'FXEmpire, Investing.com' },
  basisBps: { value: -45, asOf: '2026-09-11', source: 'calibrated to the 1- and 3-month forward points above' },
  /** Biofuel feedstock markers in Asia. The sponsor's cargo is rendered animal fat at US$1,000/t; the nearest published marker is Chinese UCO. */
  marker: { commodity: 'used cooking oil, China fob', value: 1080, asOf: '2026-Q1', source: 'price-watch.ai / market reports, China UCO ~US$1,080/t' },
  ucoRange2026: { low: 1000, high: 1400, asOf: '2026', source: 'Argus Asian UCO assessments (UCO RED bulk China fob), market commentary' },
  biodieselNeAsia: { value: 1280, asOf: '2026-08', source: 'procurementresource.com, biodiesel Northeast Asia US$1.28/kg' },
  tallowUs: { value: 1467, asOf: '2026-03', source: 'IMARC, tallow oil USA' },
  /** For the record: the earlier draft treated the cargo as industrial wood pellets; the Korean marker was US$140.45/t cfr Gwangyang (Argus, 4 Jun 2026). */
  pelletsCfrGwangyang: { value: 140.45, asOf: '2026-06-04', source: 'Argus Biomass Markets' },
  /** Rail: the only public quote is containerised. Applied to a 21 t ISO tank it is about US$150/t, 15% of a US$1,000/t cargo. */
  railTianjinUbPer40hq: { value: 3162, asOf: '2026', source: 'forwarder quote, Tianjin → Ulaanbaatar, 40HQ' },
  seaQingdaoIncheonPerFeu: { value: 210, asOf: '2026-04', source: 'forwarder rate sheet, China → Korea short sea' },
} as const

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
  { key: 'smgs', day: 2, label: 'SMGS consignment note signed · renderer paid', who: 'rail carrier', advance: 40, pays: ['purchase'] },
  { key: 'bonded', day: 11, label: 'Assay and tank-farm receipt signed · rail and handling paid', who: 'SGS Tianjin · bonded tank terminal', advance: 80, pays: ['rail', 'handling'] },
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
  { name: 'Tianjin bonded tank terminal', from: 11, to: 20 },
  { name: 'At sea · Tianjin → Busan (eBL)', from: 20, to: 24 },
  { name: 'Discharged · LC presentation and payment', from: 24, to: 33 },
  { name: 'Conversion to ZCHF · redemption', from: 33, to: 40 },
  { name: 'Extension window to legal final', from: 40, to: 90 },
]

export const LEGAL_FINAL = 90
export const EXTENSION = 30
export const SETTLEMENT_DAYS = 7
export const CARRY = 0.15
/** The trader funds at least this share of landed cost from its own cash; the facility limit is capped accordingly. */
export const MIN_TRADER_EQUITY = 0.10

/** Outright forward, CHF per USD: spot adjusted by the CHF and USD money-market rates and the cross-currency basis, ACT/360. */
export function forwardRate(spot: number, usdRate: number, chfRate: number, basisBps: number, days: number) {
  const T = days / 360
  return spot * (1 + (chfRate / 100 + basisBps / 10_000) * T) / (1 + (usdRate / 100) * T)
}

/** Default note size for a cargo: the advance cap converted at spot, rounded to the thousand. */
export const defaultNote = (cargoUsd: number, advanceCap: number, spot: number) => Math.round((cargoUsd * (advanceCap / 100) * spot) / 1000) * 1000

// ---------------------------------------------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------------------------------------------

export interface DealInputs {
  /** Fixed sale-contract value under the LC, USD. Scales the whole trade. */
  cargoUsd: number
  /** Sale price under the LC, USD per tonne CFR Busan. Tonnage = cargoUsd / salePerT. Checked against the Argus marker. */
  salePerT: number
  /** Landed cost to Busan before insurance, USD per tonne: purchase + rail + handling + ocean. */
  landedPerT: number
  /** Note size, CHF, fixed at issue. The USD facility limit is what this buys at spot, capped by the advance rate and by landed cost. */
  noteChf: number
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

const BASE_LANDED_PER_T = CN001_TRADE.purchasePerT + CN001_TRADE.railPerT + CN001_TRADE.handlingPerT + CN001_TRADE.oceanPerT

/**
 * Cargo Note 001, base case. FX and rates are market (MARKET above); the trade is the sponsor's stated deal: 100 t of
 * rendered animal fat at US$1,000/t, a discount to the Chinese UCO marker; purchase price and handling are assumptions.
 */
export const CN001: DealInputs = {
  cargoUsd: 100_000, salePerT: CN001_TRADE.salePerT, landedPerT: BASE_LANDED_PER_T, noteChf: 64_000, advanceCap: 80, rate: 14, feePct: 0.75, minDays: 30, juniorPct: 20, spread: 9.5,
  usdchf0: MARKET.usdchf.value, hedge: true, usdRate: MARKET.sofr.value, chfRate: MARKET.saron.value, basisBps: MARKET.basisBps.value,
  fxMove: 0, loss: 0, lcDay: 33, costsBorneBy: 'issuer',
}

/** The same deal at the feedstock marker instead of the sponsor's price. */
export const CN001_AT_MARKER: DealInputs = { ...CN001, salePerT: MARKET.marker.value }

/** Minimum trader gross margin at documented prices for a cargo to be eligible, %. */
export const MIN_MARGIN_PCT = 5

/** A series-scale cargo: same structure, US$2m, costs for the borrower's account. */
export const SERIES_CARGO: DealInputs = { ...CN001, cargoUsd: 2_000_000, noteChf: defaultNote(2_000_000, CN001.advanceCap, CN001.usdchf0), costsBorneBy: 'borrower' }

export const LEAD_RATE_FALLBACK = 1
export const SUPPLY_FALLBACK = 31_000_000

// ---------------------------------------------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------------------------------------------

export interface Draw { day: number; amount: number; stage: string; days: number; chargedDays: number; interest: number }

export function deal(i: DealInputs, leadRate: number, supply = SUPPLY_FALLBACK) {
  const t = CN001_TRADE
  const tonnes = i.salePerT > 0 ? i.cargoUsd / i.salePerT : 0
  const costScale = i.landedPerT / BASE_LANDED_PER_T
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
  const vsMarker = (i.salePerT / MARKET.marker.value - 1) * 100
  const units = Math.ceil(tonnes / t.tonnesPerUnit)

  // --- timing
  const lcDay = Math.max(i.lcDay, SCHEDULE.find((m) => m.key === 'present')!.day)
  const redeemDay = Math.min(lcDay + SETTLEMENT_DAYS, LEGAL_FINAL + EXTENSION)
  const extended = redeemDay > LEGAL_FINAL

  // --- facility limit: what the note buys at spot, capped by the advance rate on contract value and by the trader-equity rule
  const limit = Math.max(0, Math.min(i.usdchf0 > 0 ? i.noteChf / i.usdchf0 : 0, i.cargoUsd * (i.advanceCap / 100), landed * (1 - MIN_TRADER_EQUITY)))
  // --- borrowing base and drawdowns: draw up to the stage cap, never beyond what the trader has had to pay so far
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

  // --- the note (CHF): fixed at issue; whatever the limit does not need stays in escrow and is returned at redemption
  const total = i.noteChf
  const unlent = Math.max(0, total - limit * i.usdchf0)
  const junior = total * (i.juniorPct / 100)
  const senior = total - junior
  const coupon = leadRate + i.spread
  const seniorInterest = senior * (coupon / 100) * (redeemDay / 365)
  const seniorDue = senior + seniorInterest

  // --- FX: forward priced off the two money-market rates plus the cross-currency basis; hedge the expected USD repayment
  const forward = forwardRate(i.usdchf0, i.usdRate, i.chfRate, i.basisBps, redeemDay)
  const spot1 = i.usdchf0 * (1 + i.fxMove / 100)
  const hedgeNotional = i.hedge ? loan + interest + fee : 0
  const hedgeCost = hedgeNotional * (i.usdchf0 - forward)
  // the SPV converts what it actually received at spot, settles the forward on the notional, and returns any unlent francs
  const chfIn = usdToNote * spot1 + hedgeNotional * (forward - spot1) + unlent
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
  const fxBreakeven = usdBase > 0 ? ((seniorDue + expenses - unlent) / (usdBase * i.usdchf0) - 1) * 100 : 0
  // smallest USD the note can receive and still pay the senior, given the forward already booked on the notional
  const minUsd = (seniorDue + expenses - unlent - hedgeNotional * (forward - spot1)) / spot1 + borrowerCosts
  const lossBreakeven = Math.max(0, (1 - minUsd / i.cargoUsd) * 100)

  return {
    tonnes, units, cost, landed, grossMargin, grossMarginPct: (grossMargin / i.cargoUsd) * 100, vsMarker, marginOk: grossMargin / i.cargoUsd * 100 >= MIN_MARGIN_PCT,
    lcDay, redeemDay, extended, legalFinal: LEGAL_FINAL,
    limit, draws, loan, firstDraw, loanDays, interest, fee, costsUsd, borrowerCosts, repayDue, traderEquity, traderEquityPct,
    collections, repaid, lenderShortfall, borrowerRemainder, traderNet, traderNetPct: (traderNet / i.cargoUsd) * 100, usdToNote,
    total, unlent, senior, junior, coupon, seniorInterest, seniorDue,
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
    ...m.draws.map((d) => ({ day: d.day, label: `Drawdown ${d.stage === 'smgs' ? 'one · on rail' : 'two · bonded and assayed'}`, sub: `${usd(d.amount)} to Interasia at USD/CHF ${CN001.usdchf0.toFixed(4)}`, value: -d.amount * CN001.usdchf0 })),
    { day: m.lcDay, label: 'Facility repaid from the LC', sub: `${usd(m.usdToNote)} of the ${usd(m.collections)} LC, converted at the forward ${m.forward.toFixed(4)}${m.unlent > 0.5 ? `, plus CHF ${Math.round(m.unlent).toLocaleString('en-CH')} never lent` : ''}`, value: m.chfIn },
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
