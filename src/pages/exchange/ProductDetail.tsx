import { Link, useParams } from 'react-router-dom'
import { CATEGORIES, DOCUMENT_LABELS, EXCHANGE_PARAMS, PRODUCT_BY_ROOT, feeBps, formatPrice, listedInstruments, type DocumentType } from '../../../shared/exchange-spec.mjs'
import { compact, num, pct, timeLeft, useCandles, useTickers, usd } from '../../exchange/api'
import { CandleChart, ExchangeSubnav } from '../../exchange/components'

export default function ProductDetail() {
  const { root = '' } = useParams()
  const p = PRODUCT_BY_ROOT[root.toUpperCase()]
  const tickers = useTickers()
  const ins = p ? listedInstruments(p.root) : []
  const candles = useCandles(ins[0]?.symbol ?? null, '1h')
  if (!p) {
    return <main><ExchangeSubnav /><section className="section"><div className="wrap"><h1 className="h1">Unknown product</h1><p className="lede" style={{ marginTop: 12 }}><Link to="/exchange/products" style={{ color: 'var(--lime)' }}>Back to all products</Link></p></div></section></main>
  }
  const t0 = tickers[ins[0].symbol]
  const ref = t0?.mark ?? p.referencePrice
  const notional = p.contractSize * ref
  const lotQty = p.deliveryLot * p.contractSize
  const rows: [string, string][] = [
    ['Symbol', `${p.root} + month code + year (e.g. ${ins[0].symbol})`],
    ['Contract size', `${p.contractSize} ${p.unit}`],
    ['Price quotation', p.priceUnit],
    ['Minimum tick', `${p.tick} ${p.priceUnit} = $${(p.tick * p.contractSize).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} per contract`],
    ['Contract months', `${p.listedMonths} consecutive monthly contracts`],
    ['Last trading time', `${p.expiryDay}th of the contract month, 17:00 UTC (preceding business day if a weekend)`],
    ['Settlement', 'Physical delivery of whole delivery lots; odd lots cash-settled at the final settlement price'],
    ['Final settlement price', 'VWAP of central-order-book trades in the 30 minutes before last trading time; mark price if none'],
    ['Delivery lot', `${p.deliveryLot} contracts = ${lotQty.toLocaleString()} ${p.unit}`],
    ['Delivery period', `${p.deliveryDays} days after last trading time (tender deadline)`],
    ['Initial / maintenance margin', `${(p.imPct * 100).toFixed(0)}% / ${(p.mmPct * 100).toFixed(0)}% of notional (max leverage ${(1 / p.imPct).toFixed(1)}×)`],
    ['Daily price band', `±${(p.bandPct * 100).toFixed(0)}% around the daily settlement price; orders outside are rejected, market orders sweep only to the band`],
    ['Block minimum', `${p.blockMin} contracts`],
    ['Fees', `$${p.takerFee.toFixed(2)} taker / $0 maker per contract per side (${feeBps(p).toFixed(2)} bp); delivery $${p.deliveryFee} per lot per side`],
    ['Trading hours', '24/7 continuous trading; daily settlement at 00:00 UTC'],
  ]
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">{CATEGORIES.find((c) => c.id === p.category)?.label} · {p.root}</div>
          <h1 className="h1">{p.name}</h1>
          <p className="lede" style={{ marginTop: 12, maxWidth: '70ch' }}>{p.blurb}</p>
          <div className="btn-row" style={{ marginTop: 22 }}>
            <Link to={`/exchange/trade/${ins[0].symbol}`} className="btn primary">Trade {ins[0].symbol}</Link>
            <Link to="/exchange/products" className="btn ghost">All products</Link>
          </div>
        </div>
      </section>

      <section className="section tight" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Contract</th><th>Last</th><th>24h</th><th>Bid / Ask</th><th>Volume 24h</th><th>Open interest</th><th>Last trading</th><th>Tender deadline</th><th /></tr></thead>
              <tbody>{ins.map((i) => {
                const t = tickers[i.symbol]
                return (
                  <tr key={i.symbol}>
                    <td className="mono">{i.symbol}<div className="small muted" style={{ fontFamily: 'var(--font)' }}>{i.label.replace(p.name + ' ', '')}</div></td>
                    <td className="mono">{formatPrice(t?.last, p.tick)}</td>
                    <td className={`mono ${(t?.change_pct_24h ?? 0) >= 0 ? 'ok' : 'bad'}`}>{pct(t?.change_pct_24h)}</td>
                    <td className="mono">{formatPrice(t?.bid, p.tick)} / {formatPrice(t?.ask, p.tick)}</td>
                    <td className="mono">{num(t?.volume_24h)} <span className="muted">({compact(t?.notional_24h)})</span></td>
                    <td className="mono">{num(t?.open_interest)}</td>
                    <td>{new Date(i.expiry).toUTCString().slice(5, 22)}<div className="small muted">{timeLeft(i.expiry)}</div></td>
                    <td>{new Date(i.deliveryEnd).toUTCString().slice(5, 16)}</td>
                    <td><Link to={`/exchange/trade/${i.symbol}`} className="btn sm">Trade</Link></td>
                  </tr>
                )
              })}</tbody>
            </table>
          </div>
          <div className="card" style={{ marginTop: 18, padding: 0, height: 320, display: 'flex' }}>
            <CandleChart candles={candles} tickDecimals={String(p.tick).split('.')[1]?.length ?? 0} />
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap split top">
          <div>
            <div className="eyebrow">Specification</div>
            <table className="kv"><tbody>{rows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
          </div>
          <div style={{ display: 'grid', gap: 18 }}>
            <div className="card">
              <div className="eyebrow">Deliverable quality</div>
              <p style={{ color: 'var(--ink-2)' }}>{p.quality}</p>
            </div>
            <div className="card">
              <div className="eyebrow">Delivery locations</div>
              <div className="chips">{p.locations.map((l) => <span key={l} className="chip">{l}</span>)}</div>
            </div>
            <div className="card">
              <div className="eyebrow">Tender documents</div>
              <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--ink-2)', display: 'grid', gap: 4 }}>
                {p.documents.map((d) => <li key={d}>{DOCUMENT_LABELS[d as DocumentType]}</li>)}
              </ul>
              <p className="small" style={{ marginTop: 10 }}>Submitted as content hashes; may carry a registered attestor's signature over the set.</p>
            </div>
            <div className="card">
              <div className="eyebrow">Worked example</div>
              <table className="kv"><tbody>
                <tr><td>One contract at {formatPrice(ref, p.tick)}</td><td>{usd(notional)} notional</td></tr>
                <tr><td>Initial margin</td><td>{usd(notional * p.imPct)}</td></tr>
                <tr><td>Round-trip taker fees</td><td>{usd(p.takerFee * 2)}</td></tr>
                <tr><td>One tick move</td><td>{usd(p.tick * p.contractSize, 4)}</td></tr>
                <tr><td>One delivery lot ({lotQty.toLocaleString()} {p.unit})</td><td>{usd(lotQty * ref, 0)} invoice</td></tr>
                <tr><td>Seller performance bond</td><td>{usd(lotQty * ref * EXCHANGE_PARAMS.sellerPerformanceBondPct, 0)}</td></tr>
              </tbody></table>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
