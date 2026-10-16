# SEC exemptions for the cargo notes — research memo v2

TO: Founder
FROM: Clanker
DATE: 2026-10-16 (v2 — rebuilt from primary sources after your "do better")
RE: Which registration exemptions fit the USDT cargo notes, and what each demands operationally

Method: v1 leaned on SEC summary pages and law-firm blogs. This version
starts from the rule text itself — 17 CFR 230.506, 230.501(a), 230.506(d)
(read via Cornell LII's eCFR copy; eCFR blocks programmatic access) — the
March 2025 no-action letter as corroborated across six firms (Dechert,
Linklaters, Kirkland, King & Spalding, Mondaq, Crowell), the BlockFi order
reporting, and *Reves* itself. It also adds the three analyses v1 missed:
the Investment Company Act vehicle question, the broker-dealer/platform
question, and the crypto-specific precedent. **Not legal advice. Counsel
must bless every conclusion before any offer or sale.**

Scope: offering to institutions, individual accredited investors, and
QEPs — not retail. Every category below is an eligible 506(c) purchaser;
what varies is the verification file.

## Bottom line

1. **The notes are securities — and crypto precedent says so directly.**
   BlockFi's interest accounts ($100M SEC + state settlement, Feb 2022)
   were deemed unregistered securities on facts close to ours: pooled
   crypto, promised yield, marketed as investments. *Reves* points the
   same way on all four factors.
2. **Rule 506(c) is the US exemption.** The public site is general
   solicitation, which kills 506(b). Read the rule: 506(c) requires (i)
   all purchasers accredited (501(a) bakes in reasonable belief),
   (ii) *reasonable steps to verify*, (iii) Reg D general conditions,
   plus Form D, bad-actor clearance, and state notices.
3. **The March 2025 no-action letter is the operating path:** $200k
   minimum (individuals) / $1M (entities, binding commitments count) +
   written reps naming the specific 501(a) category + no third-party
   financing of the minimum + no contrary knowledge. No tax returns, no
   bank statements. Special look-through rule for 501(a)(8) entities.
4. **The vehicle question is now on the table** (v1 missed it): each
   per-cargo vehicle must either not be an investment company or fit
   3(c)(1) (≤100 owners) or 3(c)(5)(A) (trade receivables, 55% test).
   Counsel's analysis, framed below.
5. **The "marketplace" framing raises a broker-dealer question**
   (Exchange Act §15(a)) that v1 never asked. Flagged, not answered.

## 1. Are the notes securities? Start with BlockFi, back with Reves

**BlockFi, Feb 2022 — the crypto-native precedent.** The SEC and 32
states settled for $100M over BlockFi Interest Accounts. The order's
theory, as widely reported: BlockFi promised a variable interest rate for
loaned crypto, pooled investors' assets, exercised sole discretion over
how to generate the yield, and marketed the accounts as investments —
violating Securities Act §§5(a) and 5(c). The SEC also charged Investment
Company Act violations and ordered BlockFi to attempt to come within the
ICA within 60 days. 407,030 US investors. Gensler: "crypto markets must
comply with time-tested securities laws."

Map it to the cargo notes: LPs deposit USDT, the vehicle exercises
discretion (attestation-gated advances, waterfall, cover), LPs expect
coupon + residual from the vehicle's efforts, and the site markets yields,
tiers, and the waterfall. The differences (fixed tenor, over-
collateralization via lien + cover, accredited-only) go to the
*exemption*, not to whether the instrument is a security. A court would
not need *Reves* to get here — but *Reves* agrees:

*Reves v. Ernst & Young*, 494 U.S. 56 (1990) — every note is presumed a
security unless it strongly resembles a recognized non-security
(commercial paper, consumer notes, etc.), tested on four factors:

1. **Motivation:** issuer raises capital for the facility; LP buys for
   coupon + residual. Investment on both sides.
2. **Plan of distribution:** public website, broad audience, sold as
   investments — "common trading for speculation or investment."
3. **Reasonable expectations:** the site sells "senior and junior USDT
   notes, backed by signed cargo documents." A reasonable person reads
   *investment*.
4. **Alternative scheme:** collateral (lien, cover) is not a *regulatory*
   scheme. Nothing displaces the securities laws.

The <9-month argument fails: §3(a)(3)'s ≤9-month exclusion is read as
covering *commercial paper* (prime quality, current transactions), not
investment notes sold to the public. A ~90-day cargo note marketed for
yield is not commercial paper because it is short.

**Planning assumption: securities. Exemption required. Counsel confirms.**

## 2. The exemption menu

| Exemption | General solicitation? | Who can buy | Cap | Fit |
|---|---|---|---|---|
| **506(c)** | Yes | Accredited only, *verified* — 506(c)(2)(i)–(ii) | None | **US purchasers — the fit** |
| 506(b) | **No** | Accredited (excluded from count) + ≤35 others per 90 days | None | Out: the site is general solicitation |
| Reg S | Yes (offshore only) | Non-US persons; no directed selling efforts into the US | None | Companion for non-US purchasers |
| 504 | Varies | Anyone, but state registration applies | $10M/12mo | Too small; state burden |
| Reg A Tier 2 | Yes | Anyone | $75M | SEC qualification = mini-IPO; disproportionate now |
| 4(a)(2) | No | Case-by-case | None | Same solicitation problem as 506(b) |

**Why 506(b) is out:** 506(b) offerings are "subject to limitation on
manner of offering" — no general solicitation (230.502(c)). The
marketplace page, public waitlists, yield/waterfall marketing: the SEC's
own examples of general solicitation are advertisements and internet
media. There is no reading where the current site is not soliciting.

## 3. Operating Rule 506(c) — from the rule text

**Purchasers** — 506(c)(2)(i): all purchasers are accredited investors
as defined in 501(a) (which includes the issuer's reasonable belief).
Current 501(a) categories relevant here: regulated entities (banks,
broker-dealers, insurers, registered funds) under (a)(1); $5M+ entities
not formed to buy the securities under (a)(3); $1M net worth individuals
(primary residence excluded) under (a)(5); $200k/$300k income individuals
under (a)(6); $5M+ trusts under (a)(7); all-owner-accredited entities
under (a)(8); $5M+ investments entities under (a)(9); qualifying
credentials (a)(10); knowledgeable employees (a)(11); $5M+ family offices
(a)(12)–(13). QEPs clear these thresholds a fortiori (see §3b, v1).

**Verification** — 506(c)(2)(ii): "reasonable steps to verify." The rule
lists non-exclusive, non-mandatory safe methods: (A) IRS forms for
income; (B) bank/brokerage statements + consumer report for net worth;
(C) confirmation letter from a registered broker-dealer, SEC-registered
adviser, licensed attorney, or CPA; (D) pre-Sept-2013 506(b) purchasers;
(E) re-verification within 5 years by written rep. The issuer is *not
required* to use these — they are examples.

The **March 12, 2025 Corp Fin no-action letter** (plus two same-day
CDIs) adds the operative method for this offering — corroborated across
Dechert, Linklaters, Kirkland, King & Spalding, Mondaq, Crowell:

1. Minimum investment: **$200k natural persons / $1M legal entities**
   (binding capital commitments count);
2. Written reps: (i) accredited status **naming the specific 501(a)
   category relied on**, (ii) the minimum is not third-party-financed for
   this investment;
3. No actual knowledge of contrary facts.
4. Special case — 501(a)(8) entities (accredited only via owners):
   $200k minimum per equity owner (if fewer than five natural persons)
   or the $1M entity minimum, with per-owner no-financing reps.

No tax returns. No bank statements. No professional letters. Market
context for why this matters: July 2022–June 2023, issuers raised $2.7T
under 506(b) vs $169B under 506(c) — verification friction was the
bottleneck, and this letter is the first substantial staff guidance on
it in a decade.

**Form D** — Rule 503: file on EDGAR within 15 calendar days of first
sale (first irrevocable commitment); no SEC fee; public; amend annually
if the offering runs past 12 months. Staff view: not a *condition* of
the exemption (see Rule 507 for consequences), but late filing invites
state-notice exposure — file on time.

**Bad actor** — 506(d), read in full. No exemption if any *covered
person* has a disqualifying event: the issuer, predecessors, affiliated
issuers; directors, executive officers, officers participating in the
offering, GPs/managing members; 20%+ voting holders; promoters;
investment managers of pooled vehicles; compensated solicitors (and
their control persons/officers). Events: 10-yr (5-yr for issuers)
felony/misdemeanor convictions tied to securities/false filings/BD
conduct; 5-yr court injunctions; final orders barring association or
based on fraud violations (10-yr); SEC bars/suspensions; 5-yr SEC
cease-and-desist on scienter-based fraud or §5; SRO expulsion; stop
orders on filings; USPS false-representation orders. **Reasonable-care
exception** (d)(2)(iv): no disqualification if the issuer did not know
and could not have known *after factual inquiry* — so run the checks and
document them. Pre-Sept-2013 events are excluded (but must be *disclosed*
in writing to purchasers under 506(e)).

**State law** — 506 securities are "covered securities" (Securities Act
§18): no state registration, but states may require notice filings and
fees. Budget for both.

**Resale** — 506(c) paper is restricted securities. The NoteTransferHook
is the on-chain expression of this — keep it, and state the restriction
in the subscription terms in plain language.

**Anti-fraud (10b-5 / §17(a))** — applies to everything, including the
website. Every yield figure, waterfall description, and risk claim must
be accurate — which is why the copy now tracks the contracts line by
line.

**Integration** — offerings >6 months apart are generally not integrated
(Rule 502(a) safe harbor); closer offerings face a five-factor test.
Each cargo's notes are plausibly a separate offering (different cargo,
terms, investor set) — counsel should bless the per-cargo treatment and
the Form D cadence it implies.

## 3b. QEPs — where they fit (from v1, kept)

QEP is a **CFTC** concept (Rule 4.7 "registration lite" for commodity
pools/CTAs restricted to QEPs). Portfolio requirement, doubled ~2024:
**$4M in securities/investments or $400K in futures margin** (or a
combination); certain entities (QPs, $5M+ pools directed by a QEP)
qualify without it. A QEP clears accredited thresholds easily, so QEPs
are eligible 506(c) purchasers a fortiori — no separate QEP test needed
for the securities exemption. QEP status only becomes *load-bearing* if
the vehicle were a commodity pool (trading futures/options/swaps). The
notes are debt-like securities, so that looks unlikely — counsel
question, flagged not assumed.

## 4. The vehicle question — Investment Company Act (new in v2)

BlockFi is the warning: the SEC charged ICA violations *alongside* the
Securities Act charges and ordered BlockFi to attempt ICA compliance
within 60 days. The 506(c) analysis covers the *offering*; the ICA
covers the *vehicle*. Each per-cargo vehicle (AdvanceController + notes)
must be analyzed:

- **Is it an investment company?** ICA §3(a)(1)(C): owns "investment
  securities" >40% of total assets (excl. government securities/cash).
  The vehicle's assets are the USDT advance to the trader — a commercial
  loan, and loans are generally not "securities." If the vehicle holds
  loans rather than securities, it may not be an investment company at
  all. But the analysis is fact-specific (what exactly the advance is
  documented as), and counsel must run it.
- **If it is, the exclusions:** (i) **3(c)(1)** — ≤100 beneficial
  owners. With $1M minimums and per-cargo vehicles, staying under 100
  is natural; this is the standard private-fund path. (ii) **3(c)(5)(A)**
  — persons "primarily engaged" in acquiring "notes, drafts,
  acceptances, open accounts receivable and other obligations
  representing part or all of the sales price of merchandise." Trade
  finance receivables are the textbook case, and staff reads "primarily
  engaged" as ≥55% of assets in the qualifying activity — a per-cargo
  vehicle whose assets are ~100% the trade advance plausibly clears it.
  **Caveat:** 3(c)(5) requires the person not be "engaged in the
  business of issuing redeemable securities" — the notes *have*
  redemption rights (triggerRedemption → settle → claim), so counsel
  must read that limitation against the design.

This is the single biggest open item in the memo. It does not block the
506(c) conclusion, but nothing should be offered until counsel places
each vehicle under 3(a)(1)(C), 3(c)(1), or 3(c)(5)(A).

## 5. The platform question — broker-dealer (new in v2, flagged)

Operating a "marketplace" where securities change hands can trigger
Exchange Act §15(a) broker-dealer registration — the question is whether
the operator *effects transactions* in securities. Factors cutting
toward BD status: soliciting purchasers, handling funds/securities,
transaction-based compensation. Factors cutting away: non-custodial
smart-contract settlement, no discretionary order handling. The 15%
residual to the manager and any protocol fees need to be examined for
transaction-based compensation. The SEC's crypto-platform enforcement
history makes this a live question, not a theoretical one. **Counsel
must analyze the operator's role before the marketplace intermediates a
live offering.** No conclusion offered here.

## 6. What this means for the product

1. **Minimum tickets:** $1M entities / $200k individuals under the
   no-action-letter path (reps name the 501(a) category; no third-party
   financing; binding commitments count). Below those, the rule's
   (A)–(C) methods per investor. Counsel blesses the file — in writing,
   before launch.
2. **Sumsub mapping:** keep both levels. `cargo-kyb` for institutions
   (UBO/representative KYC inside it via `COMPANY_BENEFICIARIES`);
   `cargo-kyc` for individual accredited investors with the
   `ACCREDITED_INVESTOR` docSet + manual review. Sumsub verifies
   identity; *accreditation* verification is the separate 506(c) file.
3. **Keep the ACCREDITED tier in LPRegistry.** All three purchaser
   categories are already supported; nothing to strip.
4. **Per-cargo offering treatment:** drives Form D cadence and the
   integration analysis — counsel to confirm.

## 7. Counsel confirmation checklist (expanded)

- [ ] Securities conclusion: BlockFi/Reves — notes are securities;
      §3(a)(3) unavailable.
- [ ] **ICA vehicle analysis: 3(a)(1)(C) vs 3(c)(1) vs 3(c)(5)(A) —
      the biggest open item.**
- [ ] **Broker-dealer analysis of the marketplace operator role (§15(a)).**
- [ ] 506(c) selected; 506(b) unavailable given public marketing.
- [ ] Verification file blessed: no-action-letter minimums vs. rule
      (A)–(C) methods; subscription docs capture the required reps
      (specific 501(a) category, no third-party financing).
- [ ] Commodity-pool analysis (CFTC) — confirm QEP-only treatment not
      required.
- [ ] Issuer identity per Form D; per-cargo vs program offering;
      integration across cargoes.
- [ ] Bad-actor checks run with documented factual inquiry; pre-2013
      disclosures if any.
- [ ] Reg S procedures for non-US purchasers; no directed selling
      efforts into the US.
- [ ] State notice filings + fee budget.
- [ ] Subscription docs: restricted-securities legend, risk factors,
      illiquidity disclosure, verification reps.

## Sources — primary first

- 17 CFR 230.506 (rule text) —
  https://www.law.cornell.edu/cfr/text/17/230.506
- 17 CFR 230.501(a) (accredited definition) —
  https://www.law.cornell.edu/cfr/text/17/230.501
- *Reves v. Ernst & Young*, 494 U.S. 56 (1990) —
  https://en.wikisource.org/wiki/Reves_v._Ernst_%26_Young_(494_U.S._56)/Opinion_of_the_Court
- SEC exempt-offerings overview / Form D pages (sec.gov, primary
  summaries) — https://www.SEC.gov/resources-small-businesses/exempt-offerings
- No-action letter (Mar. 12, 2025) + CDIs, as reported by Dechert —
  https://www.dechert.com/knowledge/onpoint/2025/3/rule-506-c--interpretive-guidance.html/1742537090537 ;
  Kirkland — http://www.kirkland.com/publications/kirkland-aim/2025/03/sec-no-action-letter-opens-the-door-wider-on-rule-506c-offerings ;
  King & Spalding — https://www.kslaw.com/insights/articles/sec-staff-no-action-letter-eases-rule-506c-accredited-investor-verification
- BlockFi $100M settlement (SEC + 32 states, Feb 2022) — NASAA:
  https://www.nasaa.org/62000/nasaa-and-sec-announce-100-million-settlement-with-blockfi-lending-llc/
- ICA 3(c)(5) scope (Ropes & Gray) —
  https://preprod.ropesgray.com/-/media/files/articles/2024/07/202407_investment_lawyer_article.pdf ;
  fintech ICA challenges (Mayer Brown) —
  https://www.jdsupra.com/post/fileServer.aspx?fName=88753f72-8501-4139-80bd-6064fbe7b3e2.pdf
- QEP definition (CFTC Rule 4.7 amendments) — Willkie:
  https://complianceconcourse.willkie.com/articles/cftc-raises-qualification-threshold-in-rule-4-7/
- Sumsub agent skills (docSet reference) —
  https://github.com/sumsub/agent-skills/blob/HEAD/skills/sumsub-analyze-regulation/SKILL.md

*Not legal advice. Nothing is offered or sold on the basis of this memo.*
