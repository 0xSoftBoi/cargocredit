import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'

const Desk = lazy(() => import('./pages/Desk'))
const Stablecoins = lazy(() => import('./pages/Stablecoins'))
const Docs = lazy(() => import('./pages/Docs'))
const Investors = lazy(() => import('./pages/Investors'))
const Protocol = lazy(() => import('./pages/Protocol'))
const Legal = lazy(() => import('./pages/Legal'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) { window.scrollTo({ top: 0 }); return }
    // lazy pages mount after this runs, so wait up to three seconds for the anchor to exist
    let tries = 0
    const id = window.setInterval(() => {
      const el = document.querySelector(hash)
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); window.clearInterval(id) }
      else if (++tries > 30) window.clearInterval(id)
    }, 100)
    return () => window.clearInterval(id)
  }, [pathname, hash])
  return null
}

function Loading() {
  return <main className="section"><div className="wrap muted mono small">loading…</div></main>
}

/** Static hosts without a rewrite rule (VITE_ROUTER=hash at build time) get hash routes; everything else gets clean URLs under the build's base path. */
const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  return (
    <Router basename={basename}>
      <ScrollToTop />
      <Nav />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/protocol" element={<Protocol />} />
          <Route path="/desk" element={<Desk />} />
          <Route path="/stablecoins" element={<Stablecoins />} />
          <Route path="/frankencoin" element={<Navigate to="/stablecoins" replace />} />
          <Route path="/investors" element={<Investors />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<Docs />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
      <Footer />
    </Router>
  )
}
