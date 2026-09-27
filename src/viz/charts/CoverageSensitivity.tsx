import Figure from '../Figure'
import LineChart from '../LineChart'
import { coverageCurve, type DealInputs } from '../../lib/note'

const losses = Array.from({ length: 41 }, (_, i) => i) // 0 … 40% of the LC unpaid
const juniors = [10, 20, 30]
const colors = ['var(--viz-s1)', 'var(--viz-s2)', 'var(--viz-s3)']

/** Senior coverage against an LC shortfall, one line per junior first-loss share, from the calculator's current inputs. */
export default function CoverageSensitivity({ inputs, benchmark }: { inputs: DealInputs; benchmark: number }) {
  const series = juniors.map((j, i) => ({ name: `${j}% junior`, values: coverageCurve(inputs, benchmark, losses, j), color: colors[i] }))
  const xi = losses.indexOf(Math.round(inputs.loss))
  const si = juniors.indexOf(inputs.juniorPct)
  const pct = (v: number) => `${v.toFixed(0)}%`
  return (
    <Figure title="Senior coverage vs an LC shortfall" subtitle="What the SPV receives from the LC, net of costs, divided by senior principal plus coupon. Below 100% the junior is gone and senior holders take the shortfall. Everything is in dollars, so there is no currency line to draw."
      legend={series.map((s) => ({ label: s.name, color: s.color }))}
      table={{ columns: ['LC unpaid', ...series.map((s) => s.name)], rows: losses.filter((l) => l % 5 === 0).map((l) => [`${l}%`, ...series.map((s) => pct(s.values[l] as number))]) }}
      note="Same model as the calculator: advance, rates, fee, timing and costs follow your inputs. Illustrative, not a forecast.">
      <LineChart x={losses} series={series} height={250} xFmt={(v) => `${v}%`} yFmt={pct} baseline={{ y: 100, label: 'senior paid in full' }}
        tipTitle={(v) => `${v}% of the LC unpaid`}
        marker={xi >= 0 && si >= 0 ? { xi, si, label: 'your sliders' } : undefined} />
    </Figure>
  )
}
