/**
 * Cargo Credit protocol, in the browser. Pure software: every attestation is an EIP-712 typed-data signature
 * over a document hash by a registered attestor role. No devices, no sensors. Keys here are generated in the
 * browser and labelled SIMULATED; in production attestors sign from their own wallets or HSMs.
 */
import { keccak256, toHex, verifyTypedData, type Address, type Hex } from 'viem'
import { generatePrivateKey, privateKeyToAccount, type PrivateKeyAccount } from 'viem/accounts'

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

export type Role = 'inspector' | 'terminal' | 'carrier' | 'bank' | 'registrar' | 'trader'
export interface DocSpec { key: string; title: string; role: Role; who: string; law: string; sample: string; gate: string }

export const DOCS: DocSpec[] = [
  { key: 'smgs', title: 'Rail consignment note (SMGS)', role: 'carrier', who: 'Ulaanbaatar Railway / CR forwarder', law: 'OSJD SMGS · proves carriage, not title', gate: 'route', sample: 'SMGS 00417 · 3 wagons 74021118-20 · biofuel pellets 74.5 t · Ulaanbaatar → Tianjin via Zamyn-Üüd · consignor Interasia (HK) · loaded 2026-09-14' },
  { key: 'assay', title: 'Independent inspection and assay', role: 'inspector', who: 'SGS Tianjin', law: 'signed survey report on the lot', gate: 'quality', sample: 'SGS report TJ-26-0912 · 74.48 t net · NCV 17.2 MJ/kg · moisture 8.1% · ash 1.4% · sampled at Tianjin bonded warehouse 2026-09-19' },
  { key: 'receipt', title: 'Bonded warehouse receipt', role: 'terminal', who: 'Tianjin Port bonded logistics', law: 'goods in a customs-controlled zone · to the SPV\'s order', gate: 'location', sample: 'Warehouse receipt TJ-BW-5521 · lot 74.48 t biofuel pellets · Tianjin comprehensive bonded zone, shed 7 · held to the order of Zero 1 Labs Cargo Credit Pte. Ltd. · 2026-09-18' },
  { key: 'ebl', title: 'Electronic bill of lading', role: 'carrier', who: 'Ocean carrier via MLETR platform', law: 'UK ETDA 2023 / SG ETA 2021 · document of title', gate: 'title', sample: 'eBL TJBU-88112 · MV Sinokor Busan · Tianjin → Busan · 74.48 t biofuel pellets · to order of Zero 1 Labs Cargo Credit Pte. Ltd. · 2026-09-24' },
  { key: 'lc', title: 'Offtaker letter of credit', role: 'bank', who: 'Korean buyer\'s bank', law: 'UCP 600 · beneficiary: the SPV', gate: 'payment', sample: 'LC KEB-2026-3391 · issuing bank KEB Hana · applicant Daesung Bio · beneficiary Zero 1 Labs Cargo Credit Pte. Ltd. · USD 100,000 · sight · 2026-09-10' },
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

export function advance(valid: Record<string, boolean>): { pct: number; why: string } {
  const have = (k: string) => valid[k] === true
  if (!have('assay') || !have('lc')) return { pct: 0, why: 'No assay or no payment instrument: nothing is advanced.' }
  if (have('ebl')) return { pct: 80, why: 'Title in an eBL to the SPV\'s order, assayed, LC in place: advance up to 80%.' }
  if (have('receipt')) return { pct: 80, why: 'In the Tianjin bonded zone under a warehouse receipt, assayed, LC in place: advance up to 80%.' }
  if (have('smgs')) return { pct: 40, why: 'On rail under a consignment note only: carriage proven, not title. Advance capped at 40%.' }
  return { pct: 0, why: 'Cargo not yet located by an independent party.' }
}

export interface Terms { cargoUsd: number; advancePct: number; usdchf: number; juniorPct: number; spread: number; leadRate: number; days: number }
export function noteMath(t: Terms) {
  const loanUsd = t.cargoUsd * (t.advancePct / 100)
  const totalChf = loanUsd * t.usdchf
  const juniorChf = totalChf * (t.juniorPct / 100)
  const seniorChf = totalChf - juniorChf
  const coupon = t.leadRate + t.spread
  const seniorDue = seniorChf * (1 + (coupon / 100) * (t.days / 365))
  return { loanUsd, totalChf, juniorChf, seniorChf, coupon, seniorDue }
}

export const short = (h: string, n = 10) => `${h.slice(0, n)}…${h.slice(-4)}`
