import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, HashRouter, Route, Routes, useLocation } from 'react-router-dom'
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
const ExchangeHome = lazy(() => import('./pages/exchange/ExchangeHome'))
const ExchangeTrade = lazy(() => import('./pages/exchange/Trade'))
const ExchangeProducts = lazy(() => import('./pages/exchange/Products'))
const ExchangeProduct = lazy(() => import('./pages/exchange/ProductDetail'))
const ExchangeFees = lazy(() => import('./pages/exchange/Fees'))
const ExchangeFaq = lazy(() => import('./pages/exchange/Faq'))
const ExchangeApi = lazy(() => import('./pages/exchange/ApiDocs'))
const ExchangeAccount = lazy(() => import('./pages/exchange/Account'))
const ExchangeDelivery = lazy(() => import('./pages/exchange/Delivery'))
const ExchangeBlocks = lazy(() => import('./pages/exchange/Blocks'))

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
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<Docs />} />
          <Route path="/exchange" element={<ExchangeHome />} />
          <Route path="/exchange/trade" element={<ExchangeTrade />} />
          <Route path="/exchange/trade/:symbol" element={<ExchangeTrade />} />
          <Route path="/exchange/products" element={<ExchangeProducts />} />
          <Route path="/exchange/products/:root" element={<ExchangeProduct />} />
          <Route path="/exchange/fees" element={<ExchangeFees />} />
          <Route path="/exchange/faq" element={<ExchangeFaq />} />
          <Route path="/exchange/api" element={<ExchangeApi />} />
          <Route path="/exchange/account" element={<ExchangeAccount />} />
          <Route path="/exchange/delivery" element={<ExchangeDelivery />} />
          <Route path="/exchange/blocks" element={<ExchangeBlocks />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
      <Footer />
    </Router>
  )
}
