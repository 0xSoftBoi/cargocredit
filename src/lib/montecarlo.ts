/**
 * Monte Carlo over the company model: the odds, not a single path.
 *
 * Each path draws how much volume the corridors give by year 3, how late it starts, how well the revolving series are
 * kept full, what the team and the lawyers really cost, and an outcome for every cargo (repaid, defaulted, or a fraud).
 * A cargo loss is what the LC falls short of what the cargo owed the SPV; the slot's junior absorbs up to its size and
 * anything beyond is a senior loss, which we treat as the end of the franchise. Everything runs through runPlan(), so
 * the cash, fee and first-loss mechanics are the same as the deterministic plans.
 *
 * Parameters and their sources are in LOSS and PATH below; `npm run sim:company` prints the results.
 */
import { SERIES, deal } from './note.ts'
import { RAMP_EVIDENCE_MID, RECOMMENDED, runPlan, slotQuarter, type CompanyPlan } from './company.ts'

/** Deterministic PRNG (mulberry32) so every run of the simulation gives the same numbers. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Triangular draw on [lo, hi] with mode m. */
export const tri = (r: () => number, lo: number, m: number, hi: number) => {
  if (hi <= lo) { r(); return lo }
  const u = r(), c = (m - lo) / (hi - lo)
  return u < c ? lo + Math.sqrt(u * (hi - lo) * (m - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - m))
}

/**
 * Per-cargo credit outcomes (doc 22 §7). A shortfall is the share of the LC value that goes unpaid; with an 80% advance
 * a shortfall s costs the note owed − LC × (1 − s), so s ≈ 0.34 is a 20% loss on the loan and s ≈ 0.86 an 85% loss.
 *
 * Base: ordinary defaults at 3% a year for a mid-tier borrower (ICC Trade Register long-run defaults for trade loans are
 * 0.76% obligor-weighted, scaled up for mid-tier non-bank lending), about 0.33% per 40-day cargo, with loss-given-default
 * around 20% of the loan (ICC drawn LGD 17–23%). Frauds at 0.13% per cargo losing about 85% of the loan
 * (Agritrade ≈80%, Trafigura nickel ≈98%, Hin Leong ≈93% unrecovered). Stress: defaults 0.9% per cargo losing about 35%,
 * frauds 0.5% per cargo losing everything.
 */
export interface LossInputs {
  /** Probability a cargo defaults for ordinary reasons (offtaker or trader failure, quality dispute). */
  pdPerCargo: number
  /** LC shortfall on an ordinary default, share of LC value: triangular lo / mode / hi. */
  defaultShortfall: readonly [number, number, number]
  /** Probability a cargo is a fraud (fictitious, duplicate or substituted). */
  fraudPerCargo: number
  /** LC shortfall on a fraud. */
  fraudShortfall: readonly [number, number, number]
}

export const LOSS: LossInputs = {
  pdPerCargo: 0.0033,
  defaultShortfall: [0.18, 0.28, 0.6],
  fraudPerCargo: 0.0013,
  fraudShortfall: [0.75, 0.86, 1.0],
}
export const LOSS_STRESS: LossInputs = {
  pdPerCargo: 0.009,
  defaultShortfall: [0.25, 0.45, 0.7],
  fraudPerCargo: 0.005,
  fraudShortfall: [0.9, 1.0, 1.0],
}

/** Uncertainty in the plan itself. */
export const PATH = {
  /** Cargo financed a year by year 3, US$m: evidence low / mid / high (doc 22 §4). */
  volumeY3: [115, 210, 370] as const,
  /** Quarters the whole ramp slips, with probabilities. */
  delay: [[0, 0.4], [1, 0.3], [2, 0.2], [3, 0.1]] as const,
  /** Utilisation once series revolve. */
  utilisation: [0.7, 0.85, 0.92] as const,
  /** Opex overrun multiple. */
  opexMult: [0.95, 1.05, 1.3] as const,
  /** Counsel and setup, US$. */
  setup: [400_000, 500_000, 800_000] as const,
}

export interface PathResult {
  broke: boolean; brokeBy24: boolean; minCash: number; seniorLoss: number; defaults: number; frauds: number
  repaid18: number; runRate18: number; delay: number; repaid24: number; runRate24: number; seriesAReady24: boolean; runRate36: number; opex36: number; volumeY3: number; seriesAReady: boolean
}

/** How the notes are structured against loss. */
export interface Structure {
  /** One junior per series shared by all its cargoes, instead of one junior per cargo note. */
  pooled: boolean
  /** Share of an ordinary default's shortfall covered by trade-credit insurance (frauds are excluded by insurers). */
  insuredShare: number
  /** Insurance premium, % of LC value per cargo. */
  premiumPct: number
}
export const STRUCTURE_TODAY: Structure = { pooled: false, insuredShare: 0, premiumPct: 0 }

export interface SimOptions { paths?: number; seed?: number; plan?: CompanyPlan; loss?: LossInputs; path?: typeof PATH; structure?: Structure }

export function simulate(o: SimOptions = {}) {
  const N = o.paths ?? 10_000, r = rng(o.seed ?? 20260927), plan = o.plan ?? RECOMMENDED, L = o.loss ?? LOSS, P = o.path ?? PATH, S = o.structure ?? STRUCTURE_TODAY
  const owed = deal(SERIES).repayDue, lc = SERIES.cargoUsd, junior = slotQuarter().junior
  const results: PathResult[] = []
  for (let n = 0; n < N; n++) {
    // the ramp: the mid shape, scaled to this path's year-3 volume and shifted by its delay
    const scale = tri(r, P.volumeY3[0], P.volumeY3[1], P.volumeY3[2]) / P.volumeY3[1]
    let u = r(), delay = 0
    for (const [d, pr] of P.delay) { if (u < pr) { delay = d; break } u -= pr }
    const slots = RAMP_EVIDENCE_MID.map((_, q) => (q < delay ? 0 : Math.round(RAMP_EVIDENCE_MID[q - delay] * (q - delay >= 2 ? scale : 1))))
    const util = tri(r, P.utilisation[0], P.utilisation[1], P.utilisation[2])
    const opexMult = tri(r, P.opexMult[0], P.opexMult[1], P.opexMult[2])
    // cargo outcomes, quarter by quarter
    let seniorLoss = 0, defaults = 0, frauds = 0
    const events: number[][] = slots.map((s, q) => {
      const cargoesPerSlot = 2 * ((q >= 4 ? util : 0.589) / 0.589)
      const cargoes = Math.round(s * cargoesPerSlot)
      const ev: number[] = []
      // pooled: every cargo in the quarter's series shares one junior (slots × junior); otherwise each cargo has only its own
      let pool = S.pooled ? s * junior : Infinity
      // credit insurance premium is a certain cost to the junior
      if (S.insuredShare > 0 && cargoes > 0) ev.push(cargoes * lc * (S.premiumPct / 100))
      for (let c = 0; c < cargoes; c++) {
        const x = r()
        let shortfall = 0
        if (x < L.fraudPerCargo) { frauds++; shortfall = tri(r, L.fraudShortfall[0], L.fraudShortfall[1], L.fraudShortfall[2]) }
        else if (x < L.fraudPerCargo + L.pdPerCargo) { defaults++; shortfall = tri(r, L.defaultShortfall[0], L.defaultShortfall[1], L.defaultShortfall[2]) * (1 - S.insuredShare) }
        if (!shortfall) continue
        const noteLoss = Math.max(0, owed - lc * (1 - shortfall))
        const absorb = S.pooled ? Math.min(noteLoss, pool) : Math.min(noteLoss, junior)
        if (S.pooled) pool -= absorb
        ev.push(absorb)
        seniorLoss += noteLoss - absorb
      }
      return ev
    })
    const res = runPlan({
      ...plan, slots, utilisation: [0.589, 0.589, 0.589, 0.589, util], opex: plan.opex.map((x) => x * opexMult),
      setup: tri(r, P.setup[0], P.setup[1], P.setup[2]), elPa: 0, juniorLossEvents: events, rand: r,
    })
    const m18 = res.rows[5]
    results.push({
      broke: res.broke, brokeBy24: res.rows.slice(0, 8).some((x) => x.cash < 0), minCash: res.minCash,
      seniorLoss, defaults, frauds, delay, repaid18: m18.cargoesRepaid, runRate18: m18.runRate, repaid24: res.rows[7].cargoesRepaid, runRate24: res.rows[7].runRate,
      seriesAReady24: res.rows[7].cargoesRepaid >= 16 && seniorLoss === 0 && res.rows[7].runRate >= 400_000 && res.rows[9].cash > 0, runRate36: res.rows.at(-1)!.runRate,
      opex36: res.rows.at(-1)!.opex * 4, volumeY3: res.rows.at(-1)!.volume * 4,
      // Series A-ready at month 18: a real record, no senior loss, revenue moving, and cash to get through a raise
      seriesAReady: m18.cargoesRepaid >= 16 && seniorLoss === 0 && m18.runRate >= 400_000 && res.rows[7].cash > 0,
    })
  }
  const share = (f: (x: PathResult) => boolean) => results.filter(f).length / N
  const pct = (vals: number[], p: number) => { const v = [...vals].sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.floor(p * v.length))] }
  const mins = results.map((x) => x.minCash)
  return {
    paths: N,
    pOutOfCash36: share((x) => x.broke),
    pOutOfCash24: share((x) => x.brokeBy24),
    pSeniorLoss: share((x) => x.seniorLoss > 0),
    pSeriesAReady18: share((x) => x.seriesAReady),
    pSeriesAReady24: share((x) => x.seriesAReady24),
    readyByDelay: [0, 1, 2, 3].map((d) => { const g = results.filter((x) => x.delay === d); return g.length ? g.filter((x) => x.seriesAReady).length / g.length : 0 }),
    failRecord18: share((x) => x.repaid18 < 16), failRunRate18: share((x) => x.runRate18 < 400_000),
    pBreakEvenRunRate36: share((x) => x.runRate36 >= x.opex36 * 0.95),
    minCash: { p5: pct(mins, 0.05), p25: pct(mins, 0.25), p50: pct(mins, 0.5) },
    runRate36: { p10: pct(results.map((x) => x.runRate36), 0.1), p50: pct(results.map((x) => x.runRate36), 0.5), p90: pct(results.map((x) => x.runRate36), 0.9) },
    meanDefaults: results.reduce((a, x) => a + x.defaults, 0) / N,
    meanFrauds: results.reduce((a, x) => a + x.frauds, 0) / N,
  }
}
