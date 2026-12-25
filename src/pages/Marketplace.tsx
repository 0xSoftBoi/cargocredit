import { usePageMeta } from '../lib/seo'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Address } from 'viem'
import Reveal from '../components/Reveal'
import {
  controllerAbi,
  fetchDeals,
  fmtDate,
  fmtUSDT,
  isChainConfigured,
  publicClient,
  shortAddr,
  type CargoDeal,
} from '../lib/chain'

type DealCard = CargoDeal & {
  landedCost: bigint
  firstLossCover: bigint
  couponRateBps: bigint
  stage: number
  issuer: Address
}

const STAGE_LABEL = ['Active', 'Redemption triggered', 'Settled']

/**
 * Open marketplace: every cargo deal created through CargoFactory.
 * Reads listDeals() on-chain. No cargo notes have been deployed yet, so
 * the marketplace reads empty — honestly.
 */
export default function Marketplace() {
  usePageMeta('Marketplace', 'Every cargo note issued through CargoFactory, read live from Ethereum mainnet.')
  const [deals, setDeals] = useState<DealCard[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Pure env read — safe during render; the effect below stays free of
  // synchronous setState.
  const chainConfigured = isChainConfigured()

  useEffect(() => {
    if (!chainConfigured) return
    let cancelled = false
    ;(async () => {
      try {
        const list = await fetchDeals()
        const cards: DealCard[] = await Promise.all(list.map(async (d) => {
          const [landedCost, firstLossCover, couponRateBps, status] = await Promise.all([
            publicClient.readContract({ address: d.controller, abi: controllerAbi, functionName: 'landedCost' }),
            publicClient.readContract({ address: d.controller, abi: controllerAbi, functionName: 'firstLossCover' }),
            publicClient.readContract({ address: d.controller, abi: controllerAbi, functionName: 'couponRateBps' }),
            publicClient.readContract({ address: d.controller, abi: controllerAbi, functionName: 'redemptionStatus' }),
          ])
          return { ...d, landedCost, firstLossCover, couponRateBps, stage: (status as { stage: number }).stage, issuer: d.issuer }
        }))
        if (!cancelled) setDeals(cards)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message.split('\n')[0] : 'Failed to load deals.')
      }
    })()
    return () => { cancelled = true }
  }, [chainConfigured])

  return (
    <main>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="kicker">Open marketplace</p>
            <h1>Cargo notes</h1>
            <p className="lede">
              Every cargo note issued on CargoCredit, from every approved issuer.
              Browse live deals, check the attestations, and subscribe in USDT —
              if you're a registered LP.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {!chainConfigured || deals?.length === 0 ? (
            <Reveal>
              <div className="card" style={{ textAlign: 'center', padding: 'clamp(32px, 6vw, 72px)' }}>
                <div className="eyebrow" style={{ justifyContent: 'center' }}>No cargo notes deployed yet</div>
                <h2 className="h2" style={{ margin: '16px auto 0', maxWidth: '26ch' }}>The marketplace opens when the first issuer deploys.</h2>
                <p className="muted" style={{ margin: '14px auto 0', maxWidth: '56ch' }}>
                  Production reads <span className="mono">CargoFactory.listDeals()</span> on-chain. Until a KYB-verified
                  issuer deploys a per-cargo AdvanceController and its notes, there is nothing to browse and
                  nothing to subscribe to — and we will not pretend otherwise.
                </p>
                <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
                  <Link className="btn primary" to="/waitlist">Join the issuer waitlist</Link>
                  <Link className="btn" to="/waitlist/lp">Join the LP waitlist</Link>
                </div>
              </div>
            </Reveal>
          ) : deals === null && !error ? (
            <p className="muted mono small">reading deals from mainnet…</p>
          ) : error ? (
            <Reveal>
              <div className="card">
                <div className="eyebrow bad">Couldn't load deals</div>
                <p className="muted small mono" style={{ marginBottom: 0 }}>{error}</p>
              </div>
            </Reveal>
          ) : (
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
              {deals!.map((d) => (
                <Reveal key={d.controller}>
                  <div className="card">
                    <span className="idx mono">{shortAddr(d.controller)}</span>
                    <div className="eyebrow" style={{ marginBottom: 8 }}>{STAGE_LABEL[d.stage]}</div>
                    <h3 style={{ marginBottom: 4 }}>Cargo {shortAddr(d.cargo)}</h3>
                    <p className="muted small">Issuer <span className="mono">{shortAddr(d.issuer)}</span> · created {fmtDate(d.createdAt)}</p>
                    <table className="kv"><tbody>
                      <tr><td>Facility</td><td className="mono" style={{ textAlign: 'right' }}>{fmtUSDT(d.landedCost)}</td></tr>
                      <tr><td>First-loss cover</td><td className="mono" style={{ textAlign: 'right' }}>{fmtUSDT(d.firstLossCover)}</td></tr>
                      <tr><td>Senior coupon</td><td className="mono" style={{ textAlign: 'right' }}>{(Number(d.couponRateBps) / 100).toFixed(2)}% p.a.</td></tr>
                    </tbody></table>
                    <div className="btn-row" style={{ marginTop: 12 }}>
                      <Link className="btn sm" to={`/marketplace/${d.controller}`}>View cargo →</Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          <Reveal>
            <div className="cta-row">
              <div className="card">
                <h3>Energy company?</h3>
                <p className="muted">Issue your own cargo notes. Institutions only, KYB required.</p>
                <p><Link className="btn" to="/waitlist">Join the issuer waitlist</Link></p>
              </div>
              <div className="card">
                <h3>Capital to deploy?</h3>
                <p className="muted">Subscribe to cargo notes in USDT. Accredited investors and institutions; $200k / $1M minimums. Unregistered, restricted securities — risk of loss.</p>
                <p><Link className="btn" to="/waitlist/lp">Join the LP waitlist</Link></p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
