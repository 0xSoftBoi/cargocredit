import { useMemo } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { marked } from 'marked'
import { DOCS, GROUP_ORDER } from '../lib/docs'
import Fold from '../components/Fold'

export default function Docs() {
  const { slug } = useParams()
  const doc = DOCS.find((d) => d.slug === slug) ?? DOCS[0]
  const html = useMemo(() => marked.parse(doc.md, { gfm: true }) as string, [doc])
  const i = DOCS.indexOf(doc)
  const prev = DOCS[i - 1], next = DOCS[i + 1]

  return (
    <main className="section tight">
      <div className="wrap docs">
        <aside className="docs-nav">
          <Fold summary="All documents" hint={`${DOCS.length} · reading: ${doc.title}`}>
          <div className="eyebrow muted" style={{ marginBottom: 6 }}>Documentation</div>
          {GROUP_ORDER.map((g) => {
            const items = DOCS.filter((d) => d.group === g)
            if (!items.length) return null
            return (
              <div key={g} style={{ marginBottom: 18 }}>
                <div className="mono" style={{ fontSize: 11, letterSpacing: '.1em', color: 'var(--faint)', textTransform: 'uppercase', marginBottom: 6 }}>{g}</div>
                <ul>
                  {items.map((d) => (
                    <li key={d.slug}><NavLink to={`/docs/${d.slug}`} className={({ isActive }) => (isActive || (!slug && d === DOCS[0]) ? 'active' : '')}>{d.title}</NavLink></li>
                  ))}
                </ul>
              </div>
            )
          })}
          </Fold>
        </aside>
        <article>
          <div className="card" style={{ marginBottom: 22, borderColor: 'rgba(242,184,75,0.45)', background: 'var(--amber-dim)' }}>
            <b style={{ color: 'var(--amber)' }}>Research-phase documents.</b> <span style={{ color: 'var(--ink-2)', fontSize: 14.5 }}>These were drafted around a Central Asia → China coal and copper corridor with a hardware attestation device. The plan on this site supersedes them: pure software, EIP-712 document attestations by registered attestors, biofuel feedstock from Mongolia to Korea via Tianjin, a Hong Kong trader (named once signed) as the first trader, a US$80,000 first note against a US$100,000 LC, in USD subscribed in USDT or USDC, and a protocol that opens to other traders. The market, competition, structuring and outreach sections still apply; device, Canton, corridor and pledge-law sections are being revised. The current legal framework is on the Legal page.</span>
          </div>
          <div className="mono small" style={{ color: 'var(--faint)', marginBottom: 12 }}>docs/{doc.slug}.md</div>
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="docs-pn">
            {prev ? <Link to={`/docs/${prev.slug}`}>← {prev.title}</Link> : <span />}
            {next ? <Link to={`/docs/${next.slug}`}>{next.title} →</Link> : <span />}
          </div>
        </article>
      </div>
      <style>{`
        .docs{display:grid;grid-template-columns:260px minmax(0,1fr);gap:40px;align-items:start}
        .docs-nav{position:sticky;top:84px}
        .docs-nav ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
        .docs-nav a{display:block;padding:6px 10px;border-radius:7px;font-size:14px;color:var(--muted)}
        .docs-nav a:hover{background:var(--panel-2);color:var(--ink)}
        .docs-nav a.active{background:var(--ok-dim);color:var(--ok)}
        .docs-pn{display:flex;justify-content:space-between;gap:16px;margin-top:40px;padding-top:20px;border-top:1px solid var(--line);font-size:14px}
        .docs-pn a{color:var(--ok)}
        @media(max-width:900px){.docs{grid-template-columns:minmax(0,1fr)}.docs-nav{position:static}.docs-nav ul{display:flex;flex-wrap:wrap;gap:4px}}
        @media(max-width:700px){.docs-nav ul{display:grid;gap:2px}.docs-nav a{padding:10px 12px;font-size:15px}}
      `}</style>
    </main>
  )
}
