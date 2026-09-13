import { createPublicClient, formatUnits, http, parseAbi } from 'viem'
import { mainnet } from 'viem/chains'
import { ADDR } from './frankencoin'

/** Twelve months of Frankencoin state, read at monthly block heights from a public archive endpoint. */
export const ARCHIVE_RPC = 'https://eth.drpc.org'
const BLOCKS_PER_DAY = 7150n
const abi = parseAbi([
  'function totalSupply() view returns (uint256)',
  'function equity() view returns (uint256)',
  'function minterReserve() view returns (uint256)',
])
const client = createPublicClient({ chain: mainnet, transport: http(ARCHIVE_RPC, { timeout: 20_000, batch: true }) })

export interface HistoryPoint { t: number; block: number; supply: number | null; equity: number | null; reserve: number | null }

export async function readHistory(months = 12): Promise<HistoryPoint[]> {
  const latest = await client.getBlockNumber()
  const now = Date.now()
  const heights = Array.from({ length: months + 1 }, (_, k) => months - k).map((k) => ({ k, block: latest - BigInt(k) * 30n * BLOCKS_PER_DAY }))
  const rows = await Promise.all(heights.map(async ({ k, block }) => {
    const res = await client.multicall({
      blockNumber: block,
      contracts: [
        { address: ADDR.ZCHF, abi, functionName: 'totalSupply' },
        { address: ADDR.ZCHF, abi, functionName: 'equity' },
        { address: ADDR.ZCHF, abi, functionName: 'minterReserve' },
      ],
    })
    const num = (r: { status: string; result?: unknown }) => (r.status === 'success' ? Number(formatUnits(r.result as bigint, 18)) : null)
    return { t: now - k * 30 * 86_400_000, block: Number(block), supply: num(res[0]), equity: num(res[1]), reserve: num(res[2]) }
  }))
  return rows
}
