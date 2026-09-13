import Figure from '../Figure'
import LineChart from '../LineChart'
import { coverageCurve, type NoteInputs } from '../../lib/note'

const moves = Array.from({ length: 26 }, (_, i) => i - 15) // −15% … +10%
const losses = [0, 5, 10]
const colors = ['var(--viz-s1)', 'var(--viz-s2)', 'var(--viz-s3)']

/** Senior coverage against a dollar/franc move, one line per credit-loss case, computed from the calculator's current inputs. */
export default function CoverageSensitivity({ inputs, leadRate, supply }: { inputs: NoteInputs; leadRate: number; supply: number }) {
  const series = losses.map((loss, i) => ({ name: `${loss}% credit loss`, values: coverageCurve(inputs, leadRate, supply, moves, loss), color: colors[i] }))
  const xi = moves.indexOf(Math.round(inputs.fxMove))
  const si = losses.indexOf(inputs.loss)
  const pct = (v: number) => `${v.toFixed(0)}%`
  return (
    <Figure title="Senior coverage vs the franc" subtitle="Collections converted at maturity, divided by senior principal plus coupon. Below 100% the junior tranche is gone and senior holders take the shortfall."
      legend={series.map((s) => ({ label: s.name, color: s.color }))}
      table={{ columns: ['USD/CHF move', ...series.map((s) => s.name)], rows: moves.map((mv, i) => [`${mv > 0 ? '+' : ''}${mv}%`, ...series.map((s) => pct(s.values[i] as number))]) }}
      note="Same maths as the calculator: tenor, advance, spread and borrower rate follow your sliders. Illustrative, not a forecast; a note can lose all of its value.">
      <LineChart x={moves} series={series} height={250} xFmt={(v) => `${v > 0 ? '+' : ''}${v}%`} yFmt={pct} baseline={{ y: 100, label: 'senior paid in full' }}
        tipTitle={(v) => `Dollar ${v > 0 ? 'up' : v < 0 ? 'down' : 'flat'} ${Math.abs(v)}% vs the franc`}
        marker={xi >= 0 && si >= 0 ? { xi, si, label: 'your sliders' } : undefined} />
    </Figure>
  )
}
