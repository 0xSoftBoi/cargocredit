# SEC exemptions for the cargo notes — research memo v3

TO: Founder
FROM: Clanker
DATE: 2026-10-16 (v3)
RE: Which registration exemptions fit the USDT cargo notes, and what each demands operationally

What v3 adds over v2: (1) the Ondo template — the closest live
precedent, mapped element-by-element to this architecture; (2) Reg S
worked through operationally (categories, the 40-day debt compliance
period, and what "temporary global security" means for a token);
(3) the ICA deep cut — §2(a)(32) applied to the notes' redemption,
the loan-vs-security asset question, and a 3(c)(1)/3(c)(5)(A)/3(c)(7)
decision tree; (4) the piece v2 never built — the compliance
requirements mapped onto the actual code, which surfaced two real gaps
(minimums unenforced anywhere; the verification file lives in ephemeral
SQLite); (5) a 10b-5 comms scrub checklist for the site.

Method: rule text (17 CFR 230.506, 230.501(a), 230.506(d), 15 USC
80a-2(a)(32)) read directly; the March 2025 no-action letter via
seven-firm corroboration (Dechert, Linklaters, Kirkland, King &
Spalding, Mondaq, Crowell, Orrick); Reg S via the SEC's adopting
release; Ondo via multiple 2025–2026 reports. **Not legal advice.**

## Bottom line

1. **Ondo already did this.** OUSG: 3(c)(7) fund, Rule 506(c), qualified
   purchasers + verified accredited, Cayman wrapper, on-chain KYCRegistry
   with **EIP-712 typed signatures** — the same architecture as
   LPRegistry. USDY: Reg S only, no US persons. Ondo then bought a
   BD+ATS+transfer agent (Oasis Pro) and got a multi-year SEC
   investigation closed without charges (late 2025). The template exists;
   the memo below maps it onto this system.
2. **Two gaps in the code, found by mapping law to implementation:**
   (a) the no-action letter's minimum-investment method requires the
   minimum as a *term of the offering* — `subscribe()` enforces no
   minimum today; (b) the verification file (applications, reps,
   Sumsub results) lived in local SQLite — ephemeral on serverless, and
   already flagged. The API now runs on Vercel serverless with Turso as
   the production database; both need fixing before any live offer.
3. **ICA: the decision tree is now explicit** — 3(c)(1) vs 3(c)(5)(A)
   vs 3(c)(7), with §2(a)(32) applied to the notes' redemption honestly
   (it cuts both ways; counsel decides).
4. 506(c) for the US, Reg S Category 3 for offshore (40-day debt
   compliance period), Form D, bad actor, state notices — as v2.

## 1. The notes are securities — BlockFi, Reves, Howey

**BlockFi (Feb 2022, $100M, SEC + 32 states).** Promised variable
interest on loaned crypto, pooled assets, sole discretion over yield
generation, marketed as investments — §§5(a)/5(c) violations *plus*
Investment Company Act charges, with a 60-day ICA-compliance order.
407,030 US investors. The cargo notes rhyme: USDT in, discretionary
vehicle (attestation-gated advances, waterfall, cover), expected coupon
+ residual, yield marketing. Differences (fixed tenor, lien + cover,
accredited-only) go to the *exemption*, not the threshold question.

**Reves** (*Reves v. Ernst & Young*, 494 U.S. 56 (1990)): presumption
every note is a security; four factors — investment motive both sides,
broad public distribution as investments, reasonable expectation of an
investment, no alternative regulatory scheme — all point one way. The
§3(a)(3) ≤9-month exclusion is for *commercial paper*, not investment
notes.

**Howey** (for completeness — the SEC usually pleads both): investment
of money (USDT), common enterprise (per-cargo vehicle), expectation of
profits (coupon + residual), from the efforts of others (issuer/operator
runs attestations, advances, settlement). Satisfied on the face of the
design.

**Planning assumption: securities. Counsel confirms; then exemptions.**

## 2. The Ondo template — element-by-element mapping

| Ondo (live, SEC-cleared) | CargoCredit equivalent | Status |
|---|---|---|
| OUSG: 3(c)(7) fund, Rule 506(c), QPs + verified accredited | Per-cargo vehicle, Rule 506(c), institutions/accredited/QEPs | ICA prong still open (§5) |
| USDY: Regulation S only, no US persons | Reg S tranche for non-US LPs | To build (§4) |
| KYCRegistry: EIP-712 typed signatures, per-transfer checks, sanctions screening | LPRegistry + nonce'd EIP-712 approvals + NoteTransferHook | Built; Sumsub/sanctions via Sumsub watchlists |
| Acquired Oasis Pro: SEC-registered BD + ATS + transfer agent (Oct 2025) | — | The BD answer Ondo bought; our §7 option set |
| SEC multi-year investigation closed, no charges (late 2025) | — | Independent evidence the dual-track structure survives scrutiny |

Ondo's lesson: the exemptions are the product structure, not paperwork
after the fact — and the regulator questions (ICA vehicle, BD status)
were answered structurally, not argued away.

## 3. Rule 506(c) — operating requirements (rule text + no-action)

**Purchasers** — 506(c)(2)(i): all accredited under 501(a) (reasonable
belief baked into the definition). Relevant categories: (a)(1)
regulated entities; (a)(3) $5M+ entities; (a)(5) $1M net worth
individuals; (a)(6) $200k/$300k income; (a)(8) all-owner-accredited
entities; (a)(9) $5M+ investments entities; (a)(12)–(13) $5M+ family
offices. QEPs clear these a fortiori.

**Verification** — 506(c)(2)(ii), "reasonable steps." The rule's
non-exclusive methods (A)–(E): IRS forms; bank/brokerage + consumer
report; BD/IA/attorney/CPA confirmation letter; pre-2013 506(b)
purchasers; 5-year re-verification by rep. Plus the **March 2025
no-action method**: $200k individuals / $1M entities (binding
commitments count); written reps **naming the specific 501(a)
category** + no third-party financing of the minimum; no contrary
knowledge; special per-owner minimums for 501(a)(8) entities.

**Form D** (Rule 503): EDGAR, 15 days from first sale, no fee, public,
annual amendments. **Bad actor** (506(d)): full covered-person sweep —
issuer, officers, 20%+ holders, promoters, pooled-vehicle managers,
compensated solicitors — with the reasonable-care factual-inquiry
exception; pre-2013 events disclosed under 506(e). **State**: covered
securities, notice + fees only. **Resale**: restricted securities
(transfer hook). **Anti-fraud**: 10b-5 over everything (§8). **Integration**:
6-month safe harbor; per-cargo offerings counsel to confirm.

## 4. Regulation S — the offshore tranche, worked through

Rules 903 (issuer safe harbor) / 904 (resale). Two conditions always:
the offer/sale is *offshore*, and no *directed selling efforts* into the
US. Then the category:

- **Category 2**: debt of a reporting issuer or a non-reporting
  *foreign* issuer — 40-day distribution compliance period (DCP),
  offering restrictions, distributor notices.
- **Category 3**: everything else. For **debt**: 40-day DCP, no sales
  to US persons during the DCP, offering restrictions, **plus** the
  securities must be represented by a *temporary global security* not
  exchangeable for definitive form until the DCP expires and beneficial
  ownership is certified as non-US.

The per-cargo issuer here is most plausibly a **non-reporting domestic**
entity → **Category 3 debt**. The "temporary global security" mechanic
was written for Euroclear/Clearstream bearer notes; for ERC-20s the
functional equivalent is: transfer restrictions coded (the hook) +
purchaser certifications of non-US beneficial ownership + no US
marketing of the tranche. Counsel must bless that equivalence — it is
an argument, not a given. Anti-fraud applies to Reg S offerings too.
Reg S and 506(c) can run concurrently (separate tranches, no
integration threat when each complies).

## 5. The ICA deep cut — the vehicle, honestly analyzed

**Is the vehicle an investment company?** §3(a)(1)(C): holds
"investment securities" >40% of assets. The vehicle's assets: the USDT
advance to the trader (a commercial loan — loans are generally not
"securities"), USDT awaiting deployment (cash), the lien (security
interest, not a security held). If the balance sheet is loans + cash,
it may not be an investment company at all. But documentation matters
— if the advance is papered as a *note*, the analysis shifts. Counsel
runs this on the actual deal docs.

**If it is, three doors:**

- **3(c)(1)**: ≤100 beneficial owners. With $1M minimums and per-cargo
  vehicles, this is the natural fit — the standard private-fund path.
- **3(c)(5)(A)**: "primarily engaged" in acquiring obligations
  representing the sales price of merchandise. Trade-finance receivables
  are the textbook case; staff reads "primarily engaged" as ≥55% of
  assets in the activity — a vehicle ~100% deployed in the trade advance
  plausibly clears it. **The caveat, analyzed**: 3(c)(5) requires the
  person not be "engaged in the business of issuing redeemable
  securities." §2(a)(32): a redeemable security is one where the holder,
  on presentation, gets approximately their proportionate share of net
  assets in cash. The notes' claim()-after-settle *resembles* that —
  pro-rata USDT. Counterarguments: the notes are term instruments
  (~90 days), redemption is a gated lifecycle event not a holder put,
  "short-term paper" is carved out of the definition, and the 3(c)(5)
  language targets open-end fund structures. Both readings are live;
  counsel decides, and 3(c)(1) is the fallback.
- **3(c)(7)**: the Ondo door — unlimited owners, but every US purchaser
  must be a *qualified purchaser* ($5M investments individuals / $25M
  entities), a much smaller universe than accredited. Available if a
  cargo ever needs >100 LPs.

## 6. Compliance-to-code mapping — what the law requires of the system

| Legal requirement | Current control | Gap / action |
|---|---|---|
| 506(c): all purchasers accredited | LPRegistry tiers; `requireLP` in `subscribe()` | Tier assignment is manual review — fine, but **record the 501(a) basis per LP** |
| Verification: reasonable steps | Sumsub (cargo-kyb/cargo-kyc + watchlists) → manual /review → `relay-approvals.mjs` → on-chain approval | **No subscription agreement yet** — the no-action reps (501(a) category, no third-party financing) have nowhere to live. Draft it. |
| Minimum investment ($1M/$200k) | — | **NOT ENFORCED ANYWHERE.** `subscribe()` accepts any amount ≥ face value. The minimum must be a term of the offering: enforce in contract, server, or agreement — pick one, counsel confirms it counts. |
| Verification file / record-keeping | Turso (production) / SQLite applications table (dev) | Must be durable and retrievable — the file (application, Sumsub result, reps, reviewer decision) is the 506(c) paper trail. |
| 506(c) vs Reg S routing | Waitlist captures `jurisdiction` (required) | Captured but **not routed** — no US/non-US tranche split in the flow yet. |
| Form D | — | Manual; first sale = first `subscribe()` per cargo. Calendar it per cargo. |
| Bad actor | — | Manual; founder (hardware-wallet approver), officers, 20%+ holders are covered persons. Run + document before first sale. |
| Transfer restrictions | NoteTransferHook | Exists — confirm it rejects non-approved recipients (test it as a compliance control, not just code). |
| 10b-5 comms | Site copy | Contract-accurate after PR #5 fixes; needs the securities scrub (§8). |

The two structural gaps — minimums and the verification file — are the
v3 findings that matter most. Everything else is process.

## 7. Broker-dealer — factors and the option set (flagged, not concluded)

Exchange Act §15(a): anyone *effecting transactions* in securities
generally must register as a broker-dealer. Factors: soliciting
purchasers, handling funds/securities, transaction-based compensation,
discretionary order handling. Cutting away: non-custodial smart-contract
settlement, issuer selling its own securities (the per-cargo issuer is
not a BD for its own offering). The live questions: the marketplace
operator's role, and whether the 15% manager residual or any protocol
fee is transaction-based compensation. Ondo's answer was structural —
buy the BD+ATS. The option set here: (a) keep the operator strictly an
issuer's-agent/technology provider, (b) partner with a registered BD/ATS
for the marketplace layer, (c) acquire. **Counsel analyzes before the
marketplace intermediates a live offering.**

## 8. Comms scrub checklist — 10b-5 applied to the site

- No promissory yield language ("earn X%") without the conditions and
  risks adjacent.
- "Backed by" claims must match the lien/cover mechanics exactly
  (cover absorbs first loss *because* paid last — already fixed).
- Every offering page needs: not registered with the SEC, restricted
  securities, accredited/QP-only, risk of loss, illiquidity.
- The empty marketplace state must not imply live offerings.
- Preserve the contract-accuracy discipline from PR #5 — 10b-5 cares
  about misleading *impressions*, not just false sentences.

## 9. Counsel confirmation checklist (v3)

- [ ] Securities conclusion (BlockFi/Reves/Howey); §3(a)(3) unavailable.
- [ ] **ICA: 3(a)(1)(C) asset analysis on the deal docs; then
      3(c)(1) vs 3(c)(5)(A) vs 3(c)(7). Biggest open item.**
- [ ] **Broker-dealer analysis of the operator (§15(a)); compensation
      review (15% residual, any protocol fee).**
- [ ] 506(c) selected; 506(b) out (public marketing).
- [ ] Verification file: no-action minimums vs rule (A)–(C);
      subscription agreement drafted with the required reps;
      **minimums enforced** (contract/server/agreement).
- [ ] **Verification records made durable** (Turso in production, not local SQLite).
- [ ] Reg S: Category 3 debt confirmed; 40-day DCP procedure; token
      equivalent of global-security/certification blessed; US/non-US
      routing in the flow.
- [ ] CFTC: confirm no commodity-pool treatment (QEP-only not required).
- [ ] ERISA: plan-assets 25% test if benefit-plan investors participate.
- [ ] Form D cadence per cargo; integration across cargoes.
- [ ] Bad-actor factual inquiry run + documented; 506(e) disclosures.
- [ ] State notices + fees; subscription docs (legend, risks,
      illiquidity, reps).

## Sources — primary first

- 17 CFR 230.506 / 230.501 / 230.506(d) (rule text) —
  https://www.law.cornell.edu/cfr/text/17/230.506
- 15 USC 80a-2(a)(32) (redeemable security) —
  https://uscode.house.gov/view.xhtml?req=(title:15%20section:80a-2%20edition:prelim)
- Reg S adopting release (categories, DCP) —
  https://www.sec.gov/rules-regulations/1998/02/offshore-offers-sales-regulation-s-effective-date-60-days-after-publication-federal-register
- No-action letter + CDIs (Mar. 12, 2025) via Dechert —
  https://www.dechert.com/knowledge/onpoint/2025/3/rule-506-c--interpretive-guidance.html/1742537090537 ;
  Kirkland — http://www.kirkland.com/publications/kirkland-aim/2025/03/sec-no-action-letter-opens-the-door-wider-on-rule-506c-offerings ;
  K&S — https://www.kslaw.com/insights/articles/sec-staff-no-action-letter-eases-rule-506c-accredited-investor-verification ;
  Orrick — https://www.Orrick.com/en/Insights/2025/03/SEC-Issues-Guidance-on-Use-of-Minimum-Investment-Amounts-for-Verifying-Accredited-Investor-Status
- BlockFi $100M (SEC + 32 states) — NASAA:
  https://www.nasaa.org/62000/nasaa-and-sec-announce-100-million-settlement-with-blockfi-lending-llc/
- Ondo structure/regulatory stack —
  https://blockeden.xyz/blog/2025/11/26/ondo-finance-emerges-as-the-leading-crypto-native-platform-for-tokenized-securities/ ;
  https://Coinpaprika.com/education/ondo-usdy-vs-ousg-two-tokenized-treasury-yields-explained/
- ICA 3(c)(5) scope (Ropes & Gray) —
  https://preprod.ropesgray.com/-/media/files/articles/2024/07/202407_investment_lawyer_article.pdf
- QEP (CFTC 4.7) — Willkie:
  https://complianceconcourse.willkie.com/articles/cftc-raises-qualification-threshold-in-rule-4-7/
- Sumsub docSets — https://github.com/sumsub/agent-skills/blob/HEAD/skills/sumsub-analyze-regulation/SKILL.md

*Not legal advice. Nothing is offered or sold on the basis of this memo.*
