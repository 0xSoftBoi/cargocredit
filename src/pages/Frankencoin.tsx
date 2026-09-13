import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import FrankencoinFlow from '../graphics/FrankencoinFlow'
import { ArtFlow } from '../graphics/art'
import InvestorGate from '../components/InvestorGate'
import { ADDR, RPC, connectWallet, fmt, fmtM, readStats, type Stats, type Wallet } from '../lib/frankencoin'
import { noteMath, type NoteInputs } from '../lib/note'
import SupplyHistory from '../viz/charts/SupplyHistory'
import CoverageSensitivity from '../viz/charts/CoverageSensitivity'
import Diagram from '../components/Diagram'

export default function Frankencoin() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [werr, setWerr] = useState<string | null>(null)

  const load = async () => {
    setLoading(true); setErr(null)
    try { setStats(await readStats()) } catch (e) { setErr((e as Error).message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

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
              Every cargo note is a CHF ledger-based security under the Swiss DLT Act, subscribed, serviced and repaid in ZCHF, Frankencoin's over-collateralised, oracle-free franc. The first is CHF 64,000 against US$100,000 of Interasia's biofuel, priced as a spread over the Frankencoin savings lead rate. Holders are KYC-verified wallets; the note is ERC-3643 with transfers restricted to verified holders.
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
            <h2 className="h2">ZCHF in from noteholders. Dollars out to the trader. Won in from Korea. ZCHF back at maturity.</h2></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ marginTop: 32, padding: 'clamp(10px, 2vw, 24px)' }}><Diagram min={760}><FrankencoinFlow /></Diagram></div></Reveal>
          <div className="grid cols-3" style={{ marginTop: 24 }}>
            <Reveal delay={1}><div className="card"><h3>1 · Subscribe</h3><p>Professional, accredited and institutional investors subscribe in ZCHF at par after KYC, under FinSA art. 36 (CH), SFA s.274/275 or s.272B (SG), the professional-investor exemption (HK), and Reg D 506(c) or Reg S elsewhere. The issuer never touches a key shard: custody sits with a licensed platform.</p></div></Reveal>
            <Reveal delay={2}><div className="card"><h3>2 · Lend</h3><p>The SPV converts ZCHF to dollars and advances up to 80% of assay-adjusted value to the trader against the attested cargo. The advance is a function of which registered attestors have signed and where the cargo sits; nothing else.</p></div></Reveal>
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
  const [cargoUsd, setCargoUsd] = useState(100_000)
  const [juniorPct, setJuniorPct] = useState(20)
  const [spread, setSpread] = useState(9.5)
  const [days, setDays] = useState(90)
  const [usdchf0, setUsdchf0] = useState(0.8)
  const [fxMove, setFxMove] = useState(0)
  const [loss, setLoss] = useState(1)
  const [advance, setAdvance] = useState(75)
  const [rate, setRate] = useState(14)

  const inputs: NoteInputs = useMemo(() => ({ cargoUsd, advance, juniorPct, spread, days, usdchf0, fxMove, loss, rate }), [cargoUsd, juniorPct, spread, days, usdchf0, fxMove, loss, advance, rate])
  const m = useMemo(() => noteMath(inputs, leadRate, supply), [inputs, leadRate, supply])

  const ok = m.seniorCover >= 1
  return (
    <section className="section" id="calculator" style={{ background: 'linear-gradient(180deg, transparent, rgba(255,77,109,0.05), transparent)' }}>
      <div className="wrap">
        <Reveal><div className="eyebrow chf">Cargo note calculator</div>
          <h2 className="h2">Size a note, move the franc, see who absorbs it.</h2>
          <p className="muted" style={{ marginTop: 12, maxWidth: '64ch' }}>Illustrative, not a quote and not a forecast; a note can lose all of its value. The base rate is the live Frankencoin lead rate read above. Junior first-loss is posted by the founder for the first cargo and by the trader or a sponsor once the protocol opens. The loan is in dollars at the borrower rate; the note is in francs.</p></Reveal>
        <div className="sim-grid" style={{ marginTop: 30 }}>
          <div className="card" style={{ display: 'grid', gap: 14 }}>
            <label className="field">Cargo value (USD) · try 100,000 then 2,000,000<input type="number" step={10000} value={cargoUsd} onChange={(e) => setCargoUsd(+e.target.value || 0)} /></label>
            <label className="field">Junior first-loss · {juniorPct}% of total<input type="range" min={10} max={40} value={juniorPct} onChange={(e) => setJuniorPct(+e.target.value)} /></label>
            <label className="field">Senior spread over lead rate · {spread.toFixed(1)}% (coupon {(leadRate + spread).toFixed(2)}%)<input type="range" min={4} max={14} step={0.5} value={spread} onChange={(e) => setSpread(+e.target.value)} /></label>
            <label className="field">Series tenor · {days} days<input type="range" min={60} max={180} step={15} value={days} onChange={(e) => setDays(+e.target.value)} /></label>
            <label className="field">Borrower rate to the trader · {rate}% p.a. + 0.75% fee per turn<input type="range" min={10} max={20} step={0.5} value={rate} onChange={(e) => setRate(+e.target.value)} /></label>
            <label className="field">Blended advance rate · {advance}%<input type="range" min={50} max={80} step={5} value={advance} onChange={(e) => setAdvance(+e.target.value)} /></label>
            <label className="field">USD → CHF at close<input type="number" step={0.01} value={usdchf0} onChange={(e) => setUsdchf0(+e.target.value || 0)} /></label>
            <label className="field">Dollar vs franc move by maturity · {fxMove > 0 ? '+' : ''}{fxMove}%<input type="range" min={-15} max={10} step={1} value={fxMove} onChange={(e) => setFxMove(+e.target.value)} /></label>
            <label className="field">Credit loss on principal · {loss.toFixed(1)}%<input type="range" min={0} max={15} step={0.5} value={loss} onChange={(e) => setLoss(+e.target.value)} /></label>
          </div>
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <div className="grid cols-2 stats-m">
              {[
                ['Note size', `CHF ${fmtM(m.total)}`, `${fmtM(m.senior)} senior + ${fmtM(m.junior)} junior`],
                ['Share of ZCHF supply', `${m.shareOfSupply.toFixed(1)}%`, `of ${fmtM(supply)} ZCHF outstanding`],
                ['Lent to the trader', `US$${fmtM(m.usdLent)}`, `${advance}% of US$${fmtM(cargoUsd)} of cargo`],
                ['Senior due at maturity', `${fmtM(m.seniorDue)} ZCHF`, `${m.coupon.toFixed(2)}% p.a. × ${days}/365`],
                ['Collected, in CHF', `${fmtM(m.collectedChf)}`, `at USD/CHF ${m.usdchf1.toFixed(3)} after ${loss}% loss`],
                ['Junior residual', `${fmtM(m.juniorBack)} ZCHF`, `${m.juniorReturn >= 0 ? '+' : ''}${m.juniorReturn.toFixed(1)}% on junior`],
              ].map(([k, v, s]) => (
                <div key={k} className="card"><div className="small muted">{k}</div><div className="stat-val" style={{ fontFamily: 'var(--serif)', fontSize: 30, lineHeight: 1.1, margin: '6px 0 4px', overflowWrap: 'anywhere' }}>{v}</div><div className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>{s}</div></div>
              ))}
            </div>
            <div className="card ink" style={{ borderColor: ok ? 'rgba(61,220,151,0.4)' : 'rgba(255,92,92,0.5)' }}>
              <div className="eyebrow" style={{ color: ok ? 'var(--ok)' : 'var(--bad)', marginBottom: 8 }}>{ok ? 'Senior paid in full' : 'Senior impaired'}</div>
              <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'baseline' }}>
                <div><div style={{ fontFamily: 'var(--serif)', fontSize: 40, lineHeight: 1 }}>{(m.seniorCover * 100).toFixed(0)}%</div><div className="small muted">senior coverage from collections</div></div>
                <div><div style={{ fontFamily: 'var(--serif)', fontSize: 40, lineHeight: 1 }}>{juniorPct}%</div><div className="small muted">junior beneath, absorbs FX and credit first</div></div>
              </div>
              <p className="small" style={{ marginTop: 12, color: 'var(--ink-2)' }}>
                {ok
                  ? 'Collections cover senior principal and coupon in francs; the junior takes the residual. Move the franc or the loss slider to find where the founder tranche is exhausted.'
                  : 'Collections converted at maturity fall short of senior principal and coupon. The junior tranche is gone and senior holders take the remainder. This is the case the FX buffer and hedge line exist for.'}
              </p>
            </div>
            <CoverageSensitivity inputs={inputs} leadRate={leadRate} supply={supply} />
            <div className="card">
              <div className="eyebrow muted" style={{ marginBottom: 8 }}>Note checklist</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8, fontSize: 14.5 }}>
                {[
                  [juniorPct >= 20, 'Junior first-loss ≥ 20% of total'],
                  [m.shareOfSupply <= 10, 'Note ≤ 10% of ZCHF supply, soft-circled before close'],
                  [days <= 120, 'Tenor within 90 days + one 30-day extension'],
                  [advance <= 80, 'Blended advance ≤ 80% of assay-adjusted value'],
                  [m.seniorCover >= 1.05 || !ok, 'Senior coverage ≥ 105% in the base case'],
                  [true, 'Coupon quoted as a spread over the Frankencoin lead rate'],
                ].map(([okk, t]) => (
                  <li key={t as string} style={{ display: 'flex', gap: 10 }}><span style={{ color: okk ? 'var(--ok)' : 'var(--bad)' }}>{okk ? '✓' : '✕'}</span><span style={{ color: 'var(--ink-2)' }}>{t}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <style>{`.sim-grid{display:grid;grid-template-columns:minmax(280px,.8fr) minmax(0,1.3fr);gap:18px;align-items:start}@media(max-width:900px){.sim-grid{grid-template-columns:minmax(0,1fr)}}`}</style>
    </section>
  )
}
