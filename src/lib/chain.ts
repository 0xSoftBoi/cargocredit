import { createPublicClient, http, type Address } from 'viem'
import { mainnet } from 'viem/chains'
import { reviewerAuthHeaders } from './reviewerAuth'

/**
 * On-chain read layer for the parity frontend (dashboard, cargo detail,
 * redemption flow, waterfall simulator). Every figure shown in the new
 * pages comes from a real contract read; when the factory address is not
 * configured (no deployment yet) the pages render an honest empty state
 * instead of numbers.
 *
 * Env:
 *   VITE_FACTORY_ADDRESS — CargoFactory on Ethereum mainnet
 *   VITE_RPC_URL         — optional override; defaults to a public endpoint
 */
export const FACTORY_ADDRESS = (import.meta.env.VITE_FACTORY_ADDRESS as string | undefined)?.trim() as Address | undefined
export const RPC_URL = (import.meta.env.VITE_RPC_URL as string | undefined)?.trim()
export const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.trim() ?? ''

export const isChainConfigured = () => !!FACTORY_ADDRESS && FACTORY_ADDRESS.startsWith('0x')

export const publicClient = createPublicClient({
  chain: mainnet,
  transport: http(RPC_URL || 'https://eth.llamarpc.com'),
})

/** Minimal ABIs — only the view functions the frontend needs. */
export const factoryAbi = [
  { type: 'function', name: 'dealCount', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  {
    type: 'function', name: 'listDeals', stateMutability: 'view',
    inputs: [{ name: 'offset', type: 'uint256' }, { name: 'limit', type: 'uint256' }],
    outputs: [{
      type: 'tuple[]', components: [
        { name: 'controller', type: 'address' },
        { name: 'issuer', type: 'address' },
        { name: 'cargo', type: 'bytes32' },
        { name: 'createdAt', type: 'uint64' },
      ],
    }],
  },
] as const

export const controllerAbi = [
  { type: 'function', name: 'landedCost', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'paidOut', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'couponRateBps', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'closedAt', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'firstLossCover', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'issuer', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'usdt', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'cargo', stateMutability: 'view', inputs: [], outputs: [{ type: 'bytes32' }] },
  { type: 'function', name: 'attestationRegistry', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'seniorNote', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'juniorNote', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'settled', stateMutability: 'view', inputs: [], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'redeemedAt', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'settledAt', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'hasClaimed', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'zkRate', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'zkRateExpiresAt', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'drawn', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'totalSeniorPaid', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'totalJuniorPaid', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'totalJuniorResidual', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'coverReturnable', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'feeShare', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  {
    type: 'function', name: 'lpPosition', stateMutability: 'view',
    inputs: [{ name: 'lp', type: 'address' }],
    outputs: [{
      type: 'tuple', components: [
        { name: 'seniorBalance', type: 'uint256' },
        { name: 'juniorBalance', type: 'uint256' },
        { name: 'claimableSenior', type: 'uint256' },
        { name: 'claimableJunior', type: 'uint256' },
        { name: 'canClaim', type: 'bool' },
      ],
    }],
  },
  {
    type: 'function', name: 'redemptionStatus', stateMutability: 'view',
    inputs: [],
    outputs: [{
      type: 'tuple', components: [
        { name: 'stage', type: 'uint8' },
        { name: 'triggeredAt', type: 'uint64' },
        { name: 'settledAt', type: 'uint64' },
        { name: 'couponAccrualStart', type: 'uint64' },
        { name: 'legalFinal', type: 'uint64' },
      ],
    }],
  },
  {
    type: 'function', name: 'previewWaterfall', stateMutability: 'view',
    inputs: [{ name: 'usdtIn', type: 'uint256' }],
    outputs: [{
      type: 'tuple', components: [
        { name: 'seniorOwed', type: 'uint256' },
        { name: 'juniorOwed', type: 'uint256' },
        { name: 'seniorPaid', type: 'uint256' },
        { name: 'juniorPaid', type: 'uint256' },
        { name: 'coverReturned', type: 'uint256' },
        { name: 'juniorResidual', type: 'uint256' },
        { name: 'feeShare', type: 'uint256' },
      ],
    }],
  },
] as const

export const noteAbi = [
  { type: 'function', name: 'balanceOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'totalSupply', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'symbol', stateMutability: 'view', inputs: [], outputs: [{ type: 'string' }] },
  { type: 'function', name: 'legalFinal', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'faceValue', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'hook', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
] as const

export const hookAbi = [
  { type: 'function', name: 'profileOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint8' }] },
  { type: 'function', name: 'modeOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint8' }] },
] as const

export const attestationAbi = [
  { type: 'function', name: 'attestedDocs', stateMutability: 'view', inputs: [{ type: 'bytes32' }], outputs: [{ type: 'string[]' }] },
  { type: 'function', name: 'attestations', stateMutability: 'view', inputs: [{ type: 'bytes32' }, { type: 'string' }], outputs: [{ type: 'bytes32' }] },
  { type: 'function', name: 'hasAttestation', stateMutability: 'view', inputs: [{ type: 'bytes32' }, { type: 'string' }], outputs: [{ type: 'bool' }] },
] as const

export const usdtAbi = [
  { type: 'function', name: 'balanceOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] },
] as const

/** Per-tranche restriction profiles (NoteTransferHook.TrancheProfile). */
export const TRANCHE_PROFILES = [
  'Default — any approved LP',
  'Reg S — non-US persons only',
  '506(c) — accredited individuals only',
  'Institutions only',
] as const

/** Canonical attestation pipeline order for the milestone timeline. */
export const MILESTONE_ORDER = ['assay', 'lc', 'ebl', 'receipt', 'smgs'] as const
export const MILESTONE_LABELS: Record<string, string> = {
  assay: 'Assay / quality certificate',
  lc: 'Letter of credit',
  ebl: 'Electronic bill of lading',
  receipt: 'Warehouse receipt',
  smgs: 'SMGS rail consignment note',
}

export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as Address

/** USDT has 6 decimals. */
export function fmtUSDT(v: bigint | number | null | undefined, opts?: { decimals?: number }): string {
  if (v === null || v === undefined) return '—'
  const b = typeof v === 'bigint' ? v : BigInt(Math.round(v))
  const neg = b < 0n
  const abs = neg ? -b : b
  const whole = abs / 1_000_000n
  const frac = abs % 1_000_000n
  const d = opts?.decimals ?? 2
  const fracStr = frac.toString().padStart(6, '0').slice(0, d).padEnd(d, '0')
  const wholeStr = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${neg ? '-' : ''}$${wholeStr}${d > 0 ? '.' + fracStr : ''}`
}

export function fmtDate(ts: bigint | number | null | undefined): string {
  if (!ts) return '—'
  const n = typeof ts === 'bigint' ? Number(ts) : ts
  if (!n) return '—'
  return new Date(n * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function fmtDateTime(ts: bigint | number | null | undefined): string {
  if (!ts) return '—'
  const n = typeof ts === 'bigint' ? Number(ts) : ts
  if (!n) return '—'
  return new Date(n * 1000).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function shortAddr(a: string): string {
  return a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a
}

export type CargoDeal = {
  controller: Address
  issuer: Address
  cargo: `0x${string}`
  createdAt: bigint
}

export async function fetchDeals(): Promise<CargoDeal[]> {
  if (!isChainConfigured()) return []
  const count = await publicClient.readContract({
    address: FACTORY_ADDRESS!,
    abi: factoryAbi,
    functionName: 'dealCount',
  })
  // Every deal, 100 per call. listDeals clamps the last page.
  const pages = await Promise.all(Array.from({ length: Math.ceil(Number(count) / 100) }, (_, i) => publicClient.readContract({
    address: FACTORY_ADDRESS!,
    abi: factoryAbi,
    functionName: 'listDeals',
    args: [BigInt(i * 100), 100n],
  })))
  return pages.flat() as CargoDeal[]
}

export type ComplianceProfile = {
  wallet: string
  status: string
  tier: string | null
  tranche: string | null
  accredited_basis: string | null
  us_person: number | null
} | null

export async function fetchComplianceProfile(wallet: string): Promise<ComplianceProfile> {
  try {
    const r = await fetch(`${API_BASE}/api/lp/${wallet}`)
    if (!r.ok) return null
    return (await r.json()) as ComplianceProfile
  } catch {
    return null
  }
}

export type Notification = {
  id: string
  type: string
  title: string
  body: string
  read: boolean
  created_at: string
}

export async function fetchNotifications(wallet: string, signer: Address): Promise<Notification[] | null> {
  try {
    const url = `${API_BASE}/api/notifications/${wallet}`
    const headers = await reviewerAuthHeaders({ method: 'GET', url, address: signer })
    const r = await fetch(url, { headers })
    if (!r.ok) return null
    const j = await r.json()
    return (j.notifications ?? []) as Notification[]
  } catch {
    return null
  }
}
