import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Address, Hex } from 'viem'
import { DOCS, DOMAIN, advance, attest, cargoId, makeAttestor, short, verify, type Attestation, type Attestor, type Role } from '../lib/issuance'
import { LienBook, commitment, randomSalt } from '../lib/lien'
import { fmt, fmtM } from '../lib/frankencoin'
import { BASE, deal } from '../lib/note'
import { DEAL, P } from '../deals'
import { useLeadRate } from '../lib/useLeadRate'
import { ArtGrid } from '../graphics/art'

const ROLES: { role: Role; label: string }[] = [
  { role: 'inspector', label: P.inspector.name },
  { role: 'terminal', label: P.terminal.name },
  { role: 'carrier', label: `${P.carrier.name} / eBL platform` },
  { role: 'bank', label: `${P.bank.name} (LC issuer)` },
  { role: 'registrar', label: P.registrar.name },
  { role: 'trader', label: `${P.trader.name} (${P.trader.where})` },
]

function download(name: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = name; a.click(); URL.revokeObjectURL(a.href)
}

export default function Desk() {
  const [params] = useSearchParams()
  const check = params.get('check')
  const [attestors, setAttestors] = useState<Attestor[] | null>(null)
  const [trader, setTrader] = useState(`${P.trader.name} (${P.trader.where})`)
  const [commodity, setCommodity] = useState(DEAL.trade.commodityShort)
  const [quantity, setQuantity] = useState(`${DEAL.trade.tonnes} t · ${Math.ceil(DEAL.trade.tonnes / DEAL.trade.tonnesPerUnit)} ${DEAL.trade.unit}s`)
  const [route, setRoute] = useState(DEAL.corridor.route)
  const [salt] = useState(randomSalt())
  const [cargoUsd, setCargoUsd] = useState(DEAL.contractUsd)
  const [texts, setTexts] = useState<Record<string, string>>(() => Object.fromEntries(DOCS.map((d) => [d.key, d.sample])))
  const [atts, setAtts] = useState<Record<string, Attestation>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [signerOverride, setSignerOverride] = useState<Record<string, Role>>({})
  const [narr, setNarr] = useState('')

  useEffect(() => { setAttestors(ROLES.map((r) => makeAttestor(r.role, r.label))) }, [])
  const registry = useMemo(() => {
    const m = new Map<Address, Role>()
    attestors?.filter((a) => a.role !== 'trader').forEach((a) => m.set(a.account.address, a.role))
    return m
  }, [attestors])
  const cargo: Hex = useMemo(() => cargoId(trader, commodity, quantity, route, salt), [trader, commodity, quantity, route, salt])

  const sign = async (key: string) => {
    if (!attestors) return
    const spec = DOCS.find((d) => d.key === key)!
    const role = signerOverride[key] ?? spec.role
    const a = attestors.find((x) => x.role === role)!
    setBusy(key)
    const att = await attest(a, cargo, spec, texts[key])
    const v = await verify(att, cargo, registry)
    setAtts((s) => ({ ...s, [key]: v }))
    setBusy(null)
    setNarr(v.valid ? `${a.label} signed ${spec.title.toLowerCase()} as ${role}. Signature verified against the attestor registry.` : `Rejected: ${v.reason}.`)
  }
  const signAll = async () => { for (const d of DOCS) await sign(d.key) }
  const reverifyAll = async () => {
    const out: Record<string, Attestation> = {}
    for (const [k, a] of Object.entries(atts)) out[k] = await verify(a, cargo, registry)
    setAtts(out)
  }
  const editText = (key: string, t: string) => {
    setTexts((s) => ({ ...s, [key]: t }))
    setAtts((s) => (s[key] ? { ...s, [key]: { ...s[key], text: t, tampered: true } } : s))
  }

  // scripted checks from the landing page
  useEffect(() => {
    if (!attestors || !check) return
    ;(async () => {
      if (check === 'forge') {
        await signAll()
        setTexts((s) => ({ ...s, ebl: s.ebl.replace('99.6 t', '199.6 t') }))
        setAtts((s) => ({ ...s, ebl: { ...s.ebl, text: s.ebl.text.replace('99.6 t', '199.6 t'), tampered: true } }))
        setNarr('The eBL now says 199.6 t instead of 99.6 t. Press “Re-verify all” and watch the signature fail.')
      } else if (check === 'self') {
        setSignerOverride({ assay: 'trader' })
        setNarr(`${P.trader.name} is about to sign the assay with its own key. Press “Sign” on the inspection row.`)
      } else if (check === 'lien') {
        setNarr('Scroll to the lien registry: request the same commitment twice.')
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attestors, check])

  const valid = Object.fromEntries(Object.entries(atts).map(([k, a]) => [k, a.valid === true && !a.tampered]))
  const adv = advance(valid)
  const { leadRate, live } = useLeadRate()
  const terms = deal({ ...BASE, cargoUsd, advanceCap: adv.pct }, leadRate)
  const drawnNow = adv.pct === 0 ? 0 : Math.min(terms.loan, cargoUsd * (adv.pct / 100))

  const pkg = () => JSON.stringify({
    protocol: 'CargoCredit', domain: DOMAIN, cargo, trader, commodity, quantity, route, salt, cargoUsd,
    attestors: attestors?.map((a) => ({ role: a.role, label: a.label, address: a.account.address, provenance: a.provenance })),
    attestations: Object.values(atts).map(({ text, ...a }) => ({ ...a, document: text })),
    advancePct: adv.pct,
    note: { limitUsd: terms.limit, drawnUsd: drawnNow, totalChf: terms.total, seniorChf: terms.senior, juniorChf: terms.junior, couponPct: terms.coupon, leadRatePct: leadRate, expectedRedemptionDay: terms.redeemDay, legalFinalDay: terms.legalFinal, seniorDueChf: terms.seniorDue, borrowerRatePct: BASE.rate, dayCount: 'ACT/360', arrangementFeePct: BASE.feePct, fxForward: terms.forward },
  }, null, 2)

  return (
    <main>
      <section className="section tight" style={{ paddingBottom: 24 }}>
        <div className="bg-grid" />
        <div className="wrap split" style={{ position: 'relative', gap: 'clamp(24px, 4vw, 56px)' }}>
          <div>
            <div className="eyebrow">Issuance desk</div>
            <h1 className="h1">Issue a note against <em style={{ fontStyle: 'italic', color: 'var(--lime)' }}>one cargo.</em></h1>
            <p className="lede" style={{ marginTop: 14 }}>
              Every party that issues a document signs its hash as EIP-712 typed data. The protocol verifies the signature, checks the signer is registered for that role, and only then lets the document count toward the advance. Keys here are generated in your browser and labelled SIMULATED; nothing leaves this page.
            </p>
            <div className="btn-row" style={{ marginTop: 18 }}>
              <span className="pill amber"><span className="dot" />attestor keys: SIMULATED (production: attestor wallets / HSMs)</span>
              <span className="pill"><span className="dot" />cargo {short(cargo)}</span>
            </div>
          </div>
          <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--line)', maxHeight: 300 }}><ArtGrid /></div>
        </div>
      </section>

      <section className="section tight" style={{ paddingTop: 12 }}>
        <div className="wrap desk-grid">
          <div style={{ display: 'grid', gap: 16 }}>
            {/* STEP 1 */}
            <div className="card ink">
              <div className="eyebrow muted" style={{ marginBottom: 10 }}>1 · The trader registers a cargo</div>
              <div className="grid two-m" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <label className="field">Trader (KYC-verified)<input value={trader} onChange={(e) => setTrader(e.target.value)} /></label>
                <label className="field">Sale contract value under the LC (USD)<input type="number" step={10000} value={cargoUsd} onChange={(e) => setCargoUsd(+e.target.value || 0)} /></label>
                <label className="field">Commodity<input value={commodity} onChange={(e) => setCommodity(e.target.value)} /></label>
                <label className="field">Quantity<input value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>
                <label className="field" style={{ gridColumn: '1/-1' }}>Route<input value={route} onChange={(e) => setRoute(e.target.value)} /></label>
              </div>
              <p className="small muted" style={{ marginTop: 10 }}>On-chain the cargo is only <span className="mono">{short(cargo, 14)}</span> = keccak256(trader ‖ commodity ‖ quantity ‖ route ‖ salt). The description stays with the trader and the lender.</p>
            </div>

            {/* STEP 2 */}
            <div className="card ink" style={{ padding: 0 }}>
              <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div className="eyebrow muted" style={{ margin: 0 }}>2 · Attestors sign the documents</div>
                <div className="btn-row">
                  <button className="btn sm primary" onClick={signAll} disabled={!attestors || !!busy}>Sign all five</button>
                  <button className="btn sm" onClick={reverifyAll} disabled={!Object.keys(atts).length}>Re-verify all</button>
                </div>
              </div>
              {DOCS.map((d) => {
                const a = atts[d.key]
                const state = !a ? 'none' : a.tampered ? 'tampered' : a.valid ? 'ok' : 'bad'
                const role = signerOverride[d.key] ?? d.role
                return (
                  <div key={d.key} className={'doc ' + state}>
                    <div className="doc-head">
                      <div>
                        <b>{d.title}</b>
                        <div className="small muted">{d.who} · {d.law}</div>
                      </div>
                      <div className="btn-row" style={{ alignItems: 'center' }}>
                        <select className="signer" value={role} onChange={(e) => setSignerOverride((s) => ({ ...s, [d.key]: e.target.value as Role }))} aria-label="signer">
                          {ROLES.map((r) => <option key={r.role} value={r.role}>{r.label}</option>)}
                        </select>
                        <button className="btn sm" onClick={() => sign(d.key)} disabled={!attestors || busy === d.key}>{busy === d.key ? 'Signing…' : 'Sign'}</button>
                      </div>
                    </div>
                    <textarea className="doc-text" value={texts[d.key]} onChange={(e) => editText(d.key, e.target.value)} rows={2} spellCheck={false} />
                    <div className="doc-foot mono">
                      <span>hash {short(a ? a.docHash : '0x' + '0'.repeat(64), 12)}</span>
                      {a && <span>signer {short(a.signer, 8)} · {a.role}</span>}
                      <span className={'sig ' + (state === 'ok' ? 'good' : state === 'none' ? '' : 'badsig')}>
                        {state === 'none' ? 'unsigned' : state === 'tampered' ? 'edited after signing — re-verify' : state === 'ok' ? 'verified · registered ' + a!.role : 'rejected'}
                      </span>
                      {a && a.valid === false && <span style={{ color: 'var(--bad)', flexBasis: '100%' }}>{a.reason}</span>}
                    </div>
                  </div>
                )
              })}
            </div>

            <LienDemo />
          </div>

          <aside style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
            <div className="card">
              <div className="eyebrow muted" style={{ marginBottom: 8 }}>3 · Advance against this cargo</div>
              <div className="bar"><i style={{ width: adv.pct + '%', background: adv.pct >= 80 ? 'var(--ok)' : adv.pct > 0 ? 'var(--amber)' : 'var(--bad)' }} /></div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 54, lineHeight: 1, margin: '10px 0 4px' }}>{adv.pct}%</div>
              <p className="muted small">{adv.why}</p>
            </div>
            <div className="card">
              <div className="eyebrow muted" style={{ marginBottom: 8 }}>Presentation under the credit</div>
              {(() => {
                const docs = DEAL.credit.documentsRequired
                const attested = docs.filter((d) => d.source === 'attestation')
                const ready = attested.filter((d) => d.attestationKey && valid[d.attestationKey]).length
                return (
                  <>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 30, lineHeight: 1, margin: '4px 0 6px' }}>{ready} of {attested.length}</div>
                    <p className="muted small" style={{ marginBottom: 10 }}>attested documents the credit calls for are signed and verified. The rest come from {P.trader.short} or the SPV. A complying presentation and a fully attested cargo are meant to be one event; the credit's rules ({DEAL.credit.rules}) and its expiry are unknown until the draft is seen.</p>
                    <ul className="log">
                      {docs.map((d) => {
                        const okk = d.source === 'attestation' ? !!(d.attestationKey && valid[d.attestationKey]) : null
                        return (
                          <li key={d.title}><span style={{ color: okk === null ? 'var(--muted)' : okk ? 'var(--ok)' : 'var(--bad)' }}>{okk === null ? '·' : okk ? '✓' : '✕'}</span><span className="small" style={{ color: 'var(--ink-2)', flex: 1, margin: '0 8px' }}>{d.title}</span><span className="muted small">{d.source === 'attestation' ? (okk ? 'verified' : 'unsigned') : d.source === 'trader' ? P.trader.short : 'SPV'}{d.electronic ? '' : ' · paper'}</span></li>
                        )
                      })}
                    </ul>
                  </>
                )
              })()}
            </div>
            <div className="card ink">
              <div className="eyebrow chf" style={{ marginBottom: 8 }}>4 · Note terms</div>
              <dl className="kv">
                <dt>Facility limit</dt><dd>US${fmt(terms.limit)} <span className="muted small">{adv.pct}% of the LC value</span></dd>
                <dt>Drawable now</dt><dd>US${fmt(drawnNow)} <span className="muted small">never more than the trader has paid out</span></dd>
                <dt>Note, total</dt><dd>CHF {fmt(terms.total)} <span className="muted small">at USD/CHF {BASE.usdchf0.toFixed(2)}</span></dd>
                <dt>Senior in ZCHF</dt><dd>{fmt(terms.senior)}</dd>
                <dt>Junior first-loss</dt><dd>{fmt(terms.junior)} <span className="muted small">{BASE.juniorPct}%, trader or sponsor</span></dd>
                <dt>Coupon</dt><dd>{terms.coupon.toFixed(2)}% p.a. <span className="muted small">lead rate {leadRate.toFixed(2)}%{live ? ' live' : ''} + {BASE.spread}% · ACT/365</span></dd>
                <dt>Borrower pays</dt><dd>{BASE.rate}% p.a. ACT/360 <span className="muted small">+ {BASE.feePct}% fee once · {BASE.minDays}-day minimum</span></dd>
                <dt>Senior due, day {terms.redeemDay}</dt><dd>{fmtM(terms.seniorDue)} ZCHF <span className="muted small">legal final day {terms.legalFinal}</span></dd>
                <dt>Repaid by</dt><dd>{P.offtaker.short} LC → SPV → ZCHF at the forward {terms.forward.toFixed(4)}</dd>
              </dl>
              <div className="btn-row" style={{ marginTop: 14 }}>
                <button className="btn sm chf" disabled={adv.pct === 0} onClick={() => setNarr(adv.pct ? `Subscription opened: ${fmt(terms.senior)} ZCHF senior at ${terms.coupon.toFixed(2)}%, expected ${terms.redeemDay} days, legal final ${terms.legalFinal}, verified holders only. In production this mints ccNOTE and escrows ZCHF until the facility is drawn.` : '')}>Open subscription</button>
                <Link to="/frankencoin#calculator" className="btn sm ghost">Full calculator</Link>
              </div>
            </div>
            <div className="card">
              <div className="eyebrow muted" style={{ marginBottom: 8 }}>Protocol log</div>
              <p style={{ color: 'var(--ink-2)', minHeight: 60, fontSize: 14.5 }}>{narr || 'Sign the documents to see the protocol respond.'}</p>
            </div>
            <div className="card">
              <div className="eyebrow muted" style={{ marginBottom: 8 }}>Attestor registry</div>
              <ul className="log">
                {attestors?.map((a) => (
                  <li key={a.role}><span><b>{a.label}</b> <span className="muted small">{a.role === 'trader' ? '· not an attestor' : '· ' + a.role}</span></span><span className="muted small mono">{short(a.account.address, 6)}</span></li>
                ))}
              </ul>
              <div className="btn-row" style={{ marginTop: 12 }}>
                <button className="btn sm ghost" onClick={() => download('issuance.json', pkg())} disabled={!attestors}>Export issuance package</button>
              </div>
              <p className="small muted" style={{ marginTop: 10 }}>The package is plain EIP-712: any wallet or <code>viem.verifyTypedData</code> can check every signature without us.</p>
            </div>
          </aside>
        </div>
      </section>

      <style>{`
        .desk-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(280px,.8fr);gap:18px;align-items:start}
        @media(max-width:900px){.desk-grid{grid-template-columns:minmax(0,1fr)}}
        .doc{padding:14px 22px;border-bottom:1px solid var(--line);border-left:3px solid transparent}
        .doc.ok{border-left-color:var(--ok)}.doc.bad{border-left-color:var(--bad)}.doc.tampered{border-left-color:var(--amber)}
        .doc-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:8px}
        .doc-text{width:100%;background:var(--bg-2);color:var(--ink-2);border:1px solid var(--line);border-radius:8px;padding:8px 10px;font:12.5px var(--mono);resize:vertical}
        .doc-foot{display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:var(--faint);margin-top:8px;align-items:center}
        .signer{background:var(--bg-2);color:var(--ink);border:1px solid var(--line-2);border-radius:8px;padding:6px 8px;font:12.5px var(--font)}
        .sig{font-size:12px;padding:2px 8px;border-radius:5px;border:1px solid var(--line-2);white-space:nowrap;color:var(--muted)}
        .sig.good{color:var(--ok);border-color:rgba(61,220,151,.5)}.sig.badsig{color:var(--bad);border-color:rgba(255,92,92,.5)}
        .bar{height:22px;background:var(--bg-2);border:1px solid var(--line);border-radius:6px;overflow:hidden}
        .bar i{display:block;height:100%;width:0;background:var(--ok);transition:width .6s ease,background .3s ease}
        .log{list-style:none;padding:0;margin:0}
        .log li{padding:9px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;font-size:14px}
      `}</style>
    </main>
  )
}

function LienDemo() {
  const [docNo, setDocNo] = useState('eBL TJBU-88112')
  const [ids, setIds] = useState('TKLU 740211, 740212, 740213, 740214, 740215')
  const [date, setDate] = useState('2026-09-14')
  const [salt, setSalt] = useState(randomSalt())
  const [book] = useState(() => new LienBook())
  const [log, setLog] = useState<{ who: string; ok: boolean; msg: string }[]>([])
  const c = useMemo(() => commitment(docNo, ids, date, salt), [docNo, ids, date, salt])

  const request = (who: string) => {
    const r = book.request(c, who, Date.now() + 90 * 86400e3)
    setLog((l) => [{ who, ok: r.accepted, msg: r.accepted ? 'lien registered · 90 days' : 'rejected: already pledged' }, ...l])
  }

  return (
    <div className="card ink" id="lien">
      <div className="eyebrow muted" style={{ marginBottom: 10 }}>One cargo, one lien · the Agritrade test</div>
      <div className="grid two-m" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <label className="field">Transport document no.<input value={docNo} onChange={(e) => setDocNo(e.target.value)} /></label>
        <label className="field">Load date<input value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="field" style={{ gridColumn: '1/-1' }}>Wagon / container ids<input value={ids} onChange={(e) => setIds(e.target.value)} /></label>
        <label className="field" style={{ gridColumn: '1/-1' }}>Salt (generated by the inspector, shared with trader and lender only)
          <div style={{ display: 'flex', gap: 8 }}><input value={salt} onChange={(e) => setSalt(e.target.value)} /><button className="btn sm" onClick={() => setSalt(randomSalt())}>new</button></div>
        </label>
      </div>
      <div className="btn-row" style={{ marginTop: 12 }}>
        <button className="btn sm primary" onClick={() => request('Lender A')}>Lender A: request lien</button>
        <button className="btn sm" onClick={() => request('Lender B')}>Lender B: request lien</button>
      </div>
      <div className="mono small" style={{ wordBreak: 'break-all', color: 'var(--ok)', marginTop: 12 }}>registrar sees: {c}</div>
      <ul className="log" style={{ marginTop: 8 }}>
        {log.map((l, i) => <li key={i}><span style={{ color: l.ok ? 'var(--ok)' : 'var(--bad)' }}><b>{l.who}</b> · {l.msg}</span></li>)}
      </ul>
    </div>
  )
}
