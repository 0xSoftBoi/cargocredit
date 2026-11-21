import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Address } from 'viem'
import Faq from '../components/Faq'
import Disclaimer from '../components/Disclaimer'
import PageHero from '../components/PageHero'
import { PlateTerminal } from '../graphics/engraved/vignettes'
import { usePageMeta } from '../lib/seo'
import { download } from '../lib/market'
import {
  FACTORY_ADDRESS, controllerAbi, fetchDeals, fmtUSDT, isChainConfigured, noteAbi, publicClient, shortAddr, usdtAbi, ZERO_ADDRESS,
} from '../lib/chain'

const lienAbi = [
  { type: 'function', name: 'lienRegistry', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'lienHolder', stateMutability: 'view', inputs: [{ type: 'bytes32' }], outputs: [{ type: 'address' }] },
] as const

interface Row {
  controller: Address
  cargo: `0x${string}`
  held: bigint
  drawn: bigint
  cover: bigint
  outstanding: bigint
  settled: boolean
  lienLive: boolean
}

/**
 * Proof of reserves, read live from the chain: for every cargo, the USDT its controller holds and has advanced, the
 * first-loss cover, the face value of notes outstanding, and whether its lien is live and held by that controller.
 * Nothing on this page is a reported figure; every number is a contract read made by your browser.
 */
export default function Reserves() {
  const configured = isChainConfigured()
  usePageMeta('Proof of reserves', 'Live on-chain reconciliation of every cargo note: USDT held, advanced, first-loss cover, notes outstanding and lien status, plus a public JSON feed.')
  const [feed, setFeed] = useState<string | null>(null)
  useEffect(() => { fetch('/api/reserves').then((r) => r.ok ? r.text() : Promise.reject(r.status)).then((t) => setFeed(JSON.stringify(JSON.parse(t), null, 2))).catch(() => setFeed(null)) }, [])
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [block, setBlock] = useState<bigint | null>(null)

  useEffect(() => {
    if (!configured) return
    let cancelled = false
    ;(async () => {
      try {
        const [deals, bn] = await Promise.all([fetchDeals(), publicClient.getBlockNumber()])
        const out = await Promise.all(deals.map(async (d): Promise<Row> => {
          const c = d.controller
          const read = <T,>(functionName: string) => publicClient.readContract({ address: c, abi: controllerAbi, functionName: functionName as never }) as Promise<T>
          const [usdt, sr, jr, drawn, cover, settled, reg] = await Promise.all([
            read<Address>('usdt'), read<Address>('seniorNote'), read<Address>('juniorNote'), read<bigint>('drawn'), read<bigint>('firstLossCover'), read<boolean>('settled'),
            publicClient.readContract({ address: c, abi: lienAbi, functionName: 'lienRegistry' }),
          ])
          const supply = async (n: Address) => {
            if (n === ZERO_ADDRESS) return 0n
            const [s, f] = await Promise.all([
              publicClient.readContract({ address: n, abi: noteAbi, functionName: 'totalSupply' }),
              publicClient.readContract({ address: n, abi: noteAbi, functionName: 'faceValue' }),
            ])
            return s * f
          }
          const [held, srOut, jrOut, holder] = await Promise.all([
            publicClient.readContract({ address: usdt, abi: usdtAbi, functionName: 'balanceOf', args: [c] }),
            supply(sr), supply(jr),
            publicClient.readContract({ address: reg, abi: lienAbi, functionName: 'lienHolder', args: [d.cargo] }),
          ])
          return { controller: c, cargo: d.cargo, held, drawn, cover, outstanding: srOut + jrOut, settled, lienLive: holder.toLowerCase() === c.toLowerCase() }
        }))
        if (!cancelled) { setRows(out); setBlock(bn) }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message.split('\n')[0] : 'Read failed.')
      }
    })()
    return () => { cancelled = true }
  }, [configured])

  const tot = (rows ?? []).reduce((a, r) => ({ held: a.held + r.held, drawn: a.drawn + r.drawn, cover: a.cover + r.cover, out: a.out + r.outstanding }), { held: 0n, drawn: 0n, cover: 0n, out: 0n })
  const ratio = tot.out ? Number(((tot.held + tot.drawn) * 10000n) / tot.out) / 100 : null

  return (
    <main className="pg">
      <PageHero
        kicker={<><Link to="/about">About</Link> · Proof of reserves</>}
        title="Every note, reconciled against its cargo, on-chain."
        lede="Each note set is backed by one cargo, one live lien and the USDT in its own controller. This page reads all three from Ethereum in your browser, the same figures are published as a public JSON feed, and monthly third-party attestations will sit beside them."
        actions={<><a href="#feed" className="btn">Public feed</a><Link to="/reports" className="btn ghost">Auditor reports</Link></>}
        art={<PlateTerminal />} />

      <section className="section tight">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Live reconciliation</h2><span className="sec-count">{block ? `Ethereum mainnet · block ${block.toLocaleString()}` : configured ? 'reading mainnet…' : 'No factory configured'}</span></div>
          <div className="box-row reserves-tot">
            <div className="box"><div className="box-k">USDT held in controllers</div><div className="box-v num-l">{rows ? fmtUSDT(tot.held, { decimals: 0 }) : '—'}</div></div>
            <div className="box"><div className="box-k">Advanced against attested cargo</div><div className="box-v num-l">{rows ? fmtUSDT(tot.drawn, { decimals: 0 }) : '—'}</div></div>
            <div className="box"><div className="box-k">First-loss cover posted</div><div className="box-v num-l">{rows ? fmtUSDT(tot.cover, { decimals: 0 }) : '—'}</div></div>
            <div className="box"><div className="box-k">Notes outstanding (face)</div><div className="box-v num-l">{rows ? fmtUSDT(tot.out, { decimals: 0 }) : '—'}</div></div>
            <div className="box"><div className="box-k">Coverage</div><div className="box-v num-l">{ratio === null ? '—' : `${ratio.toFixed(2)}%`}</div></div>
          </div>

          {!configured || rows?.length === 0 ? (
            <div className="card" style={{ marginTop: 18, textAlign: 'center', padding: 'clamp(28px,5vw,56px)' }}>
              <div className="eyebrow" style={{ justifyContent: 'center' }}>Nothing to reconcile yet</div>
              <p className="muted" style={{ margin: '12px auto 0', maxWidth: '60ch' }}>
                No cargo notes have been deployed{FACTORY_ADDRESS ? '' : ', and no CargoFactory address is configured for this build'}. When the first issuer deploys,
                each cargo appears here with its controller balance, advances, cover, notes outstanding and lien status, read directly from the contracts.
              </p>
            </div>
          ) : error ? (
            <div className="card" style={{ marginTop: 18 }}><div className="eyebrow bad">Couldn't read the chain</div><p className="muted small mono">{error}</p></div>
          ) : rows === null ? (
            <p className="muted mono small" style={{ marginTop: 18 }}>reading controllers…</p>
          ) : (
            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table className="table stack">
                <thead><tr><th>Cargo</th><th>Held</th><th>Advanced</th><th>Cover</th><th>Outstanding</th><th>Coverage</th><th>Lien</th><th>State</th></tr></thead>
                <tbody>{rows.map((r) => {
                  const cov = r.outstanding ? Number(((r.held + r.drawn) * 10000n) / r.outstanding) / 100 : null
                  return (
                    <tr key={r.controller}>
                      <td><Link to={`/marketplace/${r.controller}`} className="mono">{shortAddr(r.cargo)}</Link><br /><span className="muted small mono">{shortAddr(r.controller)}</span></td>
                      <td data-label="Held" className="mono">{fmtUSDT(r.held, { decimals: 0 })}</td>
                      <td data-label="Advanced" className="mono">{fmtUSDT(r.drawn, { decimals: 0 })}</td>
                      <td data-label="Cover" className="mono">{fmtUSDT(r.cover, { decimals: 0 })}</td>
                      <td data-label="Outstanding" className="mono">{fmtUSDT(r.outstanding, { decimals: 0 })}</td>
                      <td data-label="Coverage" className="mono">{cov === null ? '—' : cov.toFixed(1) + '%'}</td>
                      <td data-label="Lien" className={r.lienLive ? 'ok' : 'amber'}>{r.lienLive ? 'Live · held by controller' : r.settled ? 'Released' : 'Not held'}</td>
                      <td data-label="State">{r.settled ? 'Settled' : 'Active'}</td>
                    </tr>
                  )
                })}</tbody>
              </table>
            </div>
          )}
          <p className="small muted" style={{ marginTop: 12 }}>Coverage is (USDT held + USDT advanced) ÷ face value outstanding. Advanced USDT is backed by the attested cargo, not by cash; its value depends on the cargo and the letter of credit.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">How backing is verified</h2></div>
          <div className="blocks">
            <div className="block"><span className="block-n">01</span><h3>On-chain, continuously</h3><p>The controller’s USDT balance, its advances, the cover and the notes’ supply are public contract state. Anyone can read them at any block; this page does it in your browser.</p></div>
            <div className="block"><span className="block-n">02</span><h3>One cargo, one lien</h3><p>Each cargo’s salted commitment is registered in LienRegistry and held by its own controller until settlement. A second lien on the same commitment reverts, so the same cargo cannot back two note sets.</p></div>
            <div className="block"><span className="block-n">03</span><h3>Signed by those who hold the goods</h3><p>The cargo itself is evidenced by attestations from the terminal holding it, the carrier moving it, the inspector who assayed it and the bank that issued the letter of credit, each from a registered key.</p></div>
            <div className="block"><span className="block-n">04</span><h3>Monthly attestation <span className="chop sm void">Coming soon</span></h3><p>An independent accountant will compare the off-chain evidence (warehouse receipts, eBLs, LCs) with the on-chain positions each month and publish the report here. No auditor has been engaged yet.</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="feed">
        <div className="wrap feed">
          <div>
            <div className="sec-head"><h2 className="sec-label">Public feed</h2></div>
            <h3 className="pg-statement">The same reconciliation, as one JSON document.</h3>
            <p className="muted">For risk systems, fund administrators and oracles. Readable from any origin, refreshed at most once a minute, every amount in USDT. Schema and fields are in the <Link to="/docs/25-api-and-connectivity" style={{ textDecoration: 'underline' }}>connectivity reference</Link>.</p>
            <pre className="code" style={{ marginTop: 18 }}>{`curl -s https://<host>/api/reserves | jq .totals`}</pre>
            <div className="btn-row" style={{ marginTop: 16 }}>
              <a className="btn sm" href="/api/reserves" target="_blank" rel="noreferrer">Open the feed</a>
              <button className="btn sm" disabled={!feed} onClick={() => feed && download(`cargocredit-reserves-${new Date().toISOString().slice(0, 10)}.json`, feed, 'application/json')}>Download snapshot</button>
            </div>
          </div>
          <pre className="code" aria-label="Current feed response">{feed ?? '// feed unavailable from this host (the static preview has no API)'}</pre>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <div>
            <div className="sec-head"><h2 className="sec-label">Verify it yourself</h2></div>
            <h3 className="pg-statement">Don’t trust this page. Ask the chain.</h3>
            <p className="muted">With Foundry’s <span className="mono">cast</span> and any mainnet RPC, the same reads take four commands per cargo.</p>
          </div>
          <pre className="code">{`# every cargo the factory has created
cast call $FACTORY "listDeals(uint256,uint256)" 0 100

# USDT held by one cargo's controller
cast call $USDT "balanceOf(address)(uint256)" $CONTROLLER

# face value outstanding (senior; repeat for junior)
cast call $(cast call $CONTROLLER "seniorNote()(address)") \\
  "totalSupply()(uint256)"

# is the lien live and held by this controller?
cast call $(cast call $CONTROLLER "lienRegistry()(address)") \\
  "lienHolder(bytes32)(address)" $(cast call $CONTROLLER "cargo()(bytes32)")`}</pre>
        </div>
      </section>

      <Faq items={[
        { q: 'How is the backing verified?', a: 'On-chain, at every block: each controller’s USDT balance, its advances, the issuer’s cover and the notes’ supply are public state, and this page reads them directly. Off-chain evidence of the cargo is attested by the parties holding it, and a monthly independent attestation is planned.' },
        { q: 'Who audits the reserves?', a: 'Nobody yet. No accounting firm has been engaged and the smart contracts are unaudited. The monthly attestation and a contract audit are on the plan, and the reports will be published on the auditor reports page when they exist.' },
        { q: 'Where can I see the reports?', a: 'On the auditor reports page. The first reports have not been produced; the page says so and will list each report with its date and scope once they are.' },
        { q: 'What is proof of reserves here?', a: 'A check, anyone can run, that the USDT in each cargo’s controller plus what it has advanced against attested cargo matches the face value of notes outstanding, and that each cargo’s lien is live and held by its own controller.' },
        { q: 'Where is the cash held?', a: 'In each cargo’s own AdvanceController contract on Ethereum, not with the operator and not pooled across cargoes. It leaves only as an advance to the trader within the attested limit, or through the coded waterfall at settlement.' },
      ]} action={<Link to="/reports" className="sec-act">Auditor reports</Link>} />

      <section className="section tight"><div className="wrap"><Disclaimer /></div></section>
    </main>
  )
}
