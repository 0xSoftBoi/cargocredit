/**
 * Market data the model runs on and is checked against. Dated, sourced, read in September 2026 (docs/21-market-data.md).
 * Deal-specific price markers live on the deal spec; this file is the money-market and FX side, common to every deal.
 */
export const MARKET = {
  usdkrw: { value: 1342.79, asOf: '2026-09-11', source: 'ECB reference rate (Frankfurter)' },
  sofr: { value: 3.62, asOf: '2026-09-10', source: 'Federal Reserve Bank of New York' },
  /** Stablecoin float the notes are subscribed in: total supply across chains (DefiLlama) and on Ethereum, where the note lives. */
  usdt: { value: 183.7e9, ethereum: 73.3e9, asOf: '2026-09-27', source: 'DefiLlama stablecoins API' },
  usdc: { value: 76.5e9, ethereum: 46.7e9, asOf: '2026-09-27', source: 'DefiLlama stablecoins API' },
  /** Freight references. Rail: the only public quote on the Mongolia–China lane is containerised. */
  railTianjinUbPer40hq: { value: 3162, asOf: '2026', source: 'forwarder quote, Tianjin → Ulaanbaatar, 40HQ' },
  seaQingdaoIncheonPerFeu: { value: 210, asOf: '2026-04', source: 'forwarder rate sheet, China → Korea short sea' },
  /** For the record: the earlier drafts read the cargo as industrial wood pellets; the Korean marker was US$140.45/t cfr Gwangyang (Argus, 4 Jun 2026). */
  pelletsCfrGwangyang: { value: 140.45, asOf: '2026-06-04', source: 'Argus Biomass Markets' },
} as const

/** The senior coupon's benchmark: SOFR. */
export const BENCHMARK = MARKET.sofr.value
