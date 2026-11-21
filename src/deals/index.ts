import { cn001, cn001Transferable, cn001Usd } from './cn001.ts'
import type { DealSpec } from './types.ts'

/** Every deal the site knows about, by id. Add a file, add it here. */
export const DEALS: Record<string, DealSpec> = { [cn001.id]: cn001, [cn001Transferable.id]: cn001Transferable, [cn001Usd.id]: cn001Usd }
export { cn001Transferable, cn001Usd }

/** The deal the site is currently presenting. */
export const DEAL: DealSpec = cn001

/** Party labels of the active deal, for prose. */
export const P = DEAL.parties

export type { DealSpec, Party, Parties, Role, Trade, CostKey, Milestone, Leg, Corridor, DealDocument, Terms, Marker, Credit, CreditDocument, Collateral, CollateralControl } from './types.ts'
