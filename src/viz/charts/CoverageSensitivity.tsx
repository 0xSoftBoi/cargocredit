import Figure from '../Figure'
import LineChart from '../LineChart'
import { coverageCurve, type DealInputs } from '../../lib/note'

const moves = Array.from({ length: 26 }, (_, i) => i - 15) // −15% … +10%
const losses = [0, 10, 20]
const colors = ['var(--viz-s1)', 'var(--viz-s2)', 'var(--viz-s3)']

/** Senior coverage against a dollar/franc move with the hedge off, one line per LC-shortfall case, from the calculator's current inputs. */
export default function CoverageSensitivity({ inputs, leadRate }: { inputs: DealInputs; leadRate: number }) {
  const series = losses.map((loss, i) => ({ name: `${loss}% of the LC unpaid`, values: coverageCurve(inputs, leadRate, moves, loss), color: colors[i] }))
  const xi = moves.indexOf(Math.round(inputs.fxMove))
  const si = losses.indexOf(inputs.loss)
  const pct = (v: number) => `${v.toFixed(0)}%`
  return (
    <Figure title="Senior coverage vs the franc, hedge off" subtitle="What the SPV receives, converted at the spot rate on redemption day and net of costs, divided by senior principal plus coupon. Below 100% the junior is gone and senior holders take the shortfall."
      legend={series.map((s) => ({ label: s.name, color: s.color }))}
      table={{ columns: ['USD/CHF move', ...series.map((s) => s.name)], rows: moves.map((mv, i) => [`${mv > 0 ? '+' : ''}${mv}%`, ...series.map((s) => pct(s.values[i] as number))]) }}
      note={`Same model as the calculator: advance, rates, fee, timing and costs follow your inputs. ${inputs.hedge ? 'Your hedge is on, so the note itself sits on the forward; this chart is what the junior would be carrying without it.' : 'Your hedge is off: this is the exposure the junior carries.'} Illustrative, not a forecast.`}>
      <LineChart x={moves} series={series} height={250} xFmt={(v) => `${v > 0 ? '+' : ''}${v}%`} yFmt={pct} baseline={{ y: 100, label: 'senior paid in full' }}
        tipTitle={(v) => `Dollar ${v > 0 ? 'up' : v < 0 ? 'down' : 'flat'} ${Math.abs(v)}% vs the franc`}
        marker={xi >= 0 && si >= 0 && !inputs.hedge ? { xi, si, label: 'your sliders' } : undefined} />
    </Figure>
  )
}
