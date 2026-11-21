import { describe, expect, it } from 'vitest'
import { USDT, seniorOwed, waterfall } from './waterfall.ts'

// The two settlement cases in contracts/test/Waterfall.t.sol: 1,000,000 senior at 800 bps for 90 days,
// 200,000 junior, 90,800 cover (500 bps of 1,816,000 landed cost), everything drawn so the controller holds the cover.
const senior = 1_000_000n * USDT
const junior = 200_000n * USDT
const cover = 90_800n * USDT
const sOwed = seniorOwed(senior, 800n, 90n * 86_400n)

describe('waterfall port matches contracts/test/Waterfall.t.sol', () => {
  it('senior owed after 90 days at 8% is 1,019,726.027397 USDT', () => {
    expect(sOwed).toBe(1_000_000n * USDT + 19_726_027_397n)
  })

  it('test_waterfall_fullRepayment: 1.3M collected', () => {
    const r = waterfall(1_300_000n * USDT + cover, sOwed, junior, cover)
    const residual = 1_300_000n * USDT + cover - sOwed - junior - cover
    expect(r.seniorPaid).toBe(sOwed)
    expect(r.juniorPaid).toBe(junior)
    expect(r.coverReturned).toBe(cover)
    expect(r.juniorResidual).toBe((residual * 85n) / 100n)
    expect(r.feeShare).toBe(residual - (residual * 85n) / 100n)
  })

  it('test_waterfall_coverAbsorbsFirstLoss: 1.1M collected', () => {
    const r = waterfall(1_100_000n * USDT + cover, sOwed, junior, cover)
    expect(r.seniorPaid).toBe(sOwed)
    expect(r.juniorPaid).toBe(1_190_800n * USDT - sOwed)
    expect(r.coverReturned).toBe(0n)
    expect(r.juniorResidual).toBe(0n)
    expect(r.feeShare).toBe(0n)
  })

  it('pays every dollar exactly once', () => {
    for (const a of [0n, 500_000n, 1_019_726n, 1_250_000n, 1_400_000n, 3_000_000n].map((x) => x * USDT)) {
      const r = waterfall(a, sOwed, junior, cover)
      expect(r.seniorPaid + r.juniorPaid + r.coverReturned + r.juniorResidual + r.feeShare).toBe(a)
    }
  })
})
