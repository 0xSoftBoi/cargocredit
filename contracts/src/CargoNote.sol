// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { INoteTransferHook } from "./interfaces/INoteTransferHook.sol";

/**
 * @title CargoNote
 * @notice USDT-denominated trade finance note (ERC-20).
 * @dev One token per tranche per issuance. The AdvanceController is the
 * MINTER — it mints on subscription (USDT in) and burns on redemption
 * (USDT out via the waterfall). 6 decimals to match USDT.
 *
 * Senior and junior are separate deployments of this contract.
 */
contract CargoNote is ERC20, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    /// @notice USDT paid per note at redemption (set at issuance)
    uint256 public immutable faceValue;
    /// @notice Legal final maturity timestamp
    uint64 public immutable legalFinal;
    /// @notice Cargo commitment this note is secured against
    bytes32 public immutable cargo;
    /// @notice Pluggable transfer restriction hook (zero address = unrestricted)
    INoteTransferHook public hook;

    error PastLegalFinal();

    constructor(
        string memory name_,
        string memory symbol_,
        bytes32 cargo_,
        uint256 faceValue_,
        uint64 legalFinal_
    ) ERC20(name_, symbol_) {
        cargo = cargo_;
        faceValue = faceValue_;
        legalFinal = legalFinal_;
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /**
     * @notice Mint notes to a subscriber. Only the AdvanceController (minter).
     */
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        _mint(to, amount);
    }

    /**
     * @notice Burn notes on redemption. Only the AdvanceController (minter).
     */
    function burn(address from, uint256 amount) external onlyRole(MINTER_ROLE) {
        _burn(from, amount);
    }

    /**
     * @notice Set the transfer restriction hook. Admin only.
     */
    function setHook(address hook_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        hook = INoteTransferHook(hook_);
    }

    function _update(address from, address to, uint256 value) internal override {
        if (address(hook) != address(0)) {
            hook.onTransfer(address(this), from, to, value);
        }
        super._update(from, to, value);
    }

    function decimals() public pure override returns (uint8) {
        return 6; // match USDT
    }
}
