// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { EIP712 } from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import { ECDSA } from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/**
 * @title LPRegistry
 * @notice Permissioned registry of liquidity providers approved to subscribe to cargo notes.
 * @dev Two tiers: ACCREDITED (individual accredited investors) and INSTITUTION.
 * Off-chain KYC/accreditation verification + waitlist; on-chain registration is the gate.
 */
contract LPRegistry is AccessControl, EIP712 {
    bytes32 public constant APPROVER_ROLE = keccak256("APPROVER_ROLE");

    /// @notice EIP-712 typehash for gasless approvals (nonce'd — cf. Goldfinch UID,
    /// fixes the replay-after-revocation caveat in Ondo's KYCRegistry pattern)
    bytes32 private constant APPROVE_LP_TYPEHASH =
        keccak256("ApproveLP(address lp,uint8 tier,string jurisdiction,uint256 nonce,uint256 deadline)");

    enum Tier { NONE, ACCREDITED, INSTITUTION }

    struct LP {
        Tier tier;
        string jurisdiction;
        uint64 approvedAt;
        bool active;
        /// @notice True if the LP is a US person (Reg S tranche enforcement).
        /// Appended after deployment (not part of approveLP) for backward
        /// compatibility; the approver sets it from the verified application
        /// record during onboarding. Defaults to false.
        bool usPerson;
    }

    mapping(address => LP) private lps;
    address[] private lpList;
    /// @notice Per-approver nonce for gasless approvals
    mapping(address => uint256) public nonces;

    event LPApproved(address indexed lp, Tier tier, string jurisdiction);
    event LPDeactivated(address indexed lp);
    event LPReactivated(address indexed lp);
    event USPersonFlagSet(address indexed lp, bool isUSPerson);

    error NotApprovedLP();
    error AlreadyRegistered();
    error NotApprover();
    error BadNonce();
    error Expired();

    constructor() EIP712("CargoCredit", "1") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(APPROVER_ROLE, msg.sender);
    }

    /**
     * @notice Approve an LP after off-chain KYC/accreditation check.
     * @param lp The LP's wallet address
     * @param tier ACCREDITED (individual) or INSTITUTION
     * @param jurisdiction Country of residence/incorporation
     */
    function approveLP(address lp, Tier tier, string calldata jurisdiction)
        external
        onlyRole(APPROVER_ROLE)
    {
        _approveLP(lp, tier, jurisdiction);
    }

    /**
     * @notice Gasless approval: an approver signs off-chain, anyone submits.
     * @dev Nonce is passed explicitly and checked (Goldfinch UID pattern) —
     * a revoked approver's signature cannot be replayed after revocation.
     */
    function approveLPViaSignature(
        address lp,
        Tier tier,
        string calldata jurisdiction,
        uint256 nonce,
        uint256 deadline,
        bytes calldata signature
    ) external {
        if (block.timestamp > deadline) revert Expired();
        bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
            APPROVE_LP_TYPEHASH,
            lp,
            uint8(tier),
            keccak256(bytes(jurisdiction)),
            nonce,
            deadline
        )));
        address signer = ECDSA.recover(digest, signature);
        if (!hasRole(APPROVER_ROLE, signer)) revert NotApprover();
        if (nonces[signer] != nonce) revert BadNonce();
        nonces[signer] = nonce + 1;
        _approveLP(lp, tier, jurisdiction);
    }

    function _approveLP(address lp, Tier tier, string calldata jurisdiction) internal {
        if (tier == Tier.NONE) revert("tier required");
        if (lps[lp].approvedAt != 0) revert AlreadyRegistered();
        lps[lp] = LP({ tier: tier, jurisdiction: jurisdiction, approvedAt: uint64(block.timestamp), active: true, usPerson: false });
        lpList.push(lp);
        emit LPApproved(lp, tier, jurisdiction);
    }

    function deactivateLP(address lp) external onlyRole(APPROVER_ROLE) {
        lps[lp].active = false;
        emit LPDeactivated(lp);
    }

    /**
     * @notice Reactivate a previously deactivated LP (mirror of
     * IssuerRegistry.reactivateIssuer). A deactivated LP's notes cannot move
     * through the transfer hook — including claim() burns — so deactivation
     * without a reactivation path would brick funds permanently.
     */
    function reactivateLP(address lp) external onlyRole(APPROVER_ROLE) {
        lps[lp].active = true;
        emit LPReactivated(lp);
    }

    /**
     * @notice Flag an LP as a US person (or clear the flag).
     * @dev Drives the Reg S (`NON_US_ONLY`) tranche profile in
     * NoteTransferHook. Called by the approver during onboarding from the
     * verified application record (cf. the waitlist `us_person` field).
     * Existing approvals keep `usPerson == false`; issuers using a
     * `NON_US_ONLY` tranche must ensure their LPs are flagged accurately —
     * the approver role is the trust anchor, as with tier assignment.
     */
    function setUSPerson(address lp, bool isUSPerson) external onlyRole(APPROVER_ROLE) {
        require(lps[lp].approvedAt != 0, "not registered");
        lps[lp].usPerson = isUSPerson;
        emit USPersonFlagSet(lp, isUSPerson);
    }

    /**
     * @notice Reverts unless `lp` is an active approved LP.
     */
    function requireLP(address lp) external view {
        if (!isLP(lp)) revert NotApprovedLP();
    }

    function isLP(address lp) public view returns (bool) {
        return lps[lp].active && lps[lp].approvedAt != 0;
    }

    function getLP(address lp) external view returns (LP memory) {
        return lps[lp];
    }

    function lpCount() external view returns (uint256) {
        return lpList.length;
    }
}
