import { usePageMeta } from '../lib/seo'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import InvestorGate from '../components/InvestorGate'
import Waterfall from '../graphics/Waterfall'
import Diagram from '../components/Diagram'
import Disclaimer from '../components/Disclaimer'
import Fold from '../components/Fold'

const risks: [string, string, string][] = [
  ['Smart-contract risk — contracts are unaudited', 'high', 'no audit has been performed on the contracts. The code is open for review but must not be treated as production-hardened; audit before any real funds.'],
  ['Attestor failure or collusion', 'high', 'attestors are independent of the borrower and sign from registered keys; every attestation is recorded on-chain and auditable. A compromised attestor key is a real risk — key registration and revocation are the control.'],
  ['Single-cargo concentration', 'high', 'every note is backed by one cargo, not a pool. Diversification across cargoes is the LP\'s, not the note\'s.'],
  ['Offtaker non-payment', 'high', 'advances are priced against attested documents and priced conservatively; first-loss cover sits ahead of the notes.'],
  ['Enforcement risk', 'high', 'security is perfected per cargo under local counsel\'s direction; cross-border enforcement can be slow and uncertain.'],
  ['Closed-end illiquidity', 'high', 'no redemption window, no secondary liquidity promised. Capital is locked until the cargo repays or the notes redeem after legal final.'],
  ['Sanctions exposure', 'fatal', 'sanctions screening on counterparties; origin attestation on cargoes. Breach handling is defined per cargo\'s legal documents.'],
]

const steps: [string, string][] = [
  ['Waitlist', 'Register on the LP waitlist with your investor profile.'],
  ['Sumsub KYC', 'Identity, source of funds and sanctions screening via Sumsub. Not live yet — the waitlist is open, the verification flow is not.'],
  ['Manual review', 'A person reviews the application before any wallet is approved. No automatic approvals.'],
  ['On-chain approval', 'Approved wallets are registered on-chain by the approver key; only registered wallets can subscribe.'],
  ['Subscribe in USDT', 'Subscribe to per-cargo senior or junior notes at par through the marketplace.'],
]

export default function Investors() {
  usePageMeta('For LPs', 'Subscribe to cargo notes in USDT as an accredited investor or institution: terms, eligibility, risks and the waterfall.')
  return (
    <main>
      <InvestorGate>
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="bg-grid" />
        <div className="wrap" style={{ position: 'relative' }}>
          <Reveal>
            <div className="eyebrow">For investors</div>
            <h1 className="h-display" style={{ fontSize: 'clamp(40px, 5.6vw, 68px)' }}>Senior and junior USDT notes, <em>backed by signed cargo documents.</em></h1>
            <p className="lede" style={{ marginTop: 22, maxWidth: '68ch' }}>
              CargoCredit is an open marketplace for cargo-backed credit on Ethereum. KYB-verified issuers deploy per-cargo AdvanceController and senior/junior notes via CargoFactory; liquidity providers subscribe in USDT. Advances are priced from signed EIP-712 attestations by registered inspectors, terminals, carriers and banks. The issuer posts a 200bps first-loss cover at creation.
            </p>
            <div className="btn-row" style={{ marginTop: 28 }}>
              <Link className="btn primary" to="/waitlist/lp">Join the LP waitlist</Link>
              <Link to="/marketplace" className="btn ghost">Browse the marketplace</Link>
            </div>
            <div className="grid cols-3" style={{ marginTop: 36 }}>
              <div className="stat"><div className="num" style={{ fontSize: 'clamp(24px,2.2vw,30px)' }}>USDT</div><div className="lbl">senior and junior notes, denominated and subscribed in USDT</div></div>
              <div className="stat"><div className="num" style={{ fontSize: 'clamp(24px,2.2vw,30px)' }}>200 bps</div><div className="lbl">first-loss cover posted by the issuer at creation, ahead of every note</div></div>
              <div className="stat"><div className="num" style={{ fontSize: 'clamp(24px,2.2vw,30px)' }}>85 / 15</div><div className="lbl">residual split after the waterfall clears — 85% to junior holders, 15% to the manager</div></div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TIERS */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">LP tiers</div>
            <h2 className="h2">Two tiers of liquidity provider.</h2></Reveal>
          <div className="grid cols-2" style={{ marginTop: 32 }}>
            <Reveal delay={1}>
              <div className="card" style={{ height: '100%' }}>
                <div className="eyebrow">Accredited</div>
                <h3>Accredited investors</h3>
                <p>Individuals who qualify as accredited investors under their jurisdiction's rules — income or net-worth thresholds, licensed professionals, or equivalent tests. Accredited LPs subscribe in USDT alongside institutions, at the same per-cargo terms, with the same waterfall and the same closed-end illiquidity. Each cargo is a single-cargo position: concentration is real.</p>
              </div>
            </Reveal>
            <Reveal delay={2}>
              <div className="card" style={{ height: '100%' }}>
                <div className="eyebrow">Institution</div>
                <h3>Institutions</h3>
                <p>Funds, family offices, trading houses and other institutions that pass KYC and suitability review. Institutions unlock the same subscription path at per-cargo scale: the economic terms do not differ between tiers — what differs is who is admitted to the waitlist and how they are reviewed. Larger tickets are handled per cargo with the issuer.</p>
              </div>
            </Reveal>
          </div>
          <Reveal delay={1}>
            <p className="small muted" style={{ marginTop: 16 }}>No notes are deployed yet. Tiers describe admission; they do not promise allocation, pricing or returns.</p>
          </Reveal>
        </div>
      </section>

      {/* HOW SUBSCRIPTION WORKS */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="eyebrow">Onboarding</div>
            <h2 className="h2">Five steps to a subscription.</h2>
            <ol className="steps" style={{ marginTop: 24 }}>
              {steps.map(([t, d], i) => <li key={t}><span className="steps-n">0{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}
            </ol>
          </Reveal>
          <Reveal delay={1}>
            <div className="btn-row" style={{ marginTop: 28 }}>
              <Link to="/waitlist/lp" className="btn primary">Join the LP waitlist</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ECONOMICS */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Economics, per cargo</div>
            <h2 className="h2">Who gets paid, in which order.</h2>
            <p className="muted" style={{ marginTop: 14, maxWidth: '64ch' }}>Each cargo deploys its own AdvanceController with senior and junior USDT notes. At creation the issuer posts a 200bps first-loss cover. On collection the waterfall pays in order: senior principal and coupon first, then junior principal, then the issuer's cover back, then the residual — 85% to junior holders pro-rata, 15% to the manager. Because the cover is paid last, losses land there first, then on junior, then on senior.</p></Reveal>
          <Reveal delay={1}><div className="card ink" style={{ padding: 'clamp(12px, 2vw, 24px)', marginTop: 32 }}><Diagram min={620}><Waterfall /></Diagram></div></Reveal>
          <Reveal delay={2}>
            <div className="grid cols-3" style={{ marginTop: 28 }}>
              <div className="card"><h3>Senior notes</h3><p>USDT-denominated. First claim on collections: principal plus coupon, paid before junior sees anything — and before the cover comes back.</p></div>
              <div className="card"><h3>Junior notes</h3><p>USDT-denominated. Paid after senior; absorb losses once the 200bps cover is exhausted. Carry the upside: 85% of whatever remains after the waterfall.</p></div>
              <div className="card"><h3>Permissionless redemption</h3><p>After the notes' legal final, anyone can trigger redemption. Funds cannot be locked by an absent operator.</p></div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* RISK REGISTER */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow bad" style={{ color: 'var(--bad)' }}>Risk register, abridged</div>
            <h2 className="h2">What can go wrong, and what we do about it.</h2></Reveal>
          <Reveal delay={1}><div style={{ marginTop: 28 }}><Fold summary={`${risks.length} risks and their mitigations`} hint="tap to expand"><div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Risk</th><th>Impact</th><th>Mitigation</th></tr></thead>
              <tbody>
                {risks.map(([r, i, m]) => <tr key={r}><td style={{ fontWeight: 600 }}>{r}</td><td data-label="Impact" className={i === 'fatal' ? 'bad' : i === 'high' ? 'amber' : ''}>{i}</td><td data-label="Mitigation" style={{ color: 'var(--ink-2)' }}>{m}</td></tr>)}
              </tbody>
            </table>
          </div></Fold></div></Reveal>
          <Reveal delay={2}><p className="small muted" style={{ marginTop: 16 }}>Counsel in each relevant jurisdiction is engaged before any cargo is touched. No notes are deployed yet; no funds are at risk.</p></Reveal>
        </div>
      </section>

      {/* ELIGIBILITY */}
      <section className="section">
        <div className="wrap">
          <Reveal><div className="eyebrow">Eligibility</div>
            <h2 className="h2">Who can subscribe.</h2></Reveal>
          <div className="grid cols-3" style={{ marginTop: 32 }}>
            {[
              ['Accredited or institution', 'Individuals must meet their jurisdiction\'s accredited-investor test; funds, family offices and corporates must pass suitability review. Minimum subscription $200,000 (individuals) / $1,000,000 (institutions). Retail is not admitted.'],
              ['KYC\'d and approved', 'Waitlist → Sumsub KYC → manual review → on-chain approval. Only approved wallets can subscribe. Sumsub is not live yet.'],
              ['USDT at par', 'Subscriptions are denominated and settled in USDT, at par, through the marketplace. Closed-end: no redemption window, no secondary liquidity promised.'],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={((i % 3) + 1) as 1 | 2 | 3}><div className="card" style={{ height: '100%' }}><h3>{t}</h3><p>{d}</p></div></Reveal>
            ))}
          </div>
          <Reveal delay={2}><p className="small muted" style={{ marginTop: 16 }}>The notes are securities that have not been registered with the SEC. Offered in the US under Rule 506(c) to verified accredited investors and offshore under Regulation S. Restricted securities — no public market. Risk of loss, including total loss.</p></Reveal>
        </div>
      </section>

      {/* CLOSE */}
      <section className="section" style={{ background: 'linear-gradient(180deg, transparent, rgba(227,199,124,0.05))' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <Reveal>
            <h2 className="h2" style={{ margin: '0 auto' }}>Put capital to work against <em>signed cargo.</em></h2>
            <p className="lede" style={{ margin: '18px auto 0', maxWidth: '54ch' }}>Join the LP waitlist. Accredited investors and institutions; KYC, manual review, then on-chain approval. No notes are deployed yet — the waitlist is how you are first in line when the first issuer deploys.</p>
            <div className="btn-row" style={{ justifyContent: 'center', marginTop: 26 }}>
              <Link className="btn primary" to="/waitlist/lp">Join the LP waitlist</Link>
              <Link to="/marketplace" className="btn ghost">Browse the marketplace</Link>
            </div>
            <div style={{ marginTop: 26, display: 'grid', justifyItems: 'center' }}><Disclaimer /></div>
          </Reveal>
        </div>
        <style>{`
          .steps{list-style:none;margin:0;padding:0;display:grid;gap:0}
          .steps li{display:grid;grid-template-columns:44px 1fr;gap:14px;padding:16px 0;border-top:1px solid var(--line)}
          .steps li:last-child{border-bottom:1px solid var(--line)}
          .steps-n{font-family:var(--display);font-size:26px;color:var(--lime);line-height:1}
          .steps b{display:block;font-weight:600;font-size:15.5px}
          .steps p{color:var(--muted);font-size:14.5px;margin-top:4px;max-width:52ch}
        `}</style>
      </section>
      </InvestorGate>
    </main>
  )
}
