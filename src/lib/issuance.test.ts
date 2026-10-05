import { describe, it, expect } from 'vitest'
import {
  makeAttestor,
  attest,
  verify,
  advance,
  hashDoc,
  cargoId,
  DOCS,
} from './issuance'
import type { Address } from 'viem'

const CARGO = cargoId('trader-x', 'biofuel', '100t', 'MN-TJ-KR', 'salt-001')

function registryFor(attestors: { role: string; account: { address: Address } }[]) {
  const reg = new Map<Address, string>()
  for (const a of attestors) reg.set(a.account.address, a.role as never)
  return reg as Map<Address, import('./issuance').Role>
}

describe('EIP-712 attestations', () => {
  it('a valid attestation verifies', async () => {
    const sgs = makeAttestor('inspector', 'SGS')
    const spec = DOCS.find((d) => d.key === 'assay')!
    const att = await attest(sgs, CARGO, spec, spec.sample)
    const result = await verify(att, CARGO, registryFor([sgs]))
    expect(result.valid).toBe(true)
    expect(result.reason).toBeUndefined()
  })

  it('a tampered document fails verification', async () => {
    const sgs = makeAttestor('inspector', 'SGS')
    const spec = DOCS.find((d) => d.key === 'assay')!
    const att = await attest(sgs, CARGO, spec, spec.sample)
    // Alter the text after signing — the hash no longer matches
    const tampered = { ...att, text: att.text + ' (forged quantity: 1000t)' }
    const result = await verify(tampered, CARGO, registryFor([sgs]))
    expect(result.valid).toBe(false)
    expect(result.reason).toMatch(/altered after signing/)
  })

  it('an unregistered signer is rejected', async () => {
    const stranger = makeAttestor('inspector', 'Unknown Lab')
    const spec = DOCS.find((d) => d.key === 'assay')!
    const att = await attest(stranger, CARGO, spec, spec.sample)
    const result = await verify(att, CARGO, new Map())
    expect(result.valid).toBe(false)
    expect(result.reason).toMatch(/not a registered attestor/)
  })

  it('self-attestation is rejected: signer role must match the document role', async () => {
    // A carrier trying to sign the assay (inspector's document)
    const carrier = makeAttestor('carrier', 'Rail Co')
    const assaySpec = DOCS.find((d) => d.key === 'assay')!
    const att = await attest(carrier, CARGO, assaySpec, assaySpec.sample)
    const result = await verify(att, CARGO, registryFor([carrier]))
    expect(result.valid).toBe(false)
    expect(result.reason).toMatch(/self-attestation rejected/)
  })

  it('a signature for a different cargo does not verify', async () => {
    const sgs = makeAttestor('inspector', 'SGS')
    const spec = DOCS.find((d) => d.key === 'assay')!
    const att = await attest(sgs, CARGO, spec, spec.sample)
    const otherCargo = cargoId('trader-y', 'biofuel', '100t', 'MN-TJ-KR', 'salt-002')
    const result = await verify(att, otherCargo, registryFor([sgs]))
    expect(result.valid).toBe(false)
  })

  it('hashDoc is deterministic', () => {
    expect(hashDoc('hello')).toBe(hashDoc('hello'))
    expect(hashDoc('hello')).not.toBe(hashDoc('goodbye'))
  })
})

describe('advance rate', () => {
  it('requires assay and payment instrument, plus cargo location', () => {
    expect(advance({}).pct).toBe(0)
    expect(advance({ assay: true }).pct).toBe(0)
    expect(advance({ lc: true }).pct).toBe(0)
    // Assay + LC alone: cargo not yet located by an independent party
    expect(advance({ assay: true, lc: true }).pct).toBe(0)
    // Location proof unlocks the advance
    expect(advance({ assay: true, lc: true, smgs: true }).pct).toBeGreaterThan(0)
  })

  it('eBL or bonded receipt unlocks the cap; consignment note only unlocks transit rate', () => {
    const base = { assay: true, lc: true }
    const withEbl = advance({ ...base, ebl: true })
    const withReceipt = advance({ ...base, receipt: true })
    const withSmgs = advance({ ...base, smgs: true })
    expect(withEbl.pct).toBe(withReceipt.pct)
    expect(withSmgs.pct).toBeLessThan(withEbl.pct)
    expect(withSmgs.pct).toBeGreaterThan(0)
  })

  it('title beats carriage: eBL outranks consignment note', () => {
    const pct = advance({ assay: true, lc: true, ebl: true, smgs: true }).pct
    expect(pct).toBe(advance({ assay: true, lc: true, ebl: true }).pct)
  })
})
