/**
 * Runs the deal model and checks its accounting identities. `npm run check:note`.
 * Prints the base-case figures the site quotes, so copy and model can be compared by eye.
 */
import { BASE as CN001, AT_MARKER as CN001_AT_MARKER, MARKET, SERIES as SERIES_CARGO, LEAD_RATE_FALLBACK, cashFlows, deal, forwardRate, seriesOne, unitEconomics, coverageCurve } from '../src/lib/note.ts'
import { DEAL } from '../src/deals/index.ts'
const MK = DEAL.marker

let failures = 0
const check = (name: string, ok: boolean, detail = '') => { if (!ok) { failures++; console.error(`✗ ${name} ${detail}`) } else console.log(`✓ ${name}`) }
const near = (a: number, b: number, tol = 0.01) => Math.abs(a - b) <= tol
const f = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d })

const lead = LEAD_RATE_FALLBACK
const m = deal(CN001, lead)

console.log('\nCargo Note 001 · base case')
console.log(`  trade      ${f(m.tonnes)} t in ${m.units} tanks · sale US$${f(CN001.cargoUsd)} at US$${f(CN001.salePerT)}/t (${f(m.vsMarker, 0)}% vs ${MK.commodity} US$${f(MK.value)}) · landed US$${f(m.landed)} · gross margin US$${f(m.grossMargin)} (${f(m.grossMarginPct, 1)}%)`)
console.log(`  costs      purchase ${f(m.cost.purchase)} · rail ${f(m.cost.rail)} · handling ${f(m.cost.handling)} · ocean ${f(m.cost.ocean)} · insurance ${f(m.cost.insurance)}`)
for (const d of m.draws) console.log(`  draw       day ${d.day} · US$${f(d.amount)} · ${d.stage} · ${d.days} days out, ${d.chargedDays} charged · interest US$${f(d.interest, 2)}`)
console.log(`  facility   note CHF ${f(m.total)} buys US$${f(m.total / CN001.usdchf0)} · limit US$${f(m.limit)} · loan US$${f(m.loan)} · unlent CHF ${f(m.unlent)} · LTV ${f(m.ltv * 100, 1)}% · trader equity US$${f(m.traderEquity)} (${f(m.traderEquityPct * 100, 1)}% of landed)`)
check('facility never exceeds 90% of landed cost', m.loan <= m.landed * 0.9 + 1e-9)
check('note = lent francs + unlent francs', near(m.total, m.limit * CN001.usdchf0 + m.unlent, 1e-6))
console.log(`  cost       interest US$${f(m.interest, 2)} + fee US$${f(m.fee)} = all-in US$${f(m.allIn)} · ${f(m.allInPct, 2)}% of loan · ${f(m.allInPa, 1)}% p.a. equivalent over ${m.loanDays} days`)
console.log(`  coverage   LC US$${f(CN001.cargoUsd)} / repay US$${f(m.repayDue)} = ${f(m.collateralCover, 2)}x · trader keeps US$${f(m.borrowerRemainder)} · trader net US$${f(m.traderNet)} (${f(m.traderNetPct, 1)}%)`)
console.log(`  note       CHF ${f(m.total)} = senior ${f(m.senior)} + junior ${f(m.junior)} · coupon ${f(m.coupon, 2)}% · expected redemption day ${m.redeemDay}, legal final ${m.legalFinal}`)
console.log(`  senior due CHF ${f(m.seniorDue, 2)} (interest ${f(m.seniorInterest, 2)}) · fx forward ${m.forward.toFixed(4)} vs spot ${CN001.usdchf0} · hedge cost CHF ${f(m.hedgeCost, 2)}`)
console.log(`  waterfall  in CHF ${f(m.chfIn, 2)} · expenses ${f(m.expensesPaid)} · senior ${f(m.seniorPaid, 2)} · junior ${f(m.juniorBack, 2)} · carry ${f(m.managerCarry, 2)}`)
console.log(`  results    senior cover ${f(m.seniorCover * 100, 1)}% · junior ${f(m.juniorReturn, 1)}% (${f(m.juniorReturnPa, 1)}% p.a.) · fx break-even ${f(m.fxBreakeven, 1)}% unhedged · loss break-even ${f(m.lossBreakeven, 1)}%`)

console.log('\nChecks')
check('draws never exceed the facility limit', m.loan <= m.limit + 1e-9)
check('draws never exceed what the trader has paid out', m.draws.every((d, k) => m.draws.slice(0, k + 1).reduce((a, x) => a + x.amount, 0) <= m.landed + 1e-9))
check('interest = Σ amount × rate × charged days / 360', near(m.interest, m.draws.reduce((a, d) => a + d.amount * (CN001.rate / 100) * (d.chargedDays / 360), 0), 1e-6))
check('collections are fully applied: repaid + remainder', near(m.repaid + m.borrowerRemainder, m.collections, 1e-6))
check('waterfall conserves cash', near(m.expensesPaid + m.seniorPaid + m.juniorPrincipalPaid + m.residual, m.chfIn, 1e-6))
check('junior + carry = principal + residual', near(m.juniorBack + m.managerCarry, m.juniorPrincipalPaid + m.residual, 1e-6))
check('hedged conversion lands on the forward', near(m.usdchf1, m.forward, 1e-9), `${m.usdchf1} vs ${m.forward}`)
check('senior paid in full in the base case', m.seniorCover >= 1)
check('trader equity ≥ 10% of landed cost', m.traderEquityPct >= 0.10, `${(m.traderEquityPct * 100).toFixed(1)}%`)
check('collateral coverage ≥ 1.15x', m.collateralCover >= 1.15)
const flows = cashFlows(lead)
check('cash flows sum to zero', near(flows.reduce((a, x) => a + x.value, 0), 0, 1e-6), String(flows.reduce((a, x) => a + x.value, 0)))

const unh = deal({ ...CN001, hedge: false }, lead)
check('unhedged at spot equals hedged at forward when rates and basis are zero', near(deal({ ...CN001, hedge: false, usdRate: 0, basisBps: 0 }, lead).chfIn, deal({ ...CN001, usdRate: 0, chfRate: 0, basisBps: 0 }, lead).chfIn, 1e-6))
check('unhedged: a weaker dollar lowers CHF in', deal({ ...CN001, hedge: false, fxMove: -10 }, lead).chfIn < unh.chfIn)
check('hedged: a weaker dollar does not change CHF in', near(deal({ ...CN001, fxMove: -10 }, lead).chfIn, m.chfIn, 1e-6))
// calibration: with the market basis, the model forward reproduces the market forward points of the same day
const pips = (days: number) => (forwardRate(MARKET.fwdPoints.spot, MARKET.sofr.value, MARKET.saron.value, MARKET.basisBps.value, days) - MARKET.fwdPoints.spot) * 10_000
console.log(`  forward    model 1M ${f(pips(30), 1)} pips vs market ${MARKET.fwdPoints.m1} · 3M ${f(pips(90), 1)} vs ${MARKET.fwdPoints.m3} (basis ${MARKET.basisBps.value} bp)`)
check('model forward reproduces the 1-month market points within 3 pips', Math.abs(pips(30) - MARKET.fwdPoints.m1) <= 3)
check('model forward reproduces the 3-month market points within 5 pips', Math.abs(pips(90) - MARKET.fwdPoints.m3) <= 5)
const mk = deal(CN001_AT_MARKER, lead)
console.log(`  at marker  US$${f(MK.value)}/t → ${f(mk.tonnes)} t · landed US$${f(mk.landed)} · margin ${f(mk.grossMarginPct, 1)}% · gate ${mk.marginOk ? 'passes' : 'FAILS'}`)
check('the sponsor price passes the margin gate', m.marginOk)
check('the sponsor price sits at or below the feedstock marker', m.vsMarker <= 0)
check('at the marker price the trade still passes the gate', mk.marginOk)
check('rail at the public container quote is under 20% of cargo value', m.cost.rail / CN001.cargoUsd < 0.2)
check('a more negative CHF basis makes the hedge dearer', deal({ ...CN001, basisBps: -60 }, lead).hedgeCost > deal({ ...CN001, basisBps: 0 }, lead).hedgeCost)
check('zero rates and zero basis put the forward on spot', near(deal({ ...CN001, usdRate: 0, chfRate: 0, basisBps: 0 }, lead).forward, CN001.usdchf0, 1e-12))
const be = deal({ ...CN001, hedge: false, fxMove: m.fxBreakeven }, lead)
check('fx break-even puts senior coverage at 100%', near(be.seniorCover, 1, 1e-6), String(be.seniorCover))
const lb = deal({ ...CN001, loss: m.lossBreakeven }, lead)
check('loss break-even puts senior coverage at 100%', near(lb.seniorCover, 1, 1e-6), String(lb.seniorCover))
check('a loss beyond the junior impairs the senior', deal({ ...CN001, loss: 40 }, lead).seniorCover < 1)
const late = deal({ ...CN001, lcDay: 70 }, lead)
check('a late LC costs the borrower more interest and the note more coupon', late.interest > m.interest && late.seniorInterest > m.seniorInterest)
check('a late LC beyond legal final is flagged as extended', deal({ ...CN001, lcDay: 95 }, lead).extended)
check('coverage curve is monotone in the fx move', (() => { const c = coverageCurve(CN001, lead, [-15, -10, -5, 0, 5, 10], 0); return c.every((v, k) => k === 0 || v >= c[k - 1]) })())

const s = deal(SERIES_CARGO, lead)
console.log(`\nSeries cargo · US$${f(SERIES_CARGO.cargoUsd)}`)
console.log(`  loan US$${f(s.loan)} · interest US$${f(s.interest)} · fee US$${f(s.fee)} · all-in ${f(s.allInPa, 1)}% p.a. · note CHF ${f(s.total)} · senior due CHF ${f(s.seniorDue)} · senior cover ${f(s.seniorCover * 100)}% · junior ${f(s.juniorReturn, 1)}% (${f(s.juniorReturnPa, 0)}% p.a.)`)
check('series: borrower-borne costs reach the lender', s.usdToNote > 0 && near(s.repaid - s.usdToNote, s.borrowerCosts, 1e-6))
const u = unitEconomics(lead)
console.log(`  unit economics · first: net US$${f(u.first.net)} · series: net US$${f(u.series.net)}`)
const so = seriesOne(lead)
console.log(`\nSeries one · ${so.cargoes} cargoes, ${so.concurrent} at a time`)
console.log(`  capital CHF ${f(so.total)} (senior ${f(so.senior)}, junior ${f(so.junior)}) · revenue US$${f(so.revenueUsd)} · senior coupon CHF ${f(so.seniorCoupon)} · EL ${so.expectedLossPa}% p.a. = US$${f(so.expectedLossUsd)} · utilisation ${f(so.utilisation * 100)}%`)
console.log(`  to junior CHF ${f(so.toJunior)} · carry CHF ${f(so.carry)} · junior net CHF ${f(so.juniorNet)} = ${f(so.juniorReturn, 1)}% for 90 days (${f(so.juniorReturnPa, 0)}% p.a.)`)

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
