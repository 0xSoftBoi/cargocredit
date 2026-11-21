import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EXCHANGE_PARAMS as P, listedInstruments } from '../../../shared/exchange-spec.mjs'
import { MCP_URL, REST, absoluteUrl, useToken } from '../../exchange/api'
import { ExchangeSubnav } from '../../exchange/components'

type EP = [string, string, string, boolean?]
const PUBLIC: EP[] = [
  ['GET', '/status', 'Mode (paper/live), server time, instrument count, WS and MCP paths.'],
  ['GET', '/products', 'All products with contract specs and their listed contracts.'],
  ['GET', '/products/{root}', 'One product, e.g. /products/CU.'],
  ['GET', '/instruments', 'Listed contracts with live reference price and band. ?include_expired=true for settled ones.'],
  ['GET', '/instruments/{symbol}', 'One contract specification, e.g. /instruments/CUZ26.'],
  ['GET', '/tickers', 'Best bid/ask, last, mark, 24h OHLC/volume, open interest for every contract.'],
  ['GET', '/tickers/{symbol}', 'One ticker.'],
  ['GET', '/book/{symbol}?level=2&depth=50', 'Level 2 aggregated book: [price, qty, order count]. level=3 returns order-by-order with anonymized ids and queue sequence.'],
  ['GET', '/trades/{symbol}?limit=100', 'Recent public trades, newest first. kind = book | block | otc.'],
  ['GET', '/candles/{symbol}?interval=1m&limit=300', 'OHLCV candles. Intervals: 1m, 5m, 15m, 1h, 4h, 1d.'],
  ['GET', '/settlements/{symbol}', 'Daily and final settlement prices.'],
  ['GET', '/quote?symbol=&side=&qty=', 'Walk the book for a hypothetical market order: avg price, slippage vs mark, fee, margin (account-specific when authenticated).'],
  ['GET', '/fees', 'Fee schedule.'],
]
const PRIVATE: EP[] = [
  ['POST', '/accounts', 'Open an account. Paper: {name}. Live: {wallet, timestamp, signature} — EIP-191 signature of the message from GET /accounts/challenge by a CargoCredit-approved wallet. Returns the API key once.', false],
  ['GET', '/account', 'Cash, equity, unrealized P&L, initial and maintenance margin, locked (delivery), available.', true],
  ['GET', '/account/ledger', 'Every cash movement: fees, realized P&L, delivery payments, deposits.', true],
  ['POST', '/account/faucet', 'Paper only: top up the paper balance. {amount ≤ 1,000,000}.', true],
  ['GET', '/keys', 'List API keys (secrets are never returned again).', true],
  ['POST', '/keys', 'Create a key. {label, perms: "trade" | "read"}.', true],
  ['DELETE', '/keys/{key_id}', 'Revoke a key.', true],
  ['POST', '/orders', '{symbol, side, type, qty, price?, stop_price?, time_in_force?, expire_at?, post_only?, reduce_only?, self_trade_prevention?, client_order_id?} → {order, fills}.', true],
  ['POST', '/orders/batch', '{orders: [...]} up to 20 orders; per-order results.', true],
  ['GET', '/orders?status=open|all|filled|canceled&symbol=', 'Open orders (default) or history.', true],
  ['GET', '/orders/{id or client_order_id}', 'One order.', true],
  ['PATCH', '/orders/{id}', 'Replace: {price?, qty?, stop_price?}. Size-down at the same price keeps priority.', true],
  ['DELETE', '/orders/{id}', 'Cancel one order.', true],
  ['DELETE', '/orders?symbol=&side=', 'Cancel all (optionally filtered).', true],
  ['GET', '/positions', 'Positions with mark, P&L, margin and delivery lots.', true],
  ['GET', '/fills?symbol=&limit=', 'Your executions, with liquidity flag, fee and realized P&L.', true],
  ['POST', '/blocks', 'Submit a block: {symbol, side, qty, price, counterparty, reference?}.', true],
  ['POST', '/otc', 'Broker-submitted OTC trade for clearing: {symbol, qty, price, buyer, seller, reference?}.', true],
  ['POST', '/blocks/{id}/affirm', 'Affirm as a principal; executes when both sides have affirmed.', true],
  ['POST', '/blocks/{id}/reject', 'Reject (principal) or withdraw (submitter).', true],
  ['GET', '/blocks?status=', 'Blocks and OTC trades you are party to.', true],
  ['GET', '/deliveries', 'Delivery obligations from expired positions.', true],
  ['POST', '/deliveries/{id}/tender', 'Seller: {location, documents: [{type, reference, hash}], attestation_signature?}.', true],
  ['POST', '/deliveries/{id}/accept', 'Buyer accepts the tender; invoice is paid.', true],
  ['POST', '/deliveries/{id}/dispute', 'Buyer disputes: {reason}.', true],
]

export default function ApiDocs() {
  const token = useToken()
  const [showTok, setShowTok] = useState(false)
  const sym = listedInstruments('CU')[0].symbol
  const restUrl = absoluteUrl(REST.replace(/^https?:\/\/[^/]+/, ''))
  const mcpUrl = absoluteUrl(MCP_URL.replace(/^https?:\/\/[^/]+/, ''))
  const wsAbs = restUrl.replace(/^http/, 'ws') + '/ws'
  const tok = token && showTok ? token : '<key_id>.<secret>'
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Developers</div>
          <h1 className="h1">API, WebSocket &amp; MCP</h1>
          <p className="lede" style={{ marginTop: 14, maxWidth: '72ch' }}>
            Everything the trading screen does goes through the same public API: REST for accounts, orders, positions and data;
            WebSocket for streaming books, trades, candles and your own orders and fills (and low-latency order entry); and an MCP
            server so agents get the same order entry and market data. All free.
          </p>
          {token && (
            <p className="small" style={{ marginTop: 14 }}>
              You have a key in this browser. <a style={{ color: 'var(--lime)', cursor: 'pointer' }} onClick={() => setShowTok((s) => !s)}>{showTok ? 'Hide it in the examples' : 'Fill it into the examples'}</a>
            </p>
          )}
        </div>
      </section>

      <section className="section tight">
        <div className="wrap split top">
          <div>
            <div className="eyebrow">Quickstart</div>
            <div className="code">{`# 1. open a paper account (returns api_key.token once)
curl -s -X POST ${restUrl}/accounts \\
  -H 'content-type: application/json' -d '{"name":"my-bot"}'

# 2. look at the book
curl -s "${restUrl}/book/${sym}?depth=5"

# 3. buy 5 contracts with a limit order
curl -s -X POST ${restUrl}/orders \\
  -H "authorization: Bearer ${tok}" \\
  -H 'content-type: application/json' \\
  -d '{"symbol":"${sym}","side":"buy","type":"limit",
       "price":10800,"qty":5,"client_order_id":"bot-1"}'

# 4. move it (keeps the order id)
curl -s -X PATCH ${restUrl}/orders/bot-1 \\
  -H "authorization: Bearer ${tok}" \\
  -H 'content-type: application/json' -d '{"price":10810}'

# 5. positions
curl -s ${restUrl}/positions -H "authorization: Bearer ${tok}"`}</div>
          </div>
          <div>
            <div className="eyebrow">Conventions</div>
            <table className="kv"><tbody>
              <tr><td>Base URL</td><td className="mono small">{restUrl}</td></tr>
              <tr><td>Auth</td><td><code>Authorization: Bearer &lt;key_id&gt;.&lt;secret&gt;</code>. Keys are <code>trade</code> or <code>read</code>. Only a SHA-256 of the secret is stored.</td></tr>
              <tr><td>Envelope</td><td><code>{'{ ok, mode, data }'}</code> or <code>{'{ ok: false, mode, error: { code, message } }'}</code></td></tr>
              <tr><td>Symbols</td><td>Root + month code + 2-digit year: <code>{sym}</code>. Month codes F G H J K M N Q U V X Z.</td></tr>
              <tr><td>Prices / quantities</td><td>Prices in the product's price unit, multiples of the tick. Quantities are whole contracts.</td></tr>
              <tr><td>Times</td><td>ISO 8601 UTC.</td></tr>
              <tr><td>Rate limits</td><td>{P.restRateLimitPerSec} REST req/s per key (or IP); 100 WS messages/s per connection; 30 MCP calls/s. 429 with <code>retry-after</code>.</td></tr>
              <tr><td>CORS</td><td>Open (<code>*</code>). No cookies are used anywhere.</td></tr>
              <tr><td>Errors</td><td><code>price_band</code>, <code>bad_tick</code>, <code>insufficient_margin</code>, <code>post_only</code>, <code>reduce_only</code>, <code>not_trading</code>, <code>unknown_order</code>, <code>rate_limited</code>, …</td></tr>
            </tbody></table>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">REST · market data (no auth)</div>
          {PUBLIC.map(([m, p, d]) => <div className="endpoint" key={m + p}><span className={`m ${m}`}>{m}</span><span>{p}</span><span className="d">{d}</span></div>)}
          <div className="eyebrow" style={{ marginTop: 36 }}>REST · trading &amp; account</div>
          {PRIVATE.map(([m, p, d, a]) => <div className="endpoint" key={m + p}><span className={`m ${m}`}>{m}</span><span>{p}{a ? <span className="auth">key</span> : null}</span><span className="d">{d}</span></div>)}
        </div>
      </section>

      <section className="section tight" id="ws">
        <div className="wrap split top">
          <div>
            <div className="eyebrow">WebSocket</div>
            <p className="muted" style={{ marginBottom: 14 }}>
              One connection at <code>{wsAbs}</code>. Subscribe to public channels; each subscription first sends a <code>snapshot</code>,
              then <code>update</code>s. L2 book updates carry absolute level sizes (0 = remove) and a per-symbol <code>seq</code> — apply
              updates with <code>seq</code> greater than the snapshot's. Authenticate to receive your private streams and to place orders.
            </p>
            <table className="kv"><tbody>
              <tr><td className="mono">tickers</td><td>all tickers, every second</td></tr>
              <tr><td className="mono">ticker:{'{sym}'}</td><td>one ticker, every second</td></tr>
              <tr><td className="mono">book:{'{sym}'}</td><td>L2 snapshot (100 levels) + coalesced deltas every 100 ms</td></tr>
              <tr><td className="mono">book3:{'{sym}'}</td><td>L3 snapshot + add / modify / remove events</td></tr>
              <tr><td className="mono">trades:{'{sym}'}</td><td>every print</td></tr>
              <tr><td className="mono">candles:{'{sym}'}:{'{iv}'}</td><td>current candle on every print</td></tr>
              <tr><td className="mono">orders · fills · positions · account · blocks · deliveries</td><td>private, after <code>auth</code></td></tr>
            </tbody></table>
          </div>
          <div className="code">{`const ws = new WebSocket('${wsAbs}')
ws.onopen = () => {
  ws.send(JSON.stringify({ op: 'subscribe', id: 1,
    channels: ['book:${sym}', 'trades:${sym}'] }))
  ws.send(JSON.stringify({ op: 'auth', id: 2,
    token: '${tok}' }))
}
ws.onmessage = (e) => {
  const m = JSON.parse(e.data)
  // { channel, type: 'snapshot' | 'update', data }
  // { type: 'response', id, ok, result | error }
}

// order entry over the socket
ws.send(JSON.stringify({ op: 'place', id: 3, args: {
  symbol: '${sym}', side: 'sell', type: 'limit',
  price: 10900, qty: 2, post_only: true } }))
ws.send(JSON.stringify({ op: 'replace', id: 4,
  args: { order_id: '<id>', price: 10895 } }))
ws.send(JSON.stringify({ op: 'cancel', id: 5,
  args: { order_id: '<id>' } }))
ws.send(JSON.stringify({ op: 'cancel_all', id: 6,
  args: { symbol: '${sym}' } }))`}</div>
        </div>
      </section>

      <section className="section tight" id="mcp">
        <div className="wrap split top">
          <div>
            <div className="eyebrow">MCP server for agents</div>
            <p className="muted" style={{ marginBottom: 14 }}>
              Streamable HTTP at <code>{mcpUrl}</code> (JSON-RPC 2.0, protocol 2025-06-18). Public tools work without credentials; trading tools
              read the same bearer key as the API. Give an agent a <code>read</code> key to let it watch markets without trading.
            </p>
            <table className="kv"><tbody>
              <tr><td>Market data</td><td className="mono small">list_products, get_contract_spec, get_ticker, get_order_book, get_trades, get_candles, quote</td></tr>
              <tr><td>Trading</td><td className="mono small">place_order, replace_order, cancel_order, cancel_all_orders</td></tr>
              <tr><td>Account</td><td className="mono small">get_account, get_positions, get_open_orders, get_fills, list_deliveries</td></tr>
              <tr><td>Blocks</td><td className="mono small">submit_block_trade, affirm_block_trade</td></tr>
            </tbody></table>
          </div>
          <div style={{ display: 'grid', gap: 14 }}>
            <div className="code">{`# Claude Code
claude mcp add --transport http cargocredit-exchange \\
  ${mcpUrl} \\
  --header "Authorization: Bearer ${tok}"`}</div>
            <div className="code">{`// any MCP client config
{
  "mcpServers": {
    "cargocredit-exchange": {
      "type": "http",
      "url": "${mcpUrl}",
      "headers": { "Authorization": "Bearer ${tok}" }
    }
  }
}`}</div>
            <div className="code">{`curl -s -X POST ${mcpUrl} -H 'content-type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"quote","arguments":
         {"symbol":"${sym}","side":"buy","qty":50}}}'`}</div>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <p className="small muted">Paper mode: every response carries <code>"mode": "paper"</code>. Need a key? <Link to="/exchange/account" style={{ color: 'var(--lime)' }}>Account</Link>.</p>
        </div>
      </section>
    </main>
  )
}
