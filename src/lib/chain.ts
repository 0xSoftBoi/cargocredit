/**
 * Live reads of the two stablecoins the notes are subscribed in, on Ethereum mainnet. No API keys, no indexer: raw
 * contract calls over a public RPC. Both tokens use 6 decimals.
 */
import { createPublicClient, createWalletClient, custom, formatUnits, http, parseAbi, type Address } from 'viem'
import { mainnet } from 'viem/chains'

export const ADDR = {
  USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7' as Address,
  USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' as Address,
} as const

export const RPC = 'https://ethereum-rpc.publicnode.com'
export const DECIMALS = 6

export const abi = parseAbi([
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
])

export const client = createPublicClient({ chain: mainnet, transport: http(RPC, { timeout: 12_000 }) })

export interface Stats {
  block: bigint
  usdt: number
  usdc: number
  fetchedAt: number
}

const f = (x: bigint) => Number(formatUnits(x, DECIMALS))

export async function readStats(): Promise<Stats> {
  const [block, usdt, usdc] = await Promise.all([
    client.getBlockNumber(),
    client.readContract({ address: ADDR.USDT, abi, functionName: 'totalSupply' }),
    client.readContract({ address: ADDR.USDC, abi, functionName: 'totalSupply' }),
  ])
  return { block, usdt: f(usdt), usdc: f(usdc), fetchedAt: Date.now() }
}

// ---- injected wallet (EIP-1193). No WalletConnect project id needed. ----
type Eip1193 = { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> }
declare global { interface Window { ethereum?: Eip1193 } }

export interface Wallet { address: Address; chainId: number; usdt: number; usdc: number }

export async function connectWallet(): Promise<Wallet> {
  if (!window.ethereum) throw new Error('No injected wallet found. Install MetaMask, Rabby or Frame.')
  const wc = createWalletClient({ chain: mainnet, transport: custom(window.ethereum) })
  const [address] = await wc.requestAddresses()
  const chainId = await wc.getChainId()
  const bal = (token: Address) => client.readContract({ address: token, abi, functionName: 'balanceOf', args: [address] }).then(f, () => 0) // not on mainnet or RPC hiccup
  const [usdt, usdc] = await Promise.all([bal(ADDR.USDT), bal(ADDR.USDC)])
  return { address, chainId, usdt, usdc }
}

export { fmt, fmtM } from './format'
