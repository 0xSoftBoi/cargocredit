import './graphics.css'

/**
 * The four parties, left to right, as ruled fields on one form. Set in HTML rather than SVG so the entries wrap
 * inside their own column at every width — SVG text does not wrap, and at this length it ran into the next field.
 */
const nodes = [
  { title: 'Issuer', sub: 'deploys a cargo', tag: 'IssuerRegistry · KYB', lines: ['KYB-verified, approved on-chain', 'posts 200 bps first-loss cover', 'deploys AdvanceController + notes via CargoFactory'] },
  { title: 'Attestors', sub: 'sign the documents', tag: 'EIP-712 · registered roles', lines: ['inspector · terminal · carrier · bank · registrar', 'signature over each document hash', 'one cargo, one lien'], hot: true },
  { title: 'LPs', sub: 'subscribe in USDT', tag: 'LPRegistry · accredited / institution', lines: ['KYC-verified, tiered access', 'senior and junior notes, USDT-denominated', 'advances drawn against attestations only'] },
  { title: 'Redemption', sub: 'waterfall in code', tag: 'AdvanceController · USDT', lines: ['senior → junior → cover back, then 85/15', 'triggerRedemption → settle → claim', 'permissionless after legal final'] },
]

export default function Pipeline() {
  return (
    <figure className="pipe" aria-label="An issuer deploys a cargo, attestors sign documents, LPs subscribe in USDT, and redemption runs through the on-chain waterfall.">
      <ol className="pipe-row">
        {nodes.map((n, i) => (
          <li key={n.title} className={'pipe-node' + (n.hot ? ' hot' : '')}>
            <span className="pipe-n">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="pipe-t">{n.title}</h3>
            <p className="pipe-sub">{n.sub}</p>
            <span className="pipe-tag">{n.tag}</span>
            <ul className="pipe-lines">{n.lines.map(l => <li key={l}>{l}</li>)}</ul>
          </li>
        ))}
      </ol>
      <figcaption className="pipe-foot">Issuers are not registered as attestors · attestors are paid per signed document · no protocol token</figcaption>
    </figure>
  )
}
