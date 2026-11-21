// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title LienRegistry
 * @notice Blind one-cargo-one-lien registry for Ethereum mainnet.
 * @dev The Hin Leong test: commitment = keccak256(docNo ‖ ids ‖ loadDate ‖ salt).
 * The registrar sees commitments only — never a cargo description, never the loan.
 * A second live lien on the same commitment reverts with nothing but
 * `AlreadyPledged`, leaking nothing about the first lien.
 *
 * Who may take a lien. A commitment is public as soon as `CargoFactory.createCargo`
 * emits it (and sits in the mempool before that), so an open `requestLien` lets anyone
 * take the lien first and block the cargo from being financed. Two kinds of requester
 * are accepted instead:
 *   - Factory-registered controllers. An admin grants FACTORY_ROLE to each CargoFactory;
 *     the factory calls `registerController(controller, cargo)` for every controller it
 *     creates. A registered controller may take a lien on its own commitment only, and
 *     only while its factory still holds FACTORY_ROLE (revoking a factory stops all of
 *     its controllers from taking new liens; liens already live are left alone).
 *   - Approved lenders (LENDER_ROLE). The registry is a shared one-cargo-one-lien book:
 *     a bank or other lender outside the marketplace can record its own lien on any
 *     commitment, so the marketplace cannot finance a cargo already pledged elsewhere
 *     (and vice versa). That is an explicit, admin-managed list, not open access.
 * `releaseLien` stays holder-only. No role can remove or overwrite another holder's
 * live lien: the admin can stop a requester taking new liens, never strip a live one
 * (stripping a drawn controller's lien would let the cargo be financed twice).
 */
contract LienRegistry is AccessControl {
    /// @notice May register the controllers it creates (granted to each CargoFactory).
    bytes32 public constant FACTORY_ROLE = keccak256("FACTORY_ROLE");
    /// @notice May take a lien on any commitment (approved lenders outside the marketplace).
    bytes32 public constant LENDER_ROLE = keccak256("LENDER_ROLE");

    struct Lien {
        address holder;
        uint64 until;
    }

    /// @notice commitment => live lien
    mapping(bytes32 => Lien) private liens;
    /// @notice controller => the commitment it was created for (zero: not registered)
    mapping(address => bytes32) public controllerCargo;
    /// @notice controller => the factory that registered it
    mapping(address => address) public controllerFactory;

    event LienRequested(bytes32 indexed commitment, address indexed holder, uint64 until);
    event LienReleased(bytes32 indexed commitment);
    event ControllerRegistered(address indexed controller, bytes32 indexed commitment, address indexed factory);

    error AlreadyPledged();
    error NotHolder();
    error NoLien();
    error NotAuthorizedRequester();
    error ControllerAlreadyRegistered();
    error ZeroAddress();
    error ZeroCommitment();

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /**
     * @notice Register a controller a factory has just created, binding it to its cargo.
     * @dev FACTORY_ROLE only. Once per controller: a binding cannot be moved to another
     * commitment, by this factory or any other.
     */
    function registerController(address controller, bytes32 commitment) external onlyRole(FACTORY_ROLE) {
        if (controller == address(0)) revert ZeroAddress();
        if (commitment == bytes32(0)) revert ZeroCommitment();
        if (controllerFactory[controller] != address(0)) revert ControllerAlreadyRegistered();
        controllerCargo[controller] = commitment;
        controllerFactory[controller] = msg.sender;
        emit ControllerRegistered(controller, commitment, msg.sender);
    }

    /**
     * @notice Whether `requester` may take a lien on `commitment` right now.
     * True for an approved lender, or for a controller registered for exactly this
     * commitment by a factory that still holds FACTORY_ROLE.
     */
    function canRequestLien(address requester, bytes32 commitment) public view returns (bool) {
        if (hasRole(LENDER_ROLE, requester)) return true;
        address factory = controllerFactory[requester];
        return factory != address(0)
            && controllerCargo[requester] == commitment
            && hasRole(FACTORY_ROLE, factory);
    }

    /**
     * @notice Request a lien on a cargo commitment. Approved requesters only (see above).
     * @param commitment keccak256(docNo ‖ ids ‖ loadDate ‖ salt)
     * @param until Unix timestamp when the lien expires
     */
    function requestLien(bytes32 commitment, uint64 until) external returns (bool) {
        if (!canRequestLien(msg.sender, commitment)) revert NotAuthorizedRequester();
        Lien storage existing = liens[commitment];
        if (existing.holder != address(0) && existing.until > block.timestamp) {
            revert AlreadyPledged();
        }
        liens[commitment] = Lien({ holder: msg.sender, until: until });
        emit LienRequested(commitment, msg.sender, until);
        return true;
    }

    /**
     * @notice Release a lien. Only the holder can release.
     */
    function releaseLien(bytes32 commitment) external {
        Lien storage lien = liens[commitment];
        if (lien.holder == address(0)) revert NoLien();
        if (lien.holder != msg.sender) revert NotHolder();
        delete liens[commitment];
        emit LienReleased(commitment);
    }

    /**
     * @notice Check if a commitment has a live lien. Returns holder or zero.
     * @dev Deliberately minimal: reveals nothing beyond liveness.
     */
    function lienHolder(bytes32 commitment) external view returns (address) {
        Lien storage lien = liens[commitment];
        if (lien.holder == address(0) || lien.until <= block.timestamp) return address(0);
        return lien.holder;
    }
}
