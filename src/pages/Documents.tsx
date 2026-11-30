import { Link } from 'react-router-dom'
import Crumbs from '../components/Crumbs'
import { usePageMeta } from '../lib/seo'
import { DOCUMENTS } from '../content/exchange'

export default function Documents() {
  usePageMeta('Document library', 'Controlled documents of Cargo Credit: rulebook, contract specifications, fee schedule, attestation schema, compliance and security statements, with versions and effective dates.')
  return (
    <main className="xp">
      <section className="xp-head">
        <div className="wrap">
          <Crumbs trail={[['Resources'], ['Document library']]} />
          <div className="xp-title"><div><h1>Document library</h1><p className="xp-sub">Controlled documents, by code, version and effective date. A draft is published for comment and has no effect.</p></div></div>
        </div>
      </section>
      <section className="xp-body">
        <div className="wrap">
          <div className="dtable-wrap">
            <table className="dtable">
              <thead><tr><th>Code</th><th>Title</th><th>Version</th><th>Effective</th><th>Status</th><th>Owner</th></tr></thead>
              <tbody>
                {DOCUMENTS.map((d) => (
                  <tr key={d.code}>
                    <td className="mono nowrap">{d.code}</td>
                    <td>{d.status === 'Planned' ? d.title : <Link to={d.to}>{d.title}</Link>}</td>
                    <td className="mono">{d.version}</td><td className="nowrap">{d.effective}</td>
                    <td><span className={'tag ' + d.status.toLowerCase()}>{d.status}</span></td><td className="muted">{d.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="xp-fine">Changes to a published document are announced by <Link to="/notices">notice</Link>. Source files and their history are in the <a href="https://github.com/0xSoftBoi/cargocredit" target="_blank" rel="noreferrer">public repository</a>.</p>
        </div>
      </section>
    </main>
  )
}
