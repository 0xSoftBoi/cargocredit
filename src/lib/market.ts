/**
 * Market data the model runs on and is checked against. Dated, sourced, read in September 2026 (docs/21-market-data.md).
 * Deal-specific price markers live on the deal spec; this file is the money-market and FX side, common to every deal.
 */
export const MARKET = {
  usdchf: { value: 0.8153, asOf: '2026-09-11', source: 'ECB reference rate (Frankfurter)' },
  usdkrw: { value: 1342.79, asOf: '2026-09-11', source: 'ECB reference rate (Frankfurter)' },
  sofr: { value: 3.62, asOf: '2026-09-10', source: 'Federal Reserve Bank of New York' },
  saron: { value: -0.06, asOf: '2026-08 average', source: 'SNB data portal' },
  /** Market forward points, pips, on spot 0.8162: the CIP forward from SOFR and SARON needs a basis of about −45 bp to reproduce them. */
  fwdPoints: { spot: 0.8162, m1: -27.74, m3: -85.28, asOf: '2026-09-11', source: 'FXEmpire, Investing.com' },
  basisBps: { value: -45, asOf: '2026-09-11', source: 'calibrated to the 1- and 3-month forward points above' },
  /** Freight references. Rail: the only public quote on the Mongolia–China lane is containerised. */
  railTianjinUbPer40hq: { value: 3162, asOf: '2026', source: 'forwarder quote, Tianjin → Ulaanbaatar, 40HQ' },
  seaQingdaoIncheonPerFeu: { value: 210, asOf: '2026-04', source: 'forwarder rate sheet, China → Korea short sea' },
  /** For the record: the earlier drafts read the cargo as industrial wood pellets; the Korean marker was US$140.45/t cfr Gwangyang (Argus, 4 Jun 2026). */
  pelletsCfrGwangyang: { value: 140.45, asOf: '2026-06-04', source: 'Argus Biomass Markets' },
} as const

export const LEAD_RATE_FALLBACK = 1
export const SUPPLY_FALLBACK = 31_000_000
