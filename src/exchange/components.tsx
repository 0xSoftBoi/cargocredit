import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import type { Candle } from './api'
import { serverMode, useSocketStatus } from './api'
import './exchange.css'

const SUB = [
  { to: '/exchange', label: 'Overview', end: true },
  { to: '/exchange/trade', label: 'Trade' },
  { to: '/exchange/products', label: 'Contract specs' },
  { to: '/exchange/delivery', label: 'Delivery' },
  { to: '/exchange/blocks', label: 'Blocks & OTC' },
  { to: '/exchange/fees', label: 'Fees' },
  { to: '/exchange/api', label: 'API & MCP' },
  { to: '/exchange/account', label: 'Account' },
  { to: '/exchange/faq', label: 'FAQ' },
]

export function ExchangeSubnav() {
  const status = useSocketStatus()
  return (
    <>
      <div className="xsub">
        <div className="wrap">
          <span className="xsub-k">Exchange</span>
          {SUB.map((s) => (
            <NavLink key={s.to} to={s.to} end={s.end} className={({ isActive }) => (isActive ? 'active' : '')}>{s.label}</NavLink>
          ))}
          <span className="spacer" />
          <span className="pill" title="Market data connection" style={{ padding: '3px 9px', fontSize: 11 }}>
            <span className="dot" style={status === 'open' ? undefined : { background: 'var(--amber)', boxShadow: 'none' }} />
            {status === 'open' ? 'live' : status === 'connecting' ? 'connecting' : status === 'closed' ? 'reconnecting' : 'idle'}
          </span>
        </div>
      </div>
      <PaperBanner />
    </>
  )
}

export function PaperBanner() {
  const [mode, setMode] = useState(serverMode)
  useEffect(() => {
    const t = setInterval(() => setMode(serverMode), 1000)
    return () => clearInterval(t)
  }, [])
  if (mode !== 'paper') return null
  return (
    <div className="paper-banner">
      <div className="wrap">
        <b>PAPER TRADING</b>
        <span>Simulated liquidity and paper balances. No real money, no real commodities. Prices are not market quotes.</span>
      </div>
    </div>
  )
}

/** Candlestick + volume chart, pure SVG, sized to its container. */
export function CandleChart({ candles, tickDecimals = 2, height }: { candles: Candle[]; tickDecimals?: number; height?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 800, h: height ?? 360 })
  const [hover, setHover] = useState<number | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.max(200, e.contentRect.width), h: Math.max(200, height ?? e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [height])
  const { w, h } = size
  const padR = 64, padB = 22, volH = Math.round(h * 0.16)
  const plotW = w - padR, priceH = h - padB - volH - 6
  const bw = 8
  const n = Math.max(10, Math.floor(plotW / bw))
  const data = candles.slice(-n)
  const geo = useMemo(() => {
    if (!data.length) return null
    let lo = Infinity, hi = -Infinity, vmax = 0
    for (const c of data) { lo = Math.min(lo, c.low); hi = Math.max(hi, c.high); vmax = Math.max(vmax, c.volume) }
    const pad = (hi - lo) * 0.08 || hi * 0.001 || 1
    lo -= pad; hi += pad
    const y = (p: number) => 6 + ((hi - p) / (hi - lo)) * (priceH - 6)
    const step = plotW / n
    const x0 = plotW - data.length * step
    const ticks: number[] = []
    const raw = (hi - lo) / 5
    const mag = Math.pow(10, Math.floor(Math.log10(raw)))
    const st = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
    for (let t = Math.ceil(lo / st) * st; t <= hi; t += st) ticks.push(t)
    return { lo, hi, vmax, y, step, x0, ticks }
  }, [data, priceH, plotW, n])
  if (!geo) return <div ref={ref} className="chart"><div className="empty" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>waiting for prints…</div></div>
  const { y, step, x0, ticks, vmax } = geo
  const hc = hover != null ? data[hover] : data[data.length - 1]
  const last = data[data.length - 1]
  const fmt = (p: number) => p.toLocaleString('en-US', { minimumFractionDigits: tickDecimals, maximumFractionDigits: tickDecimals })
  const labelEvery = Math.max(1, Math.round(90 / step))
  return (
    <div ref={ref} className="chart" onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
        const i = Math.floor((e.clientX - r.left - x0) / step)
        setHover(i >= 0 && i < data.length ? i : null)
      }}>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Price chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={0} x2={plotW} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.05)" />
            <text x={plotW + 6} y={y(t) + 4} fill="#6a6a6a" fontSize="10.5" fontFamily="JetBrains Mono, monospace">{fmt(t)}</text>
          </g>
        ))}
        {data.map((c, i) => {
          const x = x0 + i * step + step / 2
          const up = c.close >= c.open
          const col = up ? '#3ddc97' : '#ff5c5c'
          const yo = y(c.open), yc = y(c.close)
          const vh = vmax ? (c.volume / vmax) * volH : 0
          return (
            <g key={c.ts}>
              <line x1={x} x2={x} y1={y(c.high)} y2={y(c.low)} stroke={col} strokeWidth={1} />
              <rect x={x - step * 0.35} width={Math.max(1, step * 0.7)} y={Math.min(yo, yc)} height={Math.max(1, Math.abs(yc - yo))} fill={col} />
              <rect x={x - step * 0.35} width={Math.max(1, step * 0.7)} y={h - padB - vh} height={vh} fill={col} opacity={0.28} />
              {i % labelEvery === 0 && (
                <text x={x} y={h - 6} fill="#6a6a6a" fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
                  {new Date(c.ts).toISOString().slice(11, 16)}
                </text>
              )}
              {hover === i && <rect x={x - step / 2} width={step} y={0} height={h - padB} fill="rgba(255,255,255,0.05)" />}
            </g>
          )
        })}
        <line x1={0} x2={plotW} y1={y(last.close)} y2={y(last.close)} stroke={last.close >= last.open ? '#3ddc97' : '#ff5c5c'} strokeDasharray="3 3" opacity={0.6} />
        <rect x={plotW + 1} y={y(last.close) - 9} width={padR - 2} height={18} rx={3} fill={last.close >= last.open ? '#3ddc97' : '#ff5c5c'} />
        <text x={plotW + 6} y={y(last.close) + 4} fill="#111" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">{fmt(last.close)}</text>
      </svg>
      <div className="hover">
        <span>{new Date(hc.ts).toISOString().slice(0, 16).replace('T', ' ')} UTC</span>
        <span>O <b>{fmt(hc.open)}</b></span><span>H <b>{fmt(hc.high)}</b></span><span>L <b>{fmt(hc.low)}</b></span>
        <span>C <b className={hc.close >= hc.open ? 'up' : 'down'}>{fmt(hc.close)}</b></span><span>V <b>{hc.volume.toLocaleString()}</b></span>
      </div>
    </div>
  )
}

/** Tiny inline sparkline for ticker cards. */
export function Spark({ values, w = 120, h = 32 }: { values: number[]; w?: number; h?: number }) {
  if (values.length < 2) return <svg width={w} height={h} />
  const lo = Math.min(...values), hi = Math.max(...values)
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - 2 - ((v - lo) / (hi - lo || 1)) * (h - 4)}`).join(' ')
  const up = values[values.length - 1] >= values[0]
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><polyline points={pts} fill="none" stroke={up ? '#3ddc97' : '#ff5c5c'} strokeWidth={1.5} /></svg>
}
