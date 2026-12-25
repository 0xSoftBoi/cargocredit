/**
 * Reference data for the exchange-style pages: contract specifications, the notice register, the document register
 * and the fee schedule. Every value here is either a protocol constant in contracts/src (cited) or a statement of
 * status. Nothing is a forecast or a quoted price.
 */

export interface SpecRow { field: string; value: string; note?: string }

/** Contract specifications, in the order an exchange product page sets them (cf. ICE "Market Specifications"). */
export const SPEC_ROWS: SpecRow[] = [
  { field: 'Product name', value: 'Cargo Note' },
  { field: 'Instrument type', value: 'Closed-end, transfer-restricted note issued per cargo, in a senior and a junior tranche' },
  { field: 'Underlying', value: 'One identified physical cargo, its title documents, the offtaker’s letter of credit and the issuer’s first-loss cover' },
  { field: 'Contract symbol', value: 'Set by the issuer at creation; one ERC-20 symbol per tranche' },
  { field: 'Unit of trading', value: '1 USDT of face value', note: 'CargoNote, 6 decimals' },
  { field: 'Currency', value: 'USDT (Tether USD), Ethereum mainnet' },
  { field: 'Price quotation', value: 'Per 100 of face value' },
  { field: 'Minimum price fluctuation', value: '0.01 per 100 of face value' },
  { field: 'Minimum subscription', value: 'USD 200,000 (accredited individuals); USD 1,000,000 (institutions)', note: 'AdvanceController.MIN_INVESTMENT_ACCREDITED / _INSTITUTION' },
  { field: 'Senior return', value: 'Fixed coupon set at creation, accrued in whole days from the creation of the notes until redemption is triggered', note: 'AdvanceController.couponRateBps' },
  { field: 'Junior return', value: 'Principal after senior, then 85% of the residual after the issuer’s cover is returned' },
  { field: 'Tenor', value: 'Term-matched to the cargo; redemption is expected once the letter of credit has paid' },
  { field: 'Legal final', value: 'Set per note at creation; after it, redemption may be triggered by any address', note: 'CargoNote.legalFinal' },
  { field: 'Contract security', value: 'First-loss cover of at least 200 bps of landed cost, posted atomically at creation. No advance without a live lien held by the cargo’s controller, which the issuer requests after creation; it can be released only after settlement', note: 'CargoFactory.MIN_COVER_BPS; AdvanceController.requestLien, releaseLien' },
  { field: 'Advance limits', value: '0% without assay and letter of credit; 40% on a rail consignment note; 80% on title (eBL or bonded receipt); never above 90% of landed cost or above the amount paid out', note: 'ADVANCE_TRANSIT, ADVANCE_CAP, MAX_LTV' },
  { field: 'Pricing evidence', value: 'EIP-712 attestations by registered inspector, terminal, carrier and bank keys; optional zero-knowledge proof, valid 7 days', note: 'ZK_RATE_VALIDITY' },
  { field: 'Eligibility', value: 'Approved LPs only, per tranche profile: any approved LP; Reg S (non-US persons); Rule 506(c) accredited individuals; institutions only', note: 'NoteTransferHook.TrancheProfile' },
  { field: 'Transfer restrictions', value: 'Checked on every transfer, primary and secondary; transfers to ineligible or frozen addresses revert' },
  { field: 'Settlement', value: 'On-chain, in the block of the transaction. Redemption pays through the coded waterfall: senior, junior, cover, residual 85/15' },
  { field: 'Delivery', value: 'Cash only. Holders never take delivery of the cargo' },
  { field: 'Governance changes', value: 'Changes to hook, LP registry and attestor root take effect 48 hours after proposal', note: 'ADMIN_DELAY' },
  { field: 'Business days', value: 'The chain settles continuously. Letter-of-credit payment follows the issuing bank’s banking days under UCP 600' },
  { field: 'Token standard', value: 'ERC-20 with transfer hook' },
  { field: 'Status', value: 'Pre-launch. Contracts unaudited; no notes deployed' },
]

export interface HoursRow { function: string; when: string; note: string }
export const HOURS: HoursRow[] = [
  { function: 'Subscription', when: 'Continuous (24/7), while the cargo is open', note: 'Ethereum mainnet' },
  { function: 'Block transfer between approved LPs', when: 'Continuous (24/7)', note: 'Free of payment' },
  { function: 'Advance drawdown', when: 'Continuous, operator-initiated', note: 'Within the attested limit' },
  { function: 'Redemption trigger', when: 'Issuer at any time; any address after legal final', note: 'Intended once proceeds have arrived; the contract does not check for them' },
  { function: 'Letter-of-credit payment', when: 'Issuing bank business days', note: 'UCP 600; drives actual settlement dates' },
  { function: 'Desk and onboarding review', when: 'Business days, Singapore time (SGT, UTC+8)', note: 'Manual review of every application' },
]

export type NoticeCategory = 'Technology' | 'Membership' | 'Rules' | 'Operations' | 'Legal'
export interface Notice { ref: string; date: string; category: NoticeCategory; title: string; body: string }

/** The notice register. Each notice records a change that happened in the repository on that date. */
export const NOTICES: Notice[] = [
  {
    ref: 'CCN 2026/009', date: '2026-11-30', category: 'Rules', title: 'Draft rulebook and contract specifications published for comment',
    body: 'Cargo Credit has published a draft rulebook and the contract specifications of the Cargo Note. The draft is not in force. It states, in rule form, what the contracts already enforce and what the operator will do by hand. Comments are invited through the contact page.',
  },
  {
    ref: 'CCN 2026/008', date: '2026-11-21', category: 'Operations', title: 'Proof-of-reserves feed and block-transfer desk',
    body: 'A public proof-of-reserves feed is available at /api/reserves, and a block-transfer desk on the Trade page checks transfer eligibility against the note’s hook before signing. Both read Ethereum mainnet and report nothing until the first cargo is deployed. The trading terminal on the same page is a simulation.',
  },
  {
    ref: 'CCN 2026/007', date: '2026-11-21', category: 'Technology', title: 'Liens bound to controllers and held until settlement',
    body: 'A cargo’s lien is now taken in the name of its own controller and cannot expire; it is released only after the waterfall has settled. Advances require a live lien held by that controller. This closes a path by which one cargo could have been financed by a second note set.',
  },
  {
    ref: 'CCN 2026/006', date: '2026-10-18', category: 'Technology', title: 'Role table, timelocks and emergency role',
    body: 'Changes to a cargo’s transfer hook, LP registry and attestor registry root now take effect 48 hours after they are proposed, so holders can see them coming. The factory’s roles are set out in a role table, the ZK verifier is immutable, and an emergency role can suspend the zero-knowledge pricing path if the verifier or a proof is suspect.',
  },
  {
    ref: 'CCN 2026/005', date: '2026-10-17', category: 'Rules', title: 'Per-tranche investor profiles',
    body: 'Each tranche now carries an eligibility profile enforced on every transfer: any approved LP; non-US persons only (Regulation S); accredited individuals only (Rule 506(c)); or institutions only.',
  },
  {
    ref: 'CCN 2026/004', date: '2026-10-16', category: 'Membership', title: 'Minimum subscriptions enforced on-chain',
    body: 'Subscriptions below USD 200,000 for accredited individuals and USD 1,000,000 for institutions are rejected by the controller.',
  },
  {
    ref: 'CCN 2026/003', date: '2026-10-16', category: 'Rules', title: 'Permissionless redemption after legal final',
    body: 'If redemption has not been triggered by legal final, any address may trigger it. This protects holders against an issuer that does not act.',
  },
  {
    ref: 'CCN 2026/002', date: '2026-10-16', category: 'Membership', title: 'Issuer and LP applications open; admission by manual review',
    body: 'Applications from issuers (KYB) and liquidity providers (KYC or KYB) are accepted through the waitlists. Every admission is decided by a named reviewer; identity verification is a check, not a decision. The verification provider account is not yet live.',
  },
  {
    ref: 'CCN 2026/001', date: '2026-10-05', category: 'Technology', title: 'Protocol contracts published',
    body: 'The issuer and LP registries, the cargo factory, the advance controller, the cargo note and its transfer hook, the attestation and lien registries and the zero-knowledge circuit are published as open-source code. They are unaudited.',
  },
]

export type DocStatus = 'Draft' | 'Published' | 'Planned'
export interface DocEntry { code: string; title: string; version: string; effective: string; status: DocStatus; to: string; owner: string }

export const DOCUMENTS: DocEntry[] = [
  { code: 'CC-RB-001', title: 'Rulebook', version: '0.1', effective: 'Not in force', status: 'Draft', to: '/rulebook', owner: 'Operator' },
  { code: 'CC-CS-001', title: 'Contract specifications: Cargo Note', version: '1.0', effective: '30 Nov 2026', status: 'Published', to: '/markets/cargo-notes', owner: 'Operator' },
  { code: 'CC-FS-001', title: 'Fee schedule', version: '1.0', effective: '30 Nov 2026', status: 'Published', to: '/markets/cargo-notes/fees', owner: 'Operator' },
  { code: 'CC-AS-001', title: 'Attestation schema', version: '1.0', effective: '5 Oct 2026', status: 'Published', to: '/docs/16-attestation-schema', owner: 'Protocol' },
  { code: 'CC-API-001', title: 'API and connectivity reference', version: '1.1', effective: '21 Nov 2026', status: 'Published', to: '/docs/25-api-and-connectivity', owner: 'Protocol' },
  { code: 'CC-CP-001', title: 'Compliance and conduct', version: '0.1', effective: 'Not in force', status: 'Draft', to: '/compliance', owner: 'Operator' },
  { code: 'CC-SEC-001', title: 'Security statement', version: '1.0', effective: '30 Nov 2026', status: 'Published', to: '/security', owner: 'Protocol' },
  { code: 'CC-RR-001', title: 'Risk register', version: '—', effective: 'Research phase', status: 'Draft', to: '/docs/12-risk-register', owner: 'Operator' },
  { code: 'CC-LG-001', title: 'Legal framework and important information', version: '—', effective: 'Oct 2026', status: 'Published', to: '/legal', owner: 'Operator' },
  { code: 'CC-AR-001', title: 'Smart-contract audit report', version: '—', effective: '—', status: 'Planned', to: '/reports', owner: 'Independent auditor' },
  { code: 'CC-PR-001', title: 'Monthly reserve attestation', version: '—', effective: '—', status: 'Planned', to: '/reports', owner: 'Independent accountant' },
]

export interface FeeRow { item: string; payer: string; amount: string; basis: string; status: 'Coded' | 'Indicative' | 'None' }
export const FEES: FeeRow[] = [
  { item: 'Primary subscription', payer: 'LP', amount: 'None', basis: '—', status: 'None' },
  { item: 'Manager residual share', payer: 'Junior holders', amount: '15% of residual', basis: 'After senior, junior and cover are paid', status: 'Coded' },
  { item: 'First-loss cover', payer: 'Issuer', amount: 'Min. 200 bps of landed cost', basis: 'Returned after senior and junior; absorbs losses first', status: 'Coded' },
  { item: 'Secondary trading, taker', payer: 'Taker', amount: '5 bps of notional', basis: 'Order book via venue partner', status: 'Indicative' },
  { item: 'Secondary trading, maker', payer: 'Maker', amount: '0 bps', basis: 'Order book via venue partner', status: 'Indicative' },
  { item: 'Block transfer', payer: 'Sender', amount: 'Network gas only', basis: 'Direct ERC-20 transfer', status: 'None' },
  { item: 'ZK proof verification', payer: 'Issuer', amount: 'Network gas', basis: 'Per proof; weekly refresh', status: 'None' },
]

export const fmtDay = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
