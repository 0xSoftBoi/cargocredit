// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title IssuerRegistry
 * @notice Permissioned registry of energy companies approved to issue cargo notes.
 * @dev Institutions only. Off-chain KYB + waitlist review; on-chain registration
 * is the gate. Only registered issuers can deploy new cargos via CargoFactory.
 */
contract IssuerRegistry is AccessControl {
    bytes32 public constant APPROVER_ROLE = keccak256("APPROVER_ROLE");

    struct Issuer {
        string name;
        string jurisdiction;
        uint64 approvedAt;
        bool active;
    }

    mapping(address => Issuer) private issuers;
    address[] private issuerList;

    event IssuerApproved(address indexed issuer, string name, string jurisdiction);
    event IssuerDeactivated(address indexed issuer);
    event IssuerReactivated(address indexed issuer);

    error NotRegisteredIssuer();
    error AlreadyRegistered();

    constructor() {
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
