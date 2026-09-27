import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import StablecoinFlow from '../graphics/StablecoinFlow'
import { ArtFlow } from '../graphics/art'
import InvestorGate from '../components/InvestorGate'
import { ADDR, RPC, connectWallet, fmt, fmtM, readStats, type Stats, type Wallet } from '../lib/chain'
import { BASE, BENCHMARK, MARKET, TERMS, deal, defaultNote, type DealInputs } from '../lib/note'
import { DEAL } from '../deals'
import SupplyHistory from '../viz/charts/SupplyHistory'
import CoverageSensitivity from '../viz/charts/CoverageSensitivity'
import Diagram from '../components/Diagram'

export default function Stablecoins() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [werr, setWerr] = useState<string | null>(null)

  const load = async () => {
    setLoading(true); setErr(null)
    try { setStats(await readStats()) } catch (e) { setErr((e as Error).message) } finally { setLoading(false) }
  }
  // First read: state starts as loading, so only the async results touch state here.
  useEffect(() => { readStats().then(setStats, (e: Error) => setErr(e.message)).finally(() => setLoading(false)) }, [])

  const connect = async () => {
    setWerr(null)
    try { setWallet(await connectWallet()) } catch (e) { setWerr((e as Error).message) }
  }
  const m = deal(BASE)

  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="glow" style={{ width: 520, height: 380, background: '#26a17b', top: -180, right: -80, opacity: 0.18 }} />
        <div className="wrap split" style={{ position: 'relative' }}>
          <div>
            <div className="eyebrow coin">Cargo notes in dollars</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>Issued in dollars. Subscribed in <em style={{ color: 'var(--coin)' }}>USDT or USDC.</em></h1>
            <p className="lede" style={{ marginTop: 22 }}>
              The LC pays in dollars, the loan is in dollars, and so is the note. Holders subscribe in USDT or USDC and are repaid in the coin they subscribed in. No currency leg, no forward to book. The first note is US${fmt(m.total)} against a US${fmt(DEAL.contractUsd)} cargo of biofuel feedstock for a Hong Kong trader, priced as a spread over SOFR. Holders are KYC-verified wallets; the note is ERC-3643 with transfers restricted to verified holders.
            </p>
            <div className="btn-row" style={{ marginTop: 26 }}>
              <a href="#calculator" className="btn coin">Note calculator</a>
              <a href="#live" className="btn">Live mainnet reads</a>
            </div>
          </div>
          <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)' }}><ArtFlow /></div>
        </div>
      </section>

      {/* LIVE */}
      <section className="section tight" id="live">
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <div className="eyebrow coin">Live from Ethereum mainnet</div>
              <h2 className="h2">Read directly from the token contracts. No indexer, no API key.</h2>
            </div>
            <div className="btn-row">
              <button className="btn sm" onClick={load} disabled={loading}>{loading ? 'Reading…' : 'Refresh'}</button>
              {!wallet ? <button className="btn sm coin" onClick={connect}>Connect wallet</button> : <span className="pill coin"><span className="dot" />{wallet.address.slice(0, 6)}…{wallet.address.slice(-4)} · chain {wallet.chainId} · {fmt(wallet.usdt, 2)} USDT · {fmt(wallet.usdc, 2)} USDC</span>}
            </div>
          </div>
          {werr && <p className="small" style={{ color: 'var(--amber)', marginTop: 10 }}>{werr}</p>}
          {err && <p className="small" style={{ color: 'var(--bad)', marginTop: 10 }}>RPC read failed: {err}. The public endpoint may be rate-limiting; press refresh.</p>}
          <div className="grid cols-4 stats-m" style={{ marginTop: 26 }}>
            {[
              ['USDT on Ethereum', stats ? fmtM(stats.usdt) : '—', 'TetherToken.totalSupply()'],
              ['USDC on Ethereum', stats ? fmtM(stats.usdc) : '—', 'FiatTokenV2.totalSupply()'],
              ['First note vs USDC', stats ? `${((m.total / stats.usdc) * 1e6).toFixed(1)} ppm` : '—', `US$${fmt(m.total)} / USDC supply`],
              ['Block', stats ? stats.block.toString() : '—', `${RPC.replace('https://', '')} · ${stats ? new Date(stats.fetchedAt).toLocaleTimeString() : '—'}`],
            ].map(([k, v, s]) => (
              <div key={k} className="card">
                <div className="small muted">{k}</div>
                <div className="stat-val" style={{ fontFamily: 'var(--serif)', fontSize: 34, lineHeight: 1.1, margin: '6px 0 8px', color: stats ? 'var(--ink)' : 'var(--faint)', overflowWrap: 'anywhere' }}>{v}</div>
                <div className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{s}</div>
              </div>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>
            Contracts: USDT <span className="mono">{ADDR.USDT}</span> · USDC <span className="mono">{ADDR.USDC}</span>. Across all chains, USDT is about US${fmtM(MARKET.usdt.value)} and USDC about US${fmtM(MARKET.usdc.value)} ({MARKET.usdt.source}, {MARKET.usdt.asOf}); Ethereum <span className="mono">totalSupply()</span> includes tokens the issuer has minted but not yet put into circulation. Wallet connection uses the injected EIP-1193 provider only; nothing is signed or sent.
          </p>
        </div>
      </section>

      {/* HISTORY */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow coin">Twelve months on mainnet</div>
            <h2 className="h2">The dollars we subscribe in, read at twelve block heights.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>USDT and USDC supply on Ethereum, read from the token contracts at 30-day intervals through a public archive endpoint. A series of US$2–3m is parts per million of either coin, so how big the note can be comes down to how many investors want it, not how much stablecoin exists.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><SupplyHistory /></div></Reveal>
        </div>
      </section>

      {/* FLOW */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow coin">Money flow</div>
            <h2 className="h2">USDT or USDC in from noteholders. Dollars out to the trader. Dollars in from Korea. The same coin back at maturity.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 32, padding: 'clamp(10px, 2vw, 24px)' }}><Diagram min={760}><StablecoinFlow /></Diagram></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 24 }}>
            <Reveal delay={1}><div className="card"><h3>1 · Subscribe</h3><p>Professional, accredited and institutional investors subscribe at par after KYC: offshore under Reg S, SFA s.274/275 or s.272B (SG) or the professional-investor exemption (HK), in USDT or USDC; US accredited investors under Reg D 506(c), in USDC only. The issuer never touches a key shard: custody sits with a licensed platform.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>2 · Lend</h3><p>The SPV redeems the stablecoin for dollars through a licensed off-ramp and advances up to 80% of the LC value to the trader against the attested cargo. The advance depends only on which registered attestors have signed and where the cargo is.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><h3>3 · Repay</h3><p>The Korean offtaker's LC pays the SPV in dollars on delivery. At redemption the SPV mints or buys the coin each holder subscribed in and pays principal and coupon through the waterfall. Loss and delay data are published on-chain at close.</p></div></Reveal>
          </div>
        </div>
      </section>

      <InvestorGate compact><Calculator benchmark={BENCHMARK} /></InvestorGate>

      {/* WHY + OPEN QUESTIONS */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow coin">Why dollars, why these two coins</div>
            <h2 className="h2">The currency the trade is already in, on the deepest stablecoin rails.</h2>
            <dl className="kv" style={{ marginTop: 22 }}>
              <dt>Unit of account</dt><dd>Commodity trade is invoiced and paid in dollars: the LC, the loan and the note are all USD. Taking the franc out removed the forward, the basis cost and the FX line in the risk register.</dd>
              <dt>Depth</dt><dd>USDT and USDC together are about US${fmtM(MARKET.usdt.value + MARKET.usdc.value)} across chains. How big a series can be depends on investor demand, not on the size of a stablecoin.</dd>
              <dt>USDT</dt><dd>The dollar that offshore and Asian trade desks already hold. Accepted from non-US investors only: it is not a GENIUS Act permitted payment stablecoin in the US and is not authorised under MiCA in the EU.</dd>
              <dt>USDC</dt><dd>Accepted from every eligible investor, including US accredited investors under Reg D 506(c). It is the coin the junior tranche is funded in.</dd>
              <dt>Benchmark</dt><dd>SOFR, published daily by the New York Fed. The senior coupon is SOFR plus a fixed spread, fixed at close, and accrues ACT/360, the same convention as the loan.</dd>
              <dt>Chain</dt><dd>The note lives on Ethereum mainnet, where both coins have their deepest issuer-native supply. Holders on other chains bridge through the issuer's own path (Circle CCTP, Tether's native issuance), not third-party wrappers.</dd>
            </dl>
          </Reveal>
          <Reveal delay={1}>
            <div className="card ink pad-lg" style={{ borderColor: 'rgba(38,161,123,0.4)' }}>
              <div className="eyebrow coin" style={{ marginBottom: 10 }}>Open questions, stated plainly</div>
              <ol style={{ paddingLeft: 20, color: 'var(--muted)', fontSize: 15, display: 'grid', gap: 12, margin: 0 }}>
                <li><b style={{ color: 'var(--ink)' }}>Issuer freeze risk.</b> Tether and Circle can both freeze addresses. The SPV's wallets are screened, whitelisted with both issuers where possible, and hold stablecoin only between subscription and off-ramp, and between LC receipt and redemption.</li>
                <li><b style={{ color: 'var(--ink)' }}>Depeg between subscription and redemption.</b> The note is a dollar claim, not a claim on a coin. If a coin trades below par at redemption the holder can elect the other coin or a bank wire, and the note states this.</li>
                <li><b style={{ color: 'var(--ink)' }}>Ramps.</b> Converting USDT and USDC to bank dollars needs a licensed on/off-ramp for the Singapore SPV. We do not promise stablecoin-in, stablecoin-out on the borrower side: the trader and the offtaker only ever see bank dollars.</li>
                <li><b style={{ color: 'var(--ink)' }}>Regulation moves.</b> US stablecoin rules under the GENIUS Act are still being written, and Hong Kong has licensed only HKD issuers so far. The note documents let the issuer stop accepting a coin at the next series without touching notes already issued.</li>
              </ol>
              <div className="btn-row" style={{ marginTop: 16 }}>
                <Link to="/investors" className="btn sm">First issuance terms</Link>
                <Link to="/docs/06-raise-structure" className="btn sm ghost">Raise structure</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}

function Calculator({ benchmark }: { benchmark: number }) {
  const [i, setI] = useState<DealInputs>(BASE)
  const set = <K extends keyof DealInputs>(k: K) => (v: DealInputs[K]) => setI((s) => ({ ...s, [k]: v }))
  const m = useMemo(() => deal(i, benchmark), [i, benchmark])

  const ok = m.seniorCover >= 1
  const usd = (v: number) => `US$${fmt(v)}`
  const pct = (v: number, d = 1) => `${v.toFixed(d)}%`
  const range = (label: string, k: keyof DealInputs, min: number, max: number, step: number, show: string) => (
    <label className="field">{label} · {show}<input type="range" min={min} max={max} step={step} value={i[k] as number} onChange={(e) => setI((s) => ({ ...s, [k]: +e.target.value }))} /></label>
  )
  return (
    <section className="section" id="calculator" style={{ background: 'linear-gradient(180deg, transparent, rgba(38,161,123,0.05), transparent)' }}>
      <div className="wrap">
        <Reveal><div className="eyebrow coin">Cargo note calculator</div>
          <h2 className="h2">One cargo, priced the way a trade-finance desk prices it.</h2>
          <p className="muted" style={{ marginTop: 12, maxWidth: '68ch' }}>Illustrative, not a quote and not a forecast; a note can lose all of its value. The loan funds the purchase and is repaid from the LC; interest runs on what is drawn, for the days it is out, ACT/360; the note redeems when the LC pays, with a legal final at day 90. Everything is in dollars, so there is no currency leg. The benchmark is SOFR, {MARKET.sofr.value}% on {MARKET.sofr.asOf} (New York Fed). <Link to="/docs/19-deal-structure" style={{ textDecoration: 'underline' }}>How the structure works</Link> · <Link to="/docs/21-market-data" style={{ textDecoration: 'underline' }}>the market data</Link>.</p></Reveal>
        <div className="sim-grid" style={{ marginTop: 30 }}>
          <div className="card" style={{ display: 'grid', gap: 14 }}>
            <div className="eyebrow muted" style={{ margin: 0 }}>The trade</div>
            <label className="field">Sale contract value under the LC (USD) · try 100,000 then 2,000,000<input type="number" step={10000} value={i.cargoUsd} onChange={(e) => { const v = +e.target.value || 0; setI((s) => ({ ...s, cargoUsd: v, noteUsd: v === BASE.cargoUsd ? BASE.noteUsd : defaultNote(v, s.advanceCap) })) }} /></label>
            <label className="field">Note size (USD) · fixed at issue; subscribed in USDT or USDC<input type="number" step={1000} value={i.noteUsd} onChange={(e) => set('noteUsd')(+e.target.value || 0)} /></label>
            {range('Sale price under the LC, CFR Busan', 'salePerT', 600, 1600, 10, `US$${fmt(i.salePerT)}/t · ${fmt(m.tonnes)} t in ${m.units} ISO tanks · ${m.vsMarker >= 0 ? '+' : ''}${pct(m.vsMarker, 0)} vs ${DEAL.marker.commodity} US$${fmt(DEAL.marker.value)}/t (${DEAL.marker.asOf})`)}
            {range('Landed cost to Busan, renderer + rail + tank handling + ocean', 'landedPerT', 500, 1400, 5, `US$${fmt(i.landedPerT)}/t · trader margin ${pct(m.grossMarginPct)}${m.marginOk ? '' : ' · below the ' + TERMS.minMarginPct + '% gate'}`)}
            {range('Day the LC pays', 'lcDay', 26, 110, 1, `day ${i.lcDay} · note redeems day ${m.redeemDay}${m.extended ? ' · extension' : ''}`)}
            <div className="eyebrow muted" style={{ margin: '6px 0 0' }}>The facility</div>
            {range('Advance cap, bonded or at sea', 'advanceCap', 50, 80, 5, `${i.advanceCap}% of contract value · LTV ${pct(m.ltv * 100, 0)}`)}
            {range('Borrower rate, ACT/360', 'rate', 8, 20, 0.5, `${i.rate}% p.a.`)}
            {range('Arrangement fee, once per cargo', 'feePct', 0, 1.5, 0.25, pct(i.feePct, 2))}
            {range('Minimum interest period per drawing', 'minDays', 0, 45, 15, `${i.minDays} days`)}
            <label className="field">Transaction costs (US${fmt(m.costsUsd)}) borne by<select className="signer" value={i.costsBorneBy} onChange={(e) => set('costsBorneBy')(e.target.value as DealInputs['costsBorneBy'])}><option value="issuer">the issuer (CN-001)</option><option value="borrower">the borrower (series one on)</option></select></label>
            <div className="eyebrow muted" style={{ margin: '6px 0 0' }}>The note</div>
            {range('Junior first-loss', 'juniorPct', 10, 40, 1, `${i.juniorPct}% of the note`)}
            {range('Senior spread over SOFR', 'spread', 3, 12, 0.25, `${pct(i.spread, 2)} · coupon ${pct(m.coupon, 2)}`)}
            <div className="eyebrow muted" style={{ margin: '6px 0 0' }}>What goes wrong</div>
            {range('Shortfall on LC collections', 'loss', 0, 40, 0.5, `${pct(i.loss)} of contract value · junior absorbs up to ${pct(m.lossBreakeven)}`)}
          </div>
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <div className="grid cols-2 stats-m">
              {[
                ['Note size', usd(m.total), `${fmtM(m.senior)} senior + ${fmtM(m.junior)} junior · in USDT or USDC`],
                ['Facility and LTV', `${usd(m.loan)} · ${pct(m.ltv * 100, 0)}`, `${m.draws.map((d) => `${usd(d.amount)} day ${d.day}`).join(' + ')} · ${m.loanDays} days out${m.unlent > 0.5 ? ` · ${usd(m.unlent)} unlent, returned` : ''}`],
                ['Collateral coverage', `${m.collateralCover.toFixed(2)}×`, `LC ${usd(i.cargoUsd)} over ${usd(m.repayDue)} owed · trader equity ${pct(m.traderEquityPct * 100, 0)} of landed cost`],
                ['All-in cost to the borrower', usd(m.allIn), `interest ${usd(m.interest)} + fee ${usd(m.fee)}${m.borrowerCosts ? ` + costs ${usd(m.borrowerCosts)}` : ''} · ${pct(m.allInPa)} p.a. equivalent`],
                ['Trader keeps', usd(m.borrowerRemainder), `after repaying the SPV · net ${usd(m.traderNet)} (${pct(m.traderNetPct)}) on ${usd(m.traderEquity)} of own cash`],
                ['Senior due at redemption', usd(m.seniorDue), `${pct(m.coupon, 2)} p.a. × ${m.redeemDay}/360 · coupon ${usd(m.seniorInterest)}`],
                ['Received by the note', usd(m.cashIn), `${usd(m.usdToNote)} from the LC${m.unlent > 0.5 ? ` + ${usd(m.unlent)} unlent` : ''}${m.expensesPaid ? ` · less ${usd(m.expensesPaid)} costs` : ''}`],
                ['Junior gets back', usd(m.juniorBack), `${m.juniorReturn >= 0 ? '+' : ''}${pct(m.juniorReturn)} on ${usd(m.junior)}${m.juniorReturn > 0 ? ` · ${pct(m.juniorReturnPa, 0)} p.a.` : ''}${m.managerCarry > 0 ? ` · carry ${usd(m.managerCarry)}` : ''}`],
              ].map(([k, v, s]) => (
                <div key={k} className="card"><div className="small muted">{k}</div><div className="stat-val" style={{ fontFamily: 'var(--serif)', fontSize: 28, lineHeight: 1.1, margin: '6px 0 4px', overflowWrap: 'anywhere' }}>{v}</div><div className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{s}</div></div>
              ))}
            </div>
            <div className="card ink" style={{ borderColor: ok ? 'rgba(61,220,151,0.4)' : 'rgba(255,92,92,0.5)' }}>
              <div className="eyebrow" style={{ color: ok ? 'var(--ok)' : 'var(--bad)', marginBottom: 8 }}>{ok ? 'Senior paid in full' : 'Senior impaired'}</div>
              <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'baseline' }}>
                <div><div style={{ fontFamily: 'var(--serif)', fontSize: 40, lineHeight: 1 }}>{(m.seniorCover * 100).toFixed(0)}%</div><div className="small muted">senior coverage: dollars received after costs, over senior principal and coupon</div></div>
                <div><div style={{ fontFamily: 'var(--serif)', fontSize: 40, lineHeight: 1 }}>{pct(m.lossBreakeven, 0)}</div><div className="small muted">of the LC can go unpaid before the senior loses a dollar</div></div>
              </div>
              <p className="small" style={{ marginTop: 12, color: 'var(--ink-2)' }}>
                {ok
                  ? 'The LC repays the facility, the senior is paid principal and coupon, the junior takes what is left. Raise the shortfall slider past the junior, or push the LC past legal final, to find the point where senior holders lose.'
                  : 'What the SPV receives falls short of senior principal and coupon. The junior is gone and senior holders take the remainder. This is the case the junior tranche and the LC exist to prevent.'}
              </p>
            </div>
            <CoverageSensitivity inputs={i} benchmark={benchmark} />
            <div className="card">
              <div className="eyebrow muted" style={{ marginBottom: 8 }}>Eligibility checklist</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8, fontSize: 14.5 }}>
                {[
                  [m.marginOk, `Trader gross margin ≥ ${TERMS.minMarginPct}% at documented prices (sale price evidenced by the LC, costs by the freight and purchase contracts)`],
                  [i.juniorPct >= 20, 'Junior first-loss ≥ 20% of the note'],
                  [m.total <= i.cargoUsd * 0.8 + 1e-9, 'Note ≤ 80% of the LC value, soft-circled before close'],
                  [i.advanceCap <= 80, 'Advance ≤ 80% of contract value, bonded or at sea; ≤ 40% on rail; 0% at the plant gate'],
                  [m.traderEquityPct >= TERMS.minTraderEquity - 1e-9, `Trader funds ≥ ${TERMS.minTraderEquity * 100}% of landed cost from its own cash (the facility limit is capped to enforce it)`],
                  [m.collateralCover >= 1.15, 'LC covers ≥ 1.15× everything the borrower owes the SPV'],
                  [m.seniorCover >= 1.05, 'Senior coverage ≥ 105% after costs'],
                  [!m.extended, 'LC pays before legal final maturity (day 90); one 30-day extension in enforcement'],
                ].map(([okk, t]) => (
                  <li key={t as string} style={{ display: 'flex', gap: 10 }}><span style={{ color: okk ? 'var(--ok)' : 'var(--bad)' }}>{okk ? '✓' : '✕'}</span><span style={{ color: 'var(--ink-2)' }}>{t}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <style>{`.sim-grid{display:grid;grid-template-columns:minmax(280px,.8fr) minmax(0,1.3fr);gap:18px;align-items:start}@media(max-width:900px){.sim-grid{grid-template-columns:minmax(0,1fr)}}.signer{background:var(--bg-2);color:var(--ink);border:1px solid var(--line-2);border-radius:8px;padding:8px 10px;font:14px var(--font)}`}</style>
    </section>
  )
}
