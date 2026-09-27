/**
 * Company model: what the Manager earns, spends and needs to raise, built on the deal model.
 *
 * The unit is a slot: one US$1.6m note (senior 80%, junior 20%) funding US$2m cargoes two at a time per 90-day series,
 * as in seriesOne(). A slot's junior is funded either by the company's own balance sheet or by a third-party
 * first-loss investor. The company earns:
 *   - on its own junior: everything the junior earns (it is also the manager, so the carry is circular);
 *   - on third-party junior: a management fee on the note (proposed, from the junior's residual) plus the carry.
 * Costs are the team, counsel, audits and infrastructure. Losses hit the junior that funded the slot.
 *
 * Every number here is an assumption for planning a raise, not a forecast. `npm run check:company` prints the plan.
 */
import { BENCHMARK, SERIES, SERIES_TWO_ORIG_FEE_PCT, deal, seriesOne } from './note.ts'
import { DEAL } from '../deals/index.ts'

export interface CompanyPlan {
  /** Slots running in each quarter; index 0 is the first quarter after close (Q1). */
  slots: number[]
  /** Equity raised at close, USD. */
  raise: number
  /** How much of the raise is set aside as the company's own first-loss capital, USD. */
  juniorBook: number
  /** Management fee on notes funded by third-party junior, % p.a. (proposal: the current terms have none). */
  mgmtFeePa: number
  /** Share of time the note capital is lent out, by quarter; the last value repeats. Closed-end 90-day series run at 59%. */
  utilisation: number[]
  /** Origination fee kept by the Manager, % of each cargo's LC value, charged in quarters where the series revolves (series two on). */
  origFeePct: number
  /** Opex per quarter, USD: team, counsel, audit, infrastructure. Index = quarter; the last value repeats. */
  opex: number[]
  /** One-off legal and setup before the first cargo, USD, spent in quarter 0. */
  setup: number
  /** Quarters (0 = first quarter after close) in which a cargo loses `lossPct` of its LC value (stress). */
  lossQuarters: number[]
  /** LC shortfall on the stressed cargo, % of contract value. */
  lossPct: number
  /** Expected loss deducted from the junior each quarter, % p.a. of average outstanding. Default 2; the simulation sets 0 and draws losses instead. */
  elPa?: number
  /** Simulated losses to a slot's junior, USD, per event, by quarter. Each event hits a company-owned slot with probability own/slots. */
  juniorLossEvents?: number[][]
  /** Random source for placing simulated losses; required with juniorLossEvents. */
  rand?: () => number
}

/**
 * Economics of one slot for one 90-day series, from the deal model. At the closed-end design's utilisation this is
 * seriesOne() for one slot exactly; a revolving series lends the same capital more of the time, so cargo count, revenue,
 * servicing and expected loss scale with utilisation while the senior coupon does not.
 */
export function slotQuarter(benchmark: number = BENCHMARK, utilisation?: number, origFeePct = 0, elPa = 2) {
  const s = seriesOne(benchmark, 2, 1, elPa, DEAL, origFeePct)
  const k = utilisation === undefined ? 1 : utilisation / s.utilisation
  const cargoUsd = SERIES.cargoUsd
  const cargoes = 2 * k
  const revenueUsd = s.revenueUsd * k
  const origFee = s.origFeeUsd * k
  const toJunior = revenueUsd - s.seniorCoupon - (s.servicingUsd + s.expectedLossUsd) * k - origFee
  return { note: s.total, senior: s.senior, junior: s.junior, toJunior, origFee, cargoes, revenueUsd, seniorCoupon: s.seniorCoupon, utilisation: s.utilisation * k, cargoUsd }
}

/** Loss to the junior of one slot when one series cargo's LC falls short by lossPct: what the cargo owed the SPV minus what the LC paid. */
export function slotLoss(lossPct: number) {
  const m = deal(SERIES)
  return Math.max(0, m.repayDue - SERIES.cargoUsd * (1 - lossPct / 100))
}

export function runPlan(p: CompanyPlan, benchmark: number = BENCHMARK) {
  const u0 = slotQuarter(benchmark)
  const carry = DEAL.terms.carry
  let cash = p.raise - p.setup - p.juniorBook
  let juniorBook = p.juniorBook
  let repaid = 0
  const rows = p.slots.map((slots, q) => {
    const util = p.utilisation[Math.min(q, p.utilisation.length - 1)]
    // the origination fee comes with the revolving series (series two on); closed-end series one carries none
    const u = slotQuarter(benchmark, util, util > 0.6 ? p.origFeePct : 0, p.elPa ?? 2)
    // the company funds as many slots' junior as its first-loss book covers; the rest come from third-party first-loss investors
    const own = Math.min(slots, Math.floor(juniorBook / u.junior + 1e-9))
    const third = slots - own
    // own junior: the whole junior result; third-party junior: management fee from the residual, then carry on what is left
    const orig = slots * u.origFee
    const ownIncome = own * u.toJunior
    const mgmt = third * u.note * (p.mgmtFeePa / 100) * (90 / 360)
    const thirdCarry = third * Math.max(0, u.toJunior - mgmt / Math.max(third, 1)) * carry
    const fees = mgmt + thirdCarry + orig
    let loss = 0, ownLoss = 0
    if (p.juniorLossEvents) {
      // simulated: each event falls on a company-owned slot in proportion to the slots the company funds
      for (const e of p.juniorLossEvents[q] ?? []) { loss += e; if (slots > 0 && p.rand!() < own / slots) ownLoss += e }
    } else {
      loss = p.lossQuarters.includes(q) ? slotLoss(p.lossPct) : 0
      // a stressed loss lands on the company's own junior first if it funds any slot; otherwise on a third-party junior
      ownLoss = own > 0 ? loss : 0
    }
    const opex = p.opex[Math.min(q, p.opex.length - 1)]
    // junior income is distributed at each series' redemption, so it is cash; a loss writes down the first-loss book
    juniorBook -= ownLoss
    cash += ownIncome + fees - opex
    repaid += slots * u.cargoes
    const notes = slots * u.note
    return {
      q, slots, own, third, notes, volume: slots * u.cargoes * u.cargoUsd, utilisation: u.utilisation, ownIncome, orig, fees, revenue: ownIncome + fees, loss, ownLoss, opex,
      net: ownIncome + fees - ownLoss - opex, cash, juniorBook, liquid: cash + juniorBook, cargoesRepaid: repaid,
      runRate: (ownIncome + fees) * 4,
    }
  })
  const out = rows.findIndex((r) => r.cash < 0)
  const breakeven = rows.findIndex((r, i) => i > 0 && r.net > 0 && rows.slice(i).every((x) => x.net > 0))
  return { unit: u0, ownCapacity: Math.floor(p.juniorBook / u0.junior + 1e-9), rows, runwayQuarters: out < 0 ? rows.length : out, broke: out >= 0, breakeven, minCash: Math.min(...rows.map((r) => r.cash)) }
}

/** Team and running costs per quarter: four people for a year, then seven. Counsel, audit and infrastructure on top. */
export const OPEX = [310_000, 310_000, 330_000, 330_000, 520_000, 520_000, 540_000, 540_000]
/** Lean: four people for a year, five after. What the recommended plan runs on. */
export const OPEX_LEAN = [310_000, 310_000, 330_000, 330_000, 380_000, 380_000, 400_000, 400_000]

/**
 * Growth ramps, in slots (one US$1.6m note each). A revolving slot finances about US$23m of cargo a year.
 * RAMP is the original plan (about US$460m a year of cargo by year 3). The EVIDENCE ramps are sized to the addressable
 * mid-tier flows found in UN Comtrade data (doc 22 §4): Mongolia tallow is about US$2m a year to Korea, so it is the
 * pilot, and volume has to come from Mongolia minerals to China and Central Asia agriculture and ore, which support
 * about US$100–380m a year by year 3 at realistic market shares.
 */
export const RAMP = [0, 0, 1, 2, 3, 4, 6, 8, 10, 13, 16, 20]
export const RAMP_EVIDENCE_LOW = [0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5] // about US$115m a year by year 3
export const RAMP_EVIDENCE_MID = [0, 0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9] // about US$210m
export const RAMP_EVIDENCE_HIGH = [0, 0, 1, 2, 3, 4, 6, 7, 9, 11, 13, 16] // about US$370m

/** Closed-end series as designed today: 59% utilisation, no origination fee. */
const closed = { slots: RAMP_EVIDENCE_MID, mgmtFeePa: 1, utilisation: [0.589], origFeePct: 0, opex: OPEX_LEAN, setup: 500_000, lossQuarters: [] as number[], lossPct: 30 }
/** Series two onward revolve (85% utilisation from quarter 5) and the Manager keeps the origination fee in those quarters. */
const revolving = { ...closed, utilisation: [0.589, 0.589, 0.589, 0.589, 0.85], origFeePct: SERIES_TWO_ORIG_FEE_PCT }

/** Recommended: US$5m = US$1.28m of the company's own first-loss (four slots) + US$0.5m counsel and setup + US$3.22m to run a lean team on, sized to the evidence-mid volume. */
export const RECOMMENDED: CompanyPlan = { ...revolving, raise: 5_000_000, juniorBook: 1_280_000 }

export const PLANS: Record<string, CompanyPlan> = {
  'US$5m recommended: lean, revolving, evidence-mid volume': RECOMMENDED,
  'US$5m recommended, evidence-low volume': { ...RECOMMENDED, slots: RAMP_EVIDENCE_LOW },
  'US$5m recommended, evidence-high volume': { ...RECOMMENDED, slots: RAMP_EVIDENCE_HIGH },
  'US$5m recommended, one bad cargo in Q7': { ...RECOMMENDED, lossQuarters: [6] },
  'US$5m, seven-person team, evidence-mid volume': { ...RECOMMENDED, opex: OPEX },
  'US$5m, closed-end (terms today), evidence-mid': { ...closed, raise: 5_000_000, juniorBook: 1_280_000 },
  'US$2m, lean, revolving, evidence-mid': { ...revolving, raise: 2_000_000, juniorBook: 640_000 },
  'US$5m, original plan volume (US$460m a year, not supported by trade data)': { ...RECOMMENDED, slots: RAMP, opex: OPEX },
}
