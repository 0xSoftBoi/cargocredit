/**
 * Live reads from Frankencoin on Ethereum mainnet. No API keys, no indexer: raw contract calls over a public RPC.
 * Addresses from docs.frankencoin.com.
 */
import { createPublicClient, createWalletClient, custom, formatUnits, http, parseAbi, type Address } from 'viem'
import { mainnet } from 'viem/chains'

export const ADDR = {
  ZCHF: '0xB58E61C3098d85632Df34EecfB899A1Ed80921cB' as Address,
  FPS: '0x1bA26788dfDe592fec8bcB0Eaff472a42BE341B2' as Address,
  SAVINGS: '0x3bf301b0e2003e75a3e86ab82bd1eff6a9dfb2ae' as Address,
} as const

export const RPC = 'https://ethereum-rpc.publicnode.com'

const abi = parseAbi([
  'function totalSupply() view returns (uint256)',
  'function equity() view returns (uint256)',
  'function minterReserve() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function price() view returns (uint256)',
  'function currentRatePPM() view returns (uint24)',
])

export const client = createPublicClient({ chain: mainnet, transport: http(RPC, { timeout: 12_000 }) })

export interface Stats {
  block: bigint
  totalSupply: number
  equity: number
  minterReserve: number
  fpsPrice: number
  leadRatePct: number
  savingsZchf: number
  fetchedAt: number
}

export async function readStats(): Promise<Stats> {
  const [block, totalSupply, equity, minterReserve, fpsPrice, ratePPM, savingsZchf] = await Promise.all([
    client.getBlockNumber(),
    client.readContract({ address: ADDR.ZCHF, abi, functionName: 'totalSupply' }),
    client.readContract({ address: ADDR.ZCHF, abi, functionName: 'equity' }),
    client.readContract({ address: ADDR.ZCHF, abi, functionName: 'minterReserve' }),
    client.readContract({ address: ADDR.FPS, abi, functionName: 'price' }),
    client.readContract({ address: ADDR.SAVINGS, abi, functionName: 'currentRatePPM' }),
    client.readContract({ address: ADDR.ZCHF, abi, functionName: 'balanceOf', args: [ADDR.SAVINGS] }),
  ])
  const f = (x: bigint) => Number(formatUnits(x, 18))
  return {
    block, totalSupply: f(totalSupply), equity: f(equity), minterReserve: f(minterReserve), fpsPrice: f(fpsPrice),
    leadRatePct: Number(ratePPM) / 10_000, savingsZchf: f(savingsZchf), fetchedAt: Date.now(),
  }
}

// ---- injected wallet (EIP-1193). No WalletConnect project id needed. ----
type Eip1193 = { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> }
declare global { interface Window { ethereum?: Eip1193 } }

export interface Wallet { address: Address; chainId: number; zchf: number }

export async function connectWallet(): Promise<Wallet> {
  if (!window.ethereum) throw new Error('No injected wallet found. Install MetaMask, Rabby or Frame.')
  const wc = createWalletClient({ chain: mainnet, transport: custom(window.ethereum) })
  const [address] = await wc.requestAddresses()
  const chainId = await wc.getChainId()
  let zchf = 0
  try { zchf = Number(formatUnits(await client.readContract({ address: ADDR.ZCHF, abi, functionName: 'balanceOf', args: [address] }), 18)) } catch { /* not on mainnet or RPC hiccup */ }
  return { address, chainId, zchf }
}

export const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d })
export const fmtM = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : n.toFixed(0))
