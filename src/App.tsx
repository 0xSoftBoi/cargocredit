import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'

const Desk = lazy(() => import('./pages/Desk'))
const Docs = lazy(() => import('./pages/Docs'))
const Investors = lazy(() => import('./pages/Investors'))
const Protocol = lazy(() => import('./pages/Protocol'))
const Legal = lazy(() => import('./pages/Legal'))
const Marketplace = lazy(() => import('./pages/Marketplace'))
const CargoDetail = lazy(() => import('./pages/CargoDetail'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Status = lazy(() => import('./pages/Status'))
const Waitlist = lazy(() => import('./pages/Waitlist'))
const WaitlistLP = lazy(() => import('./pages/WaitlistLP'))
const Review = lazy(() => import('./pages/Review'))
const Brand = lazy(() => import('./pages/Brand'))
const Trade = lazy(() => import('./pages/Trade'))
const Settlement = lazy(() => import('./pages/Settlement'))
const Reserves = lazy(() => import('./pages/Reserves'))
const About = lazy(() => import('./pages/About'))
const Learn = lazy(() => import('./pages/Learn'))
const Contact = lazy(() => import('./pages/Contact'))
const Reports = lazy(() => import('./pages/Reports'))
const CargoNotes = lazy(() => import('./pages/CargoNotes'))
const Notices = lazy(() => import('./pages/Notices'))
const Documents = lazy(() => import('./pages/Documents'))
const Rulebook = lazy(() => import('./pages/Rulebook'))
const Compliance = lazy(() => import('./pages/Compliance'))
const Security = lazy(() => import('./pages/Security'))

function ScrollToTop() {
  // key: following a section link a second time scrolls to it again
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash)
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); return }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash, key])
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
          <Route path="/investors" element={<Investors />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/marketplace/:controller" element={<CargoDetail />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/status" element={<Status />} />
          <Route path="/waitlist" element={<Waitlist />} />
          <Route path="/waitlist/lp" element={<WaitlistLP />} />
          <Route path="/review" element={<Review />} />
          <Route path="/brand" element={<Brand />} />
          <Route path="/trade" element={<Trade />} />
          <Route path="/settlement" element={<Settlement />} />
          <Route path="/physical-settlement" element={<Navigate to="/settlement" replace />} />
          <Route path="/reserves" element={<Reserves />} />
          <Route path="/proof-of-reserves" element={<Navigate to="/reserves" replace />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/about" element={<About />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/:slug" element={<Learn />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/markets" element={<Navigate to="/markets/cargo-notes" replace />} />
          <Route path="/markets/cargo-notes" element={<CargoNotes />} />
          <Route path="/markets/cargo-notes/:tab" element={<CargoNotes />} />
          <Route path="/notices" element={<Notices />} />
          <Route path="/notices/:ref" element={<Notices />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/rulebook" element={<Rulebook />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/security" element={<Security />} />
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
