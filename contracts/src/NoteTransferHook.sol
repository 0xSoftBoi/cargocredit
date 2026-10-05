// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { LPRegistry } from "./LPRegistry.sol";
import { INoteTransferHook } from "./interfaces/INoteTransferHook.sol";

/**
 * @title NoteTransferHook
 * @notice Centrifuge-style pluggable transfer restriction hook for CargoNotes.
 * @dev The note token calls `onTransfer` on every `_update`. The hook enforces
 * the token's restriction profile against the LPRegistry, plus a per-token
 * freeze list. Tokens stay dumb; permissioning lives here and can be swapped
 * per cargo without touching the note contract.
 */
contract NoteTransferHook is AccessControl, INoteTransferHook {
    bytes32 public constant MANAGER_ROLE = keccak256("MANAGER_ROLE");

    LPRegistry public immutable lpRegistry;

    /// @notice Restriction profiles (cf. Centrifuge's four hook contracts)
    enum Mode {
        FULLY_RESTRICTED,        // every holder must be an approved LP
        FREE_TRANSFER_WITH_FREEZE // transfers open; manager can freeze wallets
    }

    mapping(address => Mode) public modeOf; // token => mode
    mapping(address => mapping(address => bool)) public frozen; // token => wallet => frozen

    event ModeSet(address indexed token, Mode mode);
    event Frozen(address indexed token, address indexed wallet);
    event Unfrozen(address indexed token, address indexed wallet);

    error TransferBlocked();

    constructor(address lpRegistry_) {
        lpRegistry = LPRegistry(lpRegistry_);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MANAGER_ROLE, msg.sender);
    }

    function setMode(address token, Mode mode) external onlyRole(MANAGER_ROLE) {
        modeOf[token] = mode;
        emit ModeSet(token, mode);
    }

    function freeze(address token, address wallet) external onlyRole(MANAGER_ROLE) {
        frozen[token][wallet] = true;
        emit Frozen(token, wallet);
    }

    function unfreeze(address token, address wallet) external onlyRole(MANAGER_ROLE) {
        frozen[token][wallet] = false;
        emit Unfrozen(token, wallet);
    }

    /**
     * @notice Called by the note token on every transfer, mint and burn.
     * @dev View-only: safe for any caller. Mint (from == 0) and burn (to == 0)
     * skip the LP check on the zero side; freeze applies to both sides always.
     */
    function onTransfer(address token, address from, address to, uint256 /* amount */)
        external
        view
        override
    {
        if (frozen[token][from] || frozen[token][to]) revert TransferBlocked();
        if (modeOf[token] == Mode.FULLY_RESTRICTED) {
            if (from != address(0) && !lpRegistry.isLP(from)) revert TransferBlocked();
            if (to != address(0) && !lpRegistry.isLP(to)) revert TransferBlocked();
        }
    }
}
