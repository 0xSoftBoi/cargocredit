import { Link } from 'react-router-dom'

/** The disclosure language managers and deal platforms repeat on every investor surface, kept verbatim in form. */
export default function Disclaimer() {
  return (
    <p className="small" style={{ color: 'var(--faint)', maxWidth: '84ch', lineHeight: 1.6 }}>
      This page is for informational purposes only and is not an offer to sell or a solicitation of an offer to buy any security. Any offering will be made only to eligible investors under the applicable Swiss, Singapore, Hong Kong or US exemptions, by definitive documents. All investments involve risk and may result in loss, including loss of principal. An investment in a cargo note involves a high degree of risk and may be considered speculative, is illiquid, and redeems only when the underlying cargo settles or at legal final. Target coupons are indicative and are not a forecast or a return. Past performance is no guarantee of future results. <Link to="/legal#important" style={{ textDecoration: 'underline' }}>Important information</Link>.
    </p>
  )
}
