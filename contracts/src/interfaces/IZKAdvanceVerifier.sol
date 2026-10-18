// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IZKAdvanceVerifier
 * @notice Interface for the zero-knowledge advance proof verifier.
 * @dev Implemented by the Honk verifier contract generated from the
 * `advance` Noir circuit (`circuits/advance`). The circuit proves, without
 * revealing cargo details or the attestation set:
 *
 * Private inputs:
 *   - attestor signatures + public keys (secp256k1)
 *   - attestation fields (docType, docHash, role, issuedAt, expiry)
 *   - attestor registry Merkle proofs (directional)
 *
 * Public inputs (68 field elements, in order):
 *   [0..32]  cargo_commitment bytes (keccak commitment, each byte a field)
 *   [32]     registry_root (Poseidon Merkle root of (address, role) leaves)
 *   [33..65] domain_separator bytes (EIP-712 domain, each byte a field)
 *   [65]     now (prover timestamp, unix seconds)
 *   [66]     min_issued_at (minimum issued_at across the attestation set;
 *            0 for the empty set — the contract enforces monotonicity on it)
 *   [67]     advance_rate (0-100)
 *
 * The circuit constrains:
 *   1. Each signature is a valid ECDSA signature over the recomputed EIP-712
 *      digest (not an arbitrary hash) — binds cargo, docType, docHash,
 *      role, issuedAt
 *   2. Each signer is in the registry for the document's required role,
 *      via directional Merkle proof against the PUBLIC root; the leaf
 *      binds the FULL public key: leaf = poseidon(address(pubkey), role)
 *   3. Freshness: issued_at <= now <= expiry for every attestation
 *   4. No attestation counted twice
 *   5. The advance rate follows protocol rules:
 *      assay + LC required; eBL/receipt -> 80; consignment -> 40; else 0
 */
interface IZKAdvanceVerifier {
    /**
     * @param _proof ZK proof bytes (Honk proof)
     * @param _publicInputs 68 field elements in the layout above
     */
    function verify(bytes calldata _proof, bytes32[] calldata _publicInputs)
        external
        view
        returns (bool);
}
