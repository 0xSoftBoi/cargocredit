// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title LPRegistry
 * @notice Permissioned registry of liquidity providers approved to subscribe to cargo notes.
 * @dev Two tiers: ACCREDITED (individual accredited investors) and INSTITUTION.
 * Off-chain KYC/accreditation verification + waitlist; on-chain registration is the gate.
 */
contract LPRegistry is AccessControl {
    bytes32 public constant APPROVER_ROLE = keccak256("APPROVER_ROLE");

    enum Tier { NONE, ACCREDITED, INSTITUTION }

    struct LP {
        Tier tier;
        string jurisdiction;
        uint64 approvedAt;
        bool active;
    }

    mapping(address => LP) private lps;
    address[] private lpList;

    event LPApproved(address indexed lp, Tier tier, string jurisdiction);
    event LPDeactivated(address indexed lp);

    error NotApprovedLP();
    error AlreadyRegistered();

    constructor() {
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
        if (tier == Tier.NONE) revert("tier required");
        if (lps[lp].approvedAt != 0) revert AlreadyRegistered();
        lps[lp] = LP({ tier: tier, jurisdiction: jurisdiction, approvedAt: uint64(block.timestamp), active: true });
        lpList.push(lp);
        emit LPApproved(lp, tier, jurisdiction);
    }

    function deactivateLP(address lp) external onlyRole(APPROVER_ROLE) {
        lps[lp].active = false;
        emit LPDeactivated(lp);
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
