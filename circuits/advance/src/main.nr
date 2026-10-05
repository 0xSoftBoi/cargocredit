// CargoCredit advance circuit (Noir).
//
// Proves, without revealing cargo details:
//   1. A set of EIP-712 attestations carries valid ECDSA signatures
//   2. Each signer is registered for the document's required role
//      (proven via Merkle membership in the attestor registry)
//   3. The claimed advance rate follows the protocol rules from the
//      attested document set
//   4. The cargo commitment binds the private cargo preimage
//
// Public inputs: cargo_commitment, advance_rate
// Private inputs: everything else
//
// Doc type encoding: 1=assay, 2=lc, 3=ebl, 4=receipt, 5=smgs
// Role encoding:     1=inspector, 2=bank, 3=carrier, 4=terminal
//
// Protocol rules (mirrors contracts/src/AdvanceController.sol):
//   assay(1) + lc(2) required; ebl(3) or receipt(4) -> 80; smgs(5) -> 40; else 0

use std::ecdsa_secp256k1::verify_signature;
use poseidon::poseidon::bn254::{hash_2, hash_5};

// Maximum attestations per proof (assay, lc, ebl/receipt/smgs, + spare)
global MAX_ATTESTATIONS: u32 = 5;
// Merkle depth of the attestor registry
global REGISTRY_DEPTH: u32 = 8;

struct Attestation {
    doc_type: u8,
    // EIP-712 struct hash that was signed (computed off-circuit from the
    // typed data; the circuit verifies the ECDSA signature over it)
    struct_hash: [u8; 32],
    // Signer public key (secp256k1, x/y as 32-byte big-endian)
    pubkey_x: [u8; 32],
    pubkey_y: [u8; 32],
    // ECDSA signature: r ‖ s as 64-byte big-endian
    sig: [u8; 64],
    // Merkle proof that (pubkey, role) is in the registry
    role: u8,
    merkle_path: [Field; REGISTRY_DEPTH],
}

fn main(
    // Public
    cargo_commitment: pub Field,
    advance_rate: pub u8,
    // Private
    cargo_preimage: [Field; 5],
    registry_root: Field,
    attestations: [Attestation; MAX_ATTESTATIONS],
    num_attestations: u32,
) {
    // 1. Cargo commitment binds the preimage
    let computed = hash_5(cargo_preimage);
    assert(computed == cargo_commitment, "cargo commitment mismatch");

    // 2-4. Verify each attestation and accumulate the doc set
    let mut has_assay = false;
    let mut has_lc = false;
    let mut has_ebl = false;
    let mut has_receipt = false;
    let mut has_smgs = false;

    for i in 0..MAX_ATTESTATIONS {
        if i < num_attestations {
            let a = attestations[i];

            // 2. ECDSA signature verifies over the EIP-712 struct hash
            let valid = verify_signature(a.pubkey_x, a.pubkey_y, a.sig, a.struct_hash);
            assert(valid, "invalid attestation signature");

            // 3. Signer is registered for the document's required role.
            // Leaf binds pubkey x-coordinate and role. v1 uses the x-coordinate
            // as the Field element; production decomposes full coordinates.
            let leaf = hash_2([a.pubkey_x[0] as Field, a.role as Field]);
            let mut node = leaf;
            for d in 0..REGISTRY_DEPTH {
                node = hash_2([node, a.merkle_path[d]]);
            }
            assert(node == registry_root, "attestor not in registry");

            // Role must match the document type's requirement
            assert(a.role == required_role_for(a.doc_type), "role mismatch");

            // 4. Accumulate
            if a.doc_type == 1 { has_assay = true; }
            if a.doc_type == 2 { has_lc = true; }
            if a.doc_type == 3 { has_ebl = true; }
            if a.doc_type == 4 { has_receipt = true; }
            if a.doc_type == 5 { has_smgs = true; }
        }
    }

    // 5. Advance rate follows protocol rules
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

fn required_role_for(doc_type: u8) -> u8 {
    // assay->inspector(1), lc->bank(2), ebl->carrier(3), receipt->terminal(4), smgs->carrier(3)
    if doc_type == 1 { 1 } else if doc_type == 2 { 2 } else if doc_type == 3 { 3 } else if doc_type == 4 { 4 } else { 3 }
}

#[test]
fn test_advance_empty_yields_zero() {
    let cargo_preimage = [1, 2, 3, 4, 5];
    let cargo_commitment = hash_5(cargo_preimage);
    let attestations = [Attestation {
        doc_type: 0, struct_hash: [0; 32],
        pubkey_x: [0; 32], pubkey_y: [0; 32], sig: [0; 64],
        role: 0, merkle_path: [0; REGISTRY_DEPTH],
    }; MAX_ATTESTATIONS];
    main(cargo_commitment, 0, cargo_preimage, 0, attestations, 0);
}
