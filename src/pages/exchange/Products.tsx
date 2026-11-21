import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, PRODUCTS, feeBps, formatPrice, listedInstruments, MONTH_NAMES } from '../../../shared/exchange-spec.mjs'
import { pct, useTickers } from '../../exchange/api'
import { ExchangeSubnav } from '../../exchange/components'

export default function Products() {
  const [cat, setCat] = useState<string | null>(null)
  const [view, setView] = useState<'cards' | 'table'>('cards')
  const tickers = useTickers()
  const list = PRODUCTS.filter((p) => !cat || p.category === cat)
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Contract specifications</div>
          <h1 className="h1">Products</h1>
          <p className="lede" style={{ marginTop: 14, maxWidth: '70ch' }}>
            Expiry, tick size, contract size, price bands, margin, fees and delivery terms for every listed contract. All products are
            physically delivered; three consecutive monthly contracts are listed at any time.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 26 }}>
            <div className="chips">
              <button className={`chip ${!cat ? 'on' : ''}`} onClick={() => setCat(null)}>All</button>
              {CATEGORIES.map((c) => <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>{c.label}</button>)}
            </div>
            <div className="chips">
              <button className={`chip ${view === 'cards' ? 'on' : ''}`} onClick={() => setView('cards')}>Cards</button>
              <button className={`chip ${view === 'table' ? 'on' : ''}`} onClick={() => setView('table')}>Table</button>
            </div>
          </div>
        </div>
      </section>
      <section className="section tight" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {view === 'cards' ? (
            <div className="spec-grid">
              {list.map((p) => {
                const ins = listedInstruments(p.root)
                const t = tickers[ins[0].symbol]
                return (
                  <Link key={p.root} to={`/exchange/products/${p.root}`} className="spec-card">
                    <div className="r"><span className="root">{p.root}</span><span className="mono small">{t ? <>{formatPrice(t.last ?? t.mark, p.tick)} <span className={(t.change_pct_24h ?? 0) >= 0 ? 'up' : 'down'}>{pct(t.change_pct_24h)}</span></> : <span style={{ color: 'var(--faint)' }}>{CATEGORIES.find((c) => c.id === p.category)?.label}</span>}</span></div>
                    <h3>{p.name}</h3>
                    <p>{p.blurb}</p>
                    <dl>
                      <dt>Contract</dt><dd>{p.contractSize} {p.unit}</dd>
                      <dt>Tick</dt><dd>{p.tick} {p.priceUnit} (${(p.tick * p.contractSize).toFixed(2)})</dd>
                      <dt>Margin IM / MM</dt><dd>{(p.imPct * 100).toFixed(0)}% / {(p.mmPct * 100).toFixed(0)}% ({(1 / p.imPct).toFixed(1)}×)</dd>
                      <dt>Price band</dt><dd>±{(p.bandPct * 100).toFixed(0)}% daily</dd>
                      <dt>Fee</dt><dd>${p.takerFee.toFixed(2)} taker · $0 maker ({feeBps(p).toFixed(2)} bp)</dd>
                      <dt>Delivery lot</dt><dd>{p.deliveryLot} contracts = {(p.deliveryLot * p.contractSize).toLocaleString()} {p.unit}</dd>
                      <dt>Listed</dt><dd>{ins.map((i) => `${MONTH_NAMES[i.month]} ${String(i.year).slice(2)}`).join(' · ')}</dd>
                    </dl>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Product</th><th>Symbol</th><th>Contract</th><th>Tick</th><th>IM / MM</th><th>Band</th><th>Taker fee</th><th>Delivery lot</th><th>Expiry day</th><th>Locations</th></tr></thead>
                <tbody>{list.map((p) => (
                  <tr key={p.root}>
                    <td><Link to={`/exchange/products/${p.root}`}>{p.name}</Link></td>
                    <td className="mono">{p.root}</td><td>{p.contractSize} {p.unit}</td><td className="mono">{p.tick}</td>
                    <td>{(p.imPct * 100).toFixed(0)}% / {(p.mmPct * 100).toFixed(0)}%</td><td>±{(p.bandPct * 100).toFixed(0)}%</td>
                    <td>${p.takerFee.toFixed(2)}</td><td>{p.deliveryLot}</td><td>{p.expiryDay}th</td>
                    <td className="small muted">{p.locations.slice(0, 3).join(', ')}{p.locations.length > 3 ? '…' : ''}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
