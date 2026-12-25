import { useEffect, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import type { Address } from 'viem'
import Crumbs from '../components/Crumbs'
import { usePageMeta } from '../lib/seo'
import { download, toCsv } from '../lib/market'
import { FEES, HOURS, SPEC_ROWS } from '../content/exchange'
import { ZERO_ADDRESS, controllerAbi, fetchDeals, fmtDate, fmtUSDT, isChainConfigured, noteAbi, publicClient, shortAddr } from '../lib/chain'

type Tab = 'spec' | 'data' | 'calendar' | 'fees'
const TABS: [Tab, string, string][] = [
  ['spec', 'Contract specifications', ''],
  ['data', 'Market data', 'data'],
  ['calendar', 'Hours and calendar', 'calendar'],
  ['fees', 'Fees', 'fees'],
]
const STAGE = ['Open', 'Redemption triggered', 'Settled']

interface Row {
  controller: Address; cargo: string; created: bigint; landed: bigint; coupon: bigint; stage: number
  srSymbol: string; jrSymbol: string; srOut: bigint; jrOut: bigint; legalFinal: bigint
}

function useCargoRows(enabled: boolean) {
  const configured = isChainConfigured()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (!enabled || !configured) return
    let cancelled = false
    ;(async () => {
      try {
        const deals = await fetchDeals()
        const out = await Promise.all(deals.map(async (d): Promise<Row> => {
          const rc = <T,>(fn: string) => publicClient.readContract({ address: d.controller, abi: controllerAbi, functionName: fn as never }) as Promise<T>
          const [landed, coupon, status, sr, jr] = await Promise.all([rc<bigint>('landedCost'), rc<bigint>('couponRateBps'), rc<{ stage: number }>('redemptionStatus'), rc<Address>('seniorNote'), rc<Address>('juniorNote')])
          const note = async (n: Address) => {
            if (n === ZERO_ADDRESS) return { sym: '—', out: 0n, lf: 0n }
            const rn = <T,>(fn: string) => publicClient.readContract({ address: n, abi: noteAbi, functionName: fn as never }) as Promise<T>
            const [sym, supply, face, lf] = await Promise.all([rn<string>('symbol'), rn<bigint>('totalSupply'), rn<bigint>('faceValue'), rn<bigint>('legalFinal')])
            return { sym, out: supply * face, lf }
          }
          const [s, j] = await Promise.all([note(sr), note(jr)])
          return { controller: d.controller, cargo: d.cargo, created: d.createdAt, landed, coupon, stage: status.stage, srSymbol: s.sym, jrSymbol: j.sym, srOut: s.out, jrOut: j.out, legalFinal: s.lf || j.lf }
        }))
        if (!cancelled) setRows(out)
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message.split('\n')[0] : 'Read failed') }
    })()
    return () => { cancelled = true }
  }, [enabled, configured])
  return { configured, rows, error }
}

export default function CargoNotes() {
  const { tab: seg } = useParams()
  const tab: Tab = seg === 'data' ? 'data' : seg === 'calendar' ? 'calendar' : seg === 'fees' ? 'fees' : 'spec'
  const title = TABS.find((t) => t[0] === tab)![1]
  usePageMeta(`Cargo Note: ${title}`, 'Contract specifications, market data, hours and fees for the Cargo Note, a per-cargo senior and junior USDT note on Ethereum.')
  const chain = useCargoRows(tab === 'data' || tab === 'calendar')

  const specCsv = () => download('cargo-note-contract-specifications.csv', toCsv(SPEC_ROWS.map((r) => ({ field: r.field, value: r.value, source: r.note ?? '' }))))

  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Markets'], ['Cargo Notes', '/markets/cargo-notes'], [title]]} />
          <div className="xp-title">
            <div>
              <h1>Cargo Note</h1>
              <p className="xp-sub">Senior and junior USDT notes, one cargo per issue · Ethereum mainnet · Document CC-CS-001 v1.0</p>
            </div>
            <div className="xp-actions">
              <button className="btn sm" onClick={specCsv}>Download specifications (CSV)</button>
              <Link to="/marketplace" className="btn sm">View cargoes</Link>
            </div>
          </div>
          <nav className="xp-tabs" aria-label="Product sections">
            {TABS.map(([k, label, path]) => (
              <NavLink key={k} to={'/markets/cargo-notes' + (path ? '/' + path : '')} end className={() => (tab === k ? 'on' : '')}>{label}</NavLink>
            ))}
          </nav>
        </div>
      </section>

      <section className="xp-body">
        <div className="wrap">
          {tab === 'spec' && (
            <div className="xp-grid">
              <div>
                <h2 className="xp-h">Description</h2>
                <p className="xp-p">A Cargo Note finances one identified physical cargo. A KYB-registered issuer creates the cargo through CargoFactory, which deploys a per-cargo advance controller and a senior and a junior note and takes the issuer’s first-loss cover in the same transaction. Approved liquidity providers subscribe in USDT. Advances to the trader are limited by attestations signed by the parties that issued the cargo’s documents. On settlement the controller pays out through a fixed waterfall.</p>
                <h2 className="xp-h">Market specifications</h2>
                <table className="spec">
                  <tbody>
                    {SPEC_ROWS.map((r) => (
                      <tr key={r.field}><th scope="row">{r.field}</th><td>{r.value}{r.note && <span className="spec-src">{r.note}</span>}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <aside className="xp-side">
                <div className="xp-box">
                  <h3>Codes</h3>
                  <dl>
                    <div><dt>Network</dt><dd>Ethereum mainnet (chain ID 1)</dd></div>
                    <div><dt>Settlement asset</dt><dd>USDT</dd></div>
                    <div><dt>Decimals</dt><dd>6</dd></div>
                    <div><dt>Factory</dt><dd className="mono">{import.meta.env.VITE_FACTORY_ADDRESS ? shortAddr(import.meta.env.VITE_FACTORY_ADDRESS as string) : 'Not deployed'}</dd></div>
                  </dl>
                </div>
                <div className="xp-box">
                  <h3>Related</h3>
                  <ul>
                    <li><Link to="/rulebook">Rulebook (draft)</Link></li>
                    <li><Link to="/docs/16-attestation-schema">Attestation schema</Link></li>
                    <li><Link to="/settlement">Issuance and settlement</Link></li>
                    <li><Link to="/reserves">Proof of reserves</Link></li>
                    <li><Link to="/notices">Notices</Link></li>
                  </ul>
                </div>
                <p className="xp-fine">Specifications summarise the contracts in <a href="https://github.com/0xSoftBoi/cargocredit/tree/main/contracts/src" target="_blank" rel="noreferrer">contracts/src</a>. Where they differ, the deployed contract governs. Contracts are unaudited.</p>
              </aside>
            </div>
          )}

          {tab === 'data' && (
            <>
              <div className="xp-bar">
                <h2 className="xp-h" style={{ margin: 0 }}>Cargoes and notes outstanding</h2>
                <button className="btn sm" disabled={!chain.rows?.length} onClick={() => chain.rows && download('cargo-notes-outstanding.csv', toCsv(chain.rows.map((r) => ({ controller: r.controller, cargo: r.cargo, created: new Date(Number(r.created) * 1000).toISOString().slice(0, 10), senior: r.srSymbol, junior: r.jrSymbol, landed_cost_usdt: Number(r.landed) / 1e6, senior_outstanding_usdt: Number(r.srOut) / 1e6, junior_outstanding_usdt: Number(r.jrOut) / 1e6, coupon_bps: Number(r.coupon), legal_final: r.legalFinal ? new Date(Number(r.legalFinal) * 1000).toISOString().slice(0, 10) : '', status: STAGE[r.stage] }))))}>Download CSV</button>
              </div>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Cargo</th><th>Created</th><th>Senior</th><th>Junior</th><th className="r">Landed cost</th><th className="r">Senior outstanding</th><th className="r">Junior outstanding</th><th className="r">Coupon</th><th>Legal final</th><th>Status</th></tr></thead>
                  <tbody>
                    {chain.error ? <tr><td colSpan={10} className="dt-empty bad">Chain read failed: {chain.error}</td></tr>
                      : !chain.configured || chain.rows?.length === 0 ? <tr><td colSpan={10} className="dt-empty">No cargoes. No notes have been deployed.</td></tr>
                      : !chain.rows ? <tr><td colSpan={10} className="dt-empty">Reading Ethereum mainnet…</td></tr>
                      : chain.rows.map((r) => (
                        <tr key={r.controller}>
                          <td><Link to={`/marketplace/${r.controller}`} className="mono">{shortAddr(r.cargo)}</Link></td>
                          <td>{fmtDate(r.created)}</td><td className="mono">{r.srSymbol}</td><td className="mono">{r.jrSymbol}</td>
                          <td className="r mono">{fmtUSDT(r.landed, { decimals: 0 })}</td><td className="r mono">{fmtUSDT(r.srOut, { decimals: 0 })}</td><td className="r mono">{fmtUSDT(r.jrOut, { decimals: 0 })}</td>
                          <td className="r mono">{(Number(r.coupon) / 100).toFixed(2)}%</td><td>{fmtDate(r.legalFinal)}</td><td>{STAGE[r.stage]}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <p className="xp-fine">Source: CargoFactory.listDeals() and each controller and note, read from Ethereum mainnet in your browser. Prices are not published: no secondary venue is operating. Notes outstanding and reserves are also available as JSON at <a href="/api/reserves" target="_blank" rel="noreferrer">/api/reserves</a>.</p>
            </>
          )}

          {tab === 'calendar' && (
            <>
              <h2 className="xp-h">Operating hours</h2>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Function</th><th>Hours</th><th>Note</th></tr></thead>
                  <tbody>{HOURS.map((h) => <tr key={h.function}><td>{h.function}</td><td>{h.when}</td><td className="muted">{h.note}</td></tr>)}</tbody>
                </table>
              </div>
              <h2 className="xp-h" style={{ marginTop: 40 }}>Legal final dates</h2>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Cargo</th><th>Senior</th><th>Junior</th><th>Created</th><th>Legal final</th><th>Status</th></tr></thead>
                  <tbody>
                    {chain.error ? <tr><td colSpan={6} className="dt-empty bad">Chain read failed: {chain.error}</td></tr>
                      : !chain.configured || chain.rows?.length === 0 ? <tr><td colSpan={6} className="dt-empty">No cargoes. No notes have been deployed.</td></tr>
                      : !chain.rows ? <tr><td colSpan={6} className="dt-empty">Reading Ethereum mainnet…</td></tr>
                      : [...chain.rows].sort((a, b) => Number(a.legalFinal - b.legalFinal)).map((r) => (
                        <tr key={r.controller}><td className="mono">{shortAddr(r.cargo)}</td><td className="mono">{r.srSymbol}</td><td className="mono">{r.jrSymbol}</td><td>{fmtDate(r.created)}</td><td>{fmtDate(r.legalFinal)}</td><td>{STAGE[r.stage]}</td></tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <p className="xp-fine">Settlement in practice follows the letter of credit: documents are presented and paid on the issuing bank’s business days, and public holidays at the issuing and confirming banks move the date proceeds reach the controller.</p>
            </>
          )}

          {tab === 'fees' && (
            <>
              <h2 className="xp-h">Fee schedule</h2>
              <p className="xp-p">Document CC-FS-001 v1.0. <b>Coded</b> charges are enforced by the contracts. <b>Indicative</b> charges are proposed for the secondary venue and are not adopted.</p>
              <div className="dtable-wrap">
                <table className="dtable">
                  <thead><tr><th>Item</th><th>Payer</th><th>Amount</th><th>Basis</th><th>Status</th></tr></thead>
                  <tbody>{FEES.map((f) => <tr key={f.item}><td>{f.item}</td><td>{f.payer}</td><td className="mono">{f.amount}</td><td className="muted">{f.basis}</td><td><span className={'tag ' + f.status.toLowerCase()}>{f.status}</span></td></tr>)}</tbody>
                </table>
              </div>
              <p className="xp-fine">Network gas is paid at cost by whoever sends the transaction. Issuers bear their own attestation, legal and inspection costs.</p>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
