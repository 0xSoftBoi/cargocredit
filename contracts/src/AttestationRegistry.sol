// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { EIP712 } from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import { ECDSA } from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title AttestationRegistry
 * @notice On-chain EIP-712 attestation verification for CargoCredit.
 * @dev Attestations are signed over keccak256(document) by registered attestors.
 * The trader is never an attestor. Domain: CargoCredit / 1.
 *
 * Attestation type:
 *   Attestation(bytes32 cargo, string docType, bytes32 docHash, string role, uint64 issuedAt)
 */
contract AttestationRegistry is EIP712, AccessControl {
    bytes32 public constant REGISTRAR_ROLE = keccak256("REGISTRAR_ROLE");

    bytes32 private constant ATTESTATION_TYPEHASH = keccak256(
        "Attestation(bytes32 cargo,string docType,bytes32 docHash,string role,uint64 issuedAt)"
    );

    /// @notice attestor address => role (e.g. "inspector", "terminal", "carrier", "bank")
    mapping(address => string) public attestorRoles;

    /// @notice cargo commitment => docType => attestation hash (exists = verified)
    mapping(bytes32 => mapping(string => bytes32)) public attestations;

    /// @notice cargo commitment => list of attested docTypes
    mapping(bytes32 => string[]) private cargoDocs;

    event AttestorRegistered(address indexed attestor, string role);
    event AttestorRemoved(address indexed attestor);
    event Attested(bytes32 indexed cargo, string docType, bytes32 docHash, string role, address indexed signer);

    error NotRegisteredAttestor();
    error RoleMismatch(string registered, string required);
    error InvalidSignature();

    constructor() EIP712("CargoCredit", "1") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(REGISTRAR_ROLE, msg.sender);
    }

    /**
     * @notice Register an attestor for a role. Only the registrar.
     */
    function registerAttestor(address attestor, string calldata role) external onlyRole(REGISTRAR_ROLE) {
        attestorRoles[attestor] = role;
        emit AttestorRegistered(attestor, role);
    }

    function removeAttestor(address attestor) external onlyRole(REGISTRAR_ROLE) {
        delete attestorRoles[attestor];
        emit AttestorRemoved(attestor);
    }

    /**
     * @notice Submit an attestation. Verifies the EIP-712 signature and role.
     * @param cargo Cargo commitment (bytes32)
     * @param docType Document type key (e.g. "assay", "ebl", "smgs", "lc")
     * @param docHash keccak256(document text)
     * @param role Attestor role claimed
     * @param issuedAt Unix timestamp of signing
     * @param signature EIP-712 signature
     */
    function attest(
        bytes32 cargo,
        string calldata docType,
        bytes32 docHash,
        string calldata role,
        uint64 issuedAt,
        bytes calldata signature
    ) external returns (bool) {
        address signer = _recoverSigner(cargo, docType, docHash, role, issuedAt, signature);
        if (signer == address(0)) revert InvalidSignature();

        string memory registered = attestorRoles[signer];
        if (bytes(registered).length == 0) revert NotRegisteredAttestor();

        // Role must match the document's required role (prevents self-attestation
        // by e.g. a carrier signing the assay)
        string memory required = _requiredRole(docType);
        if (keccak256(bytes(registered)) != keccak256(bytes(required))) {
            revert RoleMismatch(registered, required);
        }
        // Claimed role must match registered role
        if (keccak256(bytes(role)) != keccak256(bytes(registered))) {
            revert RoleMismatch(registered, role);
        }

        bytes32 attHash = keccak256(abi.encode(cargo, docType, docHash, role, issuedAt, signer));
        if (attestations[cargo][docType] == bytes32(0)) {
            cargoDocs[cargo].push(docType);
        }
        attestations[cargo][docType] = attHash;

        emit Attested(cargo, docType, docHash, role, signer);
        return true;
    }

    function _recoverSigner(
        bytes32 cargo,
        string calldata docType,
        bytes32 docHash,
        string calldata role,
        uint64 issuedAt,
        bytes calldata signature
    ) internal view returns (address) {
        bytes32 structHash = keccak256(
            abi.encode(
                ATTESTATION_TYPEHASH,
                cargo,
                keccak256(bytes(docType)),
                docHash,
                keccak256(bytes(role)),
                issuedAt
            )
        );
        return ECDSA.recover(_hashTypedDataV4(structHash), signature);
    }

    /**
     * @notice Check if a cargo has a verified attestation for a docType.
     */
    function hasAttestation(bytes32 cargo, string calldata docType) external view returns (bool) {
        return attestations[cargo][docType] != bytes32(0);
    }

    /**
     * @notice List attested docTypes for a cargo.
     */
    function attestedDocs(bytes32 cargo) external view returns (string[] memory) {
        return cargoDocs[cargo];
    }

    /**
     * @notice Document type => required attestor role.
     */
    function _requiredRole(string calldata docType) internal pure returns (string memory) {
        bytes32 h = keccak256(bytes(docType));
        if (h == keccak256("assay")) return "inspector";
        if (h == keccak256("ebl")) return "carrier";
        if (h == keccak256("receipt")) return "terminal";
        if (h == keccak256("smgs")) return "carrier";
        if (h == keccak256("lc")) return "bank";
        revert("unknown docType");
    }

    /**
     * @notice Expose the EIP-712 domain separator for off-chain signing.
     */
    function domainSeparator() external view returns (bytes32) {
        return _domainSeparatorV4();
    }
}
