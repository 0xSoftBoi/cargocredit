/**
 * Prints the raise analysis: `npm run report:raise`. Seeded, so the numbers are reproducible.
 */
import { BASE_TERMS, cargo } from './cargo.ts'
import { COMPANY_BASE, FEES_BOTH, FEES_PROTOCOL_25, FEES_SUBSCRIPTION, FEES_UPSIDE, LOSS_STRESS, RAMPS, simulate } from './program.ts'

const T = { ...BASE_TERMS, couponPct: 11.19 } // SOFR 4.19% (NY Fed, 23 Dec 2026) + 7.00%
const k = (n: number) => `${n < 0 ? '−' : ''}US$${Math.round(Math.abs(n) / 1000).toLocaleString('en-US')}k`
const pc = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`
const FEE_FIX = FEES_BOTH
const annualCostY2 = (COMPANY_BASE.opex[COMPANY_BASE.opex.length - 1] + COMPANY_BASE.bdPartnerPerQuarter) * 4

const c = cargo(T)
console.log(`One US$2m cargo (landed ${k(c.landed)}, notes ${k(c.notes)}: senior ${k(c.senior)}, junior ${k(c.junior)}, cover ${k(c.cover)})`)
console.log(`  trader owes ${k(c.owedByTrader)} · senior owed ${k(c.seniorOwed)} at ${T.couponPct}% ACT/365 for ${T.noteDays} days`)
console.log(`  Manager's 15% of residual ${k(c.fee)} · junior ${pc(c.juniorReturn, 2)} over ${T.noteDays} days · senior loses only past an LC shortfall of ${pc(c.seniorBreakeven())}`)

const row = (name: string, s: ReturnType<typeof simulate>) => console.log(`  ${name.padEnd(44)} senior loss/cargo ${pc(s.pSeniorLossPerCargo, 2).padStart(6)} · any in 36m ${pc(s.pAnySeniorLoss36, 0).padStart(4)} · senior EL ${s.seniorElPa.toFixed(2)}%/yr · out of cash 24m ${pc(s.pOutOfCash24, 0).padStart(4)} / 36m ${pc(s.pOutOfCash36, 0).padStart(4)} · run-rate 36m p50 ${k(s.runRate36.p50)}`)
console.log(`\nFee models, US$5m, mid volume, base losses (5,000 paths). Annual costs from year two: ${k(annualCostY2)}`)
row('15% of residual (contracts today)', simulate({ terms: T }))
row('+ US$36k/yr per active issuer', simulate({ terms: T, fees: FEES_SUBSCRIPTION }))
row('+ 25 bps protocol fee', simulate({ terms: T, fees: FEES_PROTOCOL_25 }))
row('+ both (base case)', simulate({ terms: T, fees: FEES_BOTH }))
row('upside: US$60k + 50 bps', simulate({ terms: T, fees: FEES_UPSIDE }))
console.log('\nBase-case fees by volume')
for (const v of ['low', 'mid', 'high'] as const) row(`${v} volume`, simulate({ terms: T, fees: FEES_BOTH, ramp: RAMPS[v] }))
console.log('\nVolume, fees as coded')
for (const v of ['low', 'mid', 'high'] as const) row(`${v} volume`, simulate({ terms: T, ramp: RAMPS[v] }))
console.log('\nStructure against loss (per-cargo cover and junior)')
for (const [cov, j] of [[200, 0.2], [500, 0.2], [1000, 0.2], [500, 0.3], [1000, 0.3]] as const) row(`cover ${cov} bps, junior ${j * 100}%`, simulate({ terms: { ...T, coverBps: cov, juniorShare: j } }))
row('stress losses, 200 bps / 20%', simulate({ terms: T, loss: LOSS_STRESS }))
console.log('\nRaise size, base-case fees, mid volume')
for (const raise of [3e6, 3.5e6, 4e6, 5e6, 6e6]) row(`US$${raise / 1e6}m`, simulate({ terms: T, fees: FEE_FIX, company: { ...COMPANY_BASE, raise } }))
console.log('\nRaise size, fees as coded, mid volume')
for (const raise of [4e6, 5e6, 6e6, 8e6]) row(`US$${raise / 1e6}m`, simulate({ terms: T, company: { ...COMPANY_BASE, raise } }))
