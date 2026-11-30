/**
 * Cargo Credit protocol, in the browser. Pure software: every attestation is an EIP-712 typed-data signature
 * over a document hash by a registered attestor role. No devices, no sensors. Keys here are generated in the
 * browser and labelled SIMULATED; in production attestors sign from their own wallets or HSMs.
 * The document templates below are illustrative samples for the demo desk, not any live deal.
 */
import { keccak256, toHex, verifyTypedData, type Address, type Hex } from 'viem'
import { generatePrivateKey, privateKeyToAccount, type PrivateKeyAccount } from 'viem/accounts'

export type Role = 'inspector' | 'terminal' | 'carrier' | 'bank' | 'registrar' | 'trader'

export interface DocSpec {
  key: string
  title: string
  role: Role
  /** Who issues it (a role label). */
  who: string
  /** Legal character. */
  law: string
  /** What it gates: route, quality, location, title, payment. */
  gate: string
  /** Illustrative sample text as it appears on the demo desk. */
  sample: string
}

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

/** Illustrative document set for the demo desk. Production attestations follow the same five gates. */
export const DOCS: DocSpec[] = [
  { key: 'smgs', title: 'Rail consignment note (SMGS)', role: 'carrier', who: 'Rail carrier', law: 'OSJD SMGS · proves carriage, not title', gate: 'route',
    sample: 'SMGS 00417 · 5 × 20′ dry containers, lined, TKLU 740211-5 · rendered animal fat (tallow), solidified pellets in bulk, 100.0 t · Ulaanbaatar → Tianjin via Zamyn-Üüd · loaded 2026-09-14' },
  { key: 'assay', title: 'Independent inspection and assay', role: 'inspector', who: 'Surveyor, bonded zone', law: 'signed survey report on the lot', gate: 'quality',
    sample: 'Inspection report TJ-26-0912 · 99.6 t net · FFA 4.8% · MIU 1.1% · titre 43.5 °C · sulphur 22 ppm · sampled at the bonded warehouse 2026-09-19' },
  { key: 'receipt', title: 'Bonded warehouse receipt', role: 'terminal', who: 'Bonded warehouse operator', law: "goods in a customs-controlled zone · to the SPV's order", gate: 'location',
    sample: "Warehouse receipt TJ-BT-5521 · lot 99.6 t rendered animal fat (tallow), pellets in bulk · comprehensive bonded zone, bonded warehouse 3 · held to the order of the SPV · 2026-09-18" },
  { key: 'ebl', title: 'Electronic bill of lading', role: 'carrier', who: 'Ocean carrier via MLETR platform', law: 'UK ETDA 2023 / SG ETA 2021 · document of title', gate: 'title',
    sample: 'eBL TJBU-88112 · Tianjin → Busan · 5 × 20′ dry containers, lined · 99.6 t rendered animal fat (tallow) pellets in bulk · to order of the SPV · 2026-09-24' },
  { key: 'lc', title: 'Offtaker letter of credit', role: 'bank', who: "Offtaker's bank", law: 'UCP 600 · beneficiary: the SPV', gate: 'payment',
    sample: 'LC 2026-3391 · USD 100,000 · 100 t rendered animal fat at USD 1,000/t CFR Busan · sight · beneficiary the SPV · 2026-09-10' },
]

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

/** Advance caps: % of value the protocol will advance against located, assayed cargo. */
export const ADVANCE_CAP = 80
/** Advance cap on a non-title transport document (carriage proven, not title). */
export const ADVANCE_IN_TRANSIT = 40

export function advance(valid: Record<string, boolean>): { pct: number; why: string } {
  const have = (k: string) => valid[k] === true
  if (!have('assay') || !have('lc')) return { pct: 0, why: 'No assay or no payment instrument: nothing is advanced.' }
  if (have('ebl')) return { pct: ADVANCE_CAP, why: `Title in an eBL to the SPV's order, assayed, LC in place: advance up to ${ADVANCE_CAP}%.` }
  if (have('receipt')) return { pct: ADVANCE_CAP, why: `In the bonded zone under a warehouse receipt, assayed, LC in place: advance up to ${ADVANCE_CAP}%.` }
  if (have('smgs')) return { pct: ADVANCE_IN_TRANSIT, why: `On rail under a consignment note only: carriage proven, not title. Advance capped at ${ADVANCE_IN_TRANSIT}%.` }
  return { pct: 0, why: 'Cargo not yet located by an independent party.' }
}

export const short = (h: string, n = 10) => `${h.slice(0, n)}…${h.slice(-4)}`
