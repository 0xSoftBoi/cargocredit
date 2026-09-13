import './graphics.css'
import { DEAL, P } from '../deals'

/** Money flow, drawn as wireframe plates and thin arcs: ZCHF in, dollars out, LC back, ZCHF repaid. */
export default function FrankencoinFlow() {
  const plate = (x: number, y: number, w: number, h: number, title: string, sub: string[], tag: string, hot?: boolean) => (
    <g>
      <path d={`M${x} ${y} l ${w} 0 l 0 ${h} l -${w} 0 z`} fill="none" stroke={hot ? 'var(--lime)' : 'var(--art-stroke)'} strokeOpacity={hot ? 0.9 : 0.35} strokeWidth="1" />
      <path d={`M${x + 8} ${y - 8} l ${w} 0 l 0 ${h}`} fill="none" stroke="var(--art-stroke)" strokeOpacity="0.12" strokeWidth="1" />
      <text x={x + 18} y={y + 28} className="lbl-strong" fontSize="14">{title}</text>
      {sub.map((s, i) => <text key={s} x={x + 18} y={y + 50 + i * 17} className="lbl" fontSize="12">{s}</text>)}
      <text x={x + 18} y={y + h - 12} className="lbl-mono" fill={hot ? 'var(--lime)' : 'var(--faint)'} fontSize="10">{tag}</text>
    </g>
  )
  const arc = (d: string, label: string, lx: number, ly: number, col: string, delay = 0) => (
    <g>
      <path d={d} fill="none" stroke="var(--art-stroke)" strokeOpacity="0.25" strokeWidth="1" />
      <circle r="3" fill={col}><animateMotion dur="2.8s" begin={`${delay}s`} repeatCount="indefinite" path={d} /></circle>
      <text x={lx} y={ly} className="lbl-mono" fill={col} fontSize="10" textAnchor="middle">{label}</text>
    </g>
  )
  return (
    <svg className="gfx" viewBox="0 0 960 440" role="img" aria-label="ZCHF noteholders subscribe to a CHF note issued by the SPV; the SPV lends dollars to the trader against attested cargo; the Korean offtaker pays the SPV; the SPV repays the note in ZCHF.">
      {plate(20, 48, 220, 112, 'ZCHF noteholders', ['professional investors, KYC', 'FinSA / SFA / SFO / Reg S exemptions', 'subscribe and repaid in ZCHF'], `ERC-3643 · ${DEAL.name.toUpperCase()}`)}
      {plate(20, 288, 220, 112, 'Frankencoin', ['Swiss-franc stablecoin', 'unit of account for every note', 'lead rate = the benchmark'], 'ZCHF · 0xB58E…21cB')}
      {plate(370, 158, 220, 132, 'SPV · lender of record', ['issues the cargo note in CHF', 'lends USD to the trader', 'holds security, enforces', 'converts collections to ZCHF'], `${(P.issuer.where ?? '').toUpperCase()} · ${P.issuer.short.toUpperCase()}`, true)}
      {plate(720, 48, 220, 112, `${P.trader.name} (${P.trader.where})`, ['borrower, biofuel trader', `buys in ${P.producer.where}, sells to ${P.offtaker.where}`, 'HK-law charge: cargo + receivable'], `FIRST TRADER · US$${Math.round(DEAL.contractUsd / 1000)}k BIOFUEL FEEDSTOCK`)}
      {plate(720, 288, 220, 112, `${P.offtaker.name} (${P.offtaker.where})`, ['LC or bank guarantee', 'payable to the SPV, never', 'through the borrower'], 'REPAYMENT LEG')}
      {arc('M240 104 C 300 104, 310 190, 370 190', 'ZCHF in', 300, 132, 'var(--chf)')}
      {arc('M590 190 C 650 190, 660 104, 720 104', 'USD loan · ≤ 80%', 655, 132, 'var(--lime)', 0.8)}
      {arc('M720 344 C 660 344, 650 258, 590 258', 'LC pays the SPV', 655, 324, 'var(--amber)', 1.6)}
      {arc('M370 258 C 310 258, 300 344, 240 344', 'ZCHF back + coupon', 305, 324, 'var(--chf)', 2.2)}
      <path d="M830 160 L 830 288" fill="none" stroke="var(--art-stroke)" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="3 6" />
      <text x="842" y="228" className="lbl-mono" fill="var(--faint)" fontSize="10">SALE CONTRACT</text>
      <text x="20" y="428" className="lbl-mono" fill="var(--faint)" fontSize="10">FIVE ATTESTATIONS, EACH SIGNED BY ITS ISSUER · HASHES AND SIGNATURES PUBLISHED TO NOTEHOLDERS</text>
    </svg>
  )
}
