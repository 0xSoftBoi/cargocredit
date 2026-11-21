import { GuillocheFrame, Medallion, Seal } from '../graphics/engraved/engraving'
import '../graphics/engraved/engraved.css'

/**
 * A blank specimen of a cargo note, set as a certificate: guilloché border, the denomination over its medallion with
 * the amount left as a ruled blank, the particulars, SPECIMEN struck across, the seal. No deal is described. Every
 * field carries only a protocol term the site states elsewhere — the advance cap, the first-loss cover, the waterfall,
 * permissionless redemption — so the form can stand on any page without implying a note that has not been issued.
 */
const FIELDS: [string, string][] = [
  ['Collateral', 'One identified cargo, one lien'],
  ['Issuer', 'KYB-verified, approved on-chain'],
  ['Advance', 'Up to 80% of contract value, drawn per attestation'],
  ['First-loss cover', '200 bps, posted by the issuer at creation'],
  ['Waterfall', 'Senior → junior → cover back → 85/15 residual'],
  ['Redemption', 'Permissionless after legal final'],
]

export default function Specimen({ compact = false }: { compact?: boolean }) {
  return (
    <div className={'spec' + (compact ? ' compact' : '')}>
      <GuillocheFrame band={compact ? 11 : 14} pitch={compact ? 15 : 19} />
      <div className="spec-inner">
        <div className="spec-head">
          <div>
            <div className="spec-issuer">The issuer · per cargo</div>
            <div className="spec-title">Cargo Note · Senior / Junior</div>
          </div>
          <div className="spec-no">No. ———<br />CargoFactory</div>
        </div>
        <div className="spec-denom">
          <Medallion width={compact ? 280 : 350} height={compact ? 86 : 106} />
          <span className="spec-amt">USDT <span className="spec-blank" aria-label="amount left blank" /></span>
        </div>
        <div className="spec-words">denominated and subscribed in USDT</div>
        <div className="spec-rule" />
        <dl className="spec-grid">
          {FIELDS.map(([k, v], i) => (
            <div key={k}><dt><i>{String(i + 1).padStart(2, '0')}</i>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="spec-overprint"><span>SPECIMEN</span></div>
        <div className="spec-foot">
          <div className="spec-sig">
            <div className="spec-sig-rule" />
            <div className="spec-sig-k">For the issuer · not executed</div>
          </div>
          <div className="spec-seal"><Seal size={compact ? 66 : 82} top="CARGO CREDIT" bottom="HOUSE MARK" /></div>
        </div>
        <p className="spec-terms">A blank form, shown for the house style. No note has been issued.</p>
      </div>
    </div>
  )
}
