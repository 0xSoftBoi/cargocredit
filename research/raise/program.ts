/**
 * The marketplace over three years: many cargoes, each through the contract waterfall (cargo.ts), with credit outcomes
 * drawn per cargo, and the company's cash under a chosen fee model and raise.
 *
 * Loss calibration (research/raise-2026-11.md §5). Severities are losses on the drawn loan, the measure the sources
 * report, and are turned into the LC shortfall that produces them (lossToShortfall), since collections only fall
 * below what the trader owes once the LC is short by more than the trader's margin. Ordinary default 0.33% per
 * cargo, loan loss 5–40% (mode 15%, mean 20%; ICC Trade Register drawn LGD 17–23%); fraud 0.13% per cargo, loan
 * loss 75–100% (mean 87%; Agritrade ≈80%, Hin Leong ≈93%, Trafigura nickel ≈98% lost). Stress: 0.9% and 0.5%.
 *
 * Volume ramps are cargoes per quarter at US$2m, sized to UN Comtrade mid-tier flows (about US$115m / 210m / 370m a
 * year of cargo by year 3).
 */
import { BASE_TERMS, cargo, type CargoTerms } from './cargo.ts'

/** Probabilities per cargo; losses as a share of drawn principal, triangular [low, mode, high]. */
export interface LossInputs { pdPerCargo: number; defaultLoss: [number, number, number]; fraudPerCargo: number; fraudLoss: [number, number, number] }
export const LOSS: LossInputs = { pdPerCargo: 0.0033, defaultLoss: [0.05, 0.15, 0.4], fraudPerCargo: 0.0013, fraudLoss: [0.75, 0.86, 1] }
export const LOSS_STRESS: LossInputs = { pdPerCargo: 0.009, defaultLoss: [0.1, 0.3, 0.6], fraudPerCargo: 0.005, fraudLoss: [0.9, 1, 1] }

/** The LC shortfall (share of LC value) at which collections fall short of drawn principal by `loanLoss`. */
export function lossToShortfall(t: CargoTerms, loanLoss: number) {
  const notes = cargo(t).notes
  return Math.min(1, Math.max(0, 1 - (notes * (1 - loanLoss)) / t.lcUsd))
}

/** Cargoes financed per quarter (US$2m each), 12 quarters. Pilot cargoes first, then the volume corridors. */
export const RAMPS = {
  low: [0, 1, 2, 3, 5, 6, 8, 9, 11, 12, 13, 14],    // ≈ US$115m a year by year 3
  mid: [0, 1, 2, 4, 7, 10, 13, 16, 19, 22, 24, 26], // ≈ US$210m
  high: [0, 1, 3, 6, 10, 15, 20, 26, 32, 38, 43, 46], // ≈ US$370m
} as const

/** How the company is paid. The 15% residual is what the contracts do today; the rest are options (see the memo on broker-dealer risk). */
export interface FeeModel {
  /** Share of each cargo's residual to the Manager (AdvanceController: 15%). */
  residualShare: number
  /** Protocol fee, % of LC value per cargo, paid by the issuer. Transaction-based: needs the broker-dealer analysis first. */
  protocolFeePct: number
  /** Flat technology subscription per active issuer, USD a year. Not tied to transactions. */
  issuerSubscriptionUsd: number
  /** Cargoes per issuer per year, to turn volume into active issuers. */
  cargoesPerIssuerYear: number
}
export const FEES_TODAY: FeeModel = { residualShare: 0.15, protocolFeePct: 0, issuerSubscriptionUsd: 0, cargoesPerIssuerYear: 12 }

export interface CompanyInputs {
  raise: number
  /** Counsel (ICA, broker-dealer, Reg S, sanctions), smart-contract audits, setup, spent in quarter 1, USD. */
  setup: number
  /** Opex per quarter, USD; the last value repeats. */
  opex: number[]
  /** Broker-dealer / ATS partner cost per quarter once the marketplace intermediates live offerings (from quarter 2). */
  bdPartnerPerQuarter: number
  /** One-off broker-dealer / ATS partner set-up, paid in quarter 2. */
  bdPartnerSetup: number
}
/**
 * Benchmarked 21 Nov 2026 (research/raise-2026-11.md §8): four people at Singapore senior pay plus counsel, audit
 * upkeep, infrastructure and insurance, US$330k a quarter in year one and US$400k after; one-off audit (US$100–150k)
 * and counsel for 506(c)/Reg S, the ICA analysis and the broker-dealer memo (US$150–300k), taken at US$375k; a BD/ATS
 * partner at US$25–50k to set up and US$40k a quarter (Dalmore/Rialto-type terms).
 */
export const COMPANY_BASE: CompanyInputs = {
  raise: 5_000_000, setup: 375_000, opex: [330_000, 330_000, 330_000, 330_000, 400_000],
  bdPartnerPerQuarter: 40_000, bdPartnerSetup: 37_500,
}

/** Fee models from the benchmarks: a US$36k issuer subscription (range US$24–60k) and a 25 bps protocol fee (Polytrade 25 bps, Centrifuge 30 bps). */
export const FEES_SUBSCRIPTION: FeeModel = { ...FEES_TODAY, issuerSubscriptionUsd: 36_000 }
export const FEES_PROTOCOL_25: FeeModel = { ...FEES_TODAY, protocolFeePct: 0.25 }
export const FEES_BOTH: FeeModel = { ...FEES_TODAY, issuerSubscriptionUsd: 36_000, protocolFeePct: 0.25 }
export const FEES_UPSIDE: FeeModel = { ...FEES_TODAY, issuerSubscriptionUsd: 60_000, protocolFeePct: 0.5 }

export function rng(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export const tri = (r: () => number, [lo, m, hi]: readonly [number, number, number]) => {
  if (hi <= lo) { r(); return lo }
  const x = r(), c = (m - lo) / (hi - lo)
  return x < c ? lo + Math.sqrt(x * (hi - lo) * (m - lo)) : hi - Math.sqrt((1 - x) * (hi - lo) * (hi - m))
}

/** Revenue to the company from one cargo under a fee model. */
export function cargoRevenue(t: CargoTerms, fees: FeeModel, lcShortfall = 0) {
  const c = cargo(t, lcShortfall)
  return c.fee * (fees.residualShare / 0.15) + t.lcUsd * (fees.protocolFeePct / 100)
}

export interface SimOptions { paths?: number; seed?: number; terms?: CargoTerms; loss?: LossInputs; ramp?: readonly number[]; fees?: FeeModel; company?: CompanyInputs; delay?: readonly (readonly [number, number])[] }

export function simulate(o: SimOptions = {}) {
  const N = o.paths ?? 5000, r = rng(o.seed ?? 20261107), t = o.terms ?? BASE_TERMS, L = o.loss ?? LOSS
  const ramp = o.ramp ?? RAMPS.mid, fees = o.fees ?? FEES_TODAY, co = o.company ?? COMPANY_BASE
  const delays = o.delay ?? [[0, 0.4], [1, 0.3], [2, 0.2], [3, 0.1]]
  const clean = cargo(t)
  const cleanRevenue = cargoRevenue(t, fees)
  let anySenior = 0, out24 = 0, out36 = 0, seniorLossUsd = 0, seniorCoupons = 0, cargoesTotal = 0, seniorLossCargoes = 0
  const minCash: number[] = [], runRate36: number[] = []
  for (let n = 0; n < N; n++) {
    let x = r(), delay = 0
    for (const [dq, p] of delays) { if (x < p) { delay = dq; break } x -= p }
    let cash = co.raise - co.setup, low = cash, hitSenior = false, broke24 = false, broke36 = false, lastQRevenue = 0
    for (let q = 0; q < ramp.length; q++) {
      const k = q < delay ? 0 : ramp[q - delay]
      let revenue = 0
      for (let i = 0; i < k; i++) {
        const y = r()
        let s = 0
        if (y < L.fraudPerCargo) s = lossToShortfall(t, tri(r, L.fraudLoss))
        else if (y < L.fraudPerCargo + L.pdPerCargo) s = lossToShortfall(t, tri(r, L.defaultLoss))
        if (s > 0) {
          const c = cargo(t, s)
          revenue += cargoRevenue(t, fees, s)
          if (c.seniorLoss > 0.5) { hitSenior = true; seniorLossUsd += c.seniorLoss; seniorLossCargoes++ }
        } else revenue += cleanRevenue
        seniorCoupons += clean.seniorOwed - clean.senior
        cargoesTotal++
      }
      const issuers = Math.ceil((k * 4) / fees.cargoesPerIssuerYear)
      revenue += (issuers * fees.issuerSubscriptionUsd) / 4
      const opex = co.opex[Math.min(q, co.opex.length - 1)] + (q >= 1 ? co.bdPartnerPerQuarter : 0) + (q === 1 ? co.bdPartnerSetup : 0)
      cash += revenue - opex
      if (q === ramp.length - 1) lastQRevenue = revenue
      low = Math.min(low, cash)
      if (cash < 0 && q < 8) broke24 = true
      if (cash < 0) broke36 = true
    }
    if (hitSenior) anySenior++
    if (broke24) out24++
    if (broke36) out36++
    minCash.push(low); runRate36.push(lastQRevenue * 4)
  }
  const pct = (v: number[], p: number) => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] }
  const yearsPerCargo = t.noteDays / 365
  return {
    paths: N,
    pAnySeniorLoss36: anySenior / N,
    pSeniorLossPerCargo: seniorLossCargoes / cargoesTotal,
    /** Senior expected loss as % a year of senior principal outstanding, against the coupon. */
    seniorElPa: (seniorLossUsd / cargoesTotal) / clean.senior / yearsPerCargo * 100,
    seniorCouponPa: t.couponPct,
    pOutOfCash24: out24 / N, pOutOfCash36: out36 / N,
    minCash: { p5: pct(minCash, 0.05), p50: pct(minCash, 0.5) },
    runRate36: { p10: pct(runRate36, 0.1), p50: pct(runRate36, 0.5), p90: pct(runRate36, 0.9) },
    revenuePerCleanCargo: cleanRevenue,
  }
}
