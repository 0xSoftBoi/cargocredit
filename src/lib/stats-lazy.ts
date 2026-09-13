import type { Stats } from './frankencoin'

/** Loads the RPC client (viem) only when a page actually needs a mainnet read, keeping it out of the first paint. */
export const readStatsLazy = (): Promise<Stats> => import('./frankencoin').then((m) => m.readStats())
export type { Stats }
