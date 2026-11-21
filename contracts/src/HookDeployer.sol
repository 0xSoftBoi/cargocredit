// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import { NoteTransferHook } from "./NoteTransferHook.sol";

/**
 * @title HookDeployer
 * @notice Holds NoteTransferHook's creation code so CargoFactory does not (see ControllerDeployer).
 * Only the factory that created it may call deploy(). The hook's admin and manager roles go to
 * the factory, as before, and this contract keeps none.
 */
contract HookDeployer {
    address public immutable factory;

    error OnlyFactory();

    constructor() {
        factory = msg.sender;
    }

    function deploy(address lpRegistry) external returns (NoteTransferHook hook) {
        if (msg.sender != factory) revert OnlyFactory();
        hook = new NoteTransferHook(lpRegistry);
        hook.grantRole(hook.DEFAULT_ADMIN_ROLE(), factory);
        hook.grantRole(hook.MANAGER_ROLE(), factory);
        hook.renounceRole(hook.MANAGER_ROLE(), address(this));
        hook.renounceRole(hook.DEFAULT_ADMIN_ROLE(), address(this));
    }
}
