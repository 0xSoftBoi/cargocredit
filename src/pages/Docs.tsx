import { useCallback, useMemo, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { marked } from 'marked'
import { usePageMeta } from '../lib/seo'
import { DOCS, GROUP_ORDER } from '../lib/docs'
import Crumbs from '../components/Crumbs'
import Fold from '../components/Fold'
import Prose from '../components/Prose'

/** Documents written for the current marketplace design; the rest are research papers from the earlier single-deal design. */
const CURRENT = new Set(['16-attestation-schema', '25-api-and-connectivity', '22-design-benchmark', '23-brand-identity', '24-elite-frontends'])

export default function Docs() {
  const { slug } = useParams()
  const doc = DOCS.find((d) => d.slug === slug) ?? DOCS[0]
  usePageMeta(doc.title, `Cargo Credit documentation: ${doc.title}.`)
  const html = useMemo(() => marked.parse(doc.md, { gfm: true }) as string, [doc])
  const [toc, setToc] = useState<{ id: string; text: string }[]>([])
  const onHeadings = useCallback((h: { id: string; text: string }[]) => setToc(h), [])
  const i = DOCS.indexOf(doc)
  const prev = DOCS[i - 1], next = DOCS[i + 1]
  const ref = 'DOC-' + doc.slug.slice(0, 2)
  const words = doc.md.split(/\s+/).length
  const current = CURRENT.has(doc.slug)

  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Resources'], ['Documentation', '/docs'], [doc.title]]} />
          <div className="xp-title">
            <div>
              <h1>{doc.title}</h1>
              <p className="xp-sub">{ref} · {doc.group} · {current ? 'Current' : 'Research paper'} · about {Math.max(1, Math.round(words / 230))} min read</p>
            </div>
            <div className="xp-actions">
              <a className="btn sm" href={`https://github.com/0xSoftBoi/cargocredit/blob/main/src/content/docs/${doc.slug}.md`} target="_blank" rel="noreferrer">View source</a>
              <button className="btn sm" onClick={() => window.print()}>Print</button>
            </div>
          </div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap dc">
          <aside className="dc-nav">
            <Fold summary="All documents" hint={`${DOCS.length} documents`}>
              {GROUP_ORDER.map((g) => {
                const items = DOCS.filter((d) => d.group === g)
                if (!items.length) return null
                return (
                  <div key={g} className="dc-grp">
                    <b>{g}</b>
                    {items.map((d) => (
                      <NavLink key={d.slug} to={`/docs/${d.slug}`} className={({ isActive }) => (isActive || (!slug && d === DOCS[0]) ? 'on' : '')}>
                        <span className="mono">{d.slug.slice(0, 2)}</span>{d.title}
                      </NavLink>
                    ))}
                  </div>
                )
              })}
            </Fold>
          </aside>
          <article>
            {!current && (
              <div className="rb-draft">
                Research paper. Written for an earlier single-deal design (CHF notes subscribed in ZCHF). The market, competition and risk analysis still applies; deal-specific terms are superseded by the <Link to="/markets/cargo-notes">contract specifications</Link>, the <Link to="/protocol">protocol reference</Link> and the <Link to="/legal">legal framework</Link>.
              </div>
            )}
            <Prose html={html} className="prose dc-prose" onHeadings={onHeadings} />
            <nav className="xp-pager">
              {prev ? <Link to={`/docs/${prev.slug}`}>← {prev.title}</Link> : <span />}
              <Link to="/documents">Document library</Link>
              {next ? <Link to={`/docs/${next.slug}`}>{next.title} →</Link> : <span />}
            </nav>
          </article>
          {toc.length > 1 && (
            <aside className="dc-toc" aria-label="On this page">
              <b>On this page</b>
              {toc.map((h) => <a key={h.id} href={'#' + h.id} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' }) }}>{h.text}</a>)}
            </aside>
          )}
        </div>
      </section>
    </main>
  )
}
