/**
 * A deal is data. Everything the site shows about a cargo note (parties, trade, corridor, documents, facility and note
 * terms, costs, the market marker it is checked against) comes from one DealSpec. Swap the spec, swap the deal.
 * Names are role labels: no counterparty is named until it has signed.
 */

export type Role = 'inspector' | 'terminal' | 'carrier' | 'bank' | 'registrar' | 'trader'

export interface Party {
  /** How the party is referred to in prose: "the Trader", "the Offtaker's bank". */
  name: string
  /** Short form for tables and tickers. */
  short: string
  /** Jurisdiction or place. */
  where?: string
  /** What kind of party it is, without naming it. */
  note?: string
}

export interface Parties {
  brand: Party
  manager: Party
  issuer: Party
  founder: Party
  trader: Party
  producer: Party
  offtaker: Party
  bank: Party
  inspector: Party
  terminal: Party
  railCarrier: Party
  carrier: Party
  registrar: Party
  vessel: string
}

export type CostKey = 'purchase' | 'rail' | 'handling' | 'ocean' | 'insurance'

export interface Trade {
  /** Commodity description, no brand names. */
  commodity: string
  /** Short form: "tallow", "copper concentrate". */
  commodityShort: string
  tonnes: number
  /** Fixed sale price under the offtaker's LC, USD/t, delivered basis. */
  salePerT: number
  /** Purchase price at origin, USD/t. */
  purchasePerT: number
  /** Rail to the port, USD/t. */
  railPerT: number
  /** Port handling and bonded storage, USD/t. */
  handlingPerT: number
  /** Ocean leg, USD/t. */
  oceanPerT: number
  /** Cargo insurance, % of sale value. */
  insurancePct: number
  /** Transport unit and tonnes per unit: "ISO tank", 21. */
  unit: string
  tonnesPerUnit: number
  /**
   * Cost lines paid directly out of the offtaker's credit rather than by the facility: under a transferable credit the
   * renderer is paid by the issuing bank as second beneficiary, so the note never funds the purchase and the SPV never
   * collects it (docs/22-trade-finance-canon.md, 4.14, shape iii). Empty or absent for a plain loan.
   */
  paidFromCredit?: CostKey[]
  /** Which inputs are the sponsor's, which are assumptions, which are market: shown on the market-data page. */
  provenance: Partial<Record<CostKey | 'salePerT', string>>
  /** Assay parameters the inspector reports, as they appear on the sample report. */
  assay: string
}

export interface Milestone {
  key: string
  day: number
  label: string
  who: string
  /** Advance rate unlocked at this milestone, % of contract value. Undefined = no change. */
  advance?: number
  /** Trader disbursements due at this milestone. */
  pays?: CostKey[]
}

export interface Leg { name: string; from: number; to: number }

export interface Corridor {
  origin: string
  border: string
  port: string
  destination: string
  /** "Ulaanbaatar → Zamyn-Üüd → Tianjin → Busan" */
  route: string
  legs: Leg[]
  milestones: Milestone[]
  /** Keys of the milestones at which the LC pays and the note redeems. */
  lcKey: string
  redeemKey: string
}

export interface DealDocument {
  key: string
  title: string
  role: Role
  /** Who issues it (a role label). */
  who: string
  /** Legal character. */
  law: string
  /** What it gates: route, quality, location, title, payment. */
  gate: string
  /** Sample text as it appears on the desk. */
  sample: string
}

export interface Terms {
  /** Advance cap in the bonded zone or at sea, %. */
  advanceCap: number
  /** Advance on a non-title transport document, %. */
  advanceInTransit: number
  /** Borrower rate, % p.a., ACT/360. */
  rate: number
  /** Arrangement fee, % of contract value, once. */
  feePct: number
  /** Minimum interest period per drawing, days. */
  minDays: number
  /** Junior first-loss, % of the note. */
  juniorPct: number
  /** Senior spread over the benchmark, % p.a. */
  spread: number
  /** Note size, CHF, fixed at issue. */
  noteChf: number
  legalFinal: number
  extension: number
  settlementDays: number
  /** Manager's share of the junior residual. */
  carry: number
  /** Trader's minimum own-cash share of landed cost. */
  minTraderEquity: number
  /** Minimum trader gross margin at documented prices for eligibility, %. */
  minMarginPct: number
  /** Who bears transaction costs on this deal. */
  costsBorneBy: 'issuer' | 'borrower'
  /** Minimum subscription, indicative. */
  minimumSubscription: string
  /** What a trading firm earns on a transaction, for the margin benchmark: "3 percent or less" (Commodities Demystified p.56). */
  industryMarginPct: number
  /** If the credit never pays: goods sold at the marker less this haircut, %, less liquidation costs, after these days. */
  liquidationHaircut: number
  liquidationCostUsd: number
  liquidationDays: number
  /** A discrepant presentation cured and re-presented: one cycle plus the bank's five banking days. */
  cureDays: number
  /** Documents refused under the credit and sent on collection (URC 522, documents against payment). */
  collectionDays: number
}

/** One document the credit calls for (MT700 field 46A), and who produces it. Attestation-sourced documents are the ones the desk signs. */
export interface CreditDocument {
  title: string
  source: 'attestation' | 'trader' | 'spv'
  /** Key of the DealDocument that evidences it, when the source is an attestation. */
  attestationKey?: string
  electronic: boolean
}

/**
 * The offtaker's documentary credit held as the fields banks exchange it in (SWIFT MT700), so the presentation checklist
 * is generated from 46A rather than typed, and the milestone dates can be checked against 31D and 44C. Days are model
 * days from close. Fields are `undefined` or 'unknown' until the draft credit has been seen (docs/23-execution-plan.md, C1).
 */
export interface Credit {
  form: 'irrevocable' | 'irrevocable transferable'
  rules: 'UCP 600' | 'UCP 600 + eUCP 2.0' | 'unknown'
  /** A confirming bank adds its own undertaking; without it the note is exposed to the issuing bank alone. */
  confirmed: boolean
  /** 41A: the bank with which the credit is available, and how. */
  availableWith: string
  /** 31D and 44C as model days; presentation period (48) in days after shipment, 21 by default under UCP 600 art. 14(c). */
  expiryDay?: number
  latestShipmentDay?: number
  presentationPeriodDays: number
  /** 43P. */
  partialShipments: 'allowed' | 'not allowed' | 'unknown'
  /** Sanctions wording in 47A: none, the ICC-recommended form, or an open-ended right for the bank to refuse. */
  sanctionsClause: 'none' | 'ICC-standard' | 'open-ended' | 'unknown'
  /** 46A. */
  documentsRequired: CreditDocument[]
  /** 47A, verbatim where known. */
  additionalConditions: string[]
}

export interface CostLine { usd: number; label: string }

export interface Marker {
  commodity: string
  value: number
  asOf: string
  source: string
}

export interface DealSpec {
  id: string
  name: string
  /** "Series 001" */
  series: string
  /** Draft version shown on the note facts. */
  draft: string
  contactHref: string
  contactLabel: string
  parties: Parties
  trade: Trade
  corridor: Corridor
  documents: DealDocument[]
  credit: Credit
  terms: Terms
  costs: { attestation: CostLine; legal: CostLine; servicing: CostLine }
  marker: Marker
  /** Other markers quoted on the market-data page. */
  markers: Marker[]
  /** Contract value under the LC, USD. */
  contractUsd: number
}
