import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { marked } from 'marked'
import Prose from '../components/Prose'
import { usePageMeta } from '../lib/seo'
import { KIND_LABEL, KIND_PATH, LEARN, learnBySlug, type LearnEntry, type LearnKind } from '../content/learn'

const KINDS: LearnKind[] = ['explainer', 'insight', 'glossary']
const pathToKind = Object.fromEntries(Object.entries(KIND_PATH).map(([k, v]) => [v, k])) as Record<string, LearnKind>
const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** /learn, /learn/explainers, /learn/market-insights, /learn/glossary and /learn/:slug all land here. */
export default function Learn() {
  const { slug } = useParams()
  if (slug && !pathToKind[slug]) {
    const e = learnBySlug(slug)
    return e ? <Article e={e} /> : <Index kind={null} notFound={slug} />
  }
  return <Index kind={slug ? pathToKind[slug] : null} />
}

function Index({ kind, notFound }: { kind: LearnKind | null; notFound?: string }) {
  usePageMeta(kind === 'glossary' ? 'Glossary' : kind === 'insight' ? 'Market insights' : kind === 'explainer' ? 'Explainers' : 'Learn', 'Explainers on how Cargo Credit works, insights on the trade-finance market, and a glossary of trade, shipping and protocol terms.')
  const [q, setQ] = useState('')
  const nav = useNavigate()
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    return LEARN.filter((e) => (!kind || e.kind === kind) && (!s || (e.title + ' ' + e.summary + ' ' + e.body).toLowerCase().includes(s)))
  }, [q, kind])
  const sections = kind ? [kind] : KINDS
  return (
    <main className="pg">
      <section className="section pg-hero">
        <div className="wrap">
          <p className="kicker">{kind ? <><Link to="/learn">Learn</Link> · {KIND_LABEL[kind]}{kind === 'glossary' ? '' : 's'}</> : 'Learn'}</p>
          <h1>{kind === 'glossary' ? 'Glossary.' : kind === 'insight' ? 'Market insights.' : kind === 'explainer' ? 'Explainers.' : 'Learn.'}</h1>
          <p className="lede">Explainers on how Cargo Credit works, insights on the trade-finance market it serves, and a glossary of trade, shipping and protocol terms.</p>
          {notFound && <p className="small" style={{ color: 'var(--claret)', marginTop: 12 }}>No article called “{notFound}”. Here is everything else.</p>}
          <div className="learn-ctl">
            <input type="search" placeholder="Search articles and terms" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search Learn" />
            <div className="seg-l" role="tablist">
              <button role="tab" aria-selected={!kind} className={!kind ? 'on' : ''} onClick={() => nav('/learn')}>All</button>
              {KINDS.map((k) => (
                <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => nav('/learn/' + KIND_PATH[k])}>{k === 'glossary' ? 'Glossary' : KIND_LABEL[k] + 's'}</button>
              ))}
            </div>
          </div>
        </div>
      </section>
      {sections.map((k) => {
        const items = hits.filter((e) => e.kind === k)
        const limit = !kind && !q ? (k === 'glossary' ? 9 : 6) : items.length
        return (
          <section className="section tight" key={k}>
            <div className="wrap">
              <div className="sec-head ruled">
                <h2 className="sec-label">{k === 'glossary' ? 'Glossary' : KIND_LABEL[k] + 's'}</h2>
                {!kind && items.length > limit ? <Link to={'/learn/' + KIND_PATH[k]} className="sec-act">Show all {items.length}</Link> : <span className="sec-count">{items.length}</span>}
              </div>
              {items.length === 0 ? <p className="muted small">Nothing matches “{q}”.</p> : k === 'glossary' ? (
                <dl className="gloss">{items.slice(0, limit).map((e) => <div key={e.slug}><dt><Link to={'/learn/' + e.slug}>{e.title}</Link></dt><dd>{e.summary}</dd></div>)}</dl>
              ) : (
                <div className="cards-l">{items.slice(0, limit).map((e) => <Card key={e.slug} e={e} />)}</div>
              )}
            </div>
          </section>
        )
      })}
      <section className="section tight"><div className="wrap"><p className="small" style={{ color: 'var(--faint)', maxWidth: '84ch' }}>These materials reflect Cargo Credit’s own views, are provided as is, may be out of date, and are not investment, legal or tax advice.</p></div></section>
    </main>
  )
}

function Card({ e }: { e: LearnEntry }) {
  return (
    <Link to={'/learn/' + e.slug} className="lcard">
      <span className="lcard-k">{KIND_LABEL[e.kind]} · {fmt(e.date)}</span>
      <h3>{e.title}</h3>
      <p>{e.summary}</p>
      <span className="sec-act">Read</span>
    </Link>
  )
}

function Article({ e }: { e: LearnEntry }) {
  usePageMeta(e.title, e.summary)
  const html = useMemo(() => marked.parse(e.body, { gfm: true }) as string, [e])
  const [toc, setToc] = useState<{ id: string; text: string }[]>([])
  const onHeadings = useCallback((h: { id: string; text: string }[]) => setToc(h), [])
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const on = () => {
      const d = document.documentElement
      const max = d.scrollHeight - d.clientHeight
      setProgress(max > 0 ? Math.min(1, d.scrollTop / max) : 0)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [e])
  const related = (e.related ?? []).map(learnBySlug).filter(Boolean) as LearnEntry[]
  const same = LEARN.filter((x) => x.kind === e.kind)
  const i = same.indexOf(e)
  const prev = same[i - 1], next = same[i + 1]
  const more = same.filter((x) => x.slug !== e.slug).slice(0, 3)
  const words = e.body.split(/\s+/).length
  const ld = e.kind === 'glossary'
    ? { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: e.title, description: e.summary, inDefinedTermSet: 'Cargo Credit glossary' }
    : { '@context': 'https://schema.org', '@type': 'Article', headline: e.title, description: e.summary, datePublished: e.date, author: { '@type': 'Organization', name: 'Cargo Credit' } }
  return (
    <main className="pg">
      {e.kind !== 'glossary' && <div className="read-bar" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />}
      <section className="section tight">
        <div className="wrap learn-wrap">
          <div className="learn-art">
            <p className="kicker"><Link to="/learn">Learn</Link> · <Link to={'/learn/' + KIND_PATH[e.kind]}>{e.kind === 'glossary' ? 'Glossary' : KIND_LABEL[e.kind] + 's'}</Link></p>
            <h1 className="learn-h">{e.title}</h1>
            {e.kind !== 'glossary' && <p className="lede" style={{ marginTop: 18 }}>{e.summary}</p>}
            <p className="mono small muted" style={{ marginTop: 14 }}>{fmt(e.date)}{e.kind !== 'glossary' && ` · ${Math.max(1, Math.round(words / 220))} min read`}</p>
            <Prose html={html} className="prose learn-prose" onHeadings={onHeadings} />
            {related.length > 0 && (
              <div style={{ marginTop: 40 }}>
                <div className="sec-head ruled"><h2 className="sec-label">Related</h2></div>
                <ul className="rel">{related.map((r) => <li key={r.slug}><Link to={'/learn/' + r.slug}>{r.title}</Link> <span className="muted small">· {KIND_LABEL[r.kind]}</span></li>)}</ul>
              </div>
            )}
            <nav className="pager" aria-label="More in this section">
              {prev && <Link to={'/learn/' + prev.slug}><small>Previous</small>{prev.title}</Link>}
              {next && <Link className="next" to={'/learn/' + next.slug}><small>Next</small>{next.title}</Link>}
            </nav>
          </div>
          {toc.length > 1 && (
            <aside className="toc" aria-label="On this page">
              <b>On this page</b>
              {toc.map((h) => <a key={h.id} href={'#' + h.id} onClick={(ev) => { ev.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' }) }}>{h.text}</a>)}
            </aside>
          )}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </section>
      {e.kind !== 'glossary' && more.length > 0 && (
        <section className="section tight">
          <div className="wrap">
            <div className="sec-head ruled"><h2 className="sec-label">More {KIND_LABEL[e.kind].toLowerCase()}s</h2><Link to={'/learn/' + KIND_PATH[e.kind]} className="sec-act">Show all</Link></div>
            <div className="cards-l">{more.map((x) => <Card key={x.slug} e={x} />)}</div>
          </div>
        </section>
      )}
    </main>
  )
}
