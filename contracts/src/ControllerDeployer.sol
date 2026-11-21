// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import { AdvanceController } from "./AdvanceController.sol";

/**
 * @title ControllerDeployer
 * @notice Holds AdvanceController's creation code so CargoFactory does not.
 * @dev EIP-170 caps deployed code at 24,576 bytes. With `new AdvanceController` inside it,
 * CargoFactory compiled to about 32.5 KB and could not be deployed to Ethereum mainnet.
 * CargoFactory creates one of these in its constructor; only that factory may call deploy().
 * The new controller's admin and operator roles go to the factory, exactly as when the factory
 * created it directly, and this contract keeps none.
 */
contract ControllerDeployer {
    address public immutable factory;

    error OnlyFactory();

    constructor() {
        factory = msg.sender;
    }

    function deploy(
        address stablecoin,
        address lienRegistry,
        address attestationRegistry,
        address zkVerifier,
        address lpRegistry,
        bytes32 cargo,
        uint256 landedCost,
        uint256 paidOut
    ) external returns (AdvanceController c) {
        if (msg.sender != factory) revert OnlyFactory();
        c = new AdvanceController(
            stablecoin, lienRegistry, attestationRegistry, zkVerifier, lpRegistry, cargo, landedCost, paidOut
        );
        c.grantRole(c.DEFAULT_ADMIN_ROLE(), factory);
        c.grantRole(c.OPERATOR_ROLE(), factory);
        c.renounceRole(c.OPERATOR_ROLE(), address(this));
        c.renounceRole(c.DEFAULT_ADMIN_ROLE(), address(this));
    }
}
