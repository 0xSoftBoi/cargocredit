import { useState } from 'react'
import { createWalletClient, custom, type Address } from 'viem'
import { mainnet } from 'viem/chains'
import { controllerAbi, fmtDateTime } from '../lib/chain'

export type RedemptionView = {
  /** 0 = none, 1 = triggered, 2 = settled */
  stage: number
  triggeredAt: bigint
  settledAt: bigint
  legalFinal: bigint
  /** viewer-specific */
  canClaim: boolean
  claimed: boolean
  hasNotes: boolean
}

type TxState = { status: 'idle' } | { status: 'sending' } | { status: 'sent'; hash: string } | { status: 'error'; message: string }

/**
 * Redemption lifecycle: Not triggered → Triggered → Settled → Claimed.
 * Shows the connected wallet's state at each step and performs the real
 * on-chain action where one exists (trigger after legal final, settle,
 * claim). Where the wallet can't act, the step stays read-only with the
 * reason shown.
 */
export default function RedemptionStepper({ r, now, controller, wallet }: {
  r: RedemptionView
  now: number
  controller: Address
  wallet: Address | null
}) {
  const [tx, setTx] = useState<TxState>({ status: 'idle' })
  const legalFinalPassed = r.legalFinal > 0n && now >= Number(r.legalFinal)

  const send = async (fn: 'triggerRedemptionAfterLegalFinal' | 'settle' | 'claim') => {
    const eth = (window as unknown as { ethereum?: unknown }).ethereum
    if (!eth || !wallet) { setTx({ status: 'error', message: 'Connect a wallet first.' }); return }
    setTx({ status: 'sending' })
    try {
      const wc = createWalletClient({ chain: mainnet, transport: custom(eth as never) })
      const hash = await wc.writeContract({ address: controller, abi: controllerAbi, functionName: fn, account: wallet })
      setTx({ status: 'sent', hash })
    } catch (e) {
      setTx({ status: 'error', message: e instanceof Error ? e.message.split('\n')[0] : 'Transaction rejected.' })
    }
  }

  const steps = [
    {
      key: 'trigger',
      label: 'Redemption triggered',
      done: r.stage >= 1,
      detail: r.stage >= 1 ? fmtDateTime(r.triggeredAt) : r.legalFinal > 0n ? `Permissionless trigger opens ${fmtDateTime(r.legalFinal)}` : 'Awaiting issuer trigger',
      action: r.stage === 0 ? {
        label: 'Trigger redemption',
        fn: 'triggerRedemptionAfterLegalFinal' as const,
        note: 'Anyone may trigger once legal final has passed.',
        enabled: legalFinalPassed && !!wallet,
        disabledReason: !wallet ? 'Connect a wallet to trigger.' : 'Locked until legal final. The issuer (operator) may trigger earlier.',
      } : null,
    },
    {
      key: 'settle',
      label: 'Waterfall settled',
      done: r.stage >= 2,
      detail: r.stage >= 2 ? fmtDateTime(r.settledAt) : r.stage === 1 ? 'Awaiting settle()' : '—',
      action: r.stage === 1 ? {
        label: 'Run the waterfall',
        fn: 'settle' as const,
        note: 'The operator settles; anyone else may 7 days after the trigger. Pays senior → junior → cover → residual from the controller balance.',
        enabled: !!wallet,
        disabledReason: 'Connect a wallet to run the waterfall.',
      } : null,
    },
    {
      key: 'claim',
      label: 'Claim payout',
      done: r.claimed,
      detail: r.claimed ? 'Claimed' : r.canClaim ? 'Your payout is ready' : r.hasNotes ? 'Available after settlement' : 'No notes held',
      action: r.stage === 2 && !r.claimed && r.hasNotes ? {
        label: 'Claim payout',
        fn: 'claim' as const,
        note: 'Burns your notes and pays your pro-rata share of the recorded waterfall totals.',
        enabled: r.canClaim && !!wallet,
        disabledReason: !wallet ? 'Connect a wallet to claim.' : 'Already claimed or nothing claimable.',
      } : null,
    },
  ]

  return (
    <div>
      <ol className="stepper">
        {steps.map((s, i) => (
          <li key={s.key} className={s.done ? 'done' : i === 0 || steps[i - 1].done ? 'current' : 'todo'}>
            <span className="step-dot" aria-hidden="true">{s.done ? '✓' : i + 1}</span>
            <div className="step-body">
              <strong>{s.label}</strong>
              <span className="muted small">{s.detail}</span>
              {s.action && (
                <span className="step-action">
                  <button
                    className="btn sm noarrow"
                    disabled={!s.action.enabled || tx.status === 'sending'}
                    title={s.action.enabled ? s.action.note : s.action.disabledReason}
                    onClick={() => send(s.action!.fn)}
                  >
                    {tx.status === 'sending' ? 'Confirm in wallet…' : s.action.label}
                  </button>
                  <span className="muted small">{s.action.enabled ? s.action.note : s.action.disabledReason}</span>
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
      {tx.status === 'sent' && (
        <p className="small" style={{ color: 'var(--lime)' }}>
          Transaction sent: <span className="mono">{tx.hash.slice(0, 18)}…</span> — the page will reflect it once mined. Refresh to update.
        </p>
      )}
      {tx.status === 'error' && <p className="small" style={{ color: 'var(--bad)' }}>{tx.message}</p>}
    </div>
  )
}
