/**
 * Cargo Credit protocol, in the browser. Pure software: every attestation is an EIP-712 typed-data signature
 * over a document hash by a registered attestor role. No devices, no sensors. Keys here are generated in the
 * browser and labelled SIMULATED; in production attestors sign from their own wallets or HSMs.
 * The documents and their sample text come from the active deal spec.
 */
import { keccak256, toHex, verifyTypedData, type Address, type Hex } from 'viem'
import { generatePrivateKey, privateKeyToAccount, type PrivateKeyAccount } from 'viem/accounts'
import { DEAL, type DealDocument, type Role } from '../deals/index.ts'

export type { Role }
export type DocSpec = DealDocument

export const DOMAIN = { name: 'CargoCredit', version: '1', chainId: 1, verifyingContract: '0x00000000000000000000000000000000000cc001' as Address } as const

export const TYPES = {
  Attestation: [
    { name: 'cargo', type: 'bytes32' },
    { name: 'docType', type: 'string' },
    { name: 'docHash', type: 'bytes32' },
    { name: 'role', type: 'string' },
    { name: 'issuedAt', type: 'uint64' },
  ],
} as const

export const DOCS: DocSpec[] = DEAL.documents

export interface Attestor { role: Role; label: string; account: PrivateKeyAccount; provenance: 'SIMULATED' }
export interface Attestation { docType: string; docHash: Hex; role: Role; signer: Address; issuedAt: number; signature: Hex; text: string; tampered?: boolean; valid?: boolean; reason?: string }

export function makeAttestor(role: Role, label: string): Attestor {
  return { role, label, account: privateKeyToAccount(generatePrivateKey()), provenance: 'SIMULATED' }
}

export const hashDoc = (text: string): Hex => keccak256(toHex(text))

export function cargoId(trader: string, commodity: string, quantity: string, route: string, salt: string): Hex {
  return keccak256(toHex([trader, commodity, quantity, route, salt].join('‖')))
}

export async function attest(a: Attestor, cargo: Hex, spec: DocSpec, text: string): Promise<Attestation> {
  const docHash = hashDoc(text)
  const issuedAt = Math.floor(Date.now() / 1000)
  const signature = await a.account.signTypedData({ domain: DOMAIN, types: TYPES, primaryType: 'Attestation', message: { cargo, docType: spec.key, docHash, role: a.role, issuedAt: BigInt(issuedAt) } })
  return { docType: spec.key, docHash, role: a.role, signer: a.account.address, issuedAt, signature, text }
}

/** Protocol rules: signature must verify, signer must be a registered attestor for that role, and the role must match the document. */
export async function verify(att: Attestation, cargo: Hex, registry: Map<Address, Role>): Promise<Attestation> {
  const docHash = hashDoc(att.text)
  const ok = await verifyTypedData({ address: att.signer, domain: DOMAIN, types: TYPES, primaryType: 'Attestation', message: { cargo, docType: att.docType, docHash, role: att.role, issuedAt: BigInt(att.issuedAt) }, signature: att.signature })
  if (!ok) return { ...att, valid: false, reason: 'signature does not verify: document altered after signing' }
  const reg = registry.get(att.signer)
  if (!reg) return { ...att, valid: false, reason: 'signer is not a registered attestor' }
  const spec = DOCS.find((d) => d.key === att.docType)
  if (spec && reg !== spec.role) return { ...att, valid: false, reason: `signer is registered as ${reg}, not ${spec.role}: self-attestation rejected` }
  return { ...att, valid: true, reason: undefined }
}

export function advance(valid: Record<string, boolean>): { pct: number; why: string } {
  const have = (k: string) => valid[k] === true
  const cap = DEAL.terms.advanceCap, transit = DEAL.terms.advanceInTransit, port = DEAL.corridor.port
  if (!have('assay') || !have('lc')) return { pct: 0, why: 'No assay or no payment instrument: nothing is advanced.' }
  if (have('ebl')) return { pct: cap, why: `Title in an eBL to the SPV's order, assayed, LC in place: advance up to ${cap}%.` }
  if (have('receipt')) return { pct: cap, why: `In the ${port} bonded zone under a terminal receipt, assayed, LC in place: advance up to ${cap}%.` }
  if (have('smgs')) return { pct: transit, why: `On rail under a consignment note only: carriage proven, not title. Advance capped at ${transit}%.` }
  return { pct: 0, why: 'Cargo not yet located by an independent party.' }
}

export const short = (h: string, n = 10) => `${h.slice(0, n)}…${h.slice(-4)}`
