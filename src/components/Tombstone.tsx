import { Link } from 'react-router-dom'
import { BASE, deal } from '../lib/note'
import { DEAL, P } from '../deals'
import { useLeadRate } from '../lib/useLeadRate'
import { GuillocheFrame, Medallion, Seal } from '../graphics/engraved/engraving'
import '../graphics/engraved/engraved.css'

/**
 * The deal tombstone, set as a specimen certificate: a guilloché border with a rosette at each corner, the denomination
 * engraved across the middle over a rosette watermark, the particulars in numbered fields, and the issuer's seal struck
 * beside the signature rule. SPECIMEN is laid across it because nothing has been issued.
 */

/** The denomination in words, as the engraver would have set it beneath the figure. */
function inWords(chf: number): string {
  const n = Math.round(chf)
  if (n % 1000 === 0) return `${n / 1000} thousand Swiss francs`
  return `${n.toLocaleString('en-CH')} Swiss francs`
}

export default function Tombstone({ compact = false }: { compact?: boolean }) {
  const { leadRate } = useLeadRate()
  const m = deal(BASE, leadRate)
  const n = (v: number) => Math.round(v).toLocaleString('en-CH')
  const fields: [string, string][] = [
    ['Collateral', `${n(m.tonnes)} t ${DEAL.trade.commodityShort} · ${DEAL.corridor.origin} → ${DEAL.corridor.destination}`],
    ['Borrower', `${P.trader.name} (${P.trader.where})`],
    ['Tenor', `${m.redeemDay} d expected · ${m.legalFinal} d legal final`],
    ['Coupon', `Lead rate + ${BASE.spread.toFixed(2)}% p.a.`],
    ['Senior / junior', `CHF ${n(m.senior)} / CHF ${n(m.junior)}`],
    ['Repayment', `US$${n(BASE.cargoUsd)} LC → SPV · ${m.collateralCover.toFixed(2)}× covered`],
  ]
  return (
    <div className={'spec' + (compact ? ' compact' : '')}>
      <GuillocheFrame band={compact ? 11 : 14} pitch={compact ? 15 : 19} />

      <div className="spec-inner">
        <div className="spec-head">
          <div>
            <div className="spec-issuer">{P.issuer.name} · {P.issuer.where}</div>
            <div className="spec-title">{DEAL.name} · Senior Secured Cargo Note</div>
          </div>
          <div className="spec-no">No. {DEAL.id}<br />{DEAL.series}</div>
        </div>

        {/* the denomination over its medallion */}
        <div className="spec-denom">
          <Medallion width={compact ? 280 : 350} height={compact ? 86 : 106} />
          <span className="spec-amt">CHF {n(m.total)}</span>
        </div>
        <div className="spec-words">{inWords(m.total)} · subscribed in ZCHF</div>

        <div className="spec-rule" />
        <dl className="spec-grid">
          {fields.map(([k, v], i) => (
            <div key={k}><dt><i>{String(i + 1).padStart(2, '0')}</i>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>

        {/* SPECIMEN is struck across the clear ground below the particulars, where it has nothing to fight */}
        <div className="spec-overprint"><span>SPECIMEN</span></div>

        <div className="spec-foot">
          <div className="spec-sig">
            <div className="spec-sig-rule" />
            <div className="spec-sig-k">For the Issuer · not executed</div>
          </div>
          <div className="spec-seal"><Seal size={compact ? 66 : 82} top="CARGO CREDIT" bottom="ISSUER OF RECORD" /></div>
        </div>

        <p className="spec-terms">
          Indicative. Private placement to professional and accredited investors. No prospectus has been prepared and no
          instrument has been issued.{!compact && <> <Link to="/investors">Terms →</Link></>}
        </p>
      </div>
    </div>
  )
}
