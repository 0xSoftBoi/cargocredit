import './graphics.css'

/**
 * Series one money flow. Notes are issued in CHF and subscribed in ZCHF; the SPV lends to Interasia (HK) against
 * attested biofuel cargoes; the Korean offtaker pays the SPV; notes are repaid in ZCHF at maturity.
 */
export default function FrankencoinFlow() {
  const box = (x: number, y: number, w: number, h: number, title: string, sub: string[], col: string, extra?: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill="#1b1b1b" stroke="var(--line-2)" />
      <rect x={x} y={y} width="4" height={h} rx="2" fill={col} />
      <text x={x + 18} y={y + 28} className="lbl-strong" fontSize="14">{title}</text>
      {sub.map((s, i) => <text key={s} x={x + 18} y={y + 50 + i * 17} className="lbl" fontSize="12">{s}</text>)}
      {extra && <text x={x + 18} y={y + h - 12} className="lbl-mono" fill="var(--faint)" fontSize="10">{extra}</text>}
    </g>
  )
  const arrow = (d: string, col: string, label: string, lx: number, ly: number, delay = 0) => (
    <g>
      <path d={d} fill="none" stroke="var(--line-2)" strokeWidth="1.5" strokeDasharray="5 6" />
      <circle r="4" fill={col}><animateMotion dur="2.6s" begin={`${delay}s`} repeatCount="indefinite" path={d} /></circle>
      <text x={lx} y={ly} className="lbl-mono" fill={col} fontSize="10" textAnchor="middle">{label}</text>
    </g>
  )
  return (
    <svg className="gfx" viewBox="0 0 960 440" role="img" aria-label="ZCHF investors subscribe to CHF notes issued by the SPV; the SPV lends dollars to Interasia against attested biofuel cargoes; the Korean offtaker pays the SPV; the SPV repays notes in ZCHF.">
      {box(20, 40, 220, 120, 'ZCHF noteholders', ['KYC-verified wallets', 'Reg D 506(c) or Reg S', 'subscribe in ZCHF, repaid in ZCHF'], 'var(--chf)', 'ERC-3643 · CARGO NOTE 001')}
      {box(20, 280, 220, 120, 'Frankencoin', ['Swiss-franc stablecoin', 'unit of account for the series', 'lead rate = the benchmark'], 'var(--chf)', 'ZCHF · 0xB58E…21cB')}
      {box(370, 150, 220, 140, 'SPV · lender of record', ['issues the cargo note in CHF', 'lends USD to the trader', 'holds security, enforces', 'converts collections to ZCHF'], 'var(--ok)', 'SINGAPORE · ZERO 1 LABS')}
      {box(720, 40, 220, 120, 'Interasia (HK)', ['borrower, biofuel trader', 'buys in Mongolia, sells to Korea', 'HK-law charge: cargo + receivable'], 'var(--amber)', 'FIRST TRADER · US$100k BIOFUEL')}
      {box(720, 280, 220, 120, 'Korean offtaker', ['LC or bank guarantee', 'payable to the SPV, never', 'through the borrower'], 'var(--amber)', 'REPAYMENT LEG')}
      {arrow('M240 100 C 300 100, 310 190, 370 190', 'var(--chf)', 'ZCHF in', 300, 128)}
      {arrow('M590 190 C 650 190, 660 100, 720 100', 'var(--ok)', 'USD loan · ≤ 80%', 655, 128, 0.8)}
      {arrow('M720 340 C 660 340, 650 250, 590 250', 'var(--amber)', 'LC pays the SPV', 655, 320, 1.6)}
      {arrow('M370 250 C 310 250, 300 340, 240 340', 'var(--chf)', 'ZCHF back + coupon', 305, 320, 2.2)}
      <path d="M830 160 L 830 280" fill="none" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="3 6" />
      <text x="842" y="224" className="lbl-mono" fill="var(--faint)" fontSize="10">SALE CONTRACT</text>
      <text x="20" y="428" className="lbl-mono" fill="var(--faint)" fontSize="10">ATTESTATIONS: SMGS NOTE · WAREHOUSE RECEIPT · ASSAY · eBL · LC — EACH SIGNED BY ITS ISSUER, HASHES AND SIGNATURES PUBLISHED TO NOTEHOLDERS</text>
    </svg>
  )
}
