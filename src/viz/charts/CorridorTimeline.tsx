import Figure from '../Figure'
import Timeline from '../Timeline'
import { corridor } from '../../lib/note'
import Diagram from '../../components/Diagram'

/** Where the cargo is on each day, which attestation is signed when, and how much is outstanding to the trader. */
export default function CorridorTimeline() {
  const advAt = (d: number) => { let a = 0; for (const s of corridor.steps) if (s.day <= d) a = s.advance; return a }
  return (
    <Figure title="Ninety days, one cargo" subtitle="Illustrative schedule for the first cargo. The gold line is the advance outstanding to Interasia as a share of assay-adjusted value; it moves only when a registered attestor signs."
      table={{ columns: ['Day', 'Leg', 'Event', 'Signed by', 'Advance'], rows: corridor.events.map((e) => [e.day, corridor.legs.find((l) => e.day >= l.from && e.day <= l.to)?.name ?? '', e.label, e.who, `${advAt(e.day)}%`]), numeric: [0, 4] }}
      note="Dwell times are assumptions until the design-partner trader confirms them. The 45 days between LC payment and maturity is a buffer; a note may be called early once collections are in ZCHF.">
      <Diagram min={640}><Timeline legs={corridor.legs} steps={corridor.steps} events={corridor.events} end={corridor.end} /></Diagram>
    </Figure>
  )
}
