import { useState } from 'react'
import { Link } from 'react-router-dom'
import Faq from '../components/Faq'
import Disclaimer from '../components/Disclaimer'
import { ADVANCE_CAP, DOCS, advance } from '../lib/issuance'
import { fmtUsd } from '../lib/market'
import PageHero from '../components/PageHero'
import CargoJourney from '../graphics/journey/CargoJourney'
import { usePageMeta } from '../lib/seo'

const BLOCKS: [string, string, string][] = [
  ['01', 'Issue and redeem from one interface', 'An issuer turns one identified cargo into senior and junior notes in a single CargoFactory call; at the other end, redemption, settlement and each holder’s claim are buttons on the cargo page. The same screen shows where every step stands.'],
  ['02', 'Backed one-to-one by a cargo', 'Each note set finances exactly one cargo, bound to one live lien in the blind-commitment registry. A second lien on the same cargo is rejected at registration, so a cargo cannot be financed twice.'],
  ['03', 'Priced from signed documents', 'The advance against a cargo is set by EIP-712 attestations from the inspector, terminal, carrier and bank that issued its documents, never by the trader. An unsigned or self-signed document advances nothing.'],
  ['04', 'Coded, bankruptcy-remote waterfall', 'Cash sits in the per-cargo controller, not with the operator, and leaves only through the coded waterfall: senior, junior, cover back to the issuer, then the residual 85/15. No discretion, no commingling across cargoes.'],
]

const ISSUE_STEPS: [string, string][] = [
  ['Register', 'The issuer passes KYB and is registered in IssuerRegistry.'],
  ['Create', 'CargoFactory.createCargo() deploys the controller and both notes, and pulls the 200 bps first-loss cover in the same transaction.'],
  ['Lien', 'A salted commitment to the cargo is registered; a duplicate lien reverts.'],
  ['Attest', 'Inspector, terminal, carrier and bank sign their documents from registered keys.'],
  ['Subscribe', 'Approved LPs subscribe in USDT and receive senior and junior notes.'],
  ['Advance', 'USDT is drawn to the trader up to the attested rate, never above what has been paid out.'],
]
const REDEEM_STEPS: [string, string][] = [
  ['Deliver', 'The cargo is delivered under the eBL and the offtaker’s letter of credit pays.'],
  ['Repay', 'Proceeds return to the controller in USDT.'],
  ['Trigger', 'The issuer triggers redemption; after legal final, anyone can.'],
  ['Settle', 'settle() runs the coded waterfall once and records every share.'],
  ['Claim', 'Each holder claims their senior and junior share; the lien is released.'],
]

export default function Settlement() {
  const [tab, setTab] = useState<'issue' | 'redeem'>('issue')
  usePageMeta('Issuance and settlement', 'Issue senior and junior USDT notes against one identified cargo, and redeem them through a coded waterfall. Model the advance and the payout.')
  return (
    <main className="pg">
      <PageHero dark
        kicker={<><Link to="/about">About</Link> · Issuance and settlement</>}
        title="Turn a cargo into notes, and notes back into cash."
        lede="The first marketplace for cargo-backed credit with both issuance and redemption on-chain: one identified cargo in, senior and junior USDT notes out, and a coded waterfall when the letter of credit pays."
        actions={<><Link to="/contact" className="btn primary">Get in touch</Link><Link to="/desk" className="btn">Try the attestation desk</Link></>}
        art={<CargoJourney drive="loop" caption={false} />} />

      <section className="section tight">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-label">Model it</h2>
            <div className="seg-l" role="tablist">
              <button role="tab" aria-selected={tab === 'issue'} className={tab === 'issue' ? 'on' : ''} onClick={() => setTab('issue')}>Issue</button>
              <button role="tab" aria-selected={tab === 'redeem'} className={tab === 'redeem' ? 'on' : ''} onClick={() => setTab('redeem')}>Redeem</button>
            </div>
          </div>
          {tab === 'issue' ? <IssueModel /> : <RedeemModel />}
          <p className="small muted" style={{ marginTop: 12 }}>A local model of the protocol rules in <span className="mono">AdvanceController</span>; on a deployed cargo, the cargo page reads <span className="mono">previewWaterfall()</span> from the contract instead.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">The two paths</h2><Link to="/protocol" className="sec-act">The protocol, in full</Link></div>
          <div className="paths">
            <div><h3>Issuance</h3><ol className="flow">{ISSUE_STEPS.map(([t, d], i) => <li key={t}><span>{String(i + 1).padStart(2, '0')}</span><b>{t}</b><p>{d}</p></li>)}</ol></div>
            <div><h3>Redemption</h3><ol className="flow">{REDEEM_STEPS.map(([t, d], i) => <li key={t}><span>{String(i + 1).padStart(2, '0')}</span><b>{t}</b><p>{d}</p></li>)}</ol></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Features</h2><Link to="/reserves" className="sec-act">Proof of reserves</Link></div>
          <div className="blocks">
            {BLOCKS.map(([n, t, d]) => <div key={n} className="block"><span className="block-n">{n}</span><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <Faq items={[
        { q: 'How does issuance work?', a: 'A KYB-registered issuer calls CargoFactory.createCargo(). That deploys a per-cargo AdvanceController with its senior and junior notes and pulls the issuer’s first-loss cover (minimum 200 bps) atomically. Approved LPs then subscribe in USDT and receive notes one-to-one against face value.' },
        { q: 'How does redemption work?', a: 'When the letter of credit pays, proceeds return to the controller. The issuer triggers redemption (or anyone, after legal final), settle() runs the coded waterfall once, and each holder claims their share. The lien is released at settlement, not before.' },
        { q: 'What backs the notes?', a: 'One identified cargo per note set: its title document (eBL or bonded warehouse receipt), an independent assay, and the offtaker’s letter of credit, each attested by the party that issued it, plus the issuer’s first-loss cover held in the controller.' },
        { q: 'How much can be advanced?', a: `Nothing without an assay and a letter of credit. With title in an eBL or a bonded receipt, up to ${ADVANCE_CAP}% of contract value; on a rail consignment note alone, 40%. Never above 90% LTV and never above what the trader has actually paid out.` },
        { q: 'Who can issue and redeem?', a: 'Issuers are institutions that have passed KYB and been registered on-chain. Any holder of a note can claim at settlement; any address can trigger redemption once legal final has passed.' },
        { q: 'What is the minimum issuance size?', a: 'There is no protocol minimum. The economics of attestation and gas favour cargoes from about USD 100,000; the demo cargo is 100 t of rendered animal fat at USD 1,000/t.' },
      ]} />

      <section className="section tight"><div className="wrap"><Disclaimer /></div></section>
    </main>
  )
}

function IssueModel() {
  const [value, setValue] = useState(100_000)
  const [paid, setPaid] = useState(90_000)
  const [docs, setDocs] = useState<Record<string, boolean>>({ lc: true, assay: true, smgs: true, receipt: false, ebl: false })
  const [juniorPct, setJuniorPct] = useState(15)
  const [coverBps, setCoverBps] = useState(200)
  const adv = advance(docs)
  const cap = Math.min((value * adv.pct) / 100, paid, value * 0.9)
  const cover = (value * coverBps) / 1e4
  const junior = (cap * juniorPct) / 100
  const senior = cap - junior
  return (
    <div className="model">
      <div className="model-in">
        <label className="field">Contract value (USD)<input type="number" min={0} step={1000} value={value} onChange={(e) => setValue(Number(e.target.value) || 0)} /></label>
        <label className="field">Paid out by the trader (USD)<input type="number" min={0} step={1000} value={paid} onChange={(e) => setPaid(Number(e.target.value) || 0)} /></label>
        <div className="field">Attested documents
          <div className="docs-pick">
            {DOCS.map((d) => (
              <button key={d.key} type="button" className={'toggle' + (docs[d.key] ? ' on' : '')} onClick={() => setDocs((s) => ({ ...s, [d.key]: !s[d.key] }))}>
                <span className="box">{docs[d.key] ? '✓' : ''}</span><span><b>{d.title}</b><br /><span>{d.who} · {d.gate}</span></span>
              </button>
            ))}
          </div>
        </div>
        <label className="field">Junior share of notes: {juniorPct}%<input type="range" min={5} max={40} value={juniorPct} onChange={(e) => setJuniorPct(Number(e.target.value))} /></label>
        <label className="field">First-loss cover: {coverBps} bps<input type="range" min={200} max={1000} step={50} value={coverBps} onChange={(e) => setCoverBps(Number(e.target.value))} /></label>
      </div>
      <div className="model-out">
        <div className="model-big"><span>Advance rate</span><b>{adv.pct}%</b></div>
        <p className="muted small">{adv.why}</p>
        <dl className="kvl">
          <div><dt>Advance available</dt><dd>{fmtUsd(cap)}</dd></div>
          <div><dt>Senior notes</dt><dd>{fmtUsd(senior)}</dd></div>
          <div><dt>Junior notes</dt><dd>{fmtUsd(junior)}</dd></div>
          <div><dt>Issuer first-loss cover</dt><dd>{fmtUsd(cover)}</dd></div>
          <div><dt>Binding limit</dt><dd>{cap === paid && paid < (value * adv.pct) / 100 ? 'Paid out' : cap === value * 0.9 ? '90% LTV' : adv.pct ? 'Attested rate' : 'No advance'}</dd></div>
        </dl>
        <Link to="/desk" className="btn sm">Sign these documents in the desk</Link>
      </div>
    </div>
  )
}

function RedeemModel() {
  const [senior, setSenior] = useState(68_000)
  const [junior, setJunior] = useState(12_000)
  const [cover, setCover] = useState(2_000)
  const [coupon, setCoupon] = useState(9)
  const [days, setDays] = useState(120)
  const [recovery, setRecovery] = useState(86_000)
  const seniorOwed = senior * (1 + (coupon / 100) * (days / 365))
  const pool = recovery + cover
  const sPaid = Math.min(pool, seniorOwed)
  const jPaid = Math.min(pool - sPaid, junior)
  const coverBack = Math.min(pool - sPaid - jPaid, cover)
  const residual = Math.max(0, pool - sPaid - jPaid - coverBack)
  const rows: [string, number, number, string][] = [
    ['Senior principal + coupon', sPaid, seniorOwed, 'ok'],
    ['Junior principal', jPaid, junior, 'amber'],
    ['Cover back to issuer', coverBack, cover, 'muted'],
    ['Residual to junior (85%)', residual * 0.85, residual * 0.85 || 1, 'ok'],
    ['Residual to manager (15%)', residual * 0.15, residual * 0.15 || 1, 'muted'],
  ]
  return (
    <div className="model">
      <div className="model-in">
        <label className="field">Senior notes outstanding (USD)<input type="number" value={senior} onChange={(e) => setSenior(Number(e.target.value) || 0)} /></label>
        <label className="field">Junior notes outstanding (USD)<input type="number" value={junior} onChange={(e) => setJunior(Number(e.target.value) || 0)} /></label>
        <label className="field">First-loss cover (USD)<input type="number" value={cover} onChange={(e) => setCover(Number(e.target.value) || 0)} /></label>
        <label className="field">Senior coupon: {coupon}% p.a.<input type="range" min={4} max={16} step={0.25} value={coupon} onChange={(e) => setCoupon(Number(e.target.value))} /></label>
        <label className="field">Days outstanding: {days}<input type="range" min={10} max={365} value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
        <label className="field">Recovered from the cargo: {fmtUsd(recovery)}<input type="range" min={0} max={Math.round((senior + junior) * 1.3)} step={500} value={recovery} onChange={(e) => setRecovery(Number(e.target.value))} /></label>
      </div>
      <div className="model-out">
        <div className="model-big"><span>Senior recovery</span><b>{seniorOwed ? Math.round((sPaid / seniorOwed) * 100) : 0}%</b></div>
        <div className="wfall">
          {rows.map(([t, v, max, cls]) => (
            <div key={t}>
              <div className="wfall-head"><span>{t}</span><span className="mono">{fmtUsd(v)}</span></div>
              <div className="wfall-track"><div className={'wfall-fill ' + cls} style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div>
            </div>
          ))}
        </div>
        <p className="muted small">Loss is absorbed in the order cover → junior → senior. The cover is paid last, which is why it bears the first loss.</p>
      </div>
    </div>
  )
}
