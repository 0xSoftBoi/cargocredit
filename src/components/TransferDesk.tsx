import { useEffect, useState } from 'react'
import { createWalletClient, custom, isAddress, parseUnits, type Address } from 'viem'
import { mainnet } from 'viem/chains'
import { Link } from 'react-router-dom'
import { useWallet } from '../lib/wallet'
import { TRANCHE_PROFILES, ZERO_ADDRESS, controllerAbi, fetchDeals, fmtUSDT, isChainConfigured, noteAbi, publicClient, shortAddr } from '../lib/chain'

const hookAbi = [
  { type: 'function', name: 'modeOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint8' }] },
  { type: 'function', name: 'profileOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint8' }] },
  { type: 'function', name: 'frozen', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'address' }], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'lpRegistry', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
] as const
const regAbi = [
  { type: 'function', name: 'isLP', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'bool' }] },
  {
    type: 'function', name: 'getLP', stateMutability: 'view', inputs: [{ type: 'address' }],
    outputs: [{ type: 'tuple', components: [{ name: 'tier', type: 'uint8' }, { name: 'jurisdiction', type: 'string' }, { name: 'approvedAt', type: 'uint64' }, { name: 'active', type: 'bool' }, { name: 'usPerson', type: 'bool' }] }],
  },
] as const
const transferAbi = [{ type: 'function', name: 'transfer', stateMutability: 'nonpayable', inputs: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] }] as const

const TIER = ['None', 'Accredited', 'Institution']

interface NoteOpt { controller: Address; cargo: string; tranche: 'Senior' | 'Junior'; note: Address; symbol: string }
interface Party { addr: Address; isLP: boolean; tier: number; usPerson: boolean; jurisdiction: string; frozen: boolean; passes: boolean; why: string }
interface Check { mode: number | null; profile: number | null; from: Party | null; to: Party; balance: bigint; amount: bigint; sim: { ok: boolean; reason?: string } }

function PartyCard({ p, label }: { p: Party | null; label: string }) {
  if (!p) return null
  return (
    <div className={'td-party ' + (p.passes ? 'ok' : 'bad')}>
      <div className="td-pk">{label} <span className="mono">{shortAddr(p.addr)}</span></div>
      <div className="td-pv">{p.passes ? '✓' : '✕'} {p.why}</div>
      <div className="td-pm mono">LP {p.isLP ? 'yes' : 'no'} · tier {TIER[p.tier] ?? p.tier} · {p.usPerson ? 'US person' : 'non-US'}{p.jurisdiction ? ' · ' + p.jurisdiction : ''}{p.frozen ? ' · frozen' : ''}</div>
    </div>
  )
}

/**
 * Block transfer between approved LPs, live on Ethereum mainnet. The check runs the note's own transfer path:
 * it reads the NoteTransferHook rules for both sides and then simulates transfer() from the sender, so what it
 * reports is exactly what the chain would do. The transfer is free of payment: the USDT leg is settled separately.
 */
export default function TransferDesk() {
  const configured = isChainConfigured()
  const { address, connect, connecting, error: walletErr } = useWallet()
  const [notes, setNotes] = useState<NoteOpt[] | null>(null)
  const [loadErr, setLoadErr] = useState<string | null>(null)
  const [sel, setSel] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [amt, setAmt] = useState('')
  const [check, setCheck] = useState<Check | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; t: string; hash?: string } | null>(null)

  useEffect(() => {
    if (!configured) return
    let cancelled = false
    ;(async () => {
      try {
        const deals = await fetchDeals()
        const out: NoteOpt[] = []
        for (const d of deals) {
          const [sr, jr] = await Promise.all([
            publicClient.readContract({ address: d.controller, abi: controllerAbi, functionName: 'seniorNote' }),
            publicClient.readContract({ address: d.controller, abi: controllerAbi, functionName: 'juniorNote' }),
          ])
          for (const [tranche, note] of [['Senior', sr], ['Junior', jr]] as const) {
            if (note === ZERO_ADDRESS) continue
            const symbol = await publicClient.readContract({ address: note, abi: noteAbi, functionName: 'symbol' }).catch(() => tranche)
            out.push({ controller: d.controller, cargo: d.cargo, tranche, note, symbol })
          }
        }
        if (!cancelled) { setNotes(out); if (out[0]) setSel(out[0].note) }
      } catch (e) { if (!cancelled) setLoadErr(e instanceof Error ? e.message.split('\n')[0] : 'read failed') }
    })()
    return () => { cancelled = true }
  }, [configured])

  const sender = (address ?? from) as string
  const note = notes?.find((n) => n.note === sel)

  const party = async (hook: Address, reg: Address | null, profile: number | null, mode: number | null, a: Address): Promise<Party> => {
    if (hook === ZERO_ADDRESS || reg === null) return { addr: a, isLP: false, tier: 0, usPerson: false, jurisdiction: '', frozen: false, passes: true, why: 'No transfer hook on this note.' }
    const [isLP, lp, frozen] = await Promise.all([
      publicClient.readContract({ address: reg, abi: regAbi, functionName: 'isLP', args: [a] }),
      publicClient.readContract({ address: reg, abi: regAbi, functionName: 'getLP', args: [a] }),
      publicClient.readContract({ address: hook, abi: hookAbi, functionName: 'frozen', args: [note!.note, a] }),
    ])
    let passes = !frozen, why = frozen ? 'Wallet is frozen for this note.' : 'Eligible.'
    if (!frozen && mode === 0) {
      if (!isLP) { passes = false; why = 'Not an active approved LP in LPRegistry.' }
      else if (profile === 1 && lp.usPerson) { passes = false; why = 'Reg S tranche: wallet is flagged as a US person.' }
      else if (profile === 2 && lp.tier !== 1) { passes = false; why = '506(c) tranche: wallet is not an accredited individual.' }
      else if (profile === 3 && lp.tier !== 2) { passes = false; why = 'Institutions-only tranche: wallet is not an institution.' }
    }
    return { addr: a, isLP, tier: lp.tier, usPerson: lp.usPerson, jurisdiction: lp.jurisdiction, frozen, passes, why }
  }

  const runCheck = async () => {
    setMsg(null); setCheck(null)
    if (!note) return setMsg({ ok: false, t: 'Choose a note.' })
    if (!isAddress(to)) return setMsg({ ok: false, t: 'Recipient must be a 0x address.' })
    if (sender && !isAddress(sender)) return setMsg({ ok: false, t: 'Sender must be a 0x address.' })
    let amount: bigint
    try { amount = parseUnits(amt || '0', 6) } catch { return setMsg({ ok: false, t: 'Amount is not a number.' }) }
    setBusy(true)
    try {
      const hook = await publicClient.readContract({ address: note.note, abi: noteAbi, functionName: 'hook' })
      const [mode, profile, reg] = hook === ZERO_ADDRESS ? [null, null, null] : await Promise.all([
        publicClient.readContract({ address: hook, abi: hookAbi, functionName: 'modeOf', args: [note.note] }),
        publicClient.readContract({ address: hook, abi: hookAbi, functionName: 'profileOf', args: [note.note] }),
        publicClient.readContract({ address: hook, abi: hookAbi, functionName: 'lpRegistry' }),
      ])
      const [fromP, toP, balance] = await Promise.all([
        sender ? party(hook, reg, profile, mode, sender as Address) : Promise.resolve(null),
        party(hook, reg, profile, mode, to as Address),
        sender ? publicClient.readContract({ address: note.note, abi: noteAbi, functionName: 'balanceOf', args: [sender as Address] }) : Promise.resolve(0n),
      ])
      let sim: Check['sim'] = { ok: false, reason: 'Enter or connect a sender to simulate.' }
      if (sender) {
        try {
          await publicClient.simulateContract({ address: note.note, abi: transferAbi, functionName: 'transfer', args: [to as Address, amount], account: sender as Address })
          sim = { ok: true }
        } catch (e) {
          const m = e instanceof Error ? e.message : String(e)
          sim = { ok: false, reason: /TransferBlocked/.test(m) ? 'TransferBlocked: the hook rejected one side.' : /InsufficientBalance|exceeds balance/i.test(m) ? 'Insufficient note balance.' : m.split('\n')[0] }
        }
      }
      setCheck({ mode, profile, from: fromP, to: toP, balance, amount, sim })
    } catch (e) {
      setMsg({ ok: false, t: e instanceof Error ? e.message.split('\n')[0] : 'Check failed.' })
    } finally { setBusy(false) }
  }

  const send = async () => {
    const eth = (window as unknown as { ethereum?: unknown }).ethereum
    if (!eth || !address || !note || !check?.sim.ok) return
    setBusy(true); setMsg(null)
    try {
      const wc = createWalletClient({ chain: mainnet, transport: custom(eth as never) })
      const hash = await wc.writeContract({ address: note.note, abi: transferAbi, functionName: 'transfer', args: [to as Address, check.amount], account: address })
      setMsg({ ok: true, t: 'Submitted. Waiting for confirmation…', hash })
      const r = await publicClient.waitForTransactionReceipt({ hash })
      setMsg({ ok: r.status === 'success', t: r.status === 'success' ? `Settled in block ${r.blockNumber}.` : 'Reverted on-chain.', hash })
    } catch (e) {
      setMsg({ ok: false, t: e instanceof Error ? e.message.split('\n')[0] : 'Rejected.' })
    } finally { setBusy(false) }
  }

  return (
    <div className="td">
      <div className="td-form">
        {!configured && <p className="td-note">No CargoFactory is configured for this build and no notes are deployed, so there is nothing to transfer yet. The desk activates as soon as the first cargo is created.</p>}
        {loadErr && <p className="td-note bad">{loadErr}</p>}
        <label className="field">Note
          <select value={sel} onChange={(e) => { setSel(e.target.value); setCheck(null) }} disabled={!notes?.length}>
            {!notes?.length && <option>{configured ? (notes ? 'No notes deployed' : 'Reading notes…') : 'No notes deployed'}</option>}
            {notes?.map((n) => <option key={n.note} value={n.note}>{n.symbol} · {n.tranche} · cargo {shortAddr(n.cargo)}</option>)}
          </select>
        </label>
        <label className="field">From
          {address ? <input value={address} readOnly /> : <input placeholder="0x… (or connect a wallet)" value={from} onChange={(e) => setFrom(e.target.value.trim())} />}
        </label>
        <label className="field">To<input placeholder="0x… approved LP" value={to} onChange={(e) => setTo(e.target.value.trim())} /></label>
        <label className="field">Amount (face, USDT)<input inputMode="decimal" placeholder="250000" value={amt} onChange={(e) => setAmt(e.target.value)} /></label>
        <div className="btn-row">
          <button className="btn sm" onClick={runCheck} disabled={busy || !notes?.length}>{busy ? 'Checking…' : 'Run pre-trade check'}</button>
          {!address
            ? <button className="btn sm" onClick={connect} disabled={connecting}>{connecting ? 'Connecting…' : 'Connect wallet'}</button>
            : <button className="btn sm primary" onClick={send} disabled={busy || !check?.sim.ok}>Send transfer</button>}
        </div>
        {walletErr && <p className="small" style={{ color: 'var(--claret)' }}>{walletErr}</p>}
      </div>
      <div className="td-out" aria-live="polite">
        {!check && !msg && (
          <div className="td-empty">
            <b>What the check does</b>
            <ol>
              <li>Reads the note’s transfer hook: mode and tranche profile ({TRANCHE_PROFILES.join(' · ')}).</li>
              <li>Reads both wallets from LPRegistry: active, tier, US-person flag, and the hook’s freeze list.</li>
              <li>Simulates <span className="mono">transfer()</span> from the sender at the latest block.</li>
            </ol>
            <p>Nothing is signed until you press Send. <Link to="/docs/25-api-and-connectivity">How restrictions work</Link>.</p>
          </div>
        )}
        {check && (
          <>
            <div className="td-head">
              <span>{check.mode === null ? 'Unrestricted note' : check.mode === 0 ? 'Fully restricted' : 'Free transfer with freeze'}</span>
              <span>{check.profile === null ? '' : TRANCHE_PROFILES[check.profile]}</span>
            </div>
            <PartyCard p={check.from} label="Sender" />
            <PartyCard p={check.to} label="Recipient" />
            {check.from && <div className="td-bal mono">Sender balance {fmtUSDT(check.balance)} · sending {fmtUSDT(check.amount)}</div>}
            <div className={'td-sim ' + (check.sim.ok ? 'ok' : 'bad')}>{check.sim.ok ? '✓ Simulation passes: the transfer would settle.' : `✕ ${check.sim.reason}`}</div>
          </>
        )}
        {msg && <p className={'td-msg ' + (msg.ok ? 'ok' : 'bad')}>{msg.t}{msg.hash && <> <a href={`https://etherscan.io/tx/${msg.hash}`} target="_blank" rel="noreferrer">View on Etherscan</a></>}</p>}
      </div>
    </div>
  )
}
