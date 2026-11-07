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

    /// @notice Per-tranche investor-eligibility profiles for the 506(c)/Reg S
    /// dual-tranche design. Each note token (senior/junior) carries its own
    /// profile, set by the issuer at cargo creation; the hook enforces it on
    /// top of the mode check for both transfer sides (mint/burn skip the zero
    /// side as before).
    enum TrancheProfile {
        DEFAULT,         // 0: any active approved LP (current behavior; backward compatible)
        NON_US_ONLY,     // Reg S: approved LP flagged as a non-US person (see LPRegistry.setUSPerson)
        ACCREDITED_ONLY, // 506(c) individuals: LPRegistry tier == ACCREDITED
        INSTITUTION_ONLY // LPRegistry tier == INSTITUTION
    }

    mapping(address => Mode) public modeOf; // token => mode
    mapping(address => TrancheProfile) public profileOf; // token => tranche profile
    mapping(address => mapping(address => bool)) public frozen; // token => wallet => frozen

    event ModeSet(address indexed token, Mode mode);
    event TrancheProfileSet(address indexed token, TrancheProfile profile);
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

    /**
     * @notice Set a note token's tranche eligibility profile. Manager (issuer) only.
     * @dev The factory sets both notes' profiles at cargo creation; this lets
     * the issuer adjust them later (e.g. tightening a tranche ahead of a
     * re-offer). WARNING: `claim()` burns notes through this same hook, so
     * tightening a profile can block claim burns for holders who no longer
     * pass it (same mechanics as the deactivated-LP lock documented in the
     * README). Leave affected holders an exit path before tightening.
     */
    function setTrancheProfile(address token, TrancheProfile profile) external onlyRole(MANAGER_ROLE) {
        profileOf[token] = profile;
        emit TrancheProfileSet(token, profile);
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
     * skip the eligibility check on the zero side; freeze applies to both
     * sides always. In FULLY_RESTRICTED mode each non-zero side must be an
     * active approved LP *and* satisfy the token's tranche profile
     * (DEFAULT == the pre-profile behavior).
     */
    function onTransfer(address token, address from, address to, uint256 /* amount */)
        external
        view
        override
    {
        if (frozen[token][from] || frozen[token][to]) revert TransferBlocked();
        if (modeOf[token] == Mode.FULLY_RESTRICTED) {
            TrancheProfile profile = profileOf[token];
            if (from != address(0) && !_passesProfile(profile, from)) revert TransferBlocked();
            if (to != address(0) && !_passesProfile(profile, to)) revert TransferBlocked();
        }
    }

    /**
     * @dev Holder eligibility for a tranche profile. Fail-closed: unknown
     * future enum values reject.
     */
    function _passesProfile(TrancheProfile profile, address holder) internal view returns (bool) {
        if (!lpRegistry.isLP(holder)) return false;
        if (profile == TrancheProfile.DEFAULT) return true;
        LPRegistry.LP memory lp = lpRegistry.getLP(holder);
        if (profile == TrancheProfile.NON_US_ONLY) return !lp.usPerson;
        if (profile == TrancheProfile.ACCREDITED_ONLY) return lp.tier == LPRegistry.Tier.ACCREDITED;
        if (profile == TrancheProfile.INSTITUTION_ONLY) return lp.tier == LPRegistry.Tier.INSTITUTION;
        return false;
    }
}
