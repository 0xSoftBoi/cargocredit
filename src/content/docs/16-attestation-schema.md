# Cargo Attestation Record v0.1

Every reading a device emits is one record. Records are hash-chained per device.
A verifier can prove: who signed, in what order, with no silent gaps.

## Canonical encoding (deterministic CBOR)

| field    | type                 | notes                                                  |
|----------|----------------------|--------------------------------------------------------|
| v        | uint8                | schema version = 1                                     |
| dev      | bytes(8)             | device id = first 8 bytes of SHA-256(pubkey)           |
| ctr      | uint32               | monotonic counter, persisted in SE050 (never resets)   |
| prev     | bytes(32)            | SHA-256 of previous record; 0x00..00 for genesis       |
| t        | uint32               | unix seconds, GNSS-derived when available              |
| tsrc     | uint8                | 0=GNSS 1=network 2=RTC-only                            |
| loc      | [int32,int32,uint16] | lat*1e7, lon*1e7, hdop*10; zeros if no fix             |
| seal     | uint8                | b0=loop1 closed, b1=loop2 closed, b2=tamper latch      |
| mass_g   | uint32               | 0 if no scale attached                                 |
| shock_mg | uint16               | peak |a| since last record                             |
| temp_c10 | int16                | temperature * 10                                       |
| link     | uint8                | 0=cellular 1=satellite 2=stored-and-forwarded          |

digest = SHA-256(canonical CBOR)
sig    = ECDSA-P256(digest), computed INSIDE the secure element
record = CBOR || sig

## Rules the verifier enforces

1. sig verifies against the registered pubkey for `dev`.
2. ctr == last_ctr + 1. Any jump is a GAP event, surfaced to the credit layer.
3. prev == SHA-256(last record). Mismatch is a FORK event (clone or replay).
4. tsrc==2 records are accepted but marked LOW-CONFIDENCE for location.
5. seal closed->open outside a registered geofence is a BREACH event.
6. mass change > tolerance between two in-geofence records is a SUBSTITUTION event.

## What goes on-chain

Not the record. Only: dev, ctr, digest, event type.
Raw records live off-chain; anyone can re-derive the digest and verify the sig.
