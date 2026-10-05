// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { EIP712 } from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import { ECDSA } from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/**
 * @title IssuerRegistry
 * @notice Permissioned registry of energy companies approved to issue cargo notes.
 * @dev Institutions only. Off-chain KYB + waitlist review; on-chain registration
 * is the gate. Only registered issuers can deploy new cargos via CargoFactory.
 */
contract IssuerRegistry is AccessControl, EIP712 {
    bytes32 public constant APPROVER_ROLE = keccak256("APPROVER_ROLE");

    /// @notice EIP-712 typehash for gasless approvals (nonce'd)
    bytes32 private constant APPROVE_ISSUER_TYPEHASH =
        keccak256("ApproveIssuer(address issuer,string name,string jurisdiction,uint256 nonce,uint256 deadline)");

    struct Issuer {
        string name;
        string jurisdiction;
        uint64 approvedAt;
        bool active;
    }

    mapping(address => Issuer) private issuers;
    address[] private issuerList;
    /// @notice Per-approver nonce for gasless approvals
    mapping(address => uint256) public nonces;

    event IssuerApproved(address indexed issuer, string name, string jurisdiction);
    event IssuerDeactivated(address indexed issuer);
    event IssuerReactivated(address indexed issuer);

    error NotRegisteredIssuer();
    error AlreadyRegistered();
    error NotApprover();
    error BadNonce();
    error Expired();

    constructor() EIP712("CargoCredit", "1") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(APPROVER_ROLE, msg.sender);
    }

    /**
     * @notice Approve an institution as an issuer after off-chain KYB.
     * @param issuer The institution's wallet address
     * @param name Legal entity name
     * @param jurisdiction Country of incorporation
     */
    function approveIssuer(address issuer, string calldata name, string calldata jurisdiction)
        external
        onlyRole(APPROVER_ROLE)
    {
        _approveIssuer(issuer, name, jurisdiction);
    }

    /**
     * @notice Gasless approval: an approver signs off-chain, anyone submits.
     * @dev Nonce'd — a revoked approver's signature cannot be replayed.
     */
    function approveIssuerViaSignature(
        address issuer,
        string calldata name,
        string calldata jurisdiction,
        uint256 nonce,
        uint256 deadline,
        bytes calldata signature
    ) external {
        if (block.timestamp > deadline) revert Expired();
        bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
            APPROVE_ISSUER_TYPEHASH,
            issuer,
            keccak256(bytes(name)),
            keccak256(bytes(jurisdiction)),
            nonce,
            deadline
        )));
        address signer = ECDSA.recover(digest, signature);
        if (!hasRole(APPROVER_ROLE, signer)) revert NotApprover();
        if (nonces[signer] != nonce) revert BadNonce();
        nonces[signer] = nonce + 1;
        _approveIssuer(issuer, name, jurisdiction);
    }

    function _approveIssuer(address issuer, string calldata name, string calldata jurisdiction) internal {
        if (issuers[issuer].approvedAt != 0) revert AlreadyRegistered();
        issuers[issuer] = Issuer({ name: name, jurisdiction: jurisdiction, approvedAt: uint64(block.timestamp), active: true });
        issuerList.push(issuer);
        emit IssuerApproved(issuer, name, jurisdiction);
    }

    function deactivateIssuer(address issuer) external onlyRole(APPROVER_ROLE) {
        issuers[issuer].active = false;
        emit IssuerDeactivated(issuer);
    }

    function reactivateIssuer(address issuer) external onlyRole(APPROVER_ROLE) {
        issuers[issuer].active = true;
        emit IssuerReactivated(issuer);
    }

    /**
     * @notice Reverts unless `issuer` is an active registered issuer.
     */
    function requireIssuer(address issuer) external view {
        if (!isIssuer(issuer)) revert NotRegisteredIssuer();
    }

    function isIssuer(address issuer) public view returns (bool) {
        return issuers[issuer].active && issuers[issuer].approvedAt != 0;
    }

    function getIssuer(address issuer) external view returns (Issuer memory) {
        return issuers[issuer];
    }

    function issuerCount() external view returns (uint256) {
        return issuerList.length;
    }
}
