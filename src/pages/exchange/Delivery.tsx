import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DOCUMENT_LABELS, EXCHANGE_PARAMS as P, PRODUCTS, type DocumentType } from '../../../shared/exchange-spec.mjs'
import { api, num, timeLeft, usd, usePrivate, type Delivery as D } from '../../exchange/api'
import { ExchangeSubnav } from '../../exchange/components'

async function sha256File(f: File) {
  const buf = await f.arrayBuffer()
  const h = await crypto.subtle.digest('SHA-256', buf)
  return '0x' + [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function Delivery() {
  const priv = usePrivate()
  return (
    <main>
      <ExchangeSubnav />
      <section className="section tight">
        <div className="wrap split top">
          <div>
            <div className="eyebrow">Physical delivery</div>
            <h1 className="h1">From futures position <em style={{ color: 'var(--lime)' }}>to title.</em></h1>
            <p className="lede" style={{ marginTop: 14 }}>
              Every contract is physically deliverable. Positions held through the last trading time are marked to the final settlement
              price; whole delivery lots are paired short-to-long, and the seller tenders title and quality documents to the buyer through
              the clearing house. Documents never leave your systems — the exchange records their hashes and, where present, an attestor's
              signature over the set.
            </p>
          </div>
          <div className="card">
            <div className="eyebrow">Parameters</div>
            <table className="kv"><tbody>
              <tr><td>Buyer collateral at allocation</td><td>100% of invoice, locked</td></tr>
              <tr><td>Seller performance bond</td><td>{(P.sellerPerformanceBondPct * 100).toFixed(0)}% of invoice, locked</td></tr>
              <tr><td>Tender deadline</td><td>per product, {Math.min(...PRODUCTS.map((p) => p.deliveryDays))}–{Math.max(...PRODUCTS.map((p) => p.deliveryDays))} days after expiry</td></tr>
              <tr><td>Buyer review window</td><td>{P.buyerAcceptHours} hours; silence = acceptance</td></tr>
              <tr><td>Failure to tender</td><td>seller pays {(P.deliveryFailPenaltyPct * 100).toFixed(0)}% of invoice to buyer</td></tr>
              <tr><td>Odd lots</td><td>cash-settled at the final settlement price</td></tr>
              <tr><td>Attestation</td><td>optional EIP-191 signature by a registered inspector / terminal over <code>cargocredit-delivery:&lt;id&gt;:&lt;sorted hashes&gt;</code></td></tr>
            </tbody></table>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Your deliveries</div>
          {!priv.token ? <p className="muted">Sign in on the <Link to="/exchange/account" style={{ color: 'var(--lime)' }}>account page</Link> to manage deliveries.</p>
            : priv.deliveries.length === 0 ? <p className="muted">No delivery obligations. Hold a position of at least one delivery lot through expiry to take or make delivery.</p>
              : <div style={{ display: 'grid', gap: 14 }}>{priv.deliveries.map((d) => <DeliveryCard key={d.id} d={d} onChange={priv.reload} />)}</div>}
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <div className="eyebrow">Delivery terms by product</div>
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Product</th><th>Delivery lot</th><th>Locations</th><th>Documents</th><th>Tender within</th></tr></thead>
              <tbody>{PRODUCTS.map((p) => (
                <tr key={p.root}>
                  <td data-label="Product"><Link to={`/exchange/products/${p.root}`}>{p.name}</Link></td>
                  <td data-label="Delivery lot">{p.deliveryLot} × {p.contractSize} {p.unit} = {(p.deliveryLot * p.contractSize).toLocaleString()} {p.unit}</td>
                  <td data-label="Locations" className="small">{p.locations.join(', ')}</td>
                  <td data-label="Documents" className="small">{p.documents.map((d) => DOCUMENT_LABELS[d as DocumentType]).join('; ')}</td>
                  <td data-label="Tender within">{p.deliveryDays} days</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}

function DeliveryCard({ d, onChange }: { d: D; onChange: () => void }) {
  const [loc, setLoc] = useState(d.eligible_locations[0] ?? '')
  const [docs, setDocs] = useState<Record<string, { reference: string; hash: string }>>(Object.fromEntries(d.required_documents.map((t) => [t, { reference: '', hash: '' }])))
  const [sig, setSig] = useState('')
  const [reason, setReason] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const act = async (fn: () => Promise<unknown>, ok: string) => {
    setMsg(null)
    try { await fn(); setMsg({ ok: true, text: ok }); onChange() } catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : 'failed' }) }
  }
  const deadline = d.status === 'awaiting_tender' ? `tender by ${new Date(d.tender_deadline).toUTCString().slice(5, 22)} (${timeLeft(d.tender_deadline)})`
    : d.status === 'tendered' && d.accept_deadline ? `buyer review until ${new Date(d.accept_deadline).toUTCString().slice(5, 22)} (${timeLeft(d.accept_deadline)})` : d.resolution ?? ''
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>{d.role === 'seller' ? 'You deliver' : 'You receive'} · {d.symbol}</div>
          <h3 style={{ fontSize: 20 }}>{num(d.quantity, 2)} {d.unit} {d.product} · {d.lots} lot{d.lots > 1 ? 's' : ''}</h3>
          <p className="small">Invoice {usd(d.invoice)} at {d.price} · {d.status.replace('_', ' ')} · {deadline}</p>
        </div>
        <span className={`pill ${d.status === 'completed' ? '' : d.status === 'failed' || d.status === 'disputed' ? 'bad' : 'amber'}`}><span className="dot" />{d.status.replace('_', ' ')}</span>
      </div>
      {d.documents.length > 0 && (
        <table className="xtable" style={{ marginTop: 12 }}><thead><tr><th>Document</th><th>Reference</th><th>Hash</th></tr></thead>
          <tbody>{d.documents.map((x) => <tr key={x.type}><td>{DOCUMENT_LABELS[x.type as DocumentType] ?? x.type}</td><td>{x.reference}</td><td>{x.hash.slice(0, 18)}…</td></tr>)}</tbody></table>
      )}
      {d.location && <p className="small" style={{ marginTop: 8 }}>Location: {d.location}{d.attestor ? ` · attested by ${d.attestor}` : ''}</p>}

      {d.role === 'seller' && d.status === 'awaiting_tender' && (
        <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
          <label className="field">Delivery location
            <select value={loc} onChange={(e) => setLoc(e.target.value)}>{d.eligible_locations.map((l) => <option key={l}>{l}</option>)}</select>
          </label>
          {d.required_documents.map((t) => (
            <div key={t} className="grid cols-3" style={{ alignItems: 'end' }}>
              <label className="field">{DOCUMENT_LABELS[t as DocumentType]} — reference<input value={docs[t].reference} onChange={(e) => setDocs({ ...docs, [t]: { ...docs[t], reference: e.target.value } })} placeholder="e.g. WR-RTM-2026-0412" /></label>
              <label className="field">File (hashed locally, never uploaded)<input type="file" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const hash = await sha256File(f); setDocs((s) => ({ ...s, [t]: { reference: s[t].reference || f.name, hash } })) } }} /></label>
              <label className="field">or paste hash<input value={docs[t].hash} onChange={(e) => setDocs({ ...docs, [t]: { ...docs[t], hash: e.target.value.trim() } })} placeholder="0x…" /></label>
            </div>
          ))}
          <label className="field">Attestor signature (optional)<input value={sig} onChange={(e) => setSig(e.target.value.trim())} placeholder="0x… EIP-191 signature by a registered inspector" /></label>
          <div><button className="btn primary sm" onClick={() => act(() => api('POST', `/deliveries/${d.id}/tender`, {
            location: loc, documents: Object.entries(docs).map(([type, v]) => ({ type, ...v })), attestation_signature: sig || undefined,
          }), 'Tender submitted.')}>Submit tender</button></div>
        </div>
      )}
      {d.role === 'buyer' && d.status === 'tendered' && (
        <div style={{ marginTop: 16, display: 'grid', gap: 10, maxWidth: 560 }}>
          <div className="btn-row"><button className="btn primary sm" onClick={() => act(() => api('POST', `/deliveries/${d.id}/accept`, {}), 'Accepted; invoice paid.')}>Accept and pay</button></div>
          <label className="field">Dispute reason<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. assay below contract grade" /></label>
          <div><button className="btn sm" disabled={!reason} onClick={() => act(() => api('POST', `/deliveries/${d.id}/dispute`, { reason }), 'Dispute filed with the clearing house.')}>Dispute</button></div>
        </div>
      )}
      {msg && <div className={`msg ${msg.ok ? 'ok' : 'err'}`} style={{ marginTop: 10 }}>{msg.text}</div>}
    </div>
  )
}
