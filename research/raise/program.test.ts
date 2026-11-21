import { describe, expect, it } from 'vitest'
import { BASE_TERMS, cargo } from './cargo.ts'
import { COMPANY_BASE, FEES_BOTH, FEES_TODAY, FEES_UPSIDE, LOSS_STRESS, RAMPS, cargoRevenue, simulate } from './program.ts'

const T = { ...BASE_TERMS, couponPct: 10.92 } // SOFR 3.92% (NY Fed, 5 Nov 2026) + 7.00%
const ANNUAL_COST_Y2 = (COMPANY_BASE.opex[COMPANY_BASE.opex.length - 1] + COMPANY_BASE.bdPartnerPerQuarter) * 4

describe('one cargo on the contract waterfall', () => {
  it('collections cover the notes, coupon and cover; the Manager gets 15% of what is left', () => {
    const c = cargo(T)
    expect(c.seniorPaid).toBeCloseTo(c.seniorOwed, 4)
    expect(c.juniorPaid).toBeCloseTo(c.junior, 4)
    expect(c.coverReturned).toBeCloseTo(c.cover, 4)
    const residual = c.deposit + c.cover - c.seniorPaid - c.juniorPaid - c.coverReturned
    expect(c.fee).toBeCloseTo(residual * 0.15, 0)
  })

  it('a loss hits cover first, then junior, then senior', () => {
    const small = cargo(T, 0.27) // a little short of what the trader owes
    expect(small.coverLost).toBeGreaterThan(0)
    expect(small.seniorLoss).toBe(0)
    const deep = cargo(T, 0.9)
    expect(deep.coverReturned).toBe(0)
    expect(deep.juniorPaid).toBe(0)
    expect(deep.seniorLoss).toBeGreaterThan(0)
  })

  it('a thicker junior or more cover moves the senior break-even out', () => {
    expect(cargo({ ...T, juniorShare: 0.3 }).seniorBreakeven()).toBeGreaterThan(cargo(T).seniorBreakeven())
    expect(cargo({ ...T, coverBps: 1000 }).seniorBreakeven()).toBeGreaterThan(cargo(T).seniorBreakeven())
  })

  it('a protocol fee adds 0.5% of LC value per cargo to company revenue', () => {
    expect(cargoRevenue(T, { ...FEES_TODAY, protocolFeePct: 0.5 }) - cargoRevenue(T, FEES_TODAY)).toBeCloseTo(T.lcUsd * 0.005, 6)
  })
})

describe('the program over 36 months (seeded, benchmarked costs)', () => {
  const today = simulate({ terms: T, paths: 2000 })
  const base = simulate({ terms: T, paths: 2000, fees: FEES_BOTH })

  it('with the fees the contracts charge today, month-36 revenue covers under a fifth of annual costs', () => {
    expect(today.runRate36.p90).toBeLessThan(ANNUAL_COST_Y2 / 5)
  })
  it('even on high volume, the 15% residual alone covers under a third of annual costs', () => {
    expect(simulate({ terms: T, paths: 1000, ramp: RAMPS.high }).runRate36.p90).toBeLessThan(ANNUAL_COST_Y2 / 3)
  })
  it('US$5m reaches the month-24 Series A window in nearly every path, whatever the fees', () => {
    expect(today.pOutOfCash24).toBeLessThan(0.05)
  })
  it('with a US$36k issuer subscription and a 25 bps fee, US$5m lasts 36 months, even at low volume', () => {
    expect(base.pOutOfCash36).toBeLessThan(0.05)
    expect(simulate({ terms: T, paths: 2000, fees: FEES_BOTH, ramp: RAMPS.low }).pOutOfCash36).toBeLessThan(0.05)
  })
  it('US$4m with the same fees runs out by month 36 in a large share of paths: US$5m is the floor', () => {
    expect(simulate({ terms: T, paths: 2000, fees: FEES_BOTH, company: { ...COMPANY_BASE, raise: 4_000_000 } }).pOutOfCash36).toBeGreaterThan(0.25)
  })
  it('base-case fees do not reach break-even at mid volume; high volume or upside fees are needed', () => {
    expect(base.runRate36.p50).toBeLessThan(ANNUAL_COST_Y2)
    expect(simulate({ terms: T, paths: 1000, fees: FEES_BOTH, ramp: RAMPS.high }).runRate36.p50).toBeGreaterThan(ANNUAL_COST_Y2)
    expect(simulate({ terms: T, paths: 1000, fees: FEES_UPSIDE }).runRate36.p50).toBeGreaterThan(ANNUAL_COST_Y2 * 0.95)
  })
  it('senior expected loss on base losses is a small fraction of the coupon', () => {
    expect(today.seniorElPa).toBeLessThan(T.couponPct / 5)
  })
  it('fraud dominates senior risk: 10% cover and a 30% junior cut per-cargo senior-loss odds by under half', () => {
    const thick = simulate({ terms: { ...T, coverBps: 1000, juniorShare: 0.3 }, paths: 2000 })
    expect(thick.pSeniorLossPerCargo).toBeGreaterThan(today.pSeniorLossPerCargo * 0.5)
  })
  it('stress losses raise senior expected loss several times over', () => {
    expect(simulate({ terms: T, paths: 2000, loss: LOSS_STRESS }).seniorElPa).toBeGreaterThan(today.seniorElPa * 3)
  })
})
