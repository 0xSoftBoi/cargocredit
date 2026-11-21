/**
 * Exact port of AdvanceController's redemption maths (contracts/src/AdvanceController.sol), in micro-USDT integers.
 *
 *   _seniorOwed: principal + principal × couponRateBps × whole days / (10_000 × 365)   (ACT/365, days floored)
 *   _waterfall:  senior principal + coupon → junior principal → un-consumed cover back to the issuer
 *                → residual split 85% to junior holders, 15% to the fee recipient (the Manager)
 *
 * `available` is the controller's whole USDT balance at settle(): collections + un-drawn subscriptions + the cover.
 * waterfall.test.ts checks this port against the expected values in contracts/test/Waterfall.t.sol.
 */

export const USDT = 1_000_000n // 6 decimals

export function seniorOwed(principal: bigint, couponRateBps: bigint, secondsElapsed: bigint): bigint {
  const days = secondsElapsed / 86_400n
  return principal + (principal * couponRateBps * days) / (10_000n * 365n)
}

export interface WaterfallResult {
  seniorPaid: bigint
  juniorPaid: bigint
  coverReturned: bigint
  juniorResidual: bigint
  feeShare: bigint
}

export function waterfall(available: bigint, sOwed: bigint, jOwed: bigint, firstLossCover: bigint): WaterfallResult {
  const seniorPaid = sOwed < available ? sOwed : available
  available -= seniorPaid
  const juniorPaid = jOwed < available ? jOwed : available
  available -= juniorPaid
  const coverReturned = firstLossCover < available ? firstLossCover : available
  available -= coverReturned
  const juniorResidual = (available * 85n) / 100n
  return { seniorPaid, juniorPaid, coverReturned, juniorResidual, feeShare: available - juniorResidual }
}

/** Minimum first-loss cover the factory accepts, bps of landed cost (CargoFactory.MIN_COVER_BPS). */
export const MIN_COVER_BPS = 200
/** Advance function constants (AdvanceController): title or bonded receipt, consignment note only, LTV cap. */
export const ADVANCE_CAP = 0.8
export const ADVANCE_TRANSIT = 0.4
export const MAX_LTV = 0.9
