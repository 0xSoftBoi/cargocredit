// CargoCredit advance circuit (Noir) — hardened v2.
//
// Proves, without revealing cargo details or the attestation set:
//   1. Each attestation carries a valid secp256k1 signature over the FULL
//      EIP-712 digest (recomputed in-circuit from cargo, docType, docHash,
//      role, issuedAt + domain separator) — not an arbitrary hash.
//   2. Each signer is registered for the document's required role, proven by
//      directional Merkle membership against a PUBLIC registry root that the
//      controller anchors on-chain. The leaf binds the FULL public key via
//      Ethereum address recovery: leaf = poseidon(address, role).
//   3. Every attestation is fresh: issued_at <= now <= expiry.
//   4. No attestation is counted twice.
//   5. The claimed advance rate follows the protocol rules.
//
// Public inputs: cargo_commitment ([u8;32] keccak commitment, matches
//   LienRegistry/AdvanceController), registry_root, domain_separator,
//   now (block.timestamp, freshness-checked on-chain), min_issued_at (minimum
//   issued_at across the included attestation set — lets the controller
//   enforce content-freshness monotonicity across ZK rate updates),
//   advance_rate.
//   Empty proofs are REJECTED: a rate-0 ZK submission is never useful (the
//   direct path yields 0 when no ZK rate is recorded); its only function is
//   rate-0 griefing against the direct path.
//
// Doc type encoding: 1=assay, 2=lc, 3=ebl, 4=receipt, 5=smgs
// Role encoding:     1=inspector, 2=bank, 3=carrier, 4=terminal
//
// Protocol rules (mirrors contracts/src/AdvanceController.sol):
//   assay(1) + lc(2) required; ebl(3) or receipt(4) -> 80; smgs(5) -> 40; else 0

use std::ecdsa_secp256k1::verify_signature;
use poseidon::poseidon::bn254::hash_2;

mod keccak;
use keccak::keccak256;

// Test-only modules (dead code in production builds).
mod vectors;
mod tests;

// Maximum attestations per proof (assay, lc, ebl/receipt/smgs, + spare)
global MAX_ATTESTATIONS: u32 = 5;
// Merkle depth of the attestor registry (256 attestors)
global REGISTRY_DEPTH: u32 = 8;

// keccak256("Attestation(bytes32 cargo,string docType,bytes32 docHash,string role,uint64 issuedAt)")
global ATTESTATION_TYPEHASH: [u8; 32] = [
    0x0b, 0xb1, 0x39, 0x5c, 0x05, 0x48, 0x77, 0xb2, 0x32, 0x32, 0xbd, 0xd0, 0xe2, 0xa0, 0xca, 0x6d,
    0x62, 0xc5, 0xd6, 0xce, 0xe1, 0x1a, 0x74, 0xe4, 0x09, 0x7d, 0xbb, 0xbd, 0x2a, 0x62, 0xe1, 0x9f,
];

struct Attestation {
    doc_type: u8,
    doc_hash: [u8; 32],
    role: u8,
    issued_at: u64,
    expiry: u64,
    // Signer public key (secp256k1, x/y as 32-byte big-endian)
    pubkey_x: [u8; 32],
    pubkey_y: [u8; 32],
    // ECDSA signature: r ‖ s as 64-byte big-endian
    sig: [u8; 64],
    // Directional Merkle proof that (address(pubkey), role) is in the registry
    merkle_path: [Field; REGISTRY_DEPTH],
    merkle_index: [bool; REGISTRY_DEPTH],
}

fn doctype_hash(doc_type: u8) -> [u8; 32] {
    // keccak256 of the EIP-712 string values, selected by encoding
    if doc_type == 1 {
        keccak256([0x61, 0x73, 0x73, 0x61, 0x79]) // "assay"
    } else if doc_type == 2 {
        keccak256([0x6c, 0x63]) // "lc"
    } else if doc_type == 3 {
        keccak256([0x65, 0x62, 0x6c]) // "ebl"
    } else if doc_type == 4 {
        keccak256([0x72, 0x65, 0x63, 0x65, 0x69, 0x70, 0x74]) // "receipt"
    } else {
        keccak256([0x73, 0x6d, 0x67, 0x73]) // "smgs"
    }
}

fn role_hash(role: u8) -> [u8; 32] {
    if role == 1 {
        keccak256([0x69, 0x6e, 0x73, 0x70, 0x65, 0x63, 0x74, 0x6f, 0x72]) // "inspector"
    } else if role == 2 {
        keccak256([0x62, 0x61, 0x6e, 0x6b]) // "bank"
    } else if role == 3 {
        keccak256([0x63, 0x61, 0x72, 0x72, 0x69, 0x65, 0x72]) // "carrier"
    } else {
        keccak256([0x74, 0x65, 0x72, 0x6d, 0x69, 0x6e, 0x61, 0x6c]) // "terminal"
    }
}

fn required_role_for(doc_type: u8) -> u8 {
    // assay->inspector(1), lc->bank(2), ebl->carrier(3), receipt->terminal(4), smgs->carrier(3)
    if doc_type == 1 {
        1
    } else if doc_type == 2 {
        2
    } else if doc_type == 3 {
        3
    } else if doc_type == 4 {
        4
    } else {
        3
    }
}

fn u64_to_be32(v: u64) -> [u8; 32] {
    let mut out = [0 as u8; 32];
    for _i in 0..8 {
        let i = _i as u32;
        out[24 + i] = ((v >> (8 * (7 - _i as u64))) & 0xff) as u8;
    }
    out
}

/// Recompute the EIP-712 struct hash:
/// keccak256(abi.encode(TYPEHASH, cargo, keccak(docType), docHash, keccak(role), issuedAt))
fn struct_hash(
    cargo_commitment: [u8; 32],
    doc_type: u8,
    doc_hash: [u8; 32],
    role: u8,
    issued_at: u64,
) -> [u8; 32] {
    let mut enc = [0 as u8; 192];
    for _i in 0..32 {
        let i = _i as u32;
        enc[i] = ATTESTATION_TYPEHASH[i];
    }
    for _i in 0..32 {
        let i = _i as u32;
        enc[32 + i] = cargo_commitment[i];
    }
    let dth = doctype_hash(doc_type);
    for _i in 0..32 {
        let i = _i as u32;
        enc[64 + i] = dth[i];
    }
    for _i in 0..32 {
        let i = _i as u32;
        enc[96 + i] = doc_hash[i];
    }
    let rh = role_hash(role);
    for _i in 0..32 {
        let i = _i as u32;
        enc[128 + i] = rh[i];
    }
    let iab = u64_to_be32(issued_at);
    for _i in 0..32 {
        let i = _i as u32;
        enc[160 + i] = iab[i];
    }
    keccak256(enc)
}

/// EIP-712 digest: keccak256("\x19\x01" ‖ domainSeparator ‖ structHash)
fn eip712_digest(domain_separator: [u8; 32], sh: [u8; 32]) -> [u8; 32] {
    let mut d = [0 as u8; 66];
    d[0] = 0x19;
    d[1] = 0x01;
    for _i in 0..32 {
        let i = _i as u32;
        d[2 + i] = domain_separator[i];
    }
    for _i in 0..32 {
        let i = _i as u32;
        d[34 + i] = sh[i];
    }
    keccak256(d)
}

/// Ethereum address recovery: last 20 bytes of keccak256(x ‖ y), as Field
fn pubkey_to_address(pubkey_x: [u8; 32], pubkey_y: [u8; 32]) -> Field {
    let mut pk = [0 as u8; 64];
    for _i in 0..32 {
        let i = _i as u32;
        pk[i] = pubkey_x[i];
        pk[32 + i] = pubkey_y[i];
    }
    let h = keccak256(pk);
    let mut addr: Field = 0;
    for _i in 0..20 {
        let i = _i as u32;
        addr = addr * 256 + (h[12 + i] as Field);
    }
    addr
}

fn main(
    // Public
    cargo_commitment: pub [u8; 32],
    registry_root: pub Field,
    domain_separator: pub [u8; 32],
    now: pub u64,
    min_issued_at: pub u64,
    advance_rate: pub u8,
    // Private
    attestations: [Attestation; MAX_ATTESTATIONS],
    num_attestations: u32,
) {
    assert(num_attestations <= MAX_ATTESTATIONS, "too many attestations");
    // Empty proofs are rejected outright: a rate-0 ZK submission can never
    // serve a legitimate purpose (the direct path yields 0 when no ZK rate
    // is recorded) and is the rate-0 griefing primitive.
    assert(num_attestations >= 1, "at least one attestation required");

    let mut has_assay = false;
    let mut has_lc = false;
    let mut has_ebl = false;
    let mut has_receipt = false;
    let mut has_smgs = false;

    let mut hashes: [[u8; 32]; MAX_ATTESTATIONS] = [[0; 32]; MAX_ATTESTATIONS];

    // Minimum issued_at across the included attestation set, bound to the
    // public input. attestations[0] is always included (num >= 1 asserted).
    let mut min_issued = attestations[0].issued_at;

    for _i in 0..MAX_ATTESTATIONS {
        let i = _i as u32;
        if i < num_attestations {
            let a = attestations[i];

            // Valid doc type and role matches the document's requirement
            assert(a.doc_type >= 1 & a.doc_type <= 5, "bad doc type");
            assert(a.role == required_role_for(a.doc_type), "role mismatch");

            // Freshness: issued in the past, not expired
            assert(a.issued_at <= now, "attestation from the future");
            assert(now <= a.expiry, "attestation expired");

            // 1. Recompute the EIP-712 struct hash — binds cargo, docType,
            //    docHash, role, issuedAt. A signature over anything else fails.
            let sh = struct_hash(
                cargo_commitment,
                a.doc_type,
                a.doc_hash,
                a.role,
                a.issued_at,
            );
            hashes[i] = sh;

            // 2. ECDSA signature verifies over the recomputed digest
            let digest = eip712_digest(domain_separator, sh);
            let valid = verify_signature(a.pubkey_x, a.pubkey_y, a.sig, digest);
            assert(valid, "invalid attestation signature");

            // 3. Signer registered for the role: leaf binds the FULL public
            //    key via Ethereum address recovery, directional Merkle proof
            //    against the PUBLIC (on-chain anchored) registry root.
            let addr = pubkey_to_address(a.pubkey_x, a.pubkey_y);
            let leaf = hash_2([addr, a.role as Field]);
            let mut node = leaf;
            for _d in 0..REGISTRY_DEPTH {
                let d = _d as u32;
                let sib = a.merkle_path[d];
                if a.merkle_index[d] {
                    node = hash_2([sib, node]);
                } else {
                    node = hash_2([node, sib]);
                }
            }
            assert(node == registry_root, "attestor not in registry");

            // 4. Accumulate the attested doc set
            if a.doc_type == 1 {
                has_assay = true;
            }
            if a.doc_type == 2 {
                has_lc = true;
            }
            if a.doc_type == 3 {
                has_ebl = true;
            }
            if a.doc_type == 4 {
                has_receipt = true;
            }
            if a.doc_type == 5 {
                has_smgs = true;
            }

            // Track the minimum issued_at over included attestations.
            if a.issued_at < min_issued {
                min_issued = a.issued_at;
            }
        }
    }

    // 4b. The public min_issued_at must equal the true minimum. This binds a
    // content-freshness signal into the public inputs so the controller can
    // require non-decreasing content freshness across ZK rate updates.
    assert(min_issued == min_issued_at, "min_issued_at mismatch");

    // 5. No attestation counted twice
    for _i in 0..MAX_ATTESTATIONS {
        for _j in 0..MAX_ATTESTATIONS {
            let i = _i as u32;
            let j = _j as u32;
            if (i < j) & (j < num_attestations) {
                assert(hashes[i] != hashes[j], "duplicate attestation");
            }
        }
    }

    // 6. Advance rate follows protocol rules
    let mut expected: u8 = 0;
    if has_assay & has_lc {
        if has_ebl | has_receipt {
            expected = 80;
        } else if has_smgs {
            expected = 40;
        }
    }
    assert(advance_rate == expected, "advance rate mismatch");
}
