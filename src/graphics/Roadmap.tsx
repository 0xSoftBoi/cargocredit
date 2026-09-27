import './graphics.css'
import { DEAL, P } from '../deals'

const steps = [
  { t: 'Counsel in three jurisdictions', d: 'Singapore: SPV, facility, small-offer exemption. Hong Kong: the trader\'s security package, charge registration, professional-investor perimeter. Stablecoins: USDT and USDC ramps for the SPV, Reg S / Reg D 506(c) perimeter.', c: 'var(--muted)', w: 'Weeks 1–4' },
  { t: 'Attestor onboarding', d: `${P.inspector.name}, ${P.terminal.name}, an MLETR eBL platform and ${P.bank.name} each get a registered signing key. Fee per signed document.`, c: 'var(--amber)', w: 'Weeks 3–6' },
  { t: `First issuance: US$${DEAL.contractUsd.toLocaleString('en-US')} of biofuel feedstock`, d: `One cargo for ${P.trader.name}, ${DEAL.corridor.route}. USD note subscribed in USDT or USDC, ${P.founder.name}'s junior beneath, repaid from the Korean LC. Every attestation and the waterfall published.`, c: 'var(--coin)', w: 'Weeks 7–10' },
  { t: 'Series one', d: 'US$2–3m senior across 3–4 cargoes, one pooled junior, same borrower, same corridor, same attestors. Loss and delay record published at close.', c: 'var(--ok)', w: 'Months 7–9' },
  { t: 'Open the protocol', d: 'Gated on licensing: arranging issuance for other traders is regulated activity in HK (SFO Type 1), Singapore (SFA CMS / RMO) and Switzerland (FinMIA DLT trading facility). With a licensed partner or licence in place, any KYC-verified trader issues under the same advance function and waterfall.', c: 'var(--ok)', w: 'Month 7+ · licence-gated' },
  { t: 'Scale', d: 'More corridors, more attestors, larger tickets. The attestation dataset bound to loan outcomes is the moat; nobody else has it.', c: 'var(--ink)', w: '' },
]

export default function Roadmap() {
  return (
    <ol className="roadmap">
      {steps.map((s, i) => (
        <li key={s.t}>
          <span className="rm-dot" style={{ background: s.c, boxShadow: `0 0 0 4px color-mix(in srgb, ${s.c} 20%, transparent)` }} />
          <div>
            <div className="rm-head"><b>{s.t}</b>{s.w && <span className="pill" style={{ fontSize: 11 }}>{s.w}</span>}</div>
            <p>{s.d}</p>
          </div>
          {i < steps.length - 1 && <span className="rm-line" />}
        </li>
      ))}
      <style>{`
        .roadmap{list-style:none;margin:0;padding:0;display:grid;gap:0}
        .roadmap li{position:relative;display:grid;grid-template-columns:22px 1fr;gap:16px;padding-bottom:26px}
        .rm-dot{width:14px;height:14px;border-radius:50%;margin-top:6px;position:relative;z-index:1;justify-self:center}
        .rm-line{position:absolute;left:10px;top:22px;bottom:-4px;width:2px;background:var(--line)}
        .rm-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:17px}
        .roadmap p{color:var(--muted);font-size:15px;margin-top:4px;max-width:60ch}
      `}</style>
    </ol>
  )
}
