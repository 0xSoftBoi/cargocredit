import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { EXCHANGE_PARAMS as P } from '../../../shared/exchange-spec.mjs'
import { ExchangeSubnav } from '../../exchange/components'

const QA: [string, ReactNode][] = [
  ['What is CargoCredit Exchange?', <>A futures exchange for physical commodities: mini contracts on metals, energy, bulk, agriculture and fertilizers, traded on a central limit order book and physically delivered at expiry against attested documents. It sits alongside the CargoCredit marketplace for cargo-backed credit and reuses its document-attestation rails for delivery.</>],
  ['Is it live?', <>Paper trading is live and open to anyone: real matching engine, real risk checks, real delivery workflow, simulated liquidity and paper balances. Live trading is not offered. CargoCredit Exchange is not a registered exchange, clearing house, futures commission merchant or broker in any jurisdiction; live trading will be offered only where and when the required authorisations are held.</>],
  ['How do I start?', <>Go to <Link to="/exchange/trade">Trade</Link> and click "Open paper account". You get a $1,000,000 paper balance and an API key stored in your browser. The same key works for REST, WebSocket and MCP. Keep a copy from the <Link to="/exchange/account">Account</Link> page if you want to use it elsewhere.</>],
  ['Who will be able to trade live?', <>Wallets approved through CargoCredit's onboarding — Sumsub KYB/KYC plus a manual review of jurisdiction, sanctions and eligibility. Live accounts are opened by signing a message with the approved wallet, and are funded by the clearing operator after a confirmed deposit. Join the <Link to="/waitlist/lp">waitlist</Link>.</>],
  ['How are orders matched?', <>Price-time priority on one central limit order book per contract. Order types: limit, market, stop-market, stop-limit. Time in force: GTC, DAY (expires at the 00:00 UTC settlement), GTD, IOC, FOK. Flags: post-only, reduce-only, and self-trade prevention (cancel newest, cancel oldest, cancel both, or none). Amending only the size down keeps your queue position; any price change or size increase re-queues.</>],
  ['What protects me from bad fills?', <>Daily price bands (5–12% depending on product) around the settlement price: limit orders outside the band are rejected, and market orders sweep only to the band edge, then cancel the remainder. Every order is margin-checked before it can rest or trade.</>],
  ['How does margin work?', <>Each product has an initial and a maintenance margin percentage of notional (for example copper 10% / 8%). Initial margin is held against your worst-case exposure including open orders. Equity is cash plus unrealized P&amp;L at the mark price — the median of best bid, best ask and last trade, clamped to the band. If equity falls below maintenance margin, the engine cancels your orders and closes positions at market, largest first, charging a {(P.liquidationFeePct * 100).toFixed(1)}% liquidation fee.</>],
  ['What happens at expiry?', <>Trading stops at 17:00 UTC on the expiry day. Every position closes at the final settlement price (30-minute VWAP of book trades). Whole delivery lots — for example 25 copper contracts — are paired short-to-long for physical delivery. Positions or parts of positions below one lot are cash-settled. If one side has more whole lots than the other, the excess is cash-settled too, starting with the largest holders.</>],
  ['What do I need to deliver?', <>The title and quality documents listed in each contract spec — a warehouse receipt or eBL, plus assay or inspection certificates and a certificate of origin — submitted as content hashes with the delivery location. Optionally, a registered inspector or terminal signs the document set; the exchange verifies that signature. See <Link to="/exchange/delivery">Delivery</Link>.</>],
  ['What if a seller doesn\'t deliver?', <>Sellers post a {(P.sellerPerformanceBondPct * 100).toFixed(0)}% performance bond at allocation; buyers post the full invoice. A seller who misses the tender deadline pays {(P.deliveryFailPenaltyPct * 100).toFixed(0)}% of the invoice to the buyer and both locks release. Buyers have {P.buyerAcceptHours} hours to accept or dispute a tender; silence counts as acceptance. Disputes go to the clearing house.</>],
  ['Can I trade blocks or clear OTC trades?', <>Yes. Blocks: agree size and price privately, submit it, and the counterparty affirms within {P.blockAffirmMinutes} minutes; minimum sizes apply and the price must be within {(P.blockBandPct * 100).toFixed(0)}% of mark. OTC clearing: a broker submits both principals; once both affirm, positions are established and cleared. See <Link to="/exchange/blocks">Blocks &amp; OTC</Link>.</>],
  ['What does it cost?', <>A flat taker fee per contract per side, under one basis point on every product; makers pay nothing. Market data and API access are free. Full schedule on <Link to="/exchange/fees">Fees</Link>.</>],
  ['Is there an API?', <>REST and WebSocket for accounts, orders, positions, fills, blocks, deliveries and market data (L1, L2, L3, trades, tickers, candles), plus an MCP server so AI agents get the same order entry and data. See <Link to="/exchange/api">API &amp; MCP</Link>. Rate limit: {P.restRateLimitPerSec} REST requests per second per key.</>],
  ['What are trading hours?', <>Continuous, 24/7. Daily settlement and band reset happen at 00:00 UTC.</>],
  ['Why mini contracts with physical delivery?', <>Small contracts let a mid-size buyer hedge one purchase order instead of a whole ship. Physical deliverability is what makes the futures price converge to the physical price at expiry — cash-settled contracts converge to an index, which is only as good as the index. Aggregating minis into commercial delivery lots gets both.</>],
  ['How are paper prices generated?', <>A simulated market maker quotes a 10-level ladder around a random-walk fair value at each product's volatility, and simulated flow trades against it. Charts start with 48 hours of synthetic history. None of it is a market quote. Your orders interact with the simulated liquidity and with every other paper trader on the same book.</>],
]

export default function Faq() {
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap" style={{ maxWidth: 900 }}>
          <div className="eyebrow">FAQ</div>
          <h1 className="h1">Questions, answered.</h1>
          <div style={{ display: 'grid', gap: 10, marginTop: 30 }}>
            {QA.map(([q, a], i) => (
              <details key={q} className="fold" open={i < 2}>
                <summary><span>{q}</span></summary>
                <div style={{ padding: '0 18px 16px', color: 'var(--ink-2)', lineHeight: 1.65 }} className="prose">{a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
