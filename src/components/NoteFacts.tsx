/**
 * "Note facts" in the fund-facts register managers use on product pages (structure, share class, minimum, distributions,
 * liquidity, valuation, fees, eligibility, benchmark), set on paper so it reads like the first page of a term sheet.
 */
const facts: [string, string][] = [
  ['Instrument', 'Senior secured cargo note, ledger-based security (CO art. 973d), ERC-3643'],
  ['Structure', 'Closed-end, single-cargo SPV note. No fund, no pool'],
  ['Asset class', 'Trade finance · commodity cargo · self-liquidating'],
  ['Denomination', 'CHF · subscribed, serviced and repaid in ZCHF'],
  ['Note size', 'CHF 64,000 (US$100,000 cargo at 80% advance, USD/CHF 0.80)'],
  ['Senior / junior', 'CHF 51,200 / CHF 12,800 · junior is first loss, held by the founder'],
  ['Target coupon', 'Frankencoin lead rate + 9.50% p.a., senior · indicatively 10.5%'],
  ['Benchmark', 'Frankencoin savings lead rate, read from mainnet'],
  ['Term', '90 days from closing · one 30-day extension in enforcement, disclosed on-chain'],
  ['Distributions', 'Principal and coupon at maturity, from the offtaker LC collections'],
  ['Liquidity', 'None. No redemption window, no secondary market promised'],
  ['Valuation', 'Par until maturity; collateral marked by signed assay and location attestations'],
  ['Minimum subscription', 'CHF 5,000 equivalent in ZCHF · indicative, subject to counsel'],
  ['Fees', 'Issuer fee 1.0% of note size at closing; attestor fees paid per signature in ZCHF; no management fee'],
  ['Eligibility', 'Professional / accredited investors: FinSA art. 36 (CH), SFA s.272A/272B (SG), professional investors (HK), Reg D 506(c) (US)'],
  ['Subscription', 'KYC on the wallet, then subscribe in ZCHF at par through the issuance desk'],
  ['Documents', 'Term sheet, information memorandum, subscription agreement, facility agreement, security package: drafts below'],
]

export default function NoteFacts() {
  return (
    <div className="paper" id="facts">
      <div className="paper-head">
        <div>
          <div className="paper-eyebrow">Note facts · indicative</div>
          <h3>Cargo Note 001</h3>
        </div>
        <div className="paper-meta">Zero 1 Labs Cargo Credit Pte. Ltd.<br />Singapore · September 2026 · Draft 0.3</div>
      </div>
      <dl className="paper-grid">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="paper-foot">
        Indicative and subject to definitive documents, counsel review and KYC. Not an offer or solicitation; for informational purposes only. An investment in a cargo note involves a high degree of risk and may be considered speculative.
      </p>
      <style>{`
        .paper{background:#f4f0e7;color:#151310;border-radius:var(--radius);padding:clamp(22px,3.4vw,40px);border:1px solid rgba(0,0,0,.08);box-shadow:0 30px 80px rgba(0,0,0,.35)}
        .paper-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-end;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid #151310}
        .paper-eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a6d1f;margin-bottom:8px}
        .paper h3{font-family:var(--display);font-weight:400;font-size:clamp(30px,3.4vw,44px);line-height:1;color:#151310}
        .paper-meta{font-family:var(--mono);font-size:11.5px;line-height:1.5;color:#5d5a52;text-align:right}
        .paper-grid{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:0 40px}
        .paper-grid div{display:grid;grid-template-columns:150px 1fr;gap:14px;padding:11px 0;border-bottom:1px solid rgba(0,0,0,.12)}
        .paper-grid dt{font-size:12.5px;color:#5d5a52;font-weight:500}
        .paper-grid dd{margin:0;font-size:14px;color:#151310;line-height:1.45;font-variant-numeric:tabular-nums}
        .paper-foot{margin-top:18px;font-size:12px;color:#5d5a52;max-width:90ch}
        @media(max-width:900px){.paper-grid{grid-template-columns:1fr}.paper-meta{text-align:left}}
        @media(max-width:520px){.paper-grid div{grid-template-columns:1fr;gap:4px}}
      `}</style>
    </div>
  )
}
