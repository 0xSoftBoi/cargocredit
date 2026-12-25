import type { ReactNode } from 'react'
import Crumbs from './Crumbs'

/**
 * The opening of a platform page: kicker, headline, lede and actions on the left, and a plate on the right — an
 * engraving on paper, or a live instrument on the midnight panel. The art never carries information the text lacks.
 */
export default function PageHero({ kicker, crumbs, title, lede, actions, art, dark = false }: {
  kicker?: ReactNode; crumbs?: [string, string?][]; title: ReactNode; lede: ReactNode; actions?: ReactNode; art?: ReactNode; dark?: boolean
}) {
  return (
    <section className="section pg-hero">
      <div className={'wrap ph' + (art ? '' : ' ph-solo')}>
        <div className="ph-copy">
          {crumbs?.length ? <Crumbs trail={crumbs} /> : kicker ? <p className="kicker">{kicker}</p> : null}
          <h1>{title}</h1>
          <p className="lede">{lede}</p>
          {actions && <div className="btn-row" style={{ marginTop: 26 }}>{actions}</div>}
        </div>
        {art && <div className={'ph-art' + (dark ? ' on-midnight dark' : '')}>{art}</div>}
      </div>
    </section>
  )
}
