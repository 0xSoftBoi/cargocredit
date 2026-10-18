import './graphics.css'

const steps = [
  { t: 'Onboarding pipeline', d: 'Issuers and LPs join the waitlist, complete KYB/KYC, pass manual review, and are approved on-chain into the IssuerRegistry and LPRegistry. Identity verification is not live yet: it is being integrated before the first issuer is onboarded.', c: 'var(--amber)', w: 'In progress' },
  { t: 'First KYB-verified issuer', d: 'The first approved issuer posts its 200 bps first-loss cover, deploys an AdvanceController with senior and junior USDT notes through the CargoFactory, and registers its attestor signing keys by role.', c: 'var(--lime)', w: 'Next' },
  { t: 'First notes', d: 'KYC-verified LPs (Accredited and Institution tiers) subscribe in USDT. Advances are drawn against EIP-712 attestations only; the redemption waterfall — senior, then junior, then cover back, then the 85/15 residual (cover absorbs the first loss because it is paid last) — is enforced in code.', c: 'var(--lime)', w: 'Next' },
  { t: 'Open marketplace', d: 'Further KYB-verified issuers deploy their own per-cargo instruments on the same registries, the same advance function and the same waterfall. Every cargo\'s attestations, cover and redemption are published on-chain.', c: 'var(--ok)', w: 'After first redemption' },
  { t: 'Optional ZK privacy per cargo', d: 'Issuers whose attestations are commercially sensitive can opt into the Noir/Honk privacy mode; direct mode remains the default while the gas cost of privacy (~$200/week per cargo) is being validated against real issuance.', c: 'var(--ok)', w: 'Gated on demand' },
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
