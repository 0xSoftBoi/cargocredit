import { useEffect, useState } from 'react'
import type { Address } from 'viem'
import { controllerAbi, fmtUSDT, publicClient } from '../lib/chain'

type Preview = {
  seniorOwed: bigint
  juniorOwed: bigint
  seniorPaid: bigint
  juniorPaid: bigint
  coverReturned: bigint
  juniorResidual: bigint
  feeShare: bigint
}

/**
 * Interactive waterfall simulator — "if this cargo recovers $X, who gets
 * what?" Calls previewWaterfall() on-chain (read-only; settles nothing),
 * so the split shown is exactly what settle() would record.
 */
export default function WaterfallSimulator({ controller, maxRecovery }: { controller: Address; maxRecovery: bigint }) {
  const [input, setInput] = useState('')
  const [preview, setPreview] = useState<Preview | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const maxWhole = maxRecovery / 1_000_000n

  const run = async (usdtWhole: string) => {
    const n = Number(usdtWhole.replace(/[^0-9.]/g, ''))
    if (!Number.isFinite(n) || n < 0) { setPreview(null); return }
    setBusy(true); setError(null)
    try {
      const r = await publicClient.readContract({
        address: controller, abi: controllerAbi, functionName: 'previewWaterfall',
        args: [BigInt(Math.round(n * 1_000_000))],
      })
      setPreview(r as Preview)
    } catch {
      setError('Could not simulate — the contract read failed.')
      setPreview(null)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    // Default: simulate a full recovery of the facility.
    if (maxWhole > 0n) run(maxWhole.toString())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controller])

  const rows = preview ? [
    { label: 'Senior paid', sub: `of ${fmtUSDT(preview.seniorOwed)} owed`, value: preview.seniorPaid, cls: 'ok' },
    { label: 'Junior paid', sub: `of ${fmtUSDT(preview.juniorOwed)} owed`, value: preview.juniorPaid, cls: '' },
    { label: 'Cover returned to issuer', sub: 'first-loss cover absorbs loss because it is paid last', value: preview.coverReturned, cls: 'amber' },
    { label: 'Junior residual (85%)', sub: 'upside to junior holders', value: preview.juniorResidual, cls: '' },
    { label: 'Manager fee (15%)', sub: 'of residual', value: preview.feeShare, cls: 'muted' },
  ] : []

  return (
    <div className="card">
      <h3>Waterfall simulator</h3>
      <p className="muted small">
        If this cargo recovers <em>X</em>, who gets what? Simulated on-chain via{' '}
        <span className="mono">previewWaterfall()</span> — the exact math <span className="mono">settle()</span> would record.
      </p>
      <div className="sim-row">
        <label>
          Hypothetical recovery (USDT)
          <input
            inputMode="decimal"
            placeholder={maxWhole > 0n ? maxWhole.toLocaleString('en-US') : 'e.g. 500000'}
            value={input}
            onChange={(e) => { setInput(e.target.value); run(e.target.value) }}
          />
        </label>
        <div className="sim-presets">
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <button
              key={f}
              type="button"
              className="btn sm noarrow"
              disabled={maxWhole === 0n}
              onClick={() => {
                const v = ((maxWhole * BigInt(Math.round(f * 100))) / 100n).toString()
                setInput(v); run(v)
              }}
            >
              {Math.round(f * 100)}%
            </button>
          ))}
        </div>
      </div>
      {busy && <p className="muted small mono">simulating…</p>}
      {error && <p className="small" style={{ color: 'var(--bad)' }}>{error}</p>}
      {preview && !busy && (
        <table className="kv">
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td><strong>{row.label}</strong><br /><span className="muted small">{row.sub}</span></td>
                <td className={`num mono ${row.cls}`} style={{ textAlign: 'right' }}>{fmtUSDT(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="muted small" style={{ marginBottom: 0 }}>
        Loss order: cover absorbs first (paid last), then junior principal, then senior.
        The 85/15 residual split applies only to what's left after all three are made whole.
      </p>
    </div>
  )
}
