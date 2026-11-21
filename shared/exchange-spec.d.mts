export type DocumentType =
  | 'warehouse_receipt' | 'vault_receipt' | 'bill_of_lading' | 'pipeline_ticket'
  | 'assay_certificate' | 'inspection_certificate' | 'quantity_quality_certificate'
  | 'grading_certificate' | 'phytosanitary_certificate' | 'certificate_of_origin' | 'sanctions_declaration'

export interface Category { id: string; label: string }

export interface Product {
  root: string
  name: string
  category: string
  contractSize: number
  unit: string
  priceUnit: string
  tick: number
  deliveryLot: number
  imPct: number
  mmPct: number
  bandPct: number
  blockMin: number
  takerFee: number
  deliveryFee: number
  quality: string
  locations: string[]
  documents: DocumentType[]
  expiryDay: number
  listedMonths: number
  deliveryDays: number
  volAnnual: number
  referencePrice: number
  blurb: string
}

export interface Instrument {
  symbol: string
  root: string
  year: number
  month: number
  label: string
  expiry: string
  deliveryEnd: string
}

export declare const MONTH_CODES: string[]
export declare const MONTH_NAMES: string[]
export declare const CATEGORIES: Category[]
export declare const PRODUCTS: Product[]
export declare const PRODUCT_BY_ROOT: Record<string, Product>
export declare const DOCUMENT_LABELS: Record<DocumentType, string>
export declare function tickDecimals(tick: number): number
export declare function formatPrice(price: number | null | undefined, tick: number): string
export declare function symbolFor(root: string, year: number, month: number): string
export declare function parseSymbol(symbol: string): { root: string; month: number; year: number } | null
export declare function expiryOf(root: string, year: number, month: number): Date
export declare function listingOf(root: string, year: number, month: number): Date
export declare function listedInstruments(root: string, now?: Date): Instrument[]
export declare function allListedInstruments(now?: Date): Instrument[]
export declare function contractNotional(p: Product, price: number): number
export declare function feeBps(p: Product, price?: number): number
export declare const ORDER_TYPES: string[]
export declare const TIME_IN_FORCE: string[]
export declare const STP_MODES: string[]
export declare const CANDLE_INTERVALS: Record<string, number>
export declare const EXCHANGE_PARAMS: {
  blockAffirmMinutes: number
  blockBandPct: number
  deliveryFailPenaltyPct: number
  buyerAcceptHours: number
  sellerPerformanceBondPct: number
  liquidationFeePct: number
  maxOrderQty: number
  maxOpenOrdersPerAccount: number
  restRateLimitPerSec: number
  paperStartingBalance: number
}
