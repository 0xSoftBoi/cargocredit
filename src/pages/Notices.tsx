import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Crumbs from '../components/Crumbs'
import { usePageMeta } from '../lib/seo'
import { NOTICES, fmtDay, type NoticeCategory } from '../content/exchange'

const slug = (ref: string) => ref.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const CATS: (NoticeCategory | 'All')[] = ['All', 'Rules', 'Membership', 'Technology', 'Operations', 'Legal']

export default function Notices() {
  const { ref } = useParams()
  const n = ref ? NOTICES.find((x) => slug(x.ref) === ref) : null
  return n ? <Detail n={n} /> : <List missing={ref && !n ? ref : undefined} />
}

function List({ missing }: { missing?: string }) {
  usePageMeta('Notices', 'Notices of changes to Cargo Credit’s rules, contracts, membership and operations, with reference numbers and dates.')
  const [cat, setCat] = useState<NoticeCategory | 'All'>('All')
  const [q, setQ] = useState('')
  const rows = useMemo(() => NOTICES.filter((n) => (cat === 'All' || n.category === cat) && (!q || (n.ref + n.title + n.body).toLowerCase().includes(q.toLowerCase()))), [cat, q])
  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Resources'], ['Notices']]} />
          <div className="xp-title"><div><h1>Notices</h1><p className="xp-sub">Changes to the rules, contracts, membership process and operations, numbered in order of issue.</p></div></div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap">
          {missing && <p className="xp-p bad">No notice with reference “{missing}”.</p>}
          <div className="xp-filters">
            <label>Category<select value={cat} onChange={(e) => setCat(e.target.value as NoticeCategory | 'All')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Search<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Reference or keyword" /></label>
            <span className="xp-count">{rows.length} of {NOTICES.length}</span>
          </div>
          <div className="dtable-wrap">
            <table className="dtable notices">
              <thead><tr><th>Reference</th><th>Date</th><th>Category</th><th>Title</th></tr></thead>
              <tbody>
                {rows.length === 0 ? <tr><td colSpan={4} className="dt-empty">No notices match.</td></tr> : rows.map((n) => (
                  <tr key={n.ref}>
                    <td className="mono nowrap">{n.ref}</td><td className="nowrap">{fmtDay(n.date)}</td><td>{n.category}</td>
                    <td><Link to={'/notices/' + slug(n.ref)}>{n.title}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}

function Detail({ n }: { n: (typeof NOTICES)[number] }) {
  usePageMeta(`${n.ref}: ${n.title}`, n.body.slice(0, 160))
  const i = NOTICES.indexOf(n)
  const newer = NOTICES[i - 1], older = NOTICES[i + 1]
  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Resources'], ['Notices', '/notices'], [n.ref]]} />
          <div className="xp-title"><div><h1>{n.title}</h1></div></div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap xp-narrow">
          <table className="spec compact">
            <tbody>
              <tr><th scope="row">Reference</th><td className="mono">{n.ref}</td></tr>
              <tr><th scope="row">Date of issue</th><td>{fmtDay(n.date)}</td></tr>
              <tr><th scope="row">Category</th><td>{n.category}</td></tr>
              <tr><th scope="row">Issued by</th><td>Cargo Credit (Zero 1 Labs)</td></tr>
            </tbody>
          </table>
          <p className="xp-p" style={{ marginTop: 28, fontSize: 16 }}>{n.body}</p>
          <p className="xp-fine">Queries about this notice: <Link to="/contact">contact the desk</Link>, quoting the reference.</p>
          <nav className="xp-pager">
            {older ? <Link to={'/notices/' + slug(older.ref)}>← {older.ref}</Link> : <span />}
            <Link to="/notices">All notices</Link>
            {newer ? <Link to={'/notices/' + slug(newer.ref)}>{newer.ref} →</Link> : <span />}
          </nav>
        </div>
      </section>
    </main>
  )
}
