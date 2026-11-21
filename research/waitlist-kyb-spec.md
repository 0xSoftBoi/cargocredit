# Waitlist → KYB/KYC → On-chain Registration Spec

Drafted 2026-10-05 (research stage). Answers the open question from 2026-10-05T03:24Z:
the `/waitlist` and `/waitlist/lp` forms are front-end only — applications go nowhere.

## The flow (maps onto existing contracts)

Both registries already have the on-chain half built:
`IssuerRegistry` / `LPRegistry` each grant `APPROVER_ROLE` to the deployer, and each has
`approveIssuerViaSignature` / `approveLPViaSignature` — nonce'd EIP-712 gasless approvals
where a KYB reviewer signs off-chain and anyone submits the tx.

What's missing is everything between the form submit and that signature:

1. **Application lands in a DB** — wallet address + applicant type + jurisdiction +
   contact. Needs a persistence layer (currently none; server.mjs has no DB).
2. **Identity verification via a provider SDK** — embedded in the waitlist page:
   issuer applicants get KYB (business verification + UBO), LP individuals get
   KYC + accredited-investor verification, LP institutions get KYB.
3. **Human or automated review** — provider webhook marks the case
   approved/declined. A reviewer dashboard (even a minimal internal page) shows
   the case file.
4. **Approver signs EIP-712 approval off-chain** — the signer must hold
   `APPROVER_ROLE`. Relayer submits `approveIssuerViaSignature` /
   `approveLPViaSignature` (gasless for the applicant). Nonce per approver means
   a rotated/revoked approver's old signatures die — so approver keys must be
   rotated cleanly, not duplicated across reviewers.
5. **Deactivation path already exists** — `deactivateIssuer` covers the
   delisting case; equivalent LP deactivation should be wired the same way.

## Provider picks (researched 2026-10-05)

**Issuers (KYB, institutions only):**
- **Sumsub** — crypto-native all-in-one (KYC + KYB + AML screening + monitoring +
  Travel Rule tooling). Published from ~$1.35/verification, $149/mo minimum.
  Best fit for a crypto marketplace: one vendor for both issuer KYB and LP KYC.
- **Veriff** — self-serve from ~$0.80/check; acquired Vespia (Feb 2026) to
  strengthen KYB. Best if speed-to-integrate matters most.
- **Persona** — strongest custom onboarding workflows (~$1.50/KYC per third-party
  comparisons), quote-based. Worth it if the issuer flow needs bespoke steps
  (credit insurance docs, energy licenses).
- US-heavy issuer base: **Middesk** or **Signzy** for registry-depth KYB.

**LPs (accredited individuals or institutions):**
- **VerifyInvestor.com** (tZERO subsidiary) — the specialist for 506(c)-style
  "reasonable steps" accreditation verification. Launched **On-ChainPass**
  (Nov 2025): a tokenized investor passport — verify once, carry the credential
  across offerings without re-disclosing PII. This is the closest existing
  product to the LPRegistry's ACCREDITED tier, and its reusable-credential model
  would eliminate per-deal re-verification. ~$100 per verification historically.
- Parallel Markets — the other established name (used by major issuers/law firms).
- For institutions-as-LPs: same KYB stack as issuers (Sumsub handles both).

**Recommendation:** Sumsub for issuer KYB + LP KYC (single contract, crypto-native),
VerifyInvestor for the ACCREDITED tier (their On-ChainPass model maps 1:1 onto
the two-tier LPRegistry). Pricing signals are from third-party comparisons, not
official quotes — enterprise contracts typically run $50k–$200k/yr.

## Decisions needed from founder

1. Which provider(s) — Sumsub for both, or Sumsub + VerifyInvestor split?
2. Who holds `APPROVER_ROLE` and how is the key secured (2-of-3 multisig vs.
   single ops wallet)? Contract defaults it to the deployer.
3. Automated vs. manual review — start manual (reviewer dashboard) or wire
   provider webhooks straight to auto-approval?

## What building this takes (no founder answers needed first)

- Add a persistence layer for applications (SQLite/Postgres via server.mjs).
- Embed provider SDK in Waitlist.tsx / WaitlistLP.tsx; webhook endpoint updates
  case status.
- Minimal reviewer dashboard + signing service holding the approver key
  (or manual EIP-712 signing + relayer script to start).
- Wire `deactivateIssuer`/LP deactivation into a delisting UI.

## Record-keeping: the production DB must be Turso

In production the API runs on Vercel serverless with a Turso database
(`TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`). The server still honors
`WAITLIST_DB` for the local SQLite path (default `data/waitlist.sqlite`), but
that is dev-only: **in production `TURSO_DATABASE_URL` MUST be set** — a local
file is ephemeral on serverless and will be wiped between invocations.

This is not just ops hygiene: under the Rule 506(c) / Regulation S
exemption path the `applications` table *is* the verification file —
per LP it records the specific Rule 501(a) accredited category
(`accredited_basis`), the reviewer-confirmed offering tranche
(`tranche`: `506c` | `regs`), reviewer-confirmed US-person status
(`us_person`), the Sumsub applicant id + review summary, and the
reviewer's decision. The issuer bears the burden of demonstrating the
exemption; losing this file loses the exemption's paper trail. Mount the
volume, point `WAITLIST_DB` at it, and back it up.

## Regulatory flags (not legal advice)

- Accreditation standards differ by LP jurisdiction; the Tier enum assumes one
  bar. Confirm with counsel whether non-US LPs need a different tier.
- Onboarding investors into USDT-denominated notes touches the USDT
  freeze/blacklist diligence already flagged in the RWA research — sanctions
  screening (Sumsub includes it; Ondo pairs KYCRegistry with Chainalysis) is
  part of this, not a separate step.
