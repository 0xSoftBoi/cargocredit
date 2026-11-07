// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Script, console } from "forge-std/Script.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { CargoFactory } from "../src/CargoFactory.sol";

/**
 * @notice Deploy the CargoCredit marketplace stack.
 *
 * Usage (Ethereum mainnet):
 *   USDT=0xdAC17F958D2e523a2206206994597C13D831ec7 \
 *     forge script script/Deploy.s.sol --rpc-url $RPC_URL \
 *     --private-key $PRIVATE_KEY --broadcast --verify
 *
 * Deploys, in dependency order:
 *   LienRegistry → AttestationRegistry → IssuerRegistry → LPRegistry → CargoFactory
 *
 * The deployer receives DEFAULT_ADMIN_ROLE on every registry plus the
 * registrar/approver roles. After deployment, transfer those roles to the
 * ops multisig and revoke them from the deployer key (see contracts/README).
 *
 * The ZK verifier (contracts/verifier/, a separate Foundry project because the
 * generated Honk verifier requires via_ir=false) is deployed separately and
 * wired per cargo via AdvanceController.setZKVerifier — ZK mode is optional.
 */
contract Deploy is Script {
    /// @notice USDT on Ethereum mainnet
    address constant MAINNET_USDT = 0xdAC17F958D2ee523a2206206994597C13D831ec7;

    function run() external {
        address usdt = vm.envOr("USDT", MAINNET_USDT);

        vm.startBroadcast();

        LienRegistry lienRegistry = new LienRegistry();
        AttestationRegistry attestationRegistry = new AttestationRegistry();
        IssuerRegistry issuerRegistry = new IssuerRegistry();
        LPRegistry lpRegistry = new LPRegistry();
        CargoFactory factory = new CargoFactory(
            usdt,
            address(lienRegistry),
            address(attestationRegistry),
            address(issuerRegistry),
            address(lpRegistry)
        );

        vm.stopBroadcast();

        console.log("USDT:               ", usdt);
        console.log("LienRegistry:       ", address(lienRegistry));
        console.log("AttestationRegistry:", address(attestationRegistry));
        console.log("IssuerRegistry:     ", address(issuerRegistry));
        console.log("LPRegistry:         ", address(lpRegistry));
        console.log("CargoFactory:       ", address(factory));
    }
}
