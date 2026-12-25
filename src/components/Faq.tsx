import type { ReactNode } from 'react'

export interface QA { q: string; a: ReactNode }

/**
 * A question list set as a ruled register: each question a row, its answer folded under it. Native <details>, so it
 * works without JavaScript and every answer is in the page for search. Emits FAQPage structured data for the
 * plain-text answers.
 */
export default function Faq({ items, title = 'Questions', id = 'faq', action }: { items: QA[]; title?: string; id?: string; action?: ReactNode }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.filter((i) => typeof i.a === 'string').map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a as string } })),
  }
  return (
    <section className="section" id={id}>
      <div className="wrap">
        <div className="sec-head ruled"><h2 className="sec-label">{title}</h2>{action}</div>
        <div className="faq">
          {items.map((i, n) => (
            <details key={i.q} className="faq-row">
              <summary><span className="faq-n">{String(n + 1).padStart(2, '0')}</span><span className="faq-q">{i.q}</span></summary>
              <div className="faq-a">{i.a}</div>
            </details>
          ))}
        </div>
        {ld.mainEntity.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      </div>
    </section>
  )
}
