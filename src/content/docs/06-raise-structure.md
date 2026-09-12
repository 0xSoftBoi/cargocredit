# Raise structure

## Principles
- Closed-end, fixed-term (90-day) series. No redemption window. Lenders are paid when the offtaker pays.
- Two tranches: founder-funded junior first-loss 20–25%; senior sold on-chain.
- One anchor borrower per early series; no third-party originators until loss history exists.
- What goes on-chain is proof, not fundraising: note, waterfall, attestation digests and events.

## Entity stack
- Singapore SPV: lender of record; signs loan agreements and holds pledges; enforcement party.
- Issuer: Delaware Series LLC (US-heavy investors), Cayman SPC (offshore), or Singapore VCC (on-chain member register; Franklin Templeton precedent via InvestaX). One series/sub-fund per 90-day series.
- Zero 1 Labs management entity: fee and first-loss; separate from issuer.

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
