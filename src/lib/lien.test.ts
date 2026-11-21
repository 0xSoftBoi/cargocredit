import { describe, it, expect } from 'vitest'
import { commitment, LienBook, randomSalt } from './lien'

describe('one-cargo-one-lien registry (the Hin Leong test)', () => {
  it('accepts the first lien on a cargo', () => {
    const book = new LienBook()
    const c = commitment('SMGS-001', 'wagon-1,wagon-2', '2026-10-01', 'salt-abc')
    const result = book.request(c, 'CargoCredit SPV', Date.now() + 90 * 86400_000)
    expect(result.accepted).toBe(true)
    if (result.accepted) {
      expect(result.entry.commitment).toBe(c)
      expect(result.entry.holder).toBe('CargoCredit SPV')
    }
  })

  it('rejects a second live lien on the same cargo with nothing but "already pledged"', () => {
    const book = new LienBook()
    const c = commitment('SMGS-001', 'wagon-1,wagon-2', '2026-10-01', 'salt-abc')
    const until = Date.now() + 90 * 86400_000
    expect(book.request(c, 'SPV-A', until).accepted).toBe(true)
    const second = book.request(c, 'SPV-B', until)
    expect(second.accepted).toBe(false)
    if (!second.accepted) {
      // The registry leaks nothing about the first lien — not the holder,
      // not the cargo, not the loan. Just the rejection.
      expect(second.reason).toBe('already pledged')
      expect(JSON.stringify(second)).not.toContain('SPV-A')
    }
  })

  it('an expired lien can be re-pledged', () => {
    const book = new LienBook()
    const c = commitment('SMGS-001', 'wagon-1', '2026-10-01', 'salt-abc')
    const past = Date.now() - 1000
    expect(book.request(c, 'SPV-A', past).accepted).toBe(true)
    const again = book.request(c, 'SPV-B', Date.now() + 90 * 86400_000)
    expect(again.accepted).toBe(true)
  })

  it('different cargos get different commitments', () => {
    const book = new LienBook()
    const c1 = commitment('SMGS-001', 'wagon-1', '2026-10-01', 'salt-abc')
    const c2 = commitment('SMGS-002', 'wagon-1', '2026-10-01', 'salt-abc')
    expect(c1).not.toBe(c2)
    const until = Date.now() + 90 * 86400_000
    expect(book.request(c1, 'SPV-A', until).accepted).toBe(true)
    expect(book.request(c2, 'SPV-A', until).accepted).toBe(true)
  })

  it('the commitment hides the cargo details', () => {
    const c = commitment('SMGS-001', 'wagon-1,wagon-2', '2026-10-01', 'salt-abc')
    expect(c).toMatch(/^0x[0-9a-f]{64}$/)
    expect(c).not.toContain('SMGS-001')
    expect(c).not.toContain('wagon')
  })

  it('randomSalt produces unique 128-bit salts', () => {
    const salts = new Set(Array.from({ length: 100 }, randomSalt))
    expect(salts.size).toBe(100)
    for (const s of salts) expect(s).toMatch(/^[0-9a-f]{32}$/)
  })
})
