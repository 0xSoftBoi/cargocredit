/**
 * One cargo on the marketplace, priced through the contract's own waterfall (waterfall.ts).
 *
 * The contracts fix the advance rules, the cover floor and the waterfall; the issuer chooses the commercial terms
 * (trader rate and fee, senior coupon, junior share, cover above the floor). The defaults below are the terms the
 * earlier deal model used for a US$2m cargo; change them per scenario.
 *
 * Collections: the operator deposits what the trader owes the facility (drawn principal, interest ACT/360 for the
 * days drawn, the arrangement fee), never more, because settle() sends every dollar in the controller through the
 * waterfall: a surplus deposit would hand the trader's margin to junior holders and the Manager. If the LC comes in
 * short, the deposit is what the LC paid.
 */
import { ADVANCE_CAP, MAX_LTV, MIN_COVER_BPS, USDT, seniorOwed, waterfall } from './waterfall.ts'

export interface CargoTerms {
  /** LC (sale contract) value, USD. */
  lcUsd: number
  /** Landed cost as a share of LC value. */
  landedShare: number
  /** Issuer's first-loss cover, bps of landed cost (contract floor 200). */
  coverBps: number
  /** Junior notes as a share of all notes. */
  juniorShare: number
  /** Senior coupon, % p.a. (the contract accrues it ACT/365 on whole days). */
  couponPct: number
  /** Trader's rate, % p.a. ACT/360 on drawn principal. */
  traderRatePct: number
  /** Arrangement fee, % of LC value, once. */
  traderFeePct: number
  /** Days the loan is drawn. */
  loanDays: number
  /** Days from note close to redemption (coupon accrual). */
  noteDays: number
}

/** SOFR 3.62% + 7.00% senior; 14% + 0.75% to the trader; 31 days drawn, 40 days to redemption (the CN-001 corridor). */
export const BASE_TERMS: CargoTerms = {
  lcUsd: 2_000_000, landedShare: 0.908, coverBps: MIN_COVER_BPS, juniorShare: 0.2,
  couponPct: 10.62, traderRatePct: 14, traderFeePct: 0.75, loanDays: 31, noteDays: 40,
}

const u = (usd: number) => BigInt(Math.round(usd * 1e6))
const d = (micro: bigint) => Number(micro) / 1e6

export function cargo(t: CargoTerms, lcShortfall = 0) {
  const landed = t.lcUsd * t.landedShare
  const notes = landed * Math.min(ADVANCE_CAP, MAX_LTV) // fully subscribed and fully drawn at the 80% advance
  const junior = notes * t.juniorShare
  const senior = notes - junior
  const cover = landed * (t.coverBps / 10_000)
  const owedByTrader = notes * (1 + (t.traderRatePct / 100) * (t.loanDays / 360)) + t.lcUsd * (t.traderFeePct / 100)
  const deposit = Math.min(owedByTrader, t.lcUsd * (1 - lcShortfall))
  const sOwed = seniorOwed(u(senior), BigInt(Math.round(t.couponPct * 100)), BigInt(t.noteDays) * 86_400n)
  const r = waterfall(u(deposit + cover), sOwed, u(junior), u(cover))
  const seniorLoss = d(sOwed - r.seniorPaid)
  return {
    landed, notes, senior, junior, cover, owedByTrader, deposit, seniorOwed: d(sOwed),
    seniorPaid: d(r.seniorPaid), seniorLoss, juniorPaid: d(r.juniorPaid), coverReturned: d(r.coverReturned),
    juniorResidual: d(r.juniorResidual), fee: d(r.feeShare),
    juniorReturn: junior > 0 ? (d(r.juniorPaid) + d(r.juniorResidual)) / junior - 1 : 0,
    coverLost: cover - d(r.coverReturned),
    /** LC shortfall (share of LC value) at which the senior starts to lose; Infinity if it never does. */
    seniorBreakeven: () => {
      if (cargo(t, 1).seniorLoss <= 0.5) return Infinity
      let lo = 0, hi = 1
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (cargo(t, m).seniorLoss > 0.5) hi = m; else lo = m }
      return lo
    },
  }
}

export { USDT }
