import { usePageMeta } from '../lib/seo'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isAddress, type Address } from 'viem'
import Reveal from '../components/Reveal'
import RedemptionStepper, { type RedemptionView } from '../components/RedemptionStepper'
import WaterfallSimulator from '../components/WaterfallSimulator'
import { useWallet } from '../lib/wallet'
import {
  MILESTONE_LABELS,
  MILESTONE_ORDER,
  TRANCHE_PROFILES,
  attestationAbi,
  controllerAbi,
  fmtDate,
  fmtDateTime,
  fmtUSDT,
  hookAbi,
  noteAbi,
  publicClient,
  shortAddr,
  usdtAbi,
} from '../lib/chain'

type Terms = {
  landedCost: bigint
  paidOut: bigint
  drawn: bigint
  couponRateBps: bigint
  closedAt: bigint
  firstLossCover: bigint
  issuer: Address
  seniorNote: Address
  juniorNote: Address
  seniorSymbol: string
  juniorSymbol: string
  seniorSupply: bigint
  juniorSupply: bigint
  faceValue: bigint
  seniorProfile: number
  juniorProfile: number
  settled: boolean
  totalSeniorPaid: bigint
  totalJuniorPaid: bigint
  totalJuniorResidual: bigint
  coverReturnable: bigint
  feeShare: bigint
  controllerBalance: bigint
  cargo: `0x${string}`
  attestationRegistry: Address
}

const ZERO = '0x0000000000000000000000000000000000000000' as Address

async function readController(controller: Address, functionName: (typeof controllerAbi)[number]['name'], args?: readonly unknown[]) {
  return publicClient.readContract({ address: controller, abi: controllerAbi, functionName: functionName as never, args: args as never } as never)
}

async function loadTerms(controller: Address): Promise<Terms> {
  const [
    landedCost, paidOut, drawn, couponRateBps, closedAt, firstLossCover, issuer,
    seniorNote, juniorNote, settled, totalSeniorPaid, totalJuniorPaid,
    totalJuniorResidual, coverReturnable, feeShare, usdt, cargo, attestationRegistry,
  ] = await Promise.all([
    readController(controller, 'landedCost'),
    readController(controller, 'paidOut'),
    readController(controller, 'drawn'),
    readController(controller, 'couponRateBps'),
    readController(controller, 'closedAt'),
    readController(controller, 'firstLossCover'),
    readController(controller, 'issuer'),
    readController(controller, 'seniorNote'),
    readController(controller, 'juniorNote'),
    readController(controller, 'settled'),
    readController(controller, 'totalSeniorPaid'),
    readController(controller, 'totalJuniorPaid'),
    readController(controller, 'totalJuniorResidual'),
    readController(controller, 'coverReturnable'),
    readController(controller, 'feeShare'),
    readController(controller, 'usdt'),
    readController(controller, 'cargo'),
    readController(controller, 'attestationRegistry'),
  ]) as [bigint, bigint, bigint, bigint, bigint, bigint, Address, Address, Address, boolean, bigint, bigint, bigint, bigint, bigint, Address, `0x${string}`, Address]

  const [seniorSymbol, juniorSymbol, seniorSupply, juniorSupply, faceValue, hookAddr, controllerBalance] = await Promise.all([
    publicClient.readContract({ address: seniorNote, abi: noteAbi, functionName: 'symbol' }),
    publicClient.readContract({ address: juniorNote, abi: noteAbi, functionName: 'symbol' }),
    publicClient.readContract({ address: seniorNote, abi: noteAbi, functionName: 'totalSupply' }),
    publicClient.readContract({ address: juniorNote, abi: noteAbi, functionName: 'totalSupply' }),
    publicClient.readContract({ address: seniorNote, abi: noteAbi, functionName: 'faceValue' }),
    publicClient.readContract({ address: seniorNote, abi: noteAbi, functionName: 'hook' }),
    publicClient.readContract({ address: usdt, abi: usdtAbi, functionName: 'balanceOf', args: [controller] }),
  ])

  let seniorProfile = 0, juniorProfile = 0
  if (hookAddr !== ZERO) {
    ;[seniorProfile, juniorProfile] = await Promise.all([
      publicClient.readContract({ address: hookAddr, abi: hookAbi, functionName: 'profileOf', args: [seniorNote] }),
      publicClient.readContract({ address: hookAddr, abi: hookAbi, functionName: 'profileOf', args: [juniorNote] }),
    ])
  }

  return {
    landedCost, paidOut, drawn, couponRateBps, closedAt, firstLossCover, issuer,
    seniorNote, juniorNote, seniorSymbol, juniorSymbol, seniorSupply, juniorSupply, faceValue,
    seniorProfile, juniorProfile, settled, totalSeniorPaid, totalJuniorPaid,
    totalJuniorResidual, coverReturnable, feeShare, controllerBalance, cargo, attestationRegistry,
  }
}

function WaterfallBars({ rows, total }: { rows: { label: string; value: bigint; cls: string }[]; total: bigint }) {
  return (
    <div className="wfall">
      {rows.map((row) => {
        const pct = total > 0n ? Number((row.value * 10000n) / total) / 100 : 0
        return (
          <div className="wfall-row" key={row.label}>
            <div className="wfall-head">
              <span>{row.label}</span>
              <span className={`mono ${row.cls}`}>{fmtUSDT(row.value)}</span>
            </div>
            <div className="wfall-track"><div className={`wfall-fill ${row.cls}`} style={{ width: `${Math.max(pct, 0.5)}%` }} /></div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Cargo detail: terms, protection panel, waterfall, milestone timeline,
 * redemption status + stepper, issuer, and the pre-subscribe simulator.
 * Every figure is a live contract read.
 */
export default function CargoDetail() {
  usePageMeta('Cargo', "One cargo's notes, attestations, redemption state and waterfall, read from its controller.")
  const { controller } = useParams()
  const { address } = useWallet()
  const valid = !!controller && isAddress(controller)
  const [data, setData] = useState<{
    terms: Terms
    redemption: { stage: number; triggeredAt: bigint; settledAt: bigint; legalFinal: bigint }
    position: { canClaim: boolean; claimed: boolean; hasNotes: boolean } | null
  } | null>(null)
  // Tags loaded data with the controller+wallet it was fetched for; loading is
  // derived (no synchronous setState inside the effect).
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<{ for: string; message: string } | null>(null)
  // Snapshot once per mount for countdown display (impure Date.now() must not
  // run during render).
  const [now] = useState(() => Math.floor(Date.now() / 1000))

  const loadKey = `${controller ?? ''}|${address ?? ''}`

  useEffect(() => {
    if (!valid) return
    const key = loadKey
    let cancelled = false
    ;(async () => {
      try {
        const [t, rs] = await Promise.all([
          loadTerms(controller as Address),
          publicClient.readContract({ address: controller as Address, abi: controllerAbi, functionName: 'redemptionStatus' }),
        ])
        if (cancelled) return
        const s = rs as { stage: number; triggeredAt: bigint; settledAt: bigint; legalFinal: bigint }
        let position: { canClaim: boolean; claimed: boolean; hasNotes: boolean } | null = null
        if (address) {
          const [pos, claimed] = await Promise.all([
            publicClient.readContract({ address: controller as Address, abi: controllerAbi, functionName: 'lpPosition', args: [address] }),
            publicClient.readContract({ address: controller as Address, abi: controllerAbi, functionName: 'hasClaimed', args: [address] }),
          ])
          if (cancelled) return
          const p = pos as { seniorBalance: bigint; juniorBalance: bigint; canClaim: boolean }
          position = { canClaim: p.canClaim, claimed: claimed as boolean, hasNotes: p.seniorBalance > 0n || p.juniorBalance > 0n }
        }
        if (cancelled) return
        setData({ terms: t, redemption: s, position })
        setLoadedFor(key)
        setLoadError(null)
      } catch (e) {
        if (!cancelled) setLoadError({ for: key, message: e instanceof Error ? e.message.split('\n')[0] : 'Failed to load cargo.' })
      }
    })()
    return () => { cancelled = true }
  }, [controller, valid, address, loadKey])

  const fresh = valid && loadedFor === loadKey
  const terms = fresh ? data?.terms ?? null : null
  const redemption = fresh ? data?.redemption ?? null : null
  const position = fresh ? data?.position ?? null : null
  const error = loadError?.for === loadKey ? loadError.message : null

  if (!valid) {
    return (
      <main><section className="section"><div className="wrap">
        <div className="card"><div className="eyebrow bad">Unknown cargo</div>
        <p className="muted" style={{ marginBottom: 0 }}>“{controller}” is not a contract address. <Link to="/marketplace">Back to the marketplace →</Link></p></div>
      </div></section></main>
    )
  }

  const coverBps = terms && terms.landedCost > 0n ? Number((terms.firstLossCover * 10_000n) / terms.landedCost) / 100 : 0

  const wfallRows = terms
    ? terms.settled
      ? [
          { label: 'Senior paid', value: terms.totalSeniorPaid, cls: 'ok' },
          { label: 'Junior paid', value: terms.totalJuniorPaid, cls: '' },
          { label: 'Cover returned to issuer', value: terms.coverReturnable, cls: 'amber' },
          { label: 'Junior residual (85%)', value: terms.totalJuniorResidual, cls: '' },
          { label: 'Manager fee (15%)', value: terms.feeShare, cls: 'muted' },
        ]
      : []
    : []
  const wfallTotal = wfallRows.reduce((a, r) => a + r.value, 0n)

  const redemptionView: RedemptionView | null = redemption && position
    ? { stage: redemption.stage, triggeredAt: redemption.triggeredAt, settledAt: redemption.settledAt, legalFinal: redemption.legalFinal, ...position }
    : redemption
      ? { stage: redemption.stage, triggeredAt: redemption.triggeredAt, settledAt: redemption.settledAt, legalFinal: redemption.legalFinal, canClaim: false, claimed: false, hasNotes: false }
      : null

  return (
    <main>
      <section className="section tight">
        <div className="wrap">
          <Reveal>
            <p className="kicker"><Link to="/marketplace" className="muted">Marketplace</Link> / cargo</p>
            <h1 className="mono" style={{ fontSize: 'clamp(22px, 3vw, 34px)', wordBreak: 'break-all' }}>
              {shortAddr(controller as string)}
            </h1>
            <p className="lede">
              Live terms, protection, and waterfall for this cargo — read from its
              controller contract on Ethereum mainnet.
            </p>
          </Reveal>
        </div>
      </section>

      {error ? (
        <section className="section tight"><div className="wrap">
          <div className="card"><div className="eyebrow bad">Couldn't load this cargo</div>
          <p className="muted small mono" style={{ marginBottom: 0 }}>{error}</p></div>
        </div></section>
      ) : !terms ? (
        <section className="section tight"><div className="wrap">
          <p className="muted mono small">reading cargo from mainnet…</p>
        </div></section>
      ) : (
        <>
          <section className="section tight">
            <div className="wrap">
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                <Reveal>
                  <div className="card">
                    <h3>Terms</h3>
                    <table className="kv"><tbody>
                      <tr><td>Facility</td><td className="mono" style={{ textAlign: 'right' }}>{fmtUSDT(terms.landedCost)}</td></tr>
                      <tr><td>Drawn by trader</td><td className="mono" style={{ textAlign: 'right' }}>{fmtUSDT(terms.drawn)}</td></tr>
                      <tr><td>Repaid (paid out)</td><td className="mono" style={{ textAlign: 'right' }}>{fmtUSDT(terms.paidOut)}</td></tr>
                      <tr><td>Senior coupon</td><td className="mono" style={{ textAlign: 'right' }}>{(Number(terms.couponRateBps) / 100).toFixed(2)}% p.a.</td></tr>
                      <tr><td>Subscription closed</td><td style={{ textAlign: 'right' }}>{fmtDate(terms.closedAt)}</td></tr>
                      <tr><td>Legal final</td><td style={{ textAlign: 'right' }}>{redemption ? fmtDate(redemption.legalFinal) : '—'}</td></tr>
                      <tr><td>Issuer</td><td className="mono" style={{ textAlign: 'right' }}>{shortAddr(terms.issuer)}</td></tr>
                    </tbody></table>
                  </div>
                </Reveal>
                <Reveal>
                  <div className="card">
                    <h3>Notes</h3>
                    <table className="kv"><tbody>
                      <tr><td>Senior <span className="mono muted small">{terms.seniorSymbol}</span></td><td className="mono" style={{ textAlign: 'right' }}>{terms.seniorSupply.toLocaleString('en-US')}</td></tr>
                      <tr><td colSpan={2}><span className="muted small">{TRANCHE_PROFILES[terms.seniorProfile] ?? 'Unknown profile'}</span></td></tr>
                      <tr><td>Junior <span className="mono muted small">{terms.juniorSymbol}</span></td><td className="mono" style={{ textAlign: 'right' }}>{terms.juniorSupply.toLocaleString('en-US')}</td></tr>
                      <tr><td colSpan={2}><span className="muted small">{TRANCHE_PROFILES[terms.juniorProfile] ?? 'Unknown profile'}</span></td></tr>
                    </tbody></table>
                    <p className="muted small" style={{ marginBottom: 0 }}>
                      Transfers are permissioned per tranche by the on-chain transfer hook.
                      The notes are unregistered, restricted securities — risk of loss, including total loss.
                    </p>
                  </div>
                </Reveal>
                <Reveal>
                  <div className="card">
                    <div className="eyebrow" style={{ marginBottom: 8 }}>Protection</div>
                    <h3>First-loss cover</h3>
                    <div className="num">{fmtUSDT(terms.firstLossCover)}</div>
                    <p className="muted small">
                      Posted by the issuer at cargo creation and held in the controller. It absorbs
                      losses <em>first</em> because the waterfall pays it back <em>last</em> — after senior
                      principal + coupon and junior principal.
                    </p>
                    <table className="kv"><tbody>
                      <tr><td>Coverage ratio</td><td className="mono num ok" style={{ textAlign: 'right' }}>{coverBps.toFixed(2)}% of facility</td></tr>
                      <tr><td>Cushion over senior</td><td className="mono" style={{ textAlign: 'right' }}>{fmtUSDT(terms.firstLossCover + terms.juniorSupply * terms.faceValue)}</td></tr>
                    </tbody></table>
                    <p className="muted small" style={{ marginBottom: 0 }}>
                      Cushion = cover + junior principal ({fmtUSDT(terms.juniorSupply * terms.faceValue)}). Senior is paid before either.
                    </p>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          <section className="section tight">
            <div className="wrap">
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                <Reveal>
                  <div className="card">
                    <h3>Waterfall {terms.settled ? '— settled' : '— if settled now'}</h3>
                    {terms.settled ? (
                      <>
                        <p className="muted small">Recorded on-chain at {fmtDateTime(redemption?.settledAt)}. This is what holders claim against.</p>
                        <WaterfallBars rows={wfallRows} total={wfallTotal} />
                      </>
                    ) : (
                      <>
                        <p className="muted small">
                          Projected from the controller's current balance ({fmtUSDT(terms.controllerBalance)}) via{' '}
                          <span className="mono">previewWaterfall()</span>. Senior is paid first, then junior,
                          then the cover is returned — residual splits 85% junior / 15% manager.
                        </p>
                        <SettleNowPreview controller={controller as Address} balance={terms.controllerBalance} />
                      </>
                    )}
                  </div>
                </Reveal>
                <Reveal>
                  <WaterfallSimulator controller={controller as Address} maxRecovery={terms.landedCost} />
                </Reveal>
              </div>
            </div>
          </section>

          <section className="section tight">
            <div className="wrap">
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                <Reveal>
                  <div className="card">
                    <h3>Redemption</h3>
                    {redemptionView ? (
                      <RedemptionStepper r={redemptionView} now={now} controller={controller as Address} wallet={address} />
                    ) : (
                      <p className="muted small mono">loading…</p>
                    )}
                  </div>
                </Reveal>
                <Reveal>
                  <div className="card">
                    <h3>Attestation milestones</h3>
                    <Milestones cargo={terms.cargo} registry={terms.attestationRegistry} />
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          <section className="section tight">
            <div className="wrap">
              <div className="cta-row">
                <div className="card">
                  <h3>Subscribe to this cargo</h3>
                  <p className="muted">Approved LPs only. Minimum $200,000 (individuals) / $1,000,000 (institutions). Unregistered, restricted securities.</p>
                  <p><Link className="btn primary" to="/dashboard">Open your dashboard</Link></p>
                </div>
                <div className="card">
                  <h3>Not an LP yet?</h3>
                  <p className="muted">Join the waitlist, pass KYC and accreditation, and get your wallet registered on-chain.</p>
                  <p><Link className="btn" to="/waitlist/lp">Join the LP waitlist</Link></p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  )
}

/** "Settle now" projection: previewWaterfall against the controller's live USDT balance. */
function SettleNowPreview({ controller, balance }: { controller: Address; balance: bigint }) {
  const [rows, setRows] = useState<{ label: string; value: bigint; cls: string }[] | null>(null)
  useEffect(() => {
    let cancelled = false
    publicClient.readContract({ address: controller, abi: controllerAbi, functionName: 'previewWaterfall', args: [balance] })
      .then((r) => {
        if (cancelled) return
        const p = r as { seniorPaid: bigint; juniorPaid: bigint; coverReturned: bigint; juniorResidual: bigint; feeShare: bigint }
        setRows([
          { label: 'Senior would be paid', value: p.seniorPaid, cls: 'ok' },
          { label: 'Junior would be paid', value: p.juniorPaid, cls: '' },
          { label: 'Cover returned', value: p.coverReturned, cls: 'amber' },
          { label: 'Junior residual', value: p.juniorResidual, cls: '' },
          { label: 'Manager fee', value: p.feeShare, cls: 'muted' },
        ])
      })
      .catch(() => { if (!cancelled) setRows([]) })
    return () => { cancelled = true }
  }, [controller, balance])
  if (rows === null) return <p className="muted small mono">projecting…</p>
  if (rows.length === 0) return <p className="muted small">Projection unavailable.</p>
  return <WaterfallBars rows={rows} total={rows.reduce((a, r) => a + r.value, 0n)} />
}

/**
 * Milestone timeline from attestation state. Reads hasAttestation() for each
 * pipeline document against the cargo's attestation registry — real on-chain
 * state, in the order the documents gate the advance rate.
 */
function Milestones({ cargo, registry }: { cargo: `0x${string}`; registry: Address }) {
  const [hits, setHits] = useState<Record<string, boolean> | null>(null)
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const results = await Promise.all(
          MILESTONE_ORDER.map((doc) =>
            publicClient.readContract({ address: registry, abi: attestationAbi, functionName: 'hasAttestation', args: [cargo, doc] }),
          ),
        )
        if (!cancelled) setHits(Object.fromEntries(MILESTONE_ORDER.map((doc, i) => [doc, results[i]])))
      } catch { if (!cancelled) setHits({}) }
    })()
    return () => { cancelled = true }
  }, [cargo, registry])

  if (hits === null) return <p className="muted small mono">loading…</p>
  return (
    <div>
      <ol className="stepper">
        {MILESTONE_ORDER.map((doc, i) => {
          const hit = !!hits[doc]
          return (
            <li key={doc} className={hit ? 'done' : i === 0 || hits[MILESTONE_ORDER[i - 1]] ? 'current' : 'todo'}>
              <span className="step-dot" aria-hidden="true">{hit ? '✓' : i + 1}</span>
              <div className="step-body">
                <strong>{MILESTONE_LABELS[doc]}</strong>
                <span className="muted small">{hit ? 'attested on-chain' : 'awaiting attestation'}</span>
              </div>
            </li>
          )
        })}
      </ol>
      <p className="muted small" style={{ marginBottom: 0 }}>
        Attestations gate the advance rate: eBL or receipt caps it at 80%, an SMGS
        consignment note alone at 40%. ZK mode additionally anchors a proof-bound rate
        with a 7-day expiry.
      </p>
    </div>
  )
}
