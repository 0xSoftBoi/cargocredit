// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { LienRegistry } from "./LienRegistry.sol";
import { AttestationRegistry } from "./AttestationRegistry.sol";
import { AdvanceController } from "./AdvanceController.sol";
import { IssuerRegistry } from "./IssuerRegistry.sol";
import { LPRegistry } from "./LPRegistry.sol";

/**
 * @title CargoFactory
 * @notice Deploys new cargo deals for registered issuers. The marketplace entry point.
 * @dev Each cargo gets its own AdvanceController + senior/junior CargoNotes.
 * The factory tracks all cargos for the open marketplace view.
 */
contract CargoFactory is AccessControl {
    IERC20Like public immutable usdt;
    LienRegistry public immutable lienRegistry;
    AttestationRegistry public immutable attestationRegistry;
    IssuerRegistry public immutable issuerRegistry;
    LPRegistry public immutable lpRegistry;

    struct CargoDeal {
        address controller;
        address issuer;
        bytes32 cargo;
        uint64 createdAt;
    }

    CargoDeal[] public deals;
    mapping(bytes32 => address) public controllerForCargo;

    event CargoCreated(
        bytes32 indexed cargo,
        address indexed issuer,
        address controller,
        address seniorNote,
        address juniorNote
    );

    error CargoExists();

    constructor(
        address usdt_,
        address lienRegistry_,
        address attestationRegistry_,
        address issuerRegistry_,
        address lpRegistry_
    ) {
        usdt = IERC20Like(usdt_);
        lienRegistry = LienRegistry(lienRegistry_);
        attestationRegistry = AttestationRegistry(attestationRegistry_);
        issuerRegistry = IssuerRegistry(issuerRegistry_);
        lpRegistry = LPRegistry(lpRegistry_);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /**
     * @notice Create a new cargo deal. Only registered issuers.
     * @param cargo Cargo commitment (bytes32)
     * @param landedCost Landed cost in USDT (6 decimals)
     * @param paidOut What the trader has paid, in USDT
     * @param seniorName/Senior symbol, junior name/symbol, face value, legal final
     */
    function createCargo(
        bytes32 cargo,
        uint256 landedCost,
        uint256 paidOut,
        string calldata seniorName, string calldata seniorSymbol,
        string calldata juniorName, string calldata juniorSymbol,
        uint256 faceValue,
        uint64 legalFinal
    ) external returns (address controller) {
        issuerRegistry.requireIssuer(msg.sender);
        if (controllerForCargo[cargo] != address(0)) revert CargoExists();

        AdvanceController c = new AdvanceController(
            address(usdt),
            address(lienRegistry),
            address(attestationRegistry),
            cargo,
            landedCost,
            paidOut
        );
        c.deployNotes(seniorName, seniorSymbol, juniorName, juniorSymbol, faceValue, legalFinal);

        // Wire the LP registry into the controller for subscription gating
        c.setLPRegistry(address(lpRegistry));

        // Transfer admin to the issuer so they operate their own deal
        c.grantRole(c.OPERATOR_ROLE(), msg.sender);

        controller = address(c);
        controllerForCargo[cargo] = controller;
        deals.push(CargoDeal({
            controller: controller,
            issuer: msg.sender,
            cargo: cargo,
            createdAt: uint64(block.timestamp)
        }));

        emit CargoCreated(cargo, msg.sender, controller, address(c.seniorNote()), address(c.juniorNote()));
    }

    function dealCount() external view returns (uint256) {
        return deals.length;
    }

    /**
     * @notice Paginated marketplace view of all cargo deals.
     */
    function listDeals(uint256 offset, uint256 limit) external view returns (CargoDeal[] memory) {
        uint256 total = deals.length;
        if (offset >= total) return new CargoDeal[](0);
        uint256 end = offset + limit > total ? total : offset + limit;
        CargoDeal[] memory out = new CargoDeal[](end - offset);
        for (uint256 i = offset; i < end; i++) out[i - offset] = deals[i];
        return out;
    }
}

// Minimal IERC20 interface for the factory (avoids OZ import weight here)
interface IERC20Like {
    function totalSupply() external view returns (uint256);
}
