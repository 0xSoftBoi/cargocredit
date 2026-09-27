/**
 * Runs the company model for each raise and checks its identities. `npm run check:company`.
 */
import { PLANS, RECOMMENDED, runPlan, slotLoss, slotQuarter } from '../src/lib/company.ts'
import { LOSS, LOSS_STRESS, simulate } from '../src/lib/montecarlo.ts'

const RAMP_SUM = (a: number[]) => a.reduce((x, y) => x + y, 0)

let failures = 0
const check = (name: string, ok: boolean, detail = '') => { if (!ok) { failures++; console.error(`✗ ${name} ${detail}`) } else console.log(`✓ ${name}`) }
const k = (n: number) => `${n < 0 ? '−' : ''}${Math.round(Math.abs(n) / 1000).toLocaleString('en-US')}k`

const u = slotQuarter()
console.log(`slot: note US$${k(u.note)} (junior ${k(u.junior)}) · two US$2m cargoes a quarter · to junior US$${k(u.toJunior)} a quarter (${((u.toJunior / u.junior) * 400).toFixed(0)}% p.a. gross) · utilisation ${(u.utilisation * 100).toFixed(0)}%`)
console.log(`stress: a cargo 30% short costs its slot's junior US$${k(slotLoss(30))}; the junior is US$${k(u.junior)}\n`)

for (const [name, p] of Object.entries(PLANS)) {
  const r = runPlan(p)
  console.log(`${name} · own first-loss capacity ${r.ownCapacity} slots · ${r.broke ? `cash runs out in Q${r.runwayQuarters + 1}` : `cash lasts all ${p.slots.length} quarters, low point US$${k(r.minCash)}`} · ${r.breakeven >= 0 ? `profitable from Q${r.breakeven + 1}` : 'never profitable in the window'}`)
  console.log('  Q   slots own util  notes   revenue   opex    net     cash  junior  run-rate')
  for (const x of r.rows) console.log(`  Q${String(x.q + 1).padEnd(2)}  ${String(x.slots).padStart(4)} ${String(x.own).padStart(3)} ${(x.utilisation * 100).toFixed(0).padStart(3)}% ${k(x.notes).padStart(6)} ${k(x.revenue).padStart(8)} ${k(x.opex).padStart(6)} ${k(x.net).padStart(6)} ${k(x.cash).padStart(7)} ${k(x.juniorBook).padStart(6)} ${k(x.runRate).padStart(8)}`)
  const last = r.rows[r.rows.length - 1]
  check(`${name}: cash + first-loss book reconciles`, Math.abs(last.liquid - (p.raise - p.setup + r.rows.reduce((a, x) => a + x.net, 0))) < 1)
  console.log('')
}

const R = (n: string) => runPlan(PLANS[n])
const rec = R('US$5m recommended: lean, revolving, evidence-mid volume'), stress = R('US$5m recommended, one bad cargo in Q7')
const two = R('US$2m, lean, revolving, evidence-mid'), fat = R('US$5m, seven-person team, evidence-mid volume'), today = R('US$5m, closed-end (terms today), evidence-mid')
check('recommended plan never runs out of cash on evidence-mid volume', !rec.broke)
check('recommended plan never runs out of cash on evidence-low volume', !R('US$5m recommended, evidence-low volume').broke)
check('recommended plan survives one bad cargo', !stress.broke)
check('recommended plan reaches break-even run-rate by month 36 on evidence-mid volume', rec.rows.at(-1)!.runRate >= rec.rows.at(-1)!.opex * 4 * 0.95)
check('evidence-high volume makes the recommended plan profitable within 36 months', R('US$5m recommended, evidence-high volume').breakeven >= 0)
check('a seven-person team on evidence-mid volume runs out: the team must stay lean until volume is proven', fat.broke)
check('on today\'s closed-end terms US$5m is never profitable', today.breakeven < 0)
check('US$2m runs out before series one has repaid', two.runwayQuarters <= 3)
check('the original US$460m-a-year ramp exceeds the evidence-high ramp', RAMP_SUM(PLANS['US$5m, original plan volume (US$460m a year, not supported by trade data)'].slots) > RAMP_SUM(PLANS['US$5m recommended, evidence-high volume'].slots))
check('one 30% cargo loss is absorbed by that slot\'s junior', slotLoss(30) < u.junior)
check('revolving at 85% lifts the junior result per slot before any fee', slotQuarter(undefined, 0.85, 0).toJunior > u.toJunior)
check('with the 0.5% origination fee the junior still earns ≥ 25% p.a. at 85%', slotQuarter(undefined, 0.85, 0.5).toJunior / u.junior * 4 >= 0.25)
check('closed-end slotQuarter equals seriesOne for one slot', Math.abs(slotQuarter(undefined, u.utilisation).toJunior - u.toJunior) < 1e-6)
check('the stress case costs at least the cargo loss (a smaller first-loss book funds fewer own slots after it)', rec.rows.at(-1)!.liquid - stress.rows.at(-1)!.liquid >= slotLoss(30) - 1)
check('after the loss the company funds one slot fewer', stress.rows.at(-1)!.own === rec.rows.at(-1)!.own - 1)


// the simulation, with every draw pinned to the plan's own values and no losses, must reproduce the deterministic plan
const pinned = simulate({ paths: 3, loss: { ...LOSS, pdPerCargo: 0, fraudPerCargo: 0 }, path: { volumeY3: [210, 210, 210], delay: [[0, 1]], utilisation: [0.85, 0.85, 0.85], opexMult: [1, 1, 1], setup: [500_000, 500_000, 500_000] } })
const det = runPlan({ ...RECOMMENDED, elPa: 0 })
check('simulation with pinned draws reproduces the deterministic plan', Math.abs(pinned.minCash.p50 - det.minCash) < 1, `${pinned.minCash.p50} vs ${det.minCash}`)
const pooled = simulate({ paths: 2000, structure: { pooled: true, insuredShare: 0, premiumPct: 0 } }), single = simulate({ paths: 2000 })
check('pooling the junior per series lowers the odds of a senior loss', pooled.pSeniorLoss < single.pSeniorLoss)


// the odds, on loss inputs calibrated to the ICC Trade Register and commodity-fraud history (seeded, so stable)
const POOLED = { pooled: true, insuredShare: 0, premiumPct: 0 }
const base = simulate({ paths: 4000, structure: POOLED }), basePerCargo = simulate({ paths: 4000 })
const stressPooled = simulate({ paths: 4000, structure: POOLED, loss: LOSS_STRESS })
check('pooled junior keeps senior-loss odds under 10% on base losses', base.pSeniorLoss < 0.10, `${base.pSeniorLoss}`)
check('a junior per cargo leaves senior-loss odds above 20% on base losses', basePerCargo.pSeniorLoss > 0.20, `${basePerCargo.pSeniorLoss}`)
check('pooled junior keeps senior-loss odds under a third on stress losses', stressPooled.pSeniorLoss < 0.33, `${stressPooled.pSeniorLoss}`)
check('US$5m lean runs out of cash by month 24 in under 5% of paths', base.pOutOfCash24 < 0.05, `${base.pOutOfCash24}`)
check('US$4.5m runs out by month 24 in over 10% of paths: US$5m is the floor', simulate({ paths: 4000, structure: POOLED, plan: { ...RECOMMENDED, raise: 4_500_000 } }).pOutOfCash24 > 0.10)
check('US$6m runs out by month 36 in under 5% of paths', simulate({ paths: 4000, structure: POOLED, plan: { ...RECOMMENDED, raise: 6_000_000 } }).pOutOfCash36 < 0.05)
check('a first cargo on time makes month-18 Series A readiness likely (>75%)', base.readyByDelay[0] > 0.75, `${base.readyByDelay[0]}`)

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
