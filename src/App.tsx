import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import JourneyStrip from './graphics/journey/JourneyStrip'

const Desk = lazy(() => import('./pages/Desk'))
const Frankencoin = lazy(() => import('./pages/Frankencoin'))
const Docs = lazy(() => import('./pages/Docs'))
const Investors = lazy(() => import('./pages/Investors'))
const Protocol = lazy(() => import('./pages/Protocol'))
const Legal = lazy(() => import('./pages/Legal'))
const Brand = lazy(() => import('./pages/Brand'))
const Specs = lazy(() => import('./pages/Specs'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash)
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); return }
    }
    window.scrollTo({ top: 0 })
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
      <JourneyStrip />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/protocol" element={<Protocol />} />
          <Route path="/desk" element={<Desk />} />
          <Route path="/frankencoin" element={<Frankencoin />} />
          <Route path="/investors" element={<Investors />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/specs" element={<Specs />} />
          <Route path="/brand" element={<Brand />} />
          <Route path="/design" element={<Navigate to="/brand" replace />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<Docs />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
      <Footer />
    </Router>
  )
}
