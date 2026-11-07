import { simulate, RAMPS, FEES_TODAY, LOSS_STRESS, COMPANY_BASE } from './program.ts'
import { BASE_TERMS } from './cargo.ts'
const T = { ...BASE_TERMS, couponPct: 10.92 }
const k = (n:number)=> (n<0?'-':'')+'$'+Math.round(Math.abs(n)/1e3)+'k'
const show = (name: string, s: ReturnType<typeof simulate>) => console.log(name.padEnd(46), 'senior loss/cargo', (s.pSeniorLossPerCargo*100).toFixed(3)+'%', 'any 36m', (s.pAnySeniorLoss36*100).toFixed(0)+'%', 'senior EL', s.seniorElPa.toFixed(2)+'%pa', 'out24', (s.pOutOfCash24*100).toFixed(0)+'%', 'out36', (s.pOutOfCash36*100).toFixed(0)+'%', 'rr36 p50', k(s.runRate36.p50), 'rev/cargo', k(s.revenuePerCleanCargo))
show('today fees, mid', simulate({ terms: T }))
show('today fees, high', simulate({ terms: T, ramp: RAMPS.high }))
show('+50bp protocol fee, mid', simulate({ terms: T, fees: { ...FEES_TODAY, protocolFeePct: 0.5 } }))
show('+$60k/yr issuer sub, mid', simulate({ terms: T, fees: { ...FEES_TODAY, issuerSubscriptionUsd: 60_000 } }))
show('+50bp +$60k sub, mid', simulate({ terms: T, fees: { ...FEES_TODAY, protocolFeePct: 0.5, issuerSubscriptionUsd: 60_000 } }))
show('stress losses, today fees, mid', simulate({ terms: T, loss: LOSS_STRESS }))
for (const [cov, j] of [[200,0.2],[500,0.2],[1000,0.2],[500,0.3],[1000,0.3]] as const) show(`cover ${cov}bps junior ${j*100}%`, simulate({ terms: { ...T, coverBps: cov, juniorShare: j } }))
for (const raise of [4e6,5e6,6e6,7e6,8e6]) show(`raise ${raise/1e6}m, +50bp+sub, mid`, simulate({ terms: T, fees: { ...FEES_TODAY, protocolFeePct: 0.5, issuerSubscriptionUsd: 60_000 }, company: { ...COMPANY_BASE, raise } }))
