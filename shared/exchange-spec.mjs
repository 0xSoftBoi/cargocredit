// CargoCredit Exchange — contract specifications for physically-delivered
// commodity futures. Shared verbatim by the matching engine (server/exchange)
// and the web app (src/pages/exchange). Plain ESM + JSDoc so Node runs it
// without a build step; types live in exchange-spec.d.mts.
//
// Design: mini contracts (1 t copper, 1 oz gold, 100 bbl crude) trade on a
// central limit order book. At expiry, positions are marked to the final
// settlement price; whole delivery lots go to physical delivery against
// attested documents (warehouse receipt / eBL + inspection certificate),
// and odd lots below one delivery lot are cash-settled at the same price.

export const MONTH_CODES = ['F', 'G', 'H', 'J', 'K', 'M', 'N', 'Q', 'U', 'V', 'X', 'Z']
export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** @type {import('./exchange-spec.d.mts').Category[]} */
export const CATEGORIES = [
  { id: 'base', label: 'Base metals' },
  { id: 'precious', label: 'Precious metals' },
  { id: 'battery', label: 'Battery metals' },
  { id: 'bulk', label: 'Ferrous & dry bulk' },
  { id: 'energy', label: 'Energy' },
  { id: 'ags', label: 'Agriculture' },
  { id: 'softs', label: 'Softs' },
  { id: 'fert', label: 'Fertilizers' },
]

/**
 * Contract specifications. Fee is USD per contract per side (taker); makers pay 0.
 * referencePrice seeds price bands and the paper-trading simulator only — it is
 * not a market quote.
 * @type {import('./exchange-spec.d.mts').Product[]}
 */
export const PRODUCTS = [
  {
    root: 'CU', name: 'Copper Cathode', category: 'base',
    contractSize: 1, unit: 't', priceUnit: 'USD/t', tick: 0.5,
    deliveryLot: 25, imPct: 0.10, mmPct: 0.08, bandPct: 0.07, blockMin: 25,
    takerFee: 0.45, deliveryFee: 25,
    quality: 'Grade A copper cathode, Cu ≥ 99.9935% (BS EN 1978:1998 Cu-CATH-1 / ASTM B115-00), LME-registered brands or brands approved by the Exchange.',
    locations: ['Rotterdam', 'Antwerp', 'Singapore', 'Busan', 'New Orleans'],
    documents: ['warehouse_receipt', 'assay_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 10, volAnnual: 0.22, referencePrice: 10850,
    blurb: 'One tonne of Grade A cathode — 1/25th of the standard LME lot. Deliverable in 25-tonne warrants.',
  },
  {
    root: 'AL', name: 'Primary Aluminium', category: 'base',
    contractSize: 1, unit: 't', priceUnit: 'USD/t', tick: 0.5,
    deliveryLot: 25, imPct: 0.10, mmPct: 0.08, bandPct: 0.07, blockMin: 25,
    takerFee: 0.12, deliveryFee: 25,
    quality: 'Primary aluminium P1020A (Al ≥ 99.7%), ingots or sows, registered brands.',
    locations: ['Rotterdam', 'Port Klang', 'Singapore', 'Baltimore', 'Gwangyang'],
    documents: ['warehouse_receipt', 'assay_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 10, volAnnual: 0.20, referencePrice: 2650,
    blurb: 'One tonne of P1020A. Deliverable in 25-tonne warrants at approved bonded warehouses.',
  },
  {
    root: 'NI', name: 'Nickel', category: 'base',
    contractSize: 0.5, unit: 't', priceUnit: 'USD/t', tick: 5,
    deliveryLot: 12, imPct: 0.15, mmPct: 0.12, bandPct: 0.10, blockMin: 12,
    takerFee: 0.35, deliveryFee: 25,
    quality: 'Primary nickel, Ni ≥ 99.80% (ASTM B39-79), full plate, cut cathodes, pellets or briquettes of registered brands.',
    locations: ['Rotterdam', 'Singapore', 'Kaohsiung', 'Baltimore'],
    documents: ['warehouse_receipt', 'assay_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 10, volAnnual: 0.35, referencePrice: 15800,
    blurb: 'Half a tonne of Class 1 nickel. Wider bands and higher margin reflect the 2022 squeeze lessons.',
  },
  {
    root: 'ZN', name: 'Special High Grade Zinc', category: 'base',
    contractSize: 1, unit: 't', priceUnit: 'USD/t', tick: 0.5,
    deliveryLot: 25, imPct: 0.10, mmPct: 0.08, bandPct: 0.07, blockMin: 25,
    takerFee: 0.13, deliveryFee: 25,
    quality: 'Special High Grade zinc, Zn ≥ 99.995% (ISO 752:2004 ZN-1 / ASTM B6-12), registered brands.',
    locations: ['Antwerp', 'Singapore', 'New Orleans'],
    documents: ['warehouse_receipt', 'assay_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 10, volAnnual: 0.22, referencePrice: 2950,
    blurb: 'One tonne of SHG zinc, deliverable in 25-tonne warrants.',
  },
  {
    root: 'AU', name: 'Gold (1 oz, allocated)', category: 'precious',
    contractSize: 1, unit: 'troy oz', priceUnit: 'USD/oz', tick: 0.1,
    deliveryLot: 32, imPct: 0.08, mmPct: 0.06, bandPct: 0.05, blockMin: 100,
    takerFee: 0.15, deliveryFee: 15,
    quality: 'Gold bars of min. 995.0 fineness, 1 kg (32.15 oz) bars from LBMA Good Delivery refiners. Settlement adjusts for actual fine weight.',
    locations: ['Singapore (Le Freeport)', 'Zürich', 'London', 'Hong Kong', 'New York'],
    documents: ['vault_receipt', 'assay_certificate'],
    expiryDay: 25, listedMonths: 3, deliveryDays: 5, volAnnual: 0.16, referencePrice: 4050,
    blurb: 'One troy ounce. 32 contracts deliver a 1 kg Good Delivery kilobar into allocated vault storage.',
  },
  {
    root: 'AG', name: 'Silver', category: 'precious',
    contractSize: 50, unit: 'troy oz', priceUnit: 'USD/oz', tick: 0.005,
    deliveryLot: 20, imPct: 0.10, mmPct: 0.08, bandPct: 0.07, blockMin: 100,
    takerFee: 0.12, deliveryFee: 15,
    quality: 'Silver bars of min. 999.0 fineness, ~1,000 oz LBMA Good Delivery bars.',
    locations: ['Singapore (Le Freeport)', 'Zürich', 'London'],
    documents: ['vault_receipt', 'assay_certificate'],
    expiryDay: 25, listedMonths: 3, deliveryDays: 5, volAnnual: 0.26, referencePrice: 51.2,
    blurb: '50 troy ounces. 20 contracts deliver one 1,000 oz Good Delivery bar.',
  },
  {
    root: 'LI', name: 'Lithium Carbonate', category: 'battery',
    contractSize: 1, unit: 't', priceUnit: 'USD/t', tick: 5,
    deliveryLot: 20, imPct: 0.18, mmPct: 0.15, bandPct: 0.12, blockMin: 20,
    takerFee: 0.50, deliveryFee: 40,
    quality: 'Battery-grade lithium carbonate, Li₂CO₃ ≥ 99.5%, in 500 kg / 1 t jumbo bags.',
    locations: ['Shanghai bonded', 'Busan', 'Rotterdam'],
    documents: ['warehouse_receipt', 'assay_certificate', 'certificate_of_origin'],
    expiryDay: 20, listedMonths: 3, deliveryDays: 10, volAnnual: 0.45, referencePrice: 10900,
    blurb: 'One tonne of battery-grade Li₂CO₃ — the input every cathode plant hedges.',
  },
  {
    root: 'FE', name: 'Iron Ore 62% Fe Fines', category: 'bulk',
    contractSize: 10, unit: 'dmt', priceUnit: 'USD/dmt', tick: 0.05,
    deliveryLot: 1000, imPct: 0.10, mmPct: 0.08, bandPct: 0.08, blockMin: 500,
    takerFee: 0.05, deliveryFee: 250,
    quality: 'Iron ore fines, 62% Fe basis (60.0–63.5% deliverable with value-in-use adjustments), SiO₂ ≤ 6.5%, Al₂O₃ ≤ 2.5%, moisture ≤ 10%.',
    locations: ['CFR Qingdao', 'CFR Rizhao', 'CFR Caofeidian'],
    documents: ['bill_of_lading', 'inspection_certificate', 'certificate_of_origin'],
    expiryDay: 28, listedMonths: 3, deliveryDays: 30, volAnnual: 0.28, referencePrice: 104,
    blurb: '10 dry metric tonnes. 1,000 contracts deliver a 10,000 dmt parcel against an eBL.',
  },
  {
    root: 'CO', name: 'Thermal Coal CIF ARA', category: 'bulk',
    contractSize: 10, unit: 't', priceUnit: 'USD/t', tick: 0.05,
    deliveryLot: 500, imPct: 0.15, mmPct: 0.12, bandPct: 0.10, blockMin: 500,
    takerFee: 0.05, deliveryFee: 250,
    quality: 'Steam coal, NAR 6,000 kcal/kg basis (5,850 min), sulphur ≤ 1.0%, ash ≤ 16%.',
    locations: ['CIF Amsterdam', 'CIF Rotterdam', 'CIF Antwerp'],
    documents: ['bill_of_lading', 'inspection_certificate', 'certificate_of_origin', 'sanctions_declaration'],
    expiryDay: 28, listedMonths: 3, deliveryDays: 30, volAnnual: 0.35, referencePrice: 104.5,
    blurb: '10 tonnes of API2-quality steam coal. Deliverable in 5,000 t parcels; origin attestation mandatory.',
  },
  {
    root: 'CL', name: 'Crude Oil (WTI Houston)', category: 'energy',
    contractSize: 100, unit: 'bbl', priceUnit: 'USD/bbl', tick: 0.01,
    deliveryLot: 10, imPct: 0.12, mmPct: 0.10, bandPct: 0.08, blockMin: 50,
    takerFee: 0.30, deliveryFee: 20,
    quality: 'Light sweet crude, WTI Midland quality: API 40–44°, sulphur ≤ 0.20%, per pipeline spec.',
    locations: ['Houston (Magellan East Houston)', 'Corpus Christi'],
    documents: ['pipeline_ticket', 'inspection_certificate'],
    expiryDay: 20, listedMonths: 3, deliveryDays: 20, volAnnual: 0.32, referencePrice: 67.4,
    blurb: '100 barrels — 1/10th of the benchmark. 10 contracts deliver 1,000 bbl by pipeline transfer.',
  },
  {
    root: 'GO', name: 'Low Sulphur Gasoil (ARA barges)', category: 'energy',
    contractSize: 10, unit: 't', priceUnit: 'USD/t', tick: 0.25,
    deliveryLot: 100, imPct: 0.12, mmPct: 0.10, bandPct: 0.08, blockMin: 100,
    takerFee: 0.30, deliveryFee: 50,
    quality: 'EN 590 diesel, sulphur ≤ 10 ppm, density 820–845 kg/m³.',
    locations: ['FOB barge Amsterdam', 'FOB barge Rotterdam', 'FOB barge Antwerp'],
    documents: ['bill_of_lading', 'inspection_certificate', 'certificate_of_origin'],
    expiryDay: 12, listedMonths: 3, deliveryDays: 15, volAnnual: 0.30, referencePrice: 685,
    blurb: '10 tonnes of EN 590. 100 contracts deliver a 1,000 t barge in the ARA range.',
  },
  {
    root: 'LN', name: 'LNG DES North Asia', category: 'energy',
    contractSize: 1000, unit: 'MMBtu', priceUnit: 'USD/MMBtu', tick: 0.005,
    deliveryLot: 3400, imPct: 0.20, mmPct: 0.16, bandPct: 0.12, blockMin: 1000,
    takerFee: 0.40, deliveryFee: 2000,
    quality: 'LNG GHV 1,000–1,140 Btu/scf, per receiving-terminal spec.',
    locations: ['DES Japan', 'DES Korea', 'DES Taiwan', 'DES China'],
    documents: ['bill_of_lading', 'quantity_quality_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 30, volAnnual: 0.50, referencePrice: 11.8,
    blurb: '1,000 MMBtu. 3,400 contracts make a standard 3.4 TBtu cargo, delivered ex-ship.',
  },
  {
    root: 'WH', name: 'Milling Wheat FOB Black Sea', category: 'ags',
    contractSize: 10, unit: 't', priceUnit: 'USD/t', tick: 0.25,
    deliveryLot: 500, imPct: 0.08, mmPct: 0.06, bandPct: 0.06, blockMin: 500,
    takerFee: 0.10, deliveryFee: 100,
    quality: 'Milling wheat, protein ≥ 12.5% (dm), moisture ≤ 14%, test weight ≥ 76 kg/hl, falling number ≥ 250s.',
    locations: ['FOB Novorossiysk', 'FOB Constanța', 'FOB Odesa'],
    documents: ['bill_of_lading', 'inspection_certificate', 'phytosanitary_certificate', 'certificate_of_origin', 'sanctions_declaration'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 20, volAnnual: 0.25, referencePrice: 236,
    blurb: '10 tonnes of 12.5% milling wheat. 500 contracts load a 5,000 t Panamax tranche.',
  },
  {
    root: 'SB', name: 'Soybeans FOB Santos', category: 'ags',
    contractSize: 10, unit: 't', priceUnit: 'USD/t', tick: 0.25,
    deliveryLot: 500, imPct: 0.08, mmPct: 0.06, bandPct: 0.06, blockMin: 500,
    takerFee: 0.10, deliveryFee: 100,
    quality: 'Brazilian soybeans, protein + oil basis, moisture ≤ 14%, foreign matter ≤ 1%, damaged ≤ 8%.',
    locations: ['FOB Santos', 'FOB Paranaguá'],
    documents: ['bill_of_lading', 'inspection_certificate', 'phytosanitary_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 20, volAnnual: 0.20, referencePrice: 412,
    blurb: '10 tonnes of Brazilian soy. EUDR deforestation-free origin can be attested at tender.',
  },
  {
    root: 'KC', name: 'Arabica Coffee', category: 'softs',
    contractSize: 1, unit: 't', priceUnit: 'USD/t', tick: 1,
    deliveryLot: 19, imPct: 0.15, mmPct: 0.12, bandPct: 0.10, blockMin: 19,
    takerFee: 0.40, deliveryFee: 40,
    quality: 'Washed arabica, exchange grade (≤ 23 defects per 350 g, screen 15+), cupped clean.',
    locations: ['Antwerp', 'Hamburg', 'New York', 'Singapore'],
    documents: ['warehouse_receipt', 'grading_certificate', 'certificate_of_origin'],
    expiryDay: 20, listedMonths: 3, deliveryDays: 15, volAnnual: 0.38, referencePrice: 8350,
    blurb: 'One tonne of exchange-grade washed arabica. 19 contracts deliver a full container (~320 bags).',
  },
  {
    root: 'CC', name: 'Cocoa Beans', category: 'softs',
    contractSize: 1, unit: 't', priceUnit: 'USD/t', tick: 1,
    deliveryLot: 10, imPct: 0.20, mmPct: 0.16, bandPct: 0.12, blockMin: 10,
    takerFee: 0.35, deliveryFee: 40,
    quality: 'Main-crop West African / Latin American cocoa beans, grade per bean count ≤ 100 per 100 g, mould ≤ 4%.',
    locations: ['Amsterdam', 'Antwerp', 'Hamburg', 'New York'],
    documents: ['warehouse_receipt', 'grading_certificate', 'certificate_of_origin'],
    expiryDay: 20, listedMonths: 3, deliveryDays: 15, volAnnual: 0.50, referencePrice: 6400,
    blurb: 'One tonne of cocoa beans, deliverable in 10 t warehouse lots.',
  },
  {
    root: 'SR', name: 'Raw Sugar FOB Santos', category: 'softs',
    contractSize: 10, unit: 't', priceUnit: 'USD/t', tick: 0.1,
    deliveryLot: 500, imPct: 0.10, mmPct: 0.08, bandPct: 0.07, blockMin: 500,
    takerFee: 0.15, deliveryFee: 100,
    quality: 'Raw cane sugar, 96° polarization basis (penalty/premium scale 95–99.3°).',
    locations: ['FOB Santos', 'FOB Paranaguá'],
    documents: ['bill_of_lading', 'inspection_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 20, volAnnual: 0.28, referencePrice: 398,
    blurb: '10 tonnes of VHP raw sugar, loading in 5,000 t tranches.',
  },
  {
    root: 'UR', name: 'Granular Urea FOB Middle East', category: 'fert',
    contractSize: 10, unit: 't', priceUnit: 'USD/t', tick: 0.25,
    deliveryLot: 500, imPct: 0.12, mmPct: 0.10, bandPct: 0.08, blockMin: 500,
    takerFee: 0.15, deliveryFee: 100,
    quality: 'Granular urea, N ≥ 46%, biuret ≤ 1.0%, moisture ≤ 0.5%, size 2–4 mm ≥ 90%.',
    locations: ['FOB Jubail', 'FOB Ruwais', 'FOB Mesaieed'],
    documents: ['bill_of_lading', 'inspection_certificate', 'certificate_of_origin'],
    expiryDay: 15, listedMonths: 3, deliveryDays: 20, volAnnual: 0.30, referencePrice: 392,
    blurb: '10 tonnes of granular urea. 500 contracts deliver a 5,000 t handysize parcel.',
  },
]

export const DOCUMENT_LABELS = {
  warehouse_receipt: 'Warehouse receipt / warrant',
  vault_receipt: 'Allocated vault receipt (bar list)',
  bill_of_lading: 'Electronic bill of lading (eBL)',
  pipeline_ticket: 'Pipeline transfer ticket',
  assay_certificate: 'Assay certificate',
  inspection_certificate: 'Independent inspection certificate (quality & quantity)',
  quantity_quality_certificate: 'Certificate of quantity & quality',
  grading_certificate: 'Exchange grading certificate',
  phytosanitary_certificate: 'Phytosanitary certificate',
  certificate_of_origin: 'Certificate of origin',
  sanctions_declaration: 'Origin & sanctions declaration',
}

export const PRODUCT_BY_ROOT = Object.fromEntries(PRODUCTS.map((p) => [p.root, p]))

/** Decimal places needed to print a price on this tick. */
export function tickDecimals(tick) {
  const s = String(tick)
  const i = s.indexOf('.')
  return i < 0 ? 0 : s.length - i - 1
}

export function formatPrice(price, tick) {
  if (price == null || !Number.isFinite(price)) return '—'
  return price.toLocaleString('en-US', { minimumFractionDigits: tickDecimals(tick), maximumFractionDigits: tickDecimals(tick) })
}

export function symbolFor(root, year, month /* 0-11 */) {
  return `${root}${MONTH_CODES[month]}${String(year).slice(-2)}`
}

/** Parse "CUZ26" → {root, month, year}. Returns null if malformed or unknown root. */
export function parseSymbol(symbol) {
  const m = /^([A-Z]{2})([FGHJKMNQUVXZ])(\d{2})$/.exec(String(symbol ?? ''))
  if (!m || !PRODUCT_BY_ROOT[m[1]]) return null
  return { root: m[1], month: MONTH_CODES.indexOf(m[2]), year: 2000 + Number(m[3]) }
}

/** Last trading time: expiryDay of the contract month at 17:00 UTC (rolled back off weekends). */
export function expiryOf(root, year, month) {
  const p = PRODUCT_BY_ROOT[root]
  const d = new Date(Date.UTC(year, month, p.expiryDay, 17, 0, 0))
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() - 1)
  return d
}

/** First tradable time for a contract: listed N months before expiry month, on the 1st. */
export function listingOf(root, year, month) {
  const p = PRODUCT_BY_ROOT[root]
  return new Date(Date.UTC(year, month - p.listedMonths, 1, 0, 0, 0))
}

/**
 * The contracts listed at `now` for a product: the next `listedMonths`
 * monthly contracts whose last trading time has not passed.
 * @returns {import('./exchange-spec.d.mts').Instrument[]}
 */
export function listedInstruments(root, now = new Date()) {
  const p = PRODUCT_BY_ROOT[root]
  const out = []
  let y = now.getUTCFullYear(), m = now.getUTCMonth()
  while (out.length < p.listedMonths) {
    const exp = expiryOf(root, y, m)
    if (exp.getTime() > now.getTime()) {
      out.push({
        symbol: symbolFor(root, y, m), root, year: y, month: m,
        label: `${p.name} ${MONTH_NAMES[m]} ${y}`,
        expiry: exp.toISOString(),
        deliveryEnd: new Date(exp.getTime() + p.deliveryDays * 86400_000).toISOString(),
      })
    }
    m += 1
    if (m > 11) { m = 0; y += 1 }
  }
  return out
}

export function allListedInstruments(now = new Date()) {
  return PRODUCTS.flatMap((p) => listedInstruments(p.root, now))
}

/** Notional of one contract at a price. */
export const contractNotional = (p, price) => p.contractSize * price

/** Taker fee in basis points of notional at the reference price. */
export const feeBps = (p, price = p.referencePrice) => (p.takerFee / contractNotional(p, price)) * 1e4

export const ORDER_TYPES = ['limit', 'market', 'stop_market', 'stop_limit']
export const TIME_IN_FORCE = ['GTC', 'IOC', 'FOK', 'DAY', 'GTD']
export const STP_MODES = ['cancel_newest', 'cancel_oldest', 'cancel_both', 'none']
export const CANDLE_INTERVALS = { '1m': 60, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400 }

/** Exchange-wide parameters published in the rulebook summary. */
export const EXCHANGE_PARAMS = {
  blockAffirmMinutes: 15,
  blockBandPct: 0.10,
  deliveryFailPenaltyPct: 0.05,
  buyerAcceptHours: 72,
  sellerPerformanceBondPct: 0.10,
  liquidationFeePct: 0.005,
  maxOrderQty: 10000,
  maxOpenOrdersPerAccount: 500,
  restRateLimitPerSec: 50,
  paperStartingBalance: 1_000_000,
}
