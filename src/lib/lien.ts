/**
 * Blind one-cargo-one-lien registry (the Hin Leong test).
 * commitment = keccak256(doc no ‖ wagon/container ids ‖ load date ‖ salt)
 * The registrar sees commitments only — never a cargo description, never the loan.
 */
import { keccak256, toHex } from 'viem'

export function commitment(docNo: string, ids: string, loadDate: string, salt: string): string {
  return keccak256(toHex([docNo, ids, loadDate, salt].join('‖')))
}

export interface LienEntry { commitment: string; holder: string; until: number }
export type LienResult = { accepted: true; entry: LienEntry } | { accepted: false; reason: 'already pledged' }

export class LienBook {
  private book = new Map<string, LienEntry>()
  request(c: string, holder: string, until: number, now = Date.now()): LienResult {
    const live = this.book.get(c)
    if (live && live.until > now) return { accepted: false, reason: 'already pledged' }
    const entry = { commitment: c, holder, until }
    this.book.set(c, entry)
    return { accepted: true, entry }
  }
  entries() { return Array.from(this.book.values()) }
}

export function randomSalt(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('')
}
