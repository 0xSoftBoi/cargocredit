# Technical architecture

## Layers
1. **Device network (DePIN).** Trackers, electronic seals and terminal sensors with a hardware-born key. Each reading is signed inside a secure element and hash-chained with a monotonic counter. Operators (inspection firms, forwarders, terminals) install and maintain devices and are paid per verified attestation, in dollars, by the lender. Borrowers cannot self-attest.
2. **Verifier.** Run by the operator (inspection firm). Checks signature, counter continuity, chain hash; derives events: COLLATERAL_OK, BREACH, SUBSTITUTION, GAP, LOW_CONFIDENCE, FORK. Raw readings never leave the operator/lender.
3. **Ledger (Canton).** Device, Attestation, blind LienBook, Loan, NoteReport contracts with need-to-know visibility. See 05-privacy-canton.md.
4. **Credit.** Advance rate is a function of attestations, not borrower credit. Repayment routed from offtaker to SPV.

## Attestation record (schema/attestation.md)
Canonical CBOR: v, dev, ctr, prev, t, tsrc, loc, seal, mass_g, shock_mg, temp_c10, link. digest = SHA-256(CBOR); sig = ECDSA-P256 inside the SE. Verifier rules: sig, ctr == last+1, prev == last digest, seal closed→open outside geofence = BREACH, mass delta > tolerance in-fence = SUBSTITUTION.

## Prototype (built, tested)
- Thingy:91 X (nRF9151) + NXP SE050 over I2C; reed-switch seal loop; HX711 load cell. ~US$400.
- firmware/attest.c: Zephyr loop, zcbor encode, SHA-256, sign in SE050, MQTT/TLS with store-and-forward.
- verifier/: provision.py (SE050 via ssscli or --sim), simulate.py (three fraud scenarios), verify.py, bridge.py (replay or MQTT → verify → anchor → state.json).
- dashboard/: lender's collateral desk; re-encodes each record to canonical CBOR in the browser and verifies the P-256 signature with WebCrypto. Byte-for-byte parity with Python tested; tampering a mass value fails the signature.

## Production device (spec)
nRF9161 (LTE-M/NB-IoT + GNSS) + Iridium/Astrocast fallback; NXP SE050 or Infineon OPTIGA with manufacturer-attested key birth; two tamper loops; wired port for weighbridge/tank gauge co-signing; IP68, −40 to +70 °C, LiSOCl2 pack for 18 months at 15-min duty; UIC wagon and ISO corner-casting mounts. Certification: PTCRB/GCF plus per-country radio approvals. Estimate: 6–9 months, high six figures NRE, few hundred dollars/unit at first thousand.

## Off-the-shelf landscape
Trackers: ORBCOMM (largest base), Nexxiot (rail leader), SkyBitz; Amsted Rail, Siemens, SAVVY, DOT Telematik (rail); Sensitech, Tive, Controlant, Decklar, Frigga (shipment). Seals: Envotech, Traxens. Signing silicon: NXP SE050; IoTeX Pebble (dev-kit only, 2021). Gap: no vendor signs readings on-device before their cloud; no vendor signs weighbridge/tank readings.
