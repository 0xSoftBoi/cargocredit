# Raise structure

## Principles
- Fixed-term (90-day) series with no redemption window. Series one is closed-end and lenders are paid when the offtaker pays. From series two the series revolve (see below).
- Two tranches: founder-funded junior first-loss 20–25%; senior sold on-chain in USDT or USDC.
- One junior per series, not per cargo. A junior per cargo is about 16% of that cargo's LC, so one fraud reaches the senior. In the Monte Carlo, pooling cuts senior-loss odds within 36 months from 29% to 4% on base losses (doc 22 §7).
- Series one is closed-end. From series two the series revolve: repaid cargoes are replaced inside the note, with a target of about 85% utilisation. The Manager's 0.5% origination fee starts with series two and is paid after senior principal.
- One anchor borrower per early series; no third-party originators until loss history exists.
- What goes on-chain is proof, not fundraising: note, waterfall, attestation digests and events.

## Entity stack
- Singapore SPV: lender of record; signs loan agreements and holds pledges; enforcement party.
- Issuer: Delaware Series LLC (US-heavy investors), Cayman SPC (offshore), or Singapore VCC (on-chain member register; Franklin Templeton precedent via InvestaX). One series/sub-fund per 90-day series.
- the manager entity: fee and first-loss; separate from issuer.

## Securities path
- US: Reg D 506(c); accredited verification via on-chain attestations (SEC CDI 260.40, 21 July 2026). Non-US: Reg S. KYC on every wallet; transfer restrictions at token level (ERC-3643 on Ethereum; CIP-56 on Canton).
- Singapore: MAS tokenisation guide — prospectus exemptions; do not hold investor-token key shards (custody). Use licensed platform custody (Securitize / InvestaX class).

## Series one
- US$2–3m senior; founder junior beneath; 3–4 cargoes; one bonded zone; one inspection operator.
- Prove one full cycle; publish loss and delay data; raise series two off the record.

## Sequence and cost (estimates)
Sanctions counsel → securities counsel (issuer domicile) → Singapore loan/pledge documentation → issuance vendor → cargo pipeline mapped → raise. 4–6 months; mid-six figures legal and setup before a dollar is lent.

## Repayment leg
Chinese buyer pays in fiat to the Singapore SPV (SAFE constraints); SPV redeems notes. Do not promise stablecoin-in/stablecoin-out.

## The company round (separate from the notes)
The notes fund cargoes. The company needs its own equity for counsel, the team and the first-loss it posts under its notes.
- **Size.** At least US$5m, aiming for US$6m. On a lean team, US$5m runs out of cash by month 24 in 1.4% of simulated paths; US$4.5m does in 24%; US$6m stays under 2% to month 36.
- **Use.** US$1.28m of company-owned first-loss, US$0.5m of counsel and setup, and the rest to operate.
- **Timing.** The Series A falls at months 21–24.

The full case, with its sources, is in [22-regulation-volumes-raise](/docs/22-regulation-volumes-raise). The model is `src/lib/company.ts` and `src/lib/montecarlo.ts`.
