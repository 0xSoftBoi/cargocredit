/**
 * Monte Carlo over the company model. `npm run sim:company`. Seeded, so the output is reproducible.
 */
import { LOSS, PATH, simulate } from '../src/lib/montecarlo.ts'
import { PLANS } from '../src/lib/company.ts'

const k = (n: number) => `${n < 0 ? '−' : ''}US$${Math.round(Math.abs(n) / 1000).toLocaleString('en-US')}k`
const pc = (x: number) => `${(x * 100).toFixed(1)}%`
const show = (name: string, s: ReturnType<typeof simulate>) => {
  console.log(`\n${name} · ${s.paths.toLocaleString()} paths`)
  console.log(`  out of cash by month 24 ${pc(s.pOutOfCash24)} · by month 36 ${pc(s.pOutOfCash36)}`)
  console.log(`  Series A-ready at month 18 ${pc(s.pSeriesAReady18)} · break-even run-rate by month 36 ${pc(s.pBreakEvenRunRate36)}`)
  console.log(`  any senior loss in 36 months ${pc(s.pSeniorLoss)} · mean defaults ${s.meanDefaults.toFixed(2)} · mean frauds ${s.meanFrauds.toFixed(2)}`)
  console.log(`  cash low point p5 ${k(s.minCash.p5)} · p25 ${k(s.minCash.p25)} · p50 ${k(s.minCash.p50)}`)
  console.log(`  run-rate at month 36 p10 ${k(s.runRate36.p10)} · p50 ${k(s.runRate36.p50)} · p90 ${k(s.runRate36.p90)}`)
}
console.log('loss inputs', JSON.stringify(LOSS))
console.log('path inputs', JSON.stringify(PATH))
show('US$5m recommended (lean)', simulate())
show('US$5m, seven-person team', simulate({ plan: PLANS['US$5m, seven-person team, evidence-mid volume'] }))
show('US$2m lean', simulate({ plan: PLANS['US$2m, lean, revolving, evidence-mid'] }))
show('US$7m lean', simulate({ plan: { ...PLANS['US$5m recommended: lean, revolving, evidence-mid volume'], raise: 7_000_000 } }))
show('US$5m recommended, fraud 5× (1% of cargoes)', simulate({ loss: { ...LOSS, fraudPerCargo: 0.01 } }))

// structures against loss
import { STRUCTURE_TODAY } from '../src/lib/montecarlo.ts'
show('US$5m, junior pooled per series', simulate({ structure: { ...STRUCTURE_TODAY, pooled: true } }))
show('US$5m, pooled + credit insurance 90% at 0.35%', simulate({ structure: { pooled: true, insuredShare: 0.9, premiumPct: 0.35 } }))
