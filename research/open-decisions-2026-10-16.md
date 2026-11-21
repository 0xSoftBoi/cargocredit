# CargoCredit open decisions — recommended answers

Date: 2026-10-16. Status: recommendations for the founder. Nothing here
executes anything; the zkVM port in particular remains unapproved.

Conventions: [measured] = produced by running code/tests in this repo.
[estimated] = computed from measured inputs plus market data noted with date.
Market data: ETH ≈ $2,450 (Finnhub/CoinLore, 2026-10-16); mainnet gas
exceptionally low at ~0.07–0.2 gwei (2026-10-15 market report) — the tables
below use 20 gwei as the planning case and show the range.

---

## Decision 1: ZK-vs-direct attestation gating

**Recommendation: gate on privacy need, not on cost. No global default —
the choice stays per cargo, made by the issuer at deployment.**

The economics:

| Gas price | ZK submission (3.9M gas [measured]) | per week |
|---|---|---|
| 0.1 gwei (today) | 0.00039 ETH | ≈ $0.96 [estimated] |
| 5 gwei | 0.0195 ETH | ≈ $48 [estimated] |
| 20 gwei (planning) | 0.078 ETH | ≈ $191 [estimated] |
| 100 gwei (spike) | 0.39 ETH | ≈ $956 [estimated] |

Direct mode: 5 attestations × ~30k gas ≈ 150k gas, one-time per cargo —
≈ $7.35 at 20 gwei [estimated]. The ZK rate is valid 7 days
(`ZK_RATE_VALIDITY`), so an active cargo resubmits weekly; direct
attestations persist until they expire.

Privacy premium for a 13-week cargo at 20 gwei ≈ $2,484 [estimated]:

| Facility | Premium as bps of facility |
|---|---|
| $100k | ~248 bps — prohibitive |
| $500k | ~50 bps — heavy |
| $1M | ~25 bps — material |
| $5M | ~5 bps — acceptable |
| $10M | ~2.5 bps — trivial |

The rule that follows:

1. **Privacy need decides.** If the issuer cannot publish the attestation
   documents (counterparty names, pricing), ZK is the only mode — direct is
   not a cheaper alternative, it is a different product. If the documents
   can be public, direct dominates on cost at every gas price.
2. **Sanity bound, not a gate.** At issuance, show the projected ZK cost as
   bps of the facility and warn above ~25 bps total. Warn, don't block —
   the issuer may value privacy above the bound.
3. **The issuer pays.** `submitZKProof` is permissionless, but economically
   the submission is the issuer's: it is their documents being kept
   private. Say so in the issuance flow.
4. **Levers if ZK cost binds later:** bb `--optimized` verifier (10–30% off
   [estimated from bb docs]); the Risc Zero port (~14x, see Decision 2).

What would change this answer: sustained gas above ~50 gwei combined with
real issuer demand for ZK on sub-$1M cargoes — then the Risc Zero port
(Decision 2) becomes worth pricing.

---

## Decision 2: zkVM port (Risc Zero)

**Recommendation: do not port. Revisit only when all three triggers fire.**

The 2026-10-15 benchmark already delivered the technical verdict: NO-GO on
SP1 v6.x — two high-severity soundness advisories confirmed
(CVE-2026-40323, GHSA-p7v2-jjv3-8p8f, the latter published 2026-10-11).
Risc Zero v3.0.6 is the only candidate with a clean advisory record, and
its Groth16 verifier is ~14x cheaper than the current 3.9M-gas Honk
verifier [estimated from published benchmarks; cycle-count execution was
blocked by SDK build issues in this environment].

Why not now:

1. Zero production cargoes, zero measured demand for the optimization.
2. The Noir/Honk pipeline is built, tested (9/9 nargo), and e2e-verified
   with real proofs against the real on-chain verifier. A port swaps a
   working system for a new audit surface before the first audit.
3. At today's gas (~0.1 gwei) the current ZK cost is ~$1/week — the
   problem the port solves does not currently exist.

Revisit when ALL of these hold: (a) real cargoes are flowing with issuer
demand for ZK; (b) measured ZK verification cost is actually blocking
sub-$2M cargoes at prevailing gas; (c) the candidate zkVM still has zero
unpatched soundness advisories. Until then this stays unapproved — no
port work starts on this memo.

---

## Decision 3: Sumsub account setup (founder action)

The code is merged and expects two verification levels (names configurable
via `SUMSUB_LEVEL_*` env, defaults shown). Sumsub's own skill repo
(2026-10) confirms the docSet structure, including a native
`ACCREDITED_INVESTOR` check.

**Dashboard checklist:**

1. Create the Sumsub account (business verification) → copy `APP_TOKEN`
   and `SECRET_KEY` into the server env (`SUMSUB_APP_TOKEN`,
   `SUMSUB_SECRET_KEY`). Webhook HMAC uses the same secret key.
2. Create level **`cargo-kyb`** (applicantType = company): `COMPANY_DATA` +
   `COMPANY_DOCUMENTS` + `COMPANY_BENEFICIARIES` + watchlist screening
   (sanctions/PEP/adverse media). Used for issuers and institutional LPs.
   Confirm the plan includes the KYB entitlement (`COMPANY` / `KYB_FULL`)
   — if Sumsub says it is missing, that is a sales/CSM conversation, not
   a code problem.
3. Create level **`cargo-kyc`** (applicantType = individual):
   `APPLICANT_DATA` + `IDENTITY` + `SELFIE` + `PROOF_OF_RESIDENCE` +
   `ACCREDITED_INVESTOR` + watchlist screening. Used for individual
   accredited LPs.
4. Webhooks: add `https://<host>/api/sumsub/webhook`. The server
   HMAC-verifies every delivery and never auto-approves — Sumsub results
   land in the `/review` queue; a person approves.
5. Test in Sumsub sandbox first: submit a test issuer and a test LP,
   confirm the webhook arrives, confirm the review queue shows them,
   approve one, run `scripts/relay-approvals.mjs --external-sign` against
   a testnet deployment.

Deliberately not built: auto-approval from webhooks (revisit if manual
review becomes the bottleneck — see the decisions recorded in
`research/waitlist-kyb-spec.md`).

---

## Decision 4: legal framework — not answerable without counsel

The site's legal content (Swiss DLT Act ledger-based securities, CHF
notes, FinSA art. 36, SFA s.272A/272B, Reg D 506(c)) was written for the
superseded design. The protocol is now USDT ERC-20 notes on Ethereum
mainnet, an open marketplace, US LPs possible. Counsel brief:

1. Securities characterization of the senior/junior USDT notes (US:
   Howey/Reves analysis; EU: MiCA implications; CH: is the Swiss
   framing still relevant at all?).
2. Whether Sumsub KYC + manual review + the `ACCREDITED_INVESTOR` docSet
   satisfies "reasonable steps to verify" accredited status (Reg D
   506(c)), or something stronger is needed.
3. Issuer KYB sufficiency for onboarding institutions to a credit
   protocol.
4. The waterfall and first-loss cover under insolvency of the issuer.

No copy changes to the Legal page beyond the currency scrub until counsel
opines — the PR flags this explicitly.

---

## What is decided and off the table

- Provider: Sumsub (issuer KYB + LP KYC).
- Approver key: founder's hardware-wallet EOA; relayer runs locally, never
  on the server (`ECDSA.recover` forces EOAs; liveness via DEFAULT_ADMIN;
  per-key revocation).
- Review: manual to start; auto-approval later only if volume demands it.
- Merges: kalivpn #4 + #5 and CargoCredit #4 merged 2026-10-16; mains
  green. CargoCredit PR #5 (frontend rewrite) open, unmerged.
