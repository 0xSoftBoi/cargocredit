# Competitor parity synthesis — 2026-10-16

Research date: 2026-10-16. Three tracks: (1) Ondo Finance + Figure/Provenance,
(2) Centrifuge + Maple + Goldfinch, (3) Polytrade + Defactor + OpenTrade + DeFi
dashboard UX patterns. Method: live product pages, docs, app surfaces
(Maple's app is login-gated; covered via docs). Product/UX parity focus.

## Master parity gaps (ranked, deduplicated)

1. **LP portfolio dashboard** — unanimous #1. Every competitor has a
   per-wallet positions view (holdings, accrued yield, claimable, pending
   actions). CargoCredit LPs have nowhere to see their notes after subscribing.
2. **Cargo detail pages** — unanimous #2. Terms, tenor, yield, tranche split,
   protection/cover, waterfall status, attestation timeline, issuer info,
   documents. The marketplace is a list with nowhere to go.
3. **Redemption/claim UX** — trigger → settle → claim exists on-chain but is
   invisible. Competitors show exit status and timelines; LPs can't see where
   their money is mid-process.
4. **Per-tranche transfer restriction profiles** — Centrifuge documents four
   restriction profiles; our 506(c)/Reg S dual-tranche design needs per-tranche
   semantics (senior = non-US only, junior = accredited only). One-size-fits-all
   hook is the gap.
5. **Protection panel per deal** — cover is in-contract but invisible. Polytrade
   shows earmarked coverage, coverage ratio, verifiable addresses pre-commit.
6. **Applicant onboarding status tracking** — waitlist is fire-and-forget.
   Competitors show exactly what's missing (KYC, wallet approval) and who to
   contact. Funnels die between application and subscription.
7. **Waterfall simulator** — interactive "what do I get if the cargo pays X /
   defaults" pre-subscribe (Goldfinch's worked examples as a UI element).
8. **Attestation/milestone timeline** — assay → LC → eBL → receipt → SMGS
   events exist on-chain but are never surfaced as a shipment timeline.
   ZK mode needs a "privacy verified" proof-status display.
9. **LP statements / activity history** — subscribes, claims, approvals per
   wallet. Needed for UX and for the exemption's record-keeping story.
10. **Investor-grade docs** — per-product mechanics, fees, risks, eligibility,
    worked examples (Ondo/Goldfinch bar). Ours are READMEs and research memos.
11. **Notifications** — ZK rate expiry (7d), attestation landed, redemption
    triggered, claim available. Silent on every lifecycle event.
12. **Issuer/underwriter profiles** — Maple allocates by delegate reputation;
    Centrifuge pool pages carry issuer info, strategy, service providers.
    We KYB issuers off-chain and show nothing.

## Where CargoCredit leads (frame as differentiators, don't regress)

- ZK attestation privacy (no competitor has it)
- Fully coded on-chain waterfall with 85/15 residual (competitors do it
  off-chain or not at all)
- First-loss cover pulled atomically at cargo creation
- Gasless EIP-712 LP approvals
- 506(c)/Reg S compliance stack wired into onboarding

## Deliberate non-gaps

No secondary market (explicitly promised none — Ondo/Figure have one);
Ethereum-only (Ondo is 9+ chains); retail exchange features (Figure spot
trading, MPC biometrics) serve a different segment.

## Build order

1. Contracts: dashboard view helpers + per-tranche restriction profiles
2. Backend: applicant self-status, LP compliance profile by wallet,
   notification event log
3. Frontend (on PR #5 branch): LP dashboard, cargo detail page, redemption
   flow, waterfall simulator, protection panel, milestone timeline
4. Docs: investor guides with worked examples

Source reports: this file synthesizes three agent reports; the trade-finance
track also saved `research/competitor-parity-2026-10-16.md`.
