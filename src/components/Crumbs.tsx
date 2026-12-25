import { Link } from 'react-router-dom'

/** Breadcrumb trail. The last item is the current page and is not a link. */
export default function Crumbs({ trail }: { trail: [string, string?][] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {trail.map(([label, to], i) => (
        <span key={label}>
          <span className="crumbs-sep" aria-hidden="true">/</span>
          {to && i < trail.length - 1 ? <Link to={to}>{label}</Link> : <span aria-current={i === trail.length - 1 ? 'page' : undefined}>{label}</span>}
        </span>
      ))}
    </nav>
  )
}
