import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal'
import { CATEGORIES, PRODUCTS, allListedInstruments, feeBps, formatPrice, listedInstruments } from '../../../shared/exchange-spec.mjs'
import { compact, pct, useCandles, useTickers } from '../../exchange/api'
import { CandleChart, ExchangeSubnav } from '../../exchange/components'

const COMPARE: [string, string, string][] = [
  ['Copper', '25 t per LME lot (≈ $270k notional)', '1 t per contract (≈ $10.9k)'],
  ['Crude oil', '1,000 bbl per benchmark contract (≈ $67k)', '100 bbl (≈ $6.7k)'],
  ['Gold', '100 oz per benchmark contract (≈ $405k)', '1 oz (≈ $4k), delivers a 1 kg bar at 32'],
  ['Iron ore', '100 t per cleared swap lot', '10 dmt, physical eBL delivery at 1,000'],
  ['Arabica coffee', '37,500 lb per contract (≈ $140k)', '1 t (≈ $8.4k)'],
]

export default function ExchangeHome() {
  const tickers = useTickers()
  const front = PRODUCTS.map((p) => listedInstruments(p.root)[0])
  const maxBps = Math.max(...PRODUCTS.map((p) => feeBps(p)))
  const hero = front[0]
  const heroCandles = useCandles(hero.symbol, '15m')
  const ht = tickers[hero.symbol]
  return (
    <main>
      <ExchangeSubnav />
      {/* HERO */}
      <section className="section hero" style={{ paddingTop: 'clamp(56px, 8vw, 110px)', paddingBottom: 'clamp(36px, 5vw, 64px)', overflow: 'hidden' }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <div className="split hero-split">
          <div>
          <div className="eyebrow">CargoCredit Exchange · physical commodity futures</div>
          <h1 className="h-display" style={{ maxWidth: '14ch' }}>The exchange for <em>physical commodities.</em></h1>
          <p className="lede" style={{ marginTop: 24, maxWidth: '64ch' }}>
            Mini futures on copper, aluminium, gold, crude, LNG, iron ore, wheat, coffee and more — on a central limit order book with
            price-time priority. Hold through expiry and whole lots go to physical delivery against documents signed by the inspectors,
            terminals and carriers that issued them. Small contracts. Fees under one basis point. Free data and API.
          </p>
          <div className="btn-row" style={{ marginTop: 30 }}>
            <Link to="/exchange/trade" className="btn primary">Start trading</Link>
            <Link to="/exchange/products" className="btn">Contract specs</Link>
            <Link to="/exchange/api" className="btn ghost">API &amp; MCP</Link>
          </div>
          </div>
          <Link to={`/exchange/trade/${hero.symbol}`} className="card" style={{ padding: 0, display: 'flex', flexDirection: 'column', height: 420, background: 'var(--bg-2)' }}>
            <div className="panel-h">
              <span>{hero.symbol} · copper cathode · 15m</span>
              <span className={(ht?.change_pct_24h ?? 0) >= 0 ? 'up' : 'down'} style={{ letterSpacing: 0 }}>{ht ? `${formatPrice(ht.last, 0.5)} ${pct(ht.change_pct_24h)}` : ''}</span>
            </div>
            <CandleChart candles={heroCandles} tickDecimals={1} />
          </Link>
          </div>
          <div className="grid cols-4 stats-m" style={{ marginTop: 44 }}>
            <div className="stat"><div className="num">1 t</div><div className="lbl">copper per contract — 1/25th of the standard lot</div></div>
            <div className="stat"><div className="num">&lt; {maxBps.toFixed(1)} bp</div><div className="lbl">taker fee on every product; makers pay nothing</div></div>
            <div className="stat"><div className="num">$0</div><div className="lbl">market data (L1, L2, L3), REST, WebSocket and MCP</div></div>
            <div className="stat"><div className="num">{PRODUCTS.length}</div><div className="lbl">products, {allListedInstruments().length} listed monthly contracts</div></div>
          </div>
        </div>
      </section>

      {/* LIVE STRIP */}
      <section className="section tight">
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
            <div className="eyebrow" style={{ margin: 0 }}>Front months · live</div>
            <Link to="/exchange/products" className="small muted">All contracts →</Link>
          </div>
          <div className="tstrip">
            {front.map((ins) => {
              const p = PRODUCTS.find((x) => x.root === ins.root)!
              const t = tickers[ins.symbol]
              return (
                <Link key={ins.symbol} to={`/exchange/trade/${ins.symbol}`}>
                  <div className="s"><span>{ins.symbol}</span><span className={(t?.change_pct_24h ?? 0) >= 0 ? 'up' : 'down'}>{pct(t?.change_pct_24h)}</span></div>
                  <div className="p">{t ? formatPrice(t.last ?? t.mark, p.tick) : '—'}</div>
                  <div className="n">{p.name} · {p.priceUnit}{t ? ` · vol ${compact(t.volume_24h)}` : ''}</div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* SMALL CONTRACTS */}
      <section className="section">
        <div className="wrap split top">
          <Reveal>
            <div className="eyebrow">Small contracts</div>
            <h2 className="h2">Hedge a container, <em>not a cargo.</em></h2>
            <p className="lede" style={{ marginTop: 18 }}>
              Legacy contracts were sized for trading houses. A coffee roaster, a cable maker or a mid-size importer hedging one
              month's purchases is either over-hedged or out of the market. Our contracts are a tenth to a hundredth of the
              benchmark size, with the same physical grade and the same delivery points — so the hedge matches the purchase order.
            </p>
            <p className="muted" style={{ marginTop: 14 }}>
              Physical delivery still happens in commercial lots: 25 t copper warrants, 1 kg gold bars, 10,000 dmt iron ore parcels.
              Positions are aggregated into whole delivery lots at expiry; odd lots below one lot cash-settle at the same final
              settlement price.
            </p>
          </Reveal>
          <Reveal delay={1}>
            <div className="vs">
              <div>
                <div className="eyebrow muted">Benchmark size</div>
                {COMPARE.map(([k, v]) => <div key={k} style={{ padding: '9px 0', borderBottom: '1px solid var(--line)' }}><div className="small mono" style={{ color: 'var(--faint)' }}>{k}</div><div className="small">{v}</div></div>)}
              </div>
              <div>
                <div className="eyebrow">CargoCredit Exchange</div>
                {COMPARE.map(([k, , v]) => <div key={k} style={{ padding: '9px 0', borderBottom: '1px solid var(--line)' }}><div className="small mono" style={{ color: 'var(--faint)' }}>{k}</div><div className="small" style={{ color: 'var(--ink)' }}>{v}</div></div>)}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Market structure</div><h2 className="h2">Built like an exchange. <em>Settled like a trade.</em></h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 34 }}>
            {[
              ['Central limit order book', 'Every order meets every other order on one book, matched by price then time. Limit, market, stop-market and stop-limit; GTC, DAY, GTD, IOC, FOK; post-only, reduce-only and self-trade prevention.', '/exchange/api'],
              ['Free data, all levels', 'Top of book, aggregated depth and order-by-order (L3) books, trades, tickers and OHLCV candles over REST and WebSocket. No data fees, no entitlements.', '/exchange/api'],
              ['Agents welcome', 'An MCP server gives AI agents the same order entry and market data as the API: quote, place, replace and cancel, positions, fills and block trades. Free, like the API.', '/exchange/api#mcp'],
              ['Block trading', 'Agree size and price privately, then print it on the exchange. Blocks clear centrally and appear on the tape flagged as blocks. Counterparty affirms within 15 minutes.', '/exchange/blocks'],
              ['OTC clearing', 'Brokers submit bilateral trades with both principals named; once both affirm, the clearing house steps in and the bilateral credit line becomes a cleared position.', '/exchange/blocks'],
              ['Physical delivery, attested', 'At expiry, shorts tender warehouse receipts, eBLs or vault bar lists plus inspection and origin certificates — hashed, and optionally signed by a registered attestor. Buyers accept or dispute within 72 h.', '/exchange/delivery'],
            ].map(([t, d, to], i) => (
              <Reveal key={t} delay={((i % 3) + 1) as 1 | 2 | 3}>
                <Link to={to} className="card" style={{ display: 'block', height: '100%' }}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Products</div><h2 className="h2">Every link in the <em>physical supply chain.</em></h2></Reveal>
          <div className="grid cols-4" style={{ marginTop: 32 }}>
            {CATEGORIES.map((c) => {
              const ps = PRODUCTS.filter((p) => p.category === c.id)
              return (
                <div key={c.id} className="card">
                  <div className="eyebrow" style={{ marginBottom: 10 }}>{c.label}</div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                    {ps.map((p) => (
                      <li key={p.root}><Link to={`/exchange/products/${p.root}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                        <span>{p.name}</span><span className="mono small" style={{ color: 'var(--faint)' }}>{p.root}</span>
                      </Link></li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* DELIVERY TIE-IN */}
      <section className="section">
        <div className="wrap split">
          <Reveal>
            <div className="eyebrow">Why physical matters</div>
            <h2 className="h2">Futures that converge <em>because they can deliver.</em></h2>
            <p className="lede" style={{ marginTop: 18 }}>
              Cash-settled contracts converge to an index; physically-deliverable contracts converge to the cargo. Our delivery
              rails reuse CargoCredit's document attestations — the same EIP-712 signatures from inspectors, terminals, carriers
              and vaults that price cargo-backed credit on the marketplace — so a tender is a set of document hashes the clearing
              house can check, not a stack of PDFs.
            </p>
            <div className="btn-row" style={{ marginTop: 24 }}>
              <Link to="/exchange/delivery" className="btn">How delivery works</Link>
              <Link to="/protocol" className="btn ghost">The attestation protocol</Link>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <ol className="stepper">
              {[
                ['Last trading day', 'Trading halts at 17:00 UTC on the expiry day; resting orders cancel.'],
                ['Final settlement', 'VWAP of the last 30 minutes of book trades (mark if no trades). Every position closes at this price.'],
                ['Allocation', 'Whole delivery lots pair short to long. Buyer posts the invoice; seller posts a 10% performance bond.'],
                ['Tender', 'Seller submits title + quality documents (hashes) and the delivery location before the tender deadline.'],
                ['Accept or dispute', 'Buyer has 72 h. Silence is acceptance. Disputes go to the clearing house.'],
                ['Payment', 'Invoice moves buyer → seller; bond released. A missed tender costs the seller 5% of invoice, paid to the buyer.'],
              ].map(([t, d], i) => (
                <li key={t} className="done"><span className="step-dot">{i + 1}</span><span className="step-body"><strong>{t}</strong><span className="small muted">{d}</span></span></li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* STATUS */}
      <section className="section">
        <div className="wrap">
          <div className="card pad-lg" style={{ borderColor: 'rgba(242,184,75,.4)' }}>
            <div className="eyebrow amber">Status</div>
            <h3 style={{ fontFamily: 'var(--display)', fontSize: 30, fontWeight: 400, marginBottom: 10 }}>Paper trading is open. Live trading is not.</h3>
            <p style={{ maxWidth: '80ch' }}>
              The matching engine, risk engine, clearing, delivery workflow, API, WebSocket and MCP server are running in paper mode
              with simulated liquidity, open to anyone. CargoCredit Exchange is not a registered exchange, clearing house or broker in any
              jurisdiction. Live trading requires the appropriate authorisations (for example a designated contract market and
              derivatives clearing organization in the US, a recognised market operator in Singapore) and will be offered only where
              and when they are held. Live accounts are restricted to wallets approved through CargoCredit's KYB/KYC review.
            </p>
            <div className="btn-row" style={{ marginTop: 20 }}>
              <Link to="/exchange/faq" className="btn sm">Read the FAQ</Link>
              <Link to="/waitlist/lp" className="btn sm">Join the onboarding waitlist</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
