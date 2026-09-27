/**
 * Monte Carlo over the company model. `npm run sim:company`. Seeded, so the output is reproducible.
 */
import { LOSS, LOSS_STRESS, PATH, STRUCTURE_TODAY, simulate, type Structure } from '../src/lib/montecarlo.ts'
import { PLANS, RECOMMENDED } from '../src/lib/company.ts'

const k = (n: number) => `${n < 0 ? '−' : ''}US$${Math.round(Math.abs(n) / 1000).toLocaleString('en-US')}k`
const pc = (x: number) => `${(x * 100).toFixed(1)}%`
const POOLED: Structure = { ...STRUCTURE_TODAY, pooled: true }
const show = (name: string, s: ReturnType<typeof simulate>) => {
  console.log(`\n${name}`)
  console.log(`  out of cash: by month 24 ${pc(s.pOutOfCash24)} · by month 36 ${pc(s.pOutOfCash36)} · cash low point p5 ${k(s.minCash.p5)} · p50 ${k(s.minCash.p50)}`)
  console.log(`  senior loss within 36 months ${pc(s.pSeniorLoss)} · Series A-ready at month 18 ${pc(s.pSeriesAReady18)} · break-even run-rate at 36 ${pc(s.pBreakEvenRunRate36)}`)
  console.log(`  mean defaults ${s.meanDefaults.toFixed(2)} · mean frauds ${s.meanFrauds.toFixed(2)} · run-rate at 36 p10 ${k(s.runRate36.p10)} · p50 ${k(s.runRate36.p50)} · p90 ${k(s.runRate36.p90)}`)
}
console.log(`paths 10,000 · seed 20260927\nloss base ${JSON.stringify(LOSS)}\nloss stress ${JSON.stringify(LOSS_STRESS)}\npath ${JSON.stringify(PATH)}`)
show('US$5m lean · single-cargo junior (as designed) · base losses', simulate())
show('US$5m lean · junior pooled per series · base losses (recommended)', simulate({ structure: POOLED }))
show('US$5m lean · single-cargo junior · stress losses', simulate({ loss: LOSS_STRESS }))
show('US$5m lean · pooled · stress losses', simulate({ loss: LOSS_STRESS, structure: POOLED }))
show('US$5m lean · pooled · credit insurance on 90% of ordinary defaults at 0.35% · base', simulate({ structure: { pooled: true, insuredShare: 0.9, premiumPct: 0.35 } }))
show('US$5m, seven-person team · pooled · base', simulate({ plan: PLANS['US$5m, seven-person team, evidence-mid volume'], structure: POOLED }))
show('US$2m lean · pooled · base', simulate({ plan: PLANS['US$2m, lean, revolving, evidence-mid'], structure: POOLED }))
show('US$7m lean · pooled · base', simulate({ plan: { ...RECOMMENDED, raise: 7_000_000 }, structure: POOLED }))
