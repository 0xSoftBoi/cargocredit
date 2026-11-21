import { useMemo } from 'react'
import { quotes } from '../../lib/market'
import './terminal.css'

/** A quote board for every instrument: last, session change, yield to final and a sparkline. Simulated, and says so. */
export default function Ticker() {
  const qs = useMemo(() => quotes(), [])
  return (
    <div>
      <div className="ticker">
        {qs.map((q) => {
          const lo = Math.min(...q.spark), hi = Math.max(...q.spark)
          const d = q.spark.map((v, i) => `${i ? 'L' : 'M'}${(i / (q.spark.length - 1)) * 100},${30 - ((v - lo) / (hi - lo || 1)) * 28}`).join('')
          return (
            <div key={q.symbol} className="tick">
              <span className="tick-s">{q.symbol}</span><span className="tick-t">{q.tranche}</span>
              <span className="tick-p">{q.last.toFixed(2)}</span><span className={'tick-c ' + (q.chg >= 0 ? 'up' : 'dn')}>{q.chg >= 0 ? '+' : ''}{q.chg.toFixed(2)}%</span>
              <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg>
              <span className="tick-y">Yield to final {q.ytf.toFixed(2)}% · session</span>
            </div>
          )
        })}
      </div>
      <p className="mono" style={{ fontSize: 10, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--on-midnight-2)', margin: '10px 0 0' }}>Simulated quotes · no notes deployed</p>
    </div>
  )
}
