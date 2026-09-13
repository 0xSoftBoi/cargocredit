import { useEffect, useState } from 'react'
import { readStatsLazy as readStats } from './stats-lazy'
import { LEAD_RATE_FALLBACK, SUPPLY_FALLBACK } from './note'

/** Live Frankencoin lead rate and ZCHF supply, with the documented fallbacks until the RPC answers. */
export function useLeadRate() {
  const [s, set] = useState({ leadRate: LEAD_RATE_FALLBACK, supply: SUPPLY_FALLBACK, live: false })
  useEffect(() => { readStats().then((x) => set({ leadRate: x.leadRatePct, supply: x.totalSupply, live: true })).catch(() => {}) }, [])
  return s
}
