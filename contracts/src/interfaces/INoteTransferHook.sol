// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title INoteTransferHook
 * @notice Interface for pluggable transfer restriction hooks (Centrifuge-style).
 */
interface INoteTransferHook {
    function onTransfer(address token, address from, address to, uint256 amount) external view;
}
