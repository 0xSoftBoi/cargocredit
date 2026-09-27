/**
 * Runs the company model for each raise and checks its identities. `npm run check:company`.
 */
import { PLANS, runPlan, slotLoss, slotQuarter } from '../src/lib/company.ts'

let failures = 0
const check = (name: string, ok: boolean, detail = '') => { if (!ok) { failures++; console.error(`✗ ${name} ${detail}`) } else console.log(`✓ ${name}`) }
const k = (n: number) => `${n < 0 ? '−' : ''}${Math.round(Math.abs(n) / 1000).toLocaleString('en-US')}k`

const u = slotQuarter()
console.log(`slot: note US$${k(u.note)} (junior ${k(u.junior)}) · two US$2m cargoes a quarter · to junior US$${k(u.toJunior)} a quarter (${((u.toJunior / u.junior) * 400).toFixed(0)}% p.a. gross) · utilisation ${(u.utilisation * 100).toFixed(0)}%`)
console.log(`stress: a cargo 30% short costs its slot's junior US$${k(slotLoss(30))}; the junior is US$${k(u.junior)}\n`)

for (const [name, p] of Object.entries(PLANS)) {
  const r = runPlan(p)
  console.log(`${name} · own first-loss capacity ${r.ownCapacity} slots · ${r.broke ? `cash runs out in quarter ${r.runwayQuarters}` : `cash lasts all ${p.slots.length} quarters, low point US$${k(r.minCash)}`} · ${r.breakeven >= 0 ? `profitable from quarter ${r.breakeven}` : 'never profitable in the window'}`)
  console.log('   Q  slots own util  notes   revenue   opex    net     cash  junior  run-rate')
  for (const x of r.rows) console.log(`  ${String(x.q).padStart(2)}  ${String(x.slots).padStart(4)} ${String(x.own).padStart(3)} ${(x.utilisation * 100).toFixed(0).padStart(3)}% ${k(x.notes).padStart(6)} ${k(x.revenue).padStart(8)} ${k(x.opex).padStart(6)} ${k(x.net).padStart(6)} ${k(x.cash).padStart(7)} ${k(x.juniorBook).padStart(6)} ${k(x.runRate).padStart(8)}`)
  const last = r.rows[r.rows.length - 1]
  check(`${name}: cash + first-loss book reconciles`, Math.abs(last.liquid - (p.raise - p.setup + r.rows.reduce((a, x) => a + x.net, 0))) < 1)
  console.log('')
}

const two = runPlan(PLANS['US$2m, revolving + 0.5% origination']), five = runPlan(PLANS['US$5m, revolving + 0.5% origination (recommended)']), stress = runPlan(PLANS['US$5m recommended, one bad cargo in Q6'])
check('US$5m owns more first-loss than US$2m', five.ownCapacity > two.ownCapacity)
check('US$5m outlasts US$2m', five.runwayQuarters >= two.runwayQuarters)
check('recommended plan never runs out of cash', !five.broke)
check('recommended plan survives one bad cargo', !stress.broke)
check('recommended plan reaches month 18 (Series A milestones) even when growth is late or halved', ['US$5m recommended, growth two quarters late', 'US$5m recommended, half the volume'].every((n) => runPlan(PLANS[n]).runwayQuarters > 6))
check('on today\'s closed-end terms even US$5m runs out', runPlan(PLANS['US$5m, closed-end (terms today)']).broke)
check('US$2m runs out before series one has repaid', two.runwayQuarters <= 3)
check('one 30% cargo loss is absorbed by that slot\'s junior', slotLoss(30) < u.junior)
check('revolving at 85% lifts the junior result per slot before any fee', slotQuarter(undefined, 0.85, 0).toJunior > u.toJunior)
check('with the 0.5% origination fee the junior still earns ≥ 25% p.a. at 85%', slotQuarter(undefined, 0.85, 0.5).toJunior / u.junior * 4 >= 0.25)
check('closed-end slotQuarter equals seriesOne for one slot', Math.abs(slotQuarter(undefined, u.utilisation).toJunior - u.toJunior) < 1e-6)
check('the stress case costs at least the cargo loss (a smaller first-loss book funds fewer own slots after it)', five.rows.at(-1)!.liquid - stress.rows.at(-1)!.liquid >= slotLoss(30) - 1)
check('after the loss the company funds one slot fewer', stress.rows.at(-1)!.own === five.rows.at(-1)!.own - 1)

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
