import { createPublicClient, formatUnits, http } from 'viem'
import { mainnet } from 'viem/chains'
import { ADDR, DECIMALS, abi } from './chain'

/** Twelve months of USDT and USDC supply on Ethereum, read at monthly block heights from a public archive endpoint. */
export const ARCHIVE_RPC = 'https://eth.drpc.org'
const BLOCKS_PER_DAY = 7150n
const client = createPublicClient({ chain: mainnet, transport: http(ARCHIVE_RPC, { timeout: 20_000, batch: true }) })

export interface HistoryPoint { t: number; block: number; usdt: number | null; usdc: number | null }

export async function readHistory(months = 12): Promise<HistoryPoint[]> {
  const latest = await client.getBlockNumber()
  const now = Date.now()
  const heights = Array.from({ length: months + 1 }, (_, k) => months - k).map((k) => ({ k, block: latest - BigInt(k) * 30n * BLOCKS_PER_DAY }))
  const rows = await Promise.all(heights.map(async ({ k, block }) => {
    const res = await client.multicall({
      blockNumber: block,
      contracts: [
        { address: ADDR.USDT, abi, functionName: 'totalSupply' },
        { address: ADDR.USDC, abi, functionName: 'totalSupply' },
      ],
    })
    const num = (r: { status: string; result?: unknown }) => (r.status === 'success' ? Number(formatUnits(r.result as bigint, DECIMALS)) : null)
    return { t: now - k * 30 * 86_400_000, block: Number(block), usdt: num(res[0]), usdc: num(res[1]) }
  }))
  return rows
}
