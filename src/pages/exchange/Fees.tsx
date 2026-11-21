import { Link } from 'react-router-dom'
import { EXCHANGE_PARAMS as P, PRODUCTS, feeBps } from '../../../shared/exchange-spec.mjs'
import { ExchangeSubnav } from '../../exchange/components'

export default function Fees() {
  const maxBps = Math.max(...PRODUCTS.map((p) => feeBps(p)))
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Fee schedule</div>
          <h1 className="h1">Tiny fees. <em style={{ color: 'var(--lime)' }}>Free data.</em></h1>
          <p className="lede" style={{ marginTop: 14, maxWidth: '70ch' }}>
            One flat exchange fee per contract per side, charged to the taker. Makers pay nothing. Every product costs less than
            {' '}{maxBps.toFixed(2)} basis points of notional to trade at its reference price. Market data, the API, WebSocket and MCP server
            are free.
          </p>
          <div className="grid cols-4 stats-m" style={{ marginTop: 34 }}>
            <div className="stat"><div className="num">$0</div><div className="lbl">maker fee</div></div>
            <div className="stat"><div className="num">&lt; 1 bp</div><div className="lbl">taker fee, every product</div></div>
            <div className="stat"><div className="num">$0</div><div className="lbl">L1 / L2 / L3 market data</div></div>
            <div className="stat"><div className="num">$0</div><div className="lbl">REST, WebSocket, MCP access</div></div>
          </div>
        </div>
      </section>
      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Per product</div>
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Product</th><th>Symbol</th><th>Maker</th><th>Taker (per contract, per side)</th><th>bp of notional</th><th>Delivery (per lot, per side)</th></tr></thead>
              <tbody>{PRODUCTS.map((p) => (
                <tr key={p.root}>
                  <td data-label="Product"><Link to={`/exchange/products/${p.root}`}>{p.name}</Link></td>
                  <td data-label="Symbol" className="mono">{p.root}</td>
                  <td data-label="Maker" className="mono ok">$0.00</td>
                  <td data-label="Taker" className="mono">${p.takerFee.toFixed(2)}</td>
                  <td data-label="bp" className="mono">{feeBps(p).toFixed(2)}</td>
                  <td data-label="Delivery" className="mono">${p.deliveryFee.toLocaleString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 12 }}>Basis points computed at each product's reference price; they move inversely with price.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Other charges</div>
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Item</th><th>Charge</th><th>Notes</th></tr></thead>
              <tbody>
                <tr><td data-label="Item">Block trades</td><td data-label="Charge">Taker fee, both sides</td><td data-label="Notes">Printed on the tape as <code>block</code>; minimum size per product.</td></tr>
                <tr><td data-label="Item">OTC clearing</td><td data-label="Charge">Taker fee, both sides</td><td data-label="Notes">Broker-submitted bilateral trades; no minimum size.</td></tr>
                <tr><td data-label="Item">Liquidation</td><td data-label="Charge">{(P.liquidationFeePct * 100).toFixed(1)}% of notional closed</td><td data-label="Notes">Only when an account falls below maintenance margin and the engine closes positions.</td></tr>
                <tr><td data-label="Item">Failed delivery</td><td data-label="Charge">{(P.deliveryFailPenaltyPct * 100).toFixed(0)}% of invoice</td><td data-label="Notes">Paid by a seller who misses the tender deadline, to the buyer.</td></tr>
                <tr><td data-label="Item">Final settlement (cash-settled odd lots)</td><td data-label="Charge">$0</td><td data-label="Notes">Positions close at the final settlement price without a trading fee.</td></tr>
                <tr><td data-label="Item">Deposits, withdrawals, accounts, API keys</td><td data-label="Charge">$0</td><td data-label="Notes">Bank or stablecoin network fees, where they apply, are passed through at cost.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>
            If you reach the market through a broker, that firm may also charge its own commission. In paper mode, fees are debited from the paper balance
            exactly as they will be live, so strategy P&amp;L is realistic.
          </p>
        </div>
      </section>
    </main>
  )
}
