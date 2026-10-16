# SEC exemptions for the cargo notes — research memo

TO: Founder
FROM: Clanker (research, not legal advice — counsel must bless every conclusion)
DATE: 2026-10-16
RE: Which registration exemptions fit the USDT cargo notes, and what each demands operationally

Scope (founder, 2026-10-16): offering to **institutions, individual
accredited investors, and QEPs** — not retail. (The "institutions only"
framing was a business simplification, not a legal constraint: every one
of these categories is an eligible 506(c) purchaser. What varies is the
verification file each tier needs.)

## Bottom line

1. **The notes are almost certainly securities.** Applied below, the
   *Reves* family-resemblance test points one way on all four factors.
   Plan on needing an exemption; do not plan on the <9-month commercial
   paper exclusion.
2. **Rule 506(c) is the exemption for US LPs.** The public website
   marketing the notes *is* general solicitation, which kills 506(b).
   506(c) permits it — at the price of verified-accredited purchasers only.
3. **The March 12, 2025 SEC no-action letter is the operational unlock:**
   minimum tickets ($200k natural persons / $1M entities) + written
   investor representations + no contrary knowledge = "reasonable steps to
   verify," with no tax returns or bank statements. This sets the product's
   minimum ticket if you want the light-touch path.
4. **Regulation S runs alongside** for non-US LPs as a separate offshore
   offering.
5. Form D within 15 days of first sale (EDGAR, no fee, public), bad-actor
   checks on all covered persons, state notice filings + fees, restricted
   securities (the transfer hook is consistent with this), and 10b-5 over
   everything the site says.

## 1. Are the cargo notes securities? (*Reves* applied)

*Reves v. Ernst & Young*, 494 U.S. 56 (1990), adopted the Second Circuit's
family-resemblance test for notes. Every note is *presumed* a security
unless it strongly resembles a judicially recognized non-security
(commercial paper, consumer notes, etc.). Four factors, applied to the
senior/junior USDT cargo notes:

1. **Motivation.** The issuer raises capital to fund the cargo facility;
   the LP buys to earn coupon + residual. Investment motive on both sides —
   points to security.
2. **Plan of distribution.** Offered on a public marketplace website to a
   broad audience for investment — "common trading for speculation or
   investment." Points to security. (A one-off bank loan document would
   point the other way; this is the opposite of that.)
3. **Reasonable expectations of the public.** The site markets "senior and
   junior USDT notes, backed by signed cargo documents" with yields,
   tiers, and a waterfall. A reasonable person reads *investment*. Points
   to security.
4. **Risk-reducing alternative scheme.** Collateral (cargo lien,
   first-loss cover) is not a *regulatory* scheme. No alternative
   regulation displaces the securities laws here. Points to security.

The <9-month angle: §3(a)(3) of the Securities Act excludes notes with
maturity ≤9 months, but courts read that exclusion as covering *commercial
paper* — prime-quality, for current business transactions — not
investment notes sold to the public for profit. A ~90-day cargo note
marketed to investors does not become commercial paper by being short.
Counsel should confirm, but the planning assumption is: **securities,
exemption required.**

## 2. The exemption menu

| Exemption | General solicitation? | Who can buy | Cap | Fit |
|---|---|---|---|---|
| **506(c)** | Yes | Accredited only, *verified* | None | **US LPs — the fit** |
| 506(b) | **No** | Accredited + up to 35 non-accredited | None | Unavailable: the public site is general solicitation |
| Reg S | Yes (offshore only) | Non-US persons | None | Companion for non-US LPs |
| 504 | Varies by state | Anyone (but state law applies) | $10M/12mo | Too small, state registration burden |
| Reg A Tier 2 | Yes | Anyone | $75M | SEC qualification = mini-IPO; disproportionate now |
| 4(a)(2) | No | Case-by-case | None | No solicitation; same problem as 506(b) |

**Why 506(b) is out:** the marketplace page, the public waitlists, the
yield/waterfall marketing — that is general solicitation (advertisements,
internet media, and social outreach are the SEC's own examples). 506(b)
forbids it. There is no plausible reading where the current site is not
soliciting. So for US persons it is 506(c) or nothing (short of Reg A).

## 3. Operating Rule 506(c)

**All purchasers accredited + verified.** Accredited = $200k/$300k income
(2 yrs + expectation), $1M net worth excl. primary residence (Rule 501),
or qualifying entities ($5M assets, etc.). Two verification paths:

- *Classic:* principles-based "reasonable steps" — tax returns, bank/
  brokerage statements, CPA/attorney verification letters. Invasive,
  high-friction, per investor.
- *March 2025 no-action letter (new):* minimum investment ≥$200k (natural
  persons) / ≥$1M (entities) **+** written reps (accredited; not
  third-party-financed for this investment) **+** no actual knowledge of
  contrary facts. No financial documents. This is the path that fits a
  crypto-native subscription flow — **but it sets minimum tickets.**
  Institutions-only, the relevant minimum is **$1M per entity**, which
  institutional tickets clear naturally; the $200k individual tier is moot.

  Entity accreditation under Rule 501(a) (regulated entities — banks,
  funds, insurers — or entities with $5M+ in assets not formed to buy the
  securities) is documentary: formation docs, AUM statements, regulatory
  status. Lighter than individual income/net-worth verification, but the
  506(c) "reasonable steps" duty still attaches — counsel blesses the file.

**Form D.** File on EDGAR within 15 calendar days of first sale (first
irrevocable commitment). No SEC fee. It is public. Amend annually if the
offering runs >12 months. (Staff view: the filing is not a *condition* of
the exemption, but late filing invites state-notice trouble — file on
time.)

**Bad actor (Rule 506(d)).** Disqualifying events (criminal convictions,
court/SEC bars, etc.) on any *covered person* — the issuer entity, its
directors/officers, 20%+ holders, promoters, compensated solicitors —
kill the exemption. Run the checks with reasonable care (there is a
reasonable-care exception); document it.

**State law.** 506 securities are "covered securities" — states cannot
require registration, but they can require notice filings and fees. Budget
for both.

**Resale.** 506(c) paper is restricted securities. The NoteTransferHook
gating transfers is the on-chain expression of this — keep it, and make
sure the subscription terms state the restriction in plain language.

**Anti-fraud (10b-5).** Applies to *everything*, including the website.
Every yield figure, waterfall description, and risk claim on the site must
be accurate — which is why the copy now tracks the contracts line by
line.

## 3b. QEPs — where they fit

QEP (qualified eligible person) is a **CFTC** concept under Rule 4.7 —
the "registration lite" relief for commodity pools and CTAs whose
investors are all QEPs. The portfolio requirement (doubled ~2024) is now
**$4M in securities/investments or $400K in futures margin** (or a
combination); certain entities (e.g., $5M+ pools directed by a QEP, QPs)
qualify without it.

For this offering the relevance is narrow:

- A QEP clears accredited-investor thresholds with room to spare ($4M
  securities vs. $1M net worth), so QEPs are eligible 506(c) purchasers
  a fortiori. No separate QEP test is needed for the securities exemption.
- QEP status only becomes *load-bearing* if the vehicle were a commodity
  pool — i.e., if it traded commodity interests (futures/options/swaps).
  The notes are debt-like securities (coupon + waterfall), not commodity
  interests, so that looks unlikely — but it is a counsel question, not
  an assumption. If counsel ever says "commodity pool," the offering
  would need to be QEP-only under 4.7, which is a much smaller universe
  than accredited.

## 4. What this means for the product

1. **Minimum tickets (US):** $1M entities / $200k individuals under the
   no-action-letter path (written reps + no contrary knowledge, no
   financial docs). Below those, classic verification per investor.
   Counsel blesses the file either way — get it in writing before launch.
2. **Sumsub mapping:** keep both levels. `cargo-kyb` for institutions
   (UBO/representative KYC rides inside it via `COMPANY_BENEFICIARIES`);
   `cargo-kyc` for individual accredited investors, with the
   `ACCREDITED_INVESTOR` docSet + manual review as the verification stack.
   Sumsub verifies identity; *accreditation* verification is the separate
   506(c) question in (1).
3. **Keep the ACCREDITED tier in LPRegistry.** The contracts already
   support all three purchaser categories; nothing needs stripping.
3. **Non-US LPs:** separate Reg S offering — do not commingle with the
   506(c) flow; the onboarding should route by residency.
4. **Per-cargo vs program:** each cargo deploys its own notes. Whether
   each cargo is a separate "offering" for Form D/integration purposes, and
   who the "issuer" is on each Form D (the deploying institution, presumably),
   are counsel questions — flag them early, because the answer shapes the
   relay/ops runbook.

## 5. Counsel confirmation checklist

- [ ] Reves conclusion (notes = securities) confirmed; §3(a)(3) unavailable.
- [ ] 506(c) selected; 506(b) unavailable given public marketing — agreed.
- [ ] Verification method blessed: no-action-letter minimums vs. classic
      docs vs. Sumsub `ACCREDITED_INVESTOR` + manual review.
- [ ] Minimum ticket sizes set accordingly.
- [ ] Issuer identity per Form D; per-cargo vs program offering treatment;
      integration analysis across cargoes.
- [ ] Bad-actor checks scoped (covered persons listed) and documented.
- [ ] Reg S procedures for non-US LPs; no directed selling efforts into the US.
- [ ] State notice filings + fee budget.
- [ ] Subscription docs carry: restricted-securities legend, risk factors,
      no-liquidity disclosure, verification reps.

## Sources (primary first)

- SEC: Rule 506(c) / eliminating the general-solicitation ban —
  https://www.sec.gov/files/general-solicitation-small-entity-compliance-guide.htm
- SEC: General solicitation — Rule 506(c) —
  https://www.sec.gov/resources-small-businesses/exempt-offerings/general-solicitation-rule-506c?ref=blog.promise.legal
- SEC: What is Form D / filing a Form D / Form D FAQs (Jan. 22, 2026) —
  https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/what-form-d
- SEC: Exempt offerings overview —
  https://www.SEC.gov/resources-small-businesses/exempt-offerings
- *Reves v. Ernst & Young*, 494 U.S. 56 (1990), opinion —
  https://en.wikisource.org/wiki/Reves_v._Ernst_%26_Young_(494_U.S._56)/Opinion_of_the_Court
- Winstead summary of the March 12, 2025 Corp Fin no-action letter —
  https://www.lexblog.com/2026/01/14/secs-division-of-corporate-finance-506c-interpretative-guidance/
- Sumsub agent skills (docSet/entitlement reference, Oct. 2026) —
  https://github.com/sumsub/agent-skills/blob/HEAD/skills/sumsub-analyze-regulation/SKILL.md

*Not legal advice. Every conclusion above needs counsel's sign-off before
any US person is offered or sold a note.*
