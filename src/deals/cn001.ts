import type { DealSpec, Parties } from './types.ts'

/**
 * Cargo Note 001. Parties are roles: nobody is named until they have signed. Places are real because the corridor is
 * the product. Prices are the sponsor's where marked, assumptions elsewhere (see provenance), checked against the
 * market on the market-data page.
 */

const P: Parties = {
  brand: { name: 'Cargo Credit', short: 'Cargo Credit' },
  manager: { name: 'the Manager', short: 'Manager', note: 'the operating entity behind the protocol; earns carry only' },
  issuer: { name: 'the Issuer SPV', short: 'Issuer SPV', where: 'Singapore', note: 'lender of record, LC beneficiary, holder of the security and the eBL' },
  founder: { name: 'the founder', short: 'founder' },
  trader: { name: 'the Trader', short: 'Trader (HK)', where: 'Hong Kong', note: 'a Hong Kong biofuel trader; identity withheld until the facility is signed' },
  producer: { name: 'the renderer', short: 'renderer', where: 'Mongolia', note: 'a Mongolian rendering plant' },
  offtaker: { name: 'the Offtaker', short: 'Offtaker (KR)', where: 'Korea', note: 'a Korean biofuel refiner' },
  bank: { name: "the Offtaker's bank", short: 'Offtaker bank', where: 'Korea', note: 'the LC issuing bank' },
  inspector: { name: 'the Inspector', short: 'Inspector', where: 'Tianjin', note: 'an independent inspection and testing firm (SGS or Intertek class)' },
  terminal: { name: 'the bonded tank terminal', short: 'Tank terminal', where: 'Tianjin', note: 'operator of a customs-controlled tank farm' },
  railCarrier: { name: 'the rail carrier', short: 'Rail carrier', note: 'Mongolian and Chinese railways via a licensed forwarder' },
  carrier: { name: 'the ocean carrier', short: 'Ocean carrier', note: 'issues the eBL on an MLETR platform' },
  registrar: { name: 'the lien registrar', short: 'Registrar', note: 'sees salted commitments only' },
  vessel: 'the nominated vessel',
}

const ISSUER = `${P.issuer.name} (${P.issuer.where})`

export const cn001: DealSpec = {
  id: 'CN-001',
  name: 'Cargo Note 001',
  series: 'Series 001',
  draft: 'Draft 0.5',
  contactHref: '/legal#contact',
  contactLabel: 'Contact the desk',
  parties: P,
  contractUsd: 100_000,
  trade: {
    commodity: 'rendered animal fat (tallow), a biofuel feedstock for biodiesel, renewable diesel and sustainable aviation fuel',
    commodityShort: 'tallow, biofuel feedstock',
    tonnes: 100, salePerT: 1000, purchasePerT: 730, railPerT: 150, handlingPerT: 15, oceanPerT: 10, insurancePct: 0.3,
    unit: 'ISO tank', tonnesPerUnit: 21,
    provenance: {
      salePerT: "sponsor's stated unit value",
      purchase: 'assumption; the single input that decides the margin',
      rail: 'public container quote, US$3,162 per 40HQ, over a 21 t tank',
      handling: 'assumption; bonded heated tank storage',
      ocean: 'short-sea China → Korea box rate over 21 t',
      insurance: 'assumption',
    },
    assay: 'FFA 4.8% · MIU 1.1% · titre 43.5 °C · sulphur 22 ppm',
  },
  corridor: {
    origin: 'Ulaanbaatar', border: 'Zamyn-Üüd', port: 'Tianjin', destination: 'Busan',
    route: 'Ulaanbaatar → Zamyn-Üüd → Tianjin → Busan',
    legs: [
      { name: "Renderer's gate · Mongolia", from: 0, to: 2 },
      { name: 'Rail · Zamyn-Üüd → Tianjin', from: 2, to: 11 },
      { name: 'Tianjin bonded tank terminal', from: 11, to: 20 },
      { name: 'At sea · Tianjin → Busan (eBL)', from: 20, to: 24 },
      { name: 'Discharged · LC presentation and payment', from: 24, to: 33 },
      { name: 'Conversion to ZCHF · redemption', from: 33, to: 40 },
      { name: 'Extension window to legal final', from: 40, to: 90 },
    ],
    milestones: [
      { key: 'close', day: 0, label: 'Note closes · HK charge registered · LC advised', who: `Companies Registry · ${P.bank.name}`, advance: 0 },
      { key: 'smgs', day: 2, label: 'SMGS consignment note signed · renderer paid', who: P.railCarrier.name, advance: 40, pays: ['purchase'] },
      { key: 'bonded', day: 11, label: 'Assay and tank-farm receipt signed · rail and handling paid', who: `${P.inspector.name} · ${P.terminal.name}`, advance: 80, pays: ['rail', 'handling'], requiresCustody: true, sighting: true },
      { key: 'ebl', day: 20, label: "eBL issued to the SPV's order · ocean freight and insurance paid", who: `${P.carrier.name} · MLETR platform`, advance: 80, pays: ['ocean', 'insurance'] },
      { key: 'discharge', day: 24, label: 'Discharged at Busan', who: 'discharge terminal' },
      { key: 'present', day: 26, label: 'Documents presented under the LC', who: `SPV → ${P.bank.name}` },
      { key: 'lc', day: 33, label: 'LC paid to the SPV · facility repaid', who: P.bank.name, advance: 0 },
      { key: 'redeem', day: 40, label: 'Note redeemed · waterfall paid in ZCHF', who: 'note contract' },
      { key: 'final', day: 90, label: 'Legal final maturity', who: 'term sheet' },
    ],
    lcKey: 'lc', redeemKey: 'redeem',
  },
  documents: [
    { key: 'smgs', title: 'Rail consignment note (SMGS)', role: 'carrier', who: P.railCarrier.name, law: 'OSJD SMGS · proves carriage, not title', gate: 'route',
      sample: `SMGS 00417 · 5 × 20′ ISO tank containers TKLU 740211-5 · rendered animal fat (tallow) 100.0 t · Ulaanbaatar → Tianjin via Zamyn-Üüd · consignor ${P.trader.short} · loaded 2026-09-14` },
    { key: 'assay', title: 'Independent inspection and assay', role: 'inspector', who: `${P.inspector.name}, ${P.inspector.where}`, law: 'signed survey report on the lot', gate: 'quality',
      sample: `Inspection report TJ-26-0912 · 99.6 t net · FFA 4.8% · MIU 1.1% · titre 43.5 °C · sulphur 22 ppm · sampled at the Tianjin bonded tank terminal 2026-09-19` },
    { key: 'receipt', title: 'Bonded tank-farm receipt', role: 'terminal', who: `${P.terminal.name}, ${P.terminal.where}`, law: "goods in a customs-controlled zone · to the SPV's order", gate: 'location',
      sample: `Tank receipt TJ-BT-5521 · lot 99.6 t rendered animal fat · Tianjin comprehensive bonded zone, tank farm 3, heated · held to the order of ${ISSUER} · 2026-09-18` },
    { key: 'ebl', title: 'Electronic bill of lading', role: 'carrier', who: `${P.carrier.name} via MLETR platform`, law: 'UK ETDA 2023 / SG ETA 2021 · document of title', gate: 'title',
      sample: `eBL TJBU-88112 · ${P.vessel} · Tianjin → Busan · 5 × 20′ ISO tanks · 99.6 t rendered animal fat · to order of ${ISSUER} · 2026-09-24` },
    { key: 'lc', title: 'Offtaker letter of credit', role: 'bank', who: P.bank.name, law: 'UCP 600 · beneficiary: the SPV', gate: 'payment',
      sample: `LC 2026-3391 · issuing bank: ${P.bank.name} · applicant: ${P.offtaker.name} · beneficiary ${ISSUER} · USD 100,000 · 100 t rendered animal fat at USD 1,000/t CFR Busan · sight · 2026-09-10` },
  ],
  credit: {
    // The credit as the desk would hold it. Only the amount, the price basis and the tenor are the sponsor's; the rest is
    // unknown until the draft credit is seen (docs/23-execution-plan.md, C1 and C2), and the model says so.
    form: 'irrevocable',
    rules: 'unknown',
    confirmed: false,
    availableWith: `${P.bank.name}, by payment at sight`,
    expiryDay: undefined,
    latestShipmentDay: undefined,
    presentationPeriodDays: 21,
    partialShipments: 'unknown',
    sanctionsClause: 'unknown',
    documentsRequired: [
      { title: 'Signed commercial invoice', source: 'spv', electronic: true },
      { title: 'Packing list', source: 'trader', electronic: true },
      { title: "Inspection certificate: quantity and the specification's parameters", source: 'attestation', attestationKey: 'assay', electronic: true },
      // To the order of the beneficiary, or blank endorsed (ABS Code Appendix 4 item 6). An earlier draft called for
      // bills to the order of the beneficiary's bank, which would have made the SPV's own eBL discrepant on its face.
      { title: `Full set of bills of lading to the order of ${ISSUER}, or blank endorsed`, source: 'attestation', attestationKey: 'ebl', electronic: true },
      { title: 'Certificate of origin', source: 'trader', electronic: false },
      { title: 'Sustainability declaration (ISCC or equivalent), if the buyer requires it', source: 'trader', electronic: false },
    ],
    additionalConditions: [],
  },
  collateral: {
    // What the term sheet requires at the bonded stage, and what has actually been signed. Every flag below is a
    // drafting point from HFW's note (docs/24-bank-standards.md, section 2) and is false until the executed agreement
    // contains it. Today none of it exists, which is why the eligibility list shows this red.
    control: 'cma',
    executed: false,
    manager: `${P.inspector.name} or a collateral manager acceptable to the SPV`,
    attornment: false,
    releaseOnLenderInstruction: false,
    lenderMayPayFees: false,
    professionalIndemnity: false,
    infidelityCover: false,
    segregationOrIdentification: false,
    lenderAccessRight: false,
    goodsInsuredLenderLossPayee: false,
    governingLaw: 'English or Swiss, to be agreed; the keeper\'s standard terms must not override it',
    note: 'A tank farm holds fungible liquid in shared tanks, so segregation may be impossible and identification measures have to do the work. For a nine-day dwell a holding certificate from the terminal may be the proportionate alternative; it is weaker and must be priced as such.',
    loadInspection: false,
  },
  terms: {
    advanceCap: 80, advanceInTransit: 40, rate: 14, feePct: 0.75, feeBasis: 'contract', minDays: 30, juniorPct: 20, spread: 9.5, noteChf: 64_000, noteCcy: 'CHF',
    legalFinal: 90, extension: 30, settlementDays: 7, carry: 0.15, minTraderEquity: 0.10, minMarginPct: 5, costsBorneBy: 'issuer',
    minimumSubscription: 'CHF 5,000 equivalent in ZCHF',
    industryMarginPct: 3, liquidationHaircut: 25, liquidationCostUsd: 6_000, liquidationDays: 30, cureDays: 10, collectionDays: 15,
  },
  costs: {
    attestation: { usd: 2_500, label: 'Attestation (inspector, terminal, carrier, bank)' },
    legal: { usd: 1_500, label: 'Legal, HK charge filing, MonetaGo check' },
    servicing: { usd: 1_000, label: 'Servicing and monitoring' },
  },
  marker: { commodity: 'used cooking oil, China fob', value: 1080, asOf: '2026-Q1', source: 'market reports; Argus publishes UCO RED bulk China fob assessments' },
  markers: [
    { commodity: 'UCO, 2026 trading range (low)', value: 1000, asOf: '2026', source: 'Argus Asian UCO commentary' },
    { commodity: 'UCO, 2026 trading range (high)', value: 1400, asOf: '2026', source: 'Argus Asian UCO commentary' },
    { commodity: 'biodiesel, Northeast Asia', value: 1280, asOf: '2026-08', source: 'procurementresource.com, US$1.28/kg' },
    { commodity: 'tallow, USA', value: 1467, asOf: '2026-03', source: 'IMARC' },
  ],
}

/**
 * The same cargo under a transferable credit (docs/22-trade-finance-canon.md, 4.14, shape iii): the offtaker's bank pays
 * the renderer as second beneficiary out of the master credit, so the note funds only rail, handling, ocean freight and
 * insurance, and the SPV collects only the difference between the master and the transferred amount. Capital falls by
 * about three quarters; so does the note's revenue. `npm run check:note` prints both.
 */
export const cn001Transferable: DealSpec = {
  ...cn001,
  id: 'CN-001-T',
  name: 'Cargo Note 001, transferable-credit variant',
  trade: { ...cn001.trade, paidFromCredit: ['purchase'] },
  credit: { ...cn001.credit, form: 'irrevocable transferable' },
  // The fee is charged on the facility, not on contract value: 0.75% of a US$100,000 contract against a US$18,000
  // logistics loan is an annualised cost no borrower would sign, and the term sheet says the basis must be re-based.
  terms: { ...cn001.terms, noteChf: 15_000, feeBasis: 'facility' },
}

/**
 * The same cargo funded by a dollar note instead of a franc one (docs/26-currency.md). The trade, the credit and the
 * collateral are unchanged; only the liability moves. There is no forward to buy, so no hedge cost and no basis, and
 * the coupon is quoted over the USD money-market rate rather than over the Frankencoin savings rate. The note is sized
 * to buy the same facility the franc note buys at the reference spot rate, so the two are comparable line by line.
 */
export const cn001Usd: DealSpec = {
  ...cn001,
  id: 'CN-001-USD',
  name: 'Cargo Note 001, dollar note',
  terms: { ...cn001.terms, noteCcy: 'USD', noteChf: 78_000 },
}
