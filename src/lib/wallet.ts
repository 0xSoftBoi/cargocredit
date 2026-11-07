import { useCallback, useEffect, useState } from 'react'
import type { Address } from 'viem'

/**
 * Minimal wallet connection via the injected provider (window.ethereum).
 * No wallet SDK dependency: connect on demand, track account changes.
 */
export function useWallet() {
  const [address, setAddress] = useState<Address | null>(null)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const eth = (window as unknown as { ethereum?: { on?: (e: string, h: (a: string[]) => void) => void; removeListener?: (e: string, h: unknown) => void } }).ethereum
    if (!eth?.on) return
    const handler = (accounts: string[]) => setAddress((accounts[0] as Address) ?? null)
    eth.on('accountsChanged', handler)
    return () => { eth.removeListener?.('accountsChanged', handler) }
  }, [])

  const connect = useCallback(async () => {
    const eth = (window as unknown as { ethereum?: { request?: (r: { method: string }) => Promise<string[]> } }).ethereum
    if (!eth?.request) {
      setError('No wallet detected. Install MetaMask or another injected wallet to connect.')
      return
    }
    setConnecting(true)
    setError(null)
    try {
      const accounts = await eth.request({ method: 'eth_requestAccounts' })
      setAddress((accounts[0] as Address) ?? null)
    } catch {
      setError('Connection rejected.')
    } finally {
      setConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => setAddress(null), [])

  return { address, connecting, error, connect, disconnect }
}
