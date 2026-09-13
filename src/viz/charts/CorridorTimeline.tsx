import Figure from '../Figure'
import Timeline from '../Timeline'
import { corridor } from '../../lib/note'
import { DEAL, P } from '../../deals'
import Diagram from '../../components/Diagram'

/** Where the cargo is on each day, which attestation is signed when, and how much is outstanding to the trader. */
export default function CorridorTimeline() {
  const advAt = (d: number) => { let a = 0; for (const s of corridor.steps) if (s.day <= d) a = s.advance; return a }
  const redeem = DEAL.corridor.milestones.find((m) => m.key === DEAL.corridor.redeemKey)?.day ?? 0
  return (
    <Figure title={`${redeem} days expected, ${DEAL.terms.legalFinal} days legal final`} subtitle={`Illustrative schedule for the first cargo. The gold line is the facility outstanding to ${P.trader.name} as a share of the LC contract value; it moves only when a registered attestor signs, and falls to zero the day the LC pays.`}
      table={{ columns: ['Day', 'Leg', 'Event', 'Signed by', 'Drawn'], rows: corridor.events.map((e) => [e.day, corridor.legs.find((l) => e.day >= l.from && e.day <= l.to)?.name ?? '', e.label, e.who, `${advAt(e.day)}%`]), numeric: [0, 4] }}
      note={`Dwell times are assumptions until the design-partner trader confirms them. A sight LC pays within five banking days of a compliant presentation; the note redeems a week after that. Days ${redeem} to ${DEAL.terms.legalFinal} are the extension window: the coupon keeps accruing, but no cash is idle on purpose.`}>
      <Diagram min={640}><Timeline legs={corridor.legs} steps={corridor.steps} events={corridor.events} end={corridor.end} /></Diagram>
    </Figure>
  )
}
