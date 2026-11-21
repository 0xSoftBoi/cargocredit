import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import FrankencoinFlow from '../graphics/FrankencoinFlow'
import { ArtFlow } from '../graphics/art'
import InvestorGate from '../components/InvestorGate'
import { ADDR, RPC, connectWallet, fmt, fmtM, readStats, type Stats, type Wallet } from '../lib/frankencoin'
import { BASE, MARKET, TERMS, deal, defaultNote, type DealInputs } from '../lib/note'
import { DEAL } from '../deals'
import SupplyHistory from '../viz/charts/SupplyHistory'
import CoverageSensitivity from '../viz/charts/CoverageSensitivity'
import Diagram from '../components/Diagram'

export default function Frankencoin() {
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

  return (
    <main>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="glow" style={{ width: 520, height: 380, background: '#ff4d6d', top: -180, right: -80, opacity: 0.18 }} />
        <div className="wrap split" style={{ position: 'relative' }}>
          <div>
            <div className="eyebrow chf">Cargo notes on Frankencoin</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>Issued in francs. Subscribed in <em style={{ color: 'var(--chf)' }}>ZCHF.</em></h1>
            <p className="lede" style={{ marginTop: 22 }}>
              Every cargo note is a CHF ledger-based security under the Swiss DLT Act, subscribed, serviced and repaid in ZCHF, Frankencoin's over-collateralised, oracle-free franc. The first is CHF 64,000 against a US$100,000 cargo of biofuel feedstock for a Hong Kong trader, priced as a spread over the Frankencoin savings lead rate. Holders are KYC-verified wallets; the note is ERC-3643 with transfers restricted to verified holders.
            </p>
            <div className="btn-row" style={{ marginTop: 26 }}>
              <a href="#calculator" className="btn chf">Note calculator</a>
              <a href="#live" className="btn">Live mainnet reads</a>
              <a className="btn ghost" href="https://docs.frankencoin.com" target="_blank" rel="noreferrer">docs.frankencoin.com</a>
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
              <div className="eyebrow chf">Live from Ethereum mainnet</div>
              <h2 className="h2">Read directly from the contracts. No indexer, no API key.</h2>
            </div>
            <div className="btn-row">
              <button className="btn sm" onClick={load} disabled={loading}>{loading ? 'Reading…' : 'Refresh'}</button>
              {!wallet ? <button className="btn sm chf" onClick={connect}>Connect wallet</button> : <span className="pill chf"><span className="dot" />{wallet.address.slice(0, 6)}…{wallet.address.slice(-4)} · chain {wallet.chainId} · {fmt(wallet.zchf, 2)} ZCHF</span>}
            </div>
          </div>
          {werr && <p className="small" style={{ color: 'var(--amber)', marginTop: 10 }}>{werr}</p>}
          {err && <p className="small" style={{ color: 'var(--bad)', marginTop: 10 }}>RPC read failed: {err}. The public endpoint may be rate-limiting; press refresh.</p>}
          <div className="grid cols-4 stats-m" style={{ marginTop: 26 }}>
            {[
              ['ZCHF total supply', stats ? fmtM(stats.totalSupply) : '—', 'Frankencoin.totalSupply()'],
              ['System equity', stats ? fmtM(stats.equity) + ' ZCHF' : '—', 'Frankencoin.equity()'],
              ['Minter reserve', stats ? fmtM(stats.minterReserve) + ' ZCHF' : '—', 'Frankencoin.minterReserve()'],
              ['FPS price', stats ? fmt(stats.fpsPrice, 2) + ' ZCHF' : '—', 'Equity.price()'],
              ['Lead rate (savings)', stats ? stats.leadRatePct.toFixed(2) + '% p.a.' : '—', 'Savings.currentRatePPM()'],
              ['ZCHF in savings', stats ? fmtM(stats.savingsZchf) : '—', 'balanceOf(Savings)'],
              ['Block', stats ? stats.block.toString() : '—', 'eth_blockNumber'],
              ['Read at', stats ? new Date(stats.fetchedAt).toLocaleTimeString() : '—', RPC.replace('https://', '')],
            ].map(([k, v, s]) => (
              <div key={k} className="card">
                <div className="small muted">{k}</div>
                <div className="stat-val" style={{ fontFamily: 'var(--serif)', fontSize: 34, lineHeight: 1.1, margin: '6px 0 8px', color: stats ? 'var(--ink)' : 'var(--faint)', overflowWrap: 'anywhere' }}>{v}</div>
                <div className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{s}</div>
              </div>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>
            Contracts: ZCHF <span className="mono">{ADDR.ZCHF}</span> · FPS <span className="mono">{ADDR.FPS}</span> · Savings <span className="mono">{ADDR.SAVINGS}</span>. Wallet connection uses the injected EIP-1193 provider only; nothing is signed or sent.
          </p>
        </div>
      </section>

      {/* HISTORY */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow chf">Twelve months on mainnet</div>
            <h2 className="h2">The franc we subscribe in, read at twelve block heights.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Supply, the equity buffer beneath it and the minter reserve, read from the contracts at 30-day intervals through a public archive endpoint. A CHF 64,000 note is a rounding error against this; series one at CHF 2–3m is not, which is why we soft-circle in ZCHF before close.</p></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><SupplyHistory /></div></Reveal>
        </div>
      </section>

      {/* FLOW */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow chf">Money flow</div>
            <h2 className="h2">ZCHF in from noteholders. Dollars out to the cargo's payees. Won in from Korea. ZCHF back at maturity.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 32, padding: 'clamp(10px, 2vw, 24px)' }}><Diagram min={760}><FrankencoinFlow /></Diagram></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 24 }}>
            <Reveal delay={1}><div className="card"><h3>1 · Subscribe</h3><p>Professional, accredited and institutional investors subscribe in ZCHF at par after KYC, under FinSA art. 36 (CH), SFA s.274/275 or s.272B (SG), the professional-investor exemption (HK), and Reg D 506(c) or Reg S elsewhere. The issuer never touches a key shard: custody sits with a licensed platform.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>2 · Lend</h3><p>The SPV converts ZCHF to dollars and advances up to 80% of assay-adjusted value for the trader's account against the attested cargo, paying the renderer, the railway, the terminal and the carrier directly against their documents. Cash never passes through the trader. The advance is a function of which registered attestors have signed and where the cargo sits; nothing else.</p></div></Reveal>
            <Reveal delay={3}><div className="card"><h3>3 · Repay</h3><p>The Korean offtaker's LC pays the SPV on delivery. Collections are converted to ZCHF and held until series close; principal and coupon are paid in ZCHF through the waterfall. Loss, delay and FX data are published on-chain at close.</p></div></Reveal>
          </div>
        </div>
      </section>

      <InvestorGate compact><Calculator leadRate={stats?.leadRatePct ?? 1} supply={stats?.totalSupply ?? 31_000_000} /></InvestorGate>

      {/* WHY + OPEN QUESTIONS */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow chf">Why the franc, why Frankencoin</div>
            <h2 className="h2">The currency of commodity trade finance, without a bank in the middle.</h2>
            <dl className="kv" style={{ marginTop: 22 }}>
              <dt>Unit of account</dt><dd>Geneva and Zug book commodity finance in francs. A CHF note is what a Swiss family office or trade-finance fund already understands.</dd>
              <dt>Collateralised</dt><dd>Every ZCHF is backed by more than a franc of collateral in Minting Hub positions, with a minter reserve and FPS equity beneath. No bank deposit to freeze.</dd>
              <dt>Oracle-free</dt><dd>Price discovery by challenge auction, not by an oracle. The same philosophy as our attestation layer: prove it, don't assert it.</dd>
              <dt>Benchmark</dt><dd>The savings lead rate is set by governance and read live above. Every cargo note prices its senior coupon as a spread over it.</dd>
              <dt>Governed by veto</dt><dd>Two per cent of accumulated FPS votes can block a proposal. We will present the first cargo note on the forum before close, even though a note issuance needs no protocol vote.</dd>
              <dt>Chains</dt><dd>ZCHF on Ethereum, Optimism, Base, Arbitrum, Gnosis, Polygon, Avalanche via CCIP. The note lives on mainnet.</dd>
            </dl>
          </Reveal>
          <Reveal delay={1}>
            <div className="card ink pad-lg" style={{ borderColor: 'rgba(227,199,124,0.4)' }}>
              <div className="eyebrow chf" style={{ marginBottom: 10 }}>Open questions, stated plainly</div>
              <ol style={{ paddingLeft: 20, color: 'var(--muted)', fontSize: 15, display: 'grid', gap: 12, margin: 0 }}>
                <li><b style={{ color: 'var(--ink)' }}>Size against supply.</b> ZCHF supply is about 31 million. The first note is 0.2% of it; series one at CHF 2–3m is 6–10%. We soft-circle in ZCHF before close, accept subscribers who mint their own ZCHF against their own collateral, and cap any single note at 10% of supply.</li>
                <li><b style={{ color: 'var(--ink)' }}>The FX leg.</b> Biofuel trades in dollars; the Korean offtaker pays in dollars or won; the note is in francs. The SPV hedges USD/CHF for the loan tenor where a bank line allows, and otherwise carries a disclosed FX buffer in the junior tranche. The calculator above shows what a franc move does to senior coverage.</li>
                <li><b style={{ color: 'var(--ink)' }}>Custody of ZCHF collections.</b> Fiat collections have to become ZCHF. We will use a licensed Swiss on-ramp to the SPV's wallet, not a promise of stablecoin-in, stablecoin-out on the borrower side.</li>
                <li><b style={{ color: 'var(--ink)' }}>Later, not now: cargo notes as Minting Hub collateral.</b> A transfer-restricted ERC-3643 note is not freely traded, which Frankencoin requires of collateral. Not before the protocol has a published loss record. If ever, it goes to governance with a verified-bidder mechanism, not around it.</li>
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

function Calculator({ leadRate, supply }: { leadRate: number; supply: number }) {
  const [i, setI] = useState<DealInputs>(BASE)
  const set = <K extends keyof DealInputs>(k: K) => (v: DealInputs[K]) => setI((s) => ({ ...s, [k]: v }))
  const m = useMemo(() => deal(i, leadRate, supply), [i, leadRate, supply])
  const fail = useMemo(() => deal({ ...i, lcOutcome: 'failed' }, leadRate, supply), [i, leadRate, supply])

  const ok = m.seniorCover >= 1
  const usd = (v: number) => `US$${fmt(v)}`
  const chf = (v: number) => `${i.noteCcy} ${fmt(v)}`
  const pct = (v: number, d = 1) => `${v.toFixed(d)}%`
  const range = (label: string, k: keyof DealInputs, min: number, max: number, step: number, show: string) => (
    <label className="field">{label} · {show}<input type="range" min={min} max={max} step={step} value={i[k] as number} onChange={(e) => setI((s) => ({ ...s, [k]: +e.target.value }))} /></label>
  )
  return (
    <section className="section" id="calculator" style={{ background: 'linear-gradient(180deg, transparent, rgba(255,77,109,0.05), transparent)' }}>
      <div className="wrap">
        <Reveal><div className="eyebrow chf">Cargo note calculator</div>
          <h2 className="h2">One cargo, priced the way a trade-finance desk prices it.</h2>
          <p className="muted" style={{ marginTop: 12, maxWidth: '68ch' }}>Illustrative, not a quote and not a forecast; a note can lose all of its value. The loan funds the purchase and is repaid from the LC; interest runs on what is drawn, for the days it is out, ACT/360; the note redeems when the LC pays, with a legal final at day 90; the dollar leg is sold forward at close. The base rate is the live Frankencoin lead rate read above; spot, SOFR, SARON and the basis default to market data of {MARKET.usdchf.asOf}. <Link to="/docs/19-deal-structure" style={{ textDecoration: 'underline' }}>How the structure works</Link> · <Link to="/docs/21-market-data" style={{ textDecoration: 'underline' }}>the market data</Link>.</p></Reveal>
        <div className="sim-grid" style={{ marginTop: 30 }}>
          <div className="card" style={{ display: 'grid', gap: 14 }}>
            <div className="eyebrow muted" style={{ margin: 0 }}>The trade</div>
            <label className="field">Sale contract value under the LC (USD) · try 100,000 then 2,000,000<input type="number" step={10000} value={i.cargoUsd} onChange={(e) => { const v = +e.target.value || 0; setI((s) => ({ ...s, cargoUsd: v, noteChf: v === BASE.cargoUsd ? BASE.noteChf : defaultNote(v, s.advanceCap, s.noteCcy === 'USD' ? 1 : s.usdchf0) })) }} /></label>
            <label className="field">Note size ({i.noteCcy}) · fixed at issue{i.noteCcy === 'CHF' ? ` · buys US$${fmt(m.fx0 > 0 ? i.noteChf / m.fx0 : 0)} at spot` : ''}<input type="number" step={1000} value={i.noteChf} onChange={(e) => set('noteChf')(+e.target.value || 0)} /></label>
            {range('Sale price under the LC, CFR Busan', 'salePerT', 600, 1600, 10, `US$${fmt(i.salePerT)}/t · ${fmt(m.tonnes)} t in ${m.units} ISO tanks · ${m.vsMarker >= 0 ? '+' : ''}${pct(m.vsMarker, 0)} vs ${DEAL.marker.commodity} US$${fmt(DEAL.marker.value)}/t (${DEAL.marker.asOf})`)}
            {range('Landed cost to Busan, renderer + rail + tank handling + ocean', 'landedPerT', 500, 1400, 5, `US$${fmt(i.landedPerT)}/t · trader margin ${pct(m.grossMarginPct)}${m.marginOk ? '' : ' · below the ' + TERMS.minMarginPct + '% gate'}`)}
            {range('Day the LC pays', 'lcDay', 26, 110, 1, `day ${i.lcDay} · note redeems day ${m.redeemDay}${m.extended ? ' · extension' : ''}`)}
            <div className="eyebrow muted" style={{ margin: '6px 0 0' }}>The facility</div>
            {range('Advance cap, bonded or at sea', 'advanceCap', 50, 80, 5, `${i.advanceCap}% of contract value · LTV ${pct(m.ltv * 100, 0)}`)}
            {range('Borrower rate, ACT/360', 'rate', 8, 20, 0.5, `${i.rate}% p.a.`)}
            {range('Arrangement fee, once per cargo', 'feePct', 0, 1.5, 0.25, pct(i.feePct, 2))}
            {range('Minimum interest period per drawing', 'minDays', 0, 45, 15, `${i.minDays} days`)}
            <label className="field">Transaction costs (US${fmt(m.costsUsd)}) borne by<select className="signer" value={i.costsBorneBy} onChange={(e) => set('costsBorneBy')(e.target.value as DealInputs['costsBorneBy'])}><option value="issuer">the issuer (CN-001)</option><option value="borrower">the borrower (series one on)</option></select></label>
            <label className="field">Control of the goods in store · {m.custodyOk ? `the bonded stage carries ${DEAL.corridor.milestones.find((x) => x.requiresCustody)?.advance}%` : `no custody: the bonded stage falls to ${TERMS.advanceInTransit}%`}<select className="signer" value={i.collateralControl} onChange={(e) => set('collateralControl')(e.target.value as DealInputs['collateralControl'])}>
              <option value="cma">collateral management agreement: the keeper attorns to the SPV and releases only on its instruction</option>
              <option value="holding-certificate">holding certificate from the terminal, for a short dwell</option>
              <option value="sma">stock monitoring agreement: inspection and reporting, no possession</option>
              <option value="none">nothing signed: a receipt in the SPV's name</option>
            </select></label>
            <div className="eyebrow muted" style={{ margin: '6px 0 0' }}>The note</div>
            <label className="field">Note currency · the trade, the facility and the LC are all in dollars<select className="signer" value={i.noteCcy} onChange={(e) => { const c = e.target.value as DealInputs['noteCcy']; setI((s) => ({ ...s, noteCcy: c, noteChf: Math.round((c === 'USD' ? s.noteChf / s.usdchf0 : s.noteChf * s.usdchf0) / 1000) * 1000 })) }}>
              <option value="CHF">Swiss francs, subscribed in ZCHF · the dollars must be swapped</option>
              <option value="USD">dollars · matches the asset, nothing to swap</option>
            </select></label>
            {range('Junior first-loss', 'juniorPct', 10, 40, 1, `${i.juniorPct}% of the note`)}
            {range(`Senior spread over the ${i.noteCcy === 'USD' ? 'USD money-market rate' : 'lead rate'}`, 'spread', 4, 14, 0.5, `${pct(i.spread)} · coupon ${pct(m.coupon, 2)} over ${pct(m.benchmark, 2)}`)}
            <div className="eyebrow muted" style={{ margin: '6px 0 0' }}>The franc</div>
            <label className="field">USD/CHF spot at close · ECB reference {MARKET.usdchf.value} on {MARKET.usdchf.asOf}<input type="number" step={0.001} value={i.usdchf0} onChange={(e) => set('usdchf0')(+e.target.value || 0)} /></label>
            <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><input type="checkbox" checked={i.hedge} onChange={(e) => set('hedge')(e.target.checked)} style={{ width: 'auto' }} />Sell the expected repayment forward · {m.forward.toFixed(4)} · cost {chf(m.hedgeCost)}</label>
            {range('USD money-market rate (SOFR)', 'usdRate', 0, 6, 0.01, `${pct(i.usdRate, 2)} · NY Fed ${MARKET.sofr.value}% on ${MARKET.sofr.asOf}`)}
            {range('CHF money-market rate (SARON)', 'chfRate', -1, 3, 0.01, `${pct(i.chfRate, 2)} · SNB ${MARKET.saron.value}% (${MARKET.saron.asOf})`)}
            {range('Cross-currency basis, CHF leg', 'basisBps', -100, 20, 5, `${i.basisBps} bp · ${MARKET.basisBps.value} bp reproduces the market forward points of ${MARKET.fwdPoints.asOf}; wider at quarter-ends`)}
            {range('Dollar vs franc move by redemption', 'fxMove', -15, 10, 1, `${i.fxMove > 0 ? '+' : ''}${i.fxMove}%${i.hedge ? ' · hedged, no effect on the note' : ''}`)}
            <div className="eyebrow muted" style={{ margin: '6px 0 0' }}>What goes wrong</div>
            <label className="field">What the credit does<select className="signer" value={i.lcOutcome} onChange={(e) => set('lcOutcome')(e.target.value as DealInputs['lcOutcome'])}>
              <option value="paid">complying presentation: paid on the LC day</option>
              <option value="cured">first presentation discrepant, cured: paid {TERMS.cureDays} days late</option>
              <option value="collection">documents refused, sent on collection (URC 522): buyer pays against documents {TERMS.collectionDays} days late, no bank undertaking</option>
              <option value="failed">nobody pays against the documents: goods sold at the marker</option>
            </select></label>
            {i.lcOutcome === 'failed'
              ? range('Haircut off the marker on a forced sale', 'liquidationHaircut', 0, 60, 1, `${i.liquidationHaircut}% off US$${fmt(DEAL.marker.value)}/t, less US$${fmt(TERMS.liquidationCostUsd)} of selling costs · US$${fmt(m.liquidationValue)} on day ${m.lcDay}`)
              : range('Shortfall on LC collections', 'loss', 0, 40, 0.5, `${pct(i.loss)} of contract value · junior absorbs up to ${pct(m.lossBreakeven)}`)}
          </div>
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <div className="grid cols-2 stats-m">
              {[
                ['Note size', chf(m.total), `${fmtM(m.senior)} senior + ${fmtM(m.junior)} junior · ${pct(m.shareOfSupply, 2)} of ${fmtM(supply)} ZCHF`],
                ['Facility and LTV', `${usd(m.loan)} · ${pct(m.ltv * 100, 0)}`, `${m.draws.map((d) => `${usd(d.amount)} day ${d.day}`).join(' + ')} · ${m.loanDays} days out${m.unlent > 0.5 ? ` · ${chf(m.unlent)} unlent, returned` : ''}`],
                ['Collateral coverage', `${m.collateralCover.toFixed(2)}×`, `LC ${usd(i.cargoUsd)} over ${usd(m.repayDue)} owed · trader equity ${pct(m.traderEquityPct * 100, 0)} of landed cost`],
                ['All-in cost to the borrower', usd(m.allIn), `interest ${usd(m.interest)} + fee ${usd(m.fee)}${m.borrowerCosts ? ` + costs ${usd(m.borrowerCosts)}` : ''} · ${pct(m.allInPa)} p.a. equivalent`],
                ['Trader keeps', usd(m.borrowerRemainder), `after repaying the SPV · net ${usd(m.traderNet)} (${pct(m.traderNetPct)}) on ${usd(m.traderEquity)} of own cash`],
                ['Senior due at redemption', chf(m.seniorDue), `${pct(m.coupon, 2)} p.a. × ${m.redeemDay}/365 · coupon ${chf(m.seniorInterest)}`],
                ['Received, in CHF', chf(m.chfIn), `${usd(m.usdToNote)} at ${m.usdchf1.toFixed(4)}${m.expensesPaid ? ` · less ${chf(m.expensesPaid)} costs` : ''}`],
                ['Junior gets back', chf(m.juniorBack), `${m.juniorReturn >= 0 ? '+' : ''}${pct(m.juniorReturn)} on ${chf(m.junior)}${m.juniorReturn > 0 ? ` · ${pct(m.juniorReturnPa, 0)} p.a.` : ''}${m.managerCarry > 0 ? ` · carry ${chf(m.managerCarry)}` : ''}`],
                ['If the credit never pays', `${pct(fail.seniorCover * 100, 0)} senior cover`, `goods sold day ${fail.lcDay} at the marker less ${i.liquidationHaircut}%: ${usd(fail.liquidationValue)} against ${usd(fail.repayDue)} owed · senior impaired past a ${pct(fail.haircutBreakeven, 0)} haircut`],
                ['Trader margin vs the industry', `${pct(m.grossMarginPct)} vs ${m.industryMarginPct}%`, `finance takes ${pct(m.financeShareOfMargin * 100, 0)} of the margin at these prices; at a ${m.industryMarginPct}% margin it would take ${pct((m.allIn / (i.cargoUsd * m.industryMarginPct / 100)) * 100, 0)} · break-even purchase price US$${fmt(m.breakEvenPurchasePerT)}/t`],
                ['Senior cost of funds, in dollars', pct(m.swappedSeniorCostPa, 2), `${pct(m.coupon, 2)} coupon${m.fxExposed ? ` + ${pct(m.fxDragPa, 2)} to swap it into dollars` : ', nothing to swap'} · against a ${pct(i.rate, 2)} borrower rate${m.swappedSeniorCostPa > i.rate ? ' — the note is priced below its own funding cost' : ''}`],
                ['Rate that would cover the senior', pct(m.rateToCoverSenior, 1), `from interest alone, given the note lives ${m.redeemDay} days and the money is out for ${m.loanDays}. The gap to ${pct(i.rate, 2)} is what the arrangement fee carries`],
                ['Trader\'s own working capital', usd(m.peakFundingGap), `the most it has paid out ahead of the facility · ${m.fundingGaps.filter((g) => g.gap > 0.5).map((g) => `day ${g.day} ${usd(g.gap)}`).join(' · ') || 'funded at every stage'}`],
              ].map(([k, v, s]) => (
                <div key={k} className="card"><div className="small muted">{k}</div><div className="stat-val" style={{ fontFamily: 'var(--serif)', fontSize: 28, lineHeight: 1.1, margin: '6px 0 4px', overflowWrap: 'anywhere' }}>{v}</div><div className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{s}</div></div>
              ))}
            </div>
            <div className="card ink" style={{ borderColor: ok ? 'rgba(61,220,151,0.4)' : 'rgba(255,92,92,0.5)' }}>
              <div className="eyebrow" style={{ color: ok ? 'var(--ok)' : 'var(--bad)', marginBottom: 8 }}>{ok ? 'Senior paid in full' : 'Senior impaired'}</div>
              <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'baseline' }}>
                <div><div style={{ fontFamily: 'var(--serif)', fontSize: 40, lineHeight: 1 }}>{(m.seniorCover * 100).toFixed(0)}%</div><div className="small muted">senior coverage: CHF received after costs, over senior principal and coupon</div></div>
                <div><div style={{ fontFamily: 'var(--serif)', fontSize: 40, lineHeight: 1 }}>{pct(m.lossBreakeven, 0)}</div><div className="small muted">of the LC can go unpaid before the senior loses a franc</div></div>
                <div><div style={{ fontFamily: 'var(--serif)', fontSize: 40, lineHeight: 1 }}>{m.fxBreakeven.toFixed(0)}%</div><div className="small muted">dollar move that impairs the senior with the hedge off</div></div>
              </div>
              <p className="small" style={{ marginTop: 12, color: 'var(--ink-2)' }}>
                {ok
                  ? 'The LC repays the facility, the SPV converts at the forward, the senior is paid principal and coupon, the junior takes what is left. Raise the shortfall slider past the junior, or switch the hedge off and move the dollar, to find the point where senior holders lose.'
                  : 'What the SPV receives, converted, falls short of senior principal and coupon. The junior is gone and senior holders take the remainder. This is the case the junior tranche, the hedge and the LC exist to prevent.'}
              </p>
            </div>
            <CoverageSensitivity inputs={i} leadRate={leadRate} />
            <div className="card">
              <div className="eyebrow muted" style={{ marginBottom: 8 }}>Eligibility checklist</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8, fontSize: 14.5 }}>
                {[
                  [m.marginOk, `Trader gross margin ≥ ${TERMS.minMarginPct}% at documented prices (sale price evidenced by the LC, costs by the freight and purchase contracts)`],
                  [i.juniorPct >= 20, 'Junior first-loss ≥ 20% of the note'],
                  [m.shareOfSupply <= 10, 'Note ≤ 10% of ZCHF supply, soft-circled before close'],
                  [i.advanceCap <= 80, 'Advance ≤ 80% of contract value, bonded or at sea; ≤ 40% on rail; 0% at the plant gate'],
                  [m.traderEquityPct >= TERMS.minTraderEquity - 1e-9, `Trader funds ≥ ${TERMS.minTraderEquity * 100}% of landed cost from its own cash (the facility limit is capped to enforce it)`],
                  [m.collateralCover >= 1.15, 'LC covers ≥ 1.15× everything the borrower owes the SPV'],
                  [m.seniorCover >= 1.05, 'Senior coverage ≥ 105% after costs'],
                  [!m.extended, 'LC pays before legal final maturity (day 90); one 30-day extension in enforcement'],
                  [i.hedge || m.fxBreakeven <= -10, 'Dollar leg hedged, or the junior absorbs at least a 10% move'],
                  [fail.seniorCover >= 1, `Senior still covered if nobody pays against the documents and the goods are sold at the marker less ${i.liquidationHaircut}%`],
                  [m.financeShareOfMargin < 0.5, `Finance cost under half of the trader's gross margin at documented prices (industry norm ${m.industryMarginPct}% or less)`],
                  [DEAL.credit.confirmed, `Credit confirmed by an approved bank, or the issuing bank on the published list · currently ${DEAL.credit.confirmed ? 'confirmed' : 'unconfirmed'}`],
                  [DEAL.credit.sanctionsClause === 'none' || DEAL.credit.sanctionsClause === 'ICC-standard', `Credit text reviewed, no open-ended sanctions clause · currently ${DEAL.credit.sanctionsClause}`],
                  [m.swappedSeniorCostPa <= i.rate, `Borrower rate covers the senior's cost of funds in the trade's currency · ${pct(m.swappedSeniorCostPa, 2)} against ${pct(i.rate, 2)}`],
                  [DEAL.collateral.executed && DEAL.collateral.attornment, `Collateral management agreement executed, with the keeper attorning to the SPV and releasing only on its instruction · currently ${DEAL.collateral.executed ? 'executed' : 'not signed'}`],
                  [DEAL.collateral.infidelityCover && DEAL.collateral.goodsInsuredLenderLossPayee, 'Keeper insured including infidelity cover, goods insured with the SPV as loss payee'],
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
