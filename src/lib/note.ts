/** Note economics shared by the calculator and the charts. Illustrative assumptions, not quotes. */

export interface NoteInputs {
  cargoUsd: number; advance: number; juniorPct: number; spread: number; days: number; usdchf0: number
  fxMove: number; loss: number; rate: number
}

export const CN001: NoteInputs = { cargoUsd: 100_000, advance: 80, juniorPct: 20, spread: 9.5, days: 90, usdchf0: 0.8, fxMove: 0, loss: 0, rate: 14 }

export function noteMath(i: NoteInputs, leadRate: number, supply: number) {
  const usdLent = i.cargoUsd * (i.advance / 100)
  const total = usdLent * i.usdchf0
  const junior = total * (i.juniorPct / 100)
  const senior = total - junior
  const coupon = leadRate + i.spread
  const seniorDue = senior * (1 + (coupon / 100) * (i.days / 365))
  const turns = Math.max(1, Math.round(i.days / 45))
  const grossUsd = usdLent * (i.rate / 100) * (i.days / 365) + i.cargoUsd * 0.0075 * turns
  const lossUsd = usdLent * (i.loss / 100)
  const usdchf1 = i.usdchf0 * (1 + i.fxMove / 100)
  const collectedChf = (usdLent + grossUsd - lossUsd) * usdchf1
  const seniorCover = collectedChf / seniorDue
  const juniorBack = Math.max(0, collectedChf - seniorDue)
  const juniorReturn = (juniorBack / junior - 1) * 100
  return { senior, junior, total, coupon, seniorDue, usdLent, grossUsd, lossUsd, usdchf1, collectedChf, seniorCover, juniorBack, juniorReturn, shareOfSupply: (total / supply) * 100 }
}

/** Senior coverage (%) across an FX-move range for a given credit loss, from the same maths. */
export function coverageCurve(i: NoteInputs, leadRate: number, supply: number, moves: number[], loss: number) {
  return moves.map((fxMove) => noteMath({ ...i, fxMove, loss }, leadRate, supply).seniorCover * 100)
}

/** Cash flows of Cargo Note 001 in CHF, base case (no loss, no FX move). Positive = into the SPV / note. */
export function cashFlows(leadRate: number) {
  const m = noteMath(CN001, leadRate, 31_000_000)
  return [
    { day: 0, label: 'Senior subscription', sub: 'ZCHF from noteholders', value: m.senior },
    { day: 0, label: 'Junior subscription', sub: 'ZCHF from the founder (first loss)', value: m.junior },
    { day: 0, label: 'Advance to Interasia', sub: `US$${Math.round(m.usdLent).toLocaleString('en-CH')} at USD/CHF ${CN001.usdchf0.toFixed(2)}`, value: -m.total },
    { day: 90, label: 'Offtaker LC collections', sub: 'principal, interest and fee, converted to ZCHF', value: m.collectedChf },
    { day: 90, label: 'Senior principal + coupon', sub: `${m.coupon.toFixed(2)}% p.a. × 90/365`, value: -m.seniorDue },
    { day: 90, label: 'Junior residual', sub: 'what is left after senior, before the protocol’s 10%', value: -m.juniorBack },
  ]
}

/** Illustrative corridor schedule for the first cargo. Advance = share of assay-adjusted value outstanding to the trader. */
export const corridor = {
  end: 90,
  legs: [
    { name: 'Plant gate · Mongolia', from: 0, to: 2 },
    { name: 'Rail · Zamyn-Üüd → Tianjin', from: 2, to: 11 },
    { name: 'Tianjin bonded terminal', from: 11, to: 20 },
    { name: 'At sea · Tianjin → Busan (eBL)', from: 20, to: 24 },
    { name: 'Discharged · LC presentation', from: 24, to: 45 },
    { name: 'Collections held to maturity', from: 45, to: 90 },
  ],
  steps: [
    { day: 2, advance: 40 },
    { day: 11, advance: 80 },
    { day: 45, advance: 0 },
  ],
  events: [
    { day: 0, label: 'HK charge registered · LC confirmed', who: 'Companies Registry · KEB Hana' },
    { day: 2, label: 'SMGS consignment note signed', who: 'rail carrier' },
    { day: 11, label: 'Assay + warehouse receipt signed', who: 'SGS Tianjin · bonded terminal' },
    { day: 20, label: 'eBL issued to the SPV’s order', who: 'ocean carrier · MLETR platform' },
    { day: 24, label: 'Discharged at Busan', who: 'terminal' },
    { day: 45, label: 'LC paid to the SPV', who: 'Korean offtaker bank' },
    { day: 90, label: 'Waterfall paid in ZCHF', who: 'note contract' },
  ],
}

/** Per-cargo economics, from the unit-economics note: a US$2m series cargo over 45 days and the US$100k first cargo over 90 days. */
export const unitEconomics = {
  series: { title: 'US$2m series cargo · 45 days', items: [
    { label: 'Interest 14% p.a.', value: 24_150 }, { label: 'Origination fee 0.75%', value: 10_500 },
    { label: 'Attestation (SGS, terminal)', value: -2_500 }, { label: 'Legal, registry, filing', value: -1_500 }, { label: 'Servicing, monitoring', value: -1_000 },
  ] },
  first: { title: 'US$100k first cargo · 90 days', items: [
    { label: 'Interest 14% p.a.', value: 2_762 }, { label: 'Origination fee 0.75% × 2', value: 1_500 },
    { label: 'Attestation (SGS, terminal)', value: -2_500 }, { label: 'Legal, registry, filing', value: -1_500 }, { label: 'Servicing, monitoring', value: -1_000 },
  ] },
}
