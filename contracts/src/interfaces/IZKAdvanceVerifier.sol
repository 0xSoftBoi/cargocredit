// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IZKAdvanceVerifier
 * @notice Interface for the zero-knowledge advance proof verifier.
 * @dev Implemented by a Noir/Honk verifier contract generated from the
 * `advance` circuit. The circuit proves, without revealing cargo details:
 *
 * Private inputs:
 *   - cargo details (trader, commodity, quantity, route, salt)
 *   - document texts and their hashes
 *   - attestor signatures + public keys
 *   - attestor role registry merkle proofs
 *
 * Public inputs:
 *   - cargo commitment (bytes32)
 *   - advance rate (0-100)
 *
 * The circuit constrains:
 *   1. Each signature is a valid ECDSA signature over the EIP-712
 *      Attestation struct for the claimed cargo/docType/docHash/role
 *   2. Each signer is in the role registry (merkle proof) for the
 *      document's required role
 *   3. The advance rate is correctly computed from the attested doc set:
 *      assay + LC required; eBL/receipt -> 80; consignment -> 40; else 0
 *   4. The cargo commitment matches keccak256 of the private cargo details
 */
interface IZKAdvanceVerifier {
    /**
     * @param proof ZK proof bytes (Honk proof)
     * @param publicInputs [cargoCommitment, advanceRate]
     */
    function verifyProof(bytes calldata proof, bytes32[] calldata publicInputs)
        external
        view
        returns (bool);
}
