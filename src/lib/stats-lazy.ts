import type { Stats } from './chain'

/** Loads the RPC client (viem) only when a page actually needs a mainnet read, keeping it out of the first paint. */
export const readStatsLazy = (): Promise<Stats> => import('./chain').then((m) => m.readStats())
export type { Stats }
