// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Script, console } from "forge-std/Script.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { CargoFactory } from "../src/CargoFactory.sol";
import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @notice Deploy the CargoCredit marketplace stack, for USDT or USDC.
 *
 * Usage (Ethereum mainnet, USDT — the default):
 *   forge script script/Deploy.s.sol --rpc-url $RPC_URL \
 *     --private-key $PRIVATE_KEY --broadcast --verify
 *
 * A USDC market alongside it, sharing the same registries (so issuers, LPs, attestors and
 * liens are approved once and apply to both markets):
 *   STABLECOIN=0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 \
 *   LIEN_REGISTRY=0x… ATTESTATION_REGISTRY=0x… ISSUER_REGISTRY=0x… LP_REGISTRY=0x… \
 *     forge script script/Deploy.s.sol --rpc-url $RPC_URL \
 *     --private-key $PRIVATE_KEY --broadcast --verify
 *
 * STABLECOIN picks the token (USDT=… is still read, for existing scripts). Any registry
 * address given is reused; any left out is deployed fresh. The contracts are token-agnostic:
 * every transfer goes through SafeERC20, both coins use 6 decimals, and
 * test/Stablecoins.t.sol runs the full cargo lifecycle against USDT's no-return-value
 * behaviour and USDC's blocklist.
 *
 * Deploys, in dependency order (skipping any reused):
 *   LienRegistry → AttestationRegistry → IssuerRegistry → LPRegistry → CargoFactory
 *
 * LienRegistry only accepts liens from factory-registered controllers and approved
 * lenders, so every CargoFactory needs LienRegistry.FACTORY_ROLE before it can create a
 * cargo. When this script deploys the LienRegistry (or the deployer still administers a
 * reused one) it grants the role to the new factory itself; otherwise it prints the call
 * the registry admin (the ops multisig) must make.
 *
 * Role handoff. The deployer receives DEFAULT_ADMIN_ROLE on every contract it deploys
 * plus the registrar/approver roles. Set OPS_MULTISIG=0x… and the script, after wiring
 * the factory, grants each freshly deployed registry's admin and operational roles
 * (REGISTRAR_ROLE, APPROVER_ROLE) and the factory's admin role to the multisig, then
 * renounces them all from the deployer key. Without OPS_MULTISIG the deployer keeps them
 * and must hand them over by hand (see contracts/README). Reused registries are not
 * touched. The multisig then manages LienRegistry.FACTORY_ROLE (one per market) and
 * LienRegistry.LENDER_ROLE (approved lenders outside the marketplace).
 *
 * The ZK verifier (contracts/verifier/, a separate Foundry project because the
 * generated Honk verifier requires via_ir=false) is deployed separately and
 * wired per cargo via AdvanceController.setZKVerifier — ZK mode is optional.
 */
contract Deploy is Script {
    /// @notice USDT on Ethereum mainnet
    address constant MAINNET_USDT = 0xdAC17F958D2ee523a2206206994597C13D831ec7;
    /// @notice USDC on Ethereum mainnet
    address constant MAINNET_USDC = 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48;

    function run() external returns (CargoFactory factory) {
        address stablecoin = vm.envOr("STABLECOIN", vm.envOr("USDT", MAINNET_USDT));
        address lienAddr = vm.envOr("LIEN_REGISTRY", address(0));
        address attestAddr = vm.envOr("ATTESTATION_REGISTRY", address(0));
        address issuerAddr = vm.envOr("ISSUER_REGISTRY", address(0));
        address lpAddr = vm.envOr("LP_REGISTRY", address(0));
        address multisig = vm.envOr("OPS_MULTISIG", address(0));

        bool freshLien = lienAddr == address(0);
        bool freshAttest = attestAddr == address(0);
        bool freshIssuer = issuerAddr == address(0);
        bool freshLp = lpAddr == address(0);

        vm.startBroadcast();
        (, address deployer,) = vm.readCallers();

        if (freshLien) lienAddr = address(new LienRegistry());
        if (freshAttest) attestAddr = address(new AttestationRegistry());
        if (freshIssuer) issuerAddr = address(new IssuerRegistry());
        if (freshLp) lpAddr = address(new LPRegistry());
        factory = new CargoFactory(stablecoin, lienAddr, attestAddr, issuerAddr, lpAddr);

        // Let the factory register the controllers it creates in the lien book.
        LienRegistry lien = LienRegistry(lienAddr);
        bool factoryWired = lien.hasRole(lien.DEFAULT_ADMIN_ROLE(), deployer);
        if (factoryWired) lien.grantRole(lien.FACTORY_ROLE(), address(factory));

        if (multisig != address(0)) {
            if (freshLien) _handOver(address(lien), bytes32(0), deployer, multisig);
            if (freshAttest) {
                _handOver(attestAddr, AttestationRegistry(attestAddr).REGISTRAR_ROLE(), deployer, multisig);
            }
            if (freshIssuer) _handOver(issuerAddr, IssuerRegistry(issuerAddr).APPROVER_ROLE(), deployer, multisig);
            if (freshLp) _handOver(lpAddr, LPRegistry(lpAddr).APPROVER_ROLE(), deployer, multisig);
            _handOver(address(factory), bytes32(0), deployer, multisig);
        }

        vm.stopBroadcast();

        string memory label = stablecoin == MAINNET_USDT ? "USDT" : stablecoin == MAINNET_USDC ? "USDC" : "custom";
        console.log("Stablecoin:         ", stablecoin, label);
        console.log("LienRegistry:       ", lienAddr);
        console.log("AttestationRegistry:", attestAddr);
        console.log("IssuerRegistry:     ", issuerAddr);
        console.log("LPRegistry:         ", lpAddr);
        console.log("CargoFactory:       ", address(factory));
        if (!factoryWired) {
            console.log("ACTION: the LienRegistry admin must call grantRole(FACTORY_ROLE, factory) on");
            console.log("  LienRegistry", lienAddr, "before this factory can create cargos.");
            console.log("  FACTORY_ROLE =", vm.toString(lien.FACTORY_ROLE()));
        }
        if (multisig != address(0)) {
            console.log("Roles handed to OPS_MULTISIG and renounced by the deployer:", multisig);
        } else {
            console.log("WARNING: OPS_MULTISIG not set; the deployer key still holds every admin,");
            console.log("  registrar and approver role. Hand them to the ops multisig and renounce.");
        }
    }

    /// @dev Grant DEFAULT_ADMIN_ROLE (and `opRole`, if non-zero) to the multisig, then renounce
    /// both from the deployer. Admin is granted first and renounced last so the contract is
    /// never left without an admin.
    function _handOver(address target, bytes32 opRole, address deployer, address multisig) internal {
        AccessControl ac = AccessControl(target);
        bytes32 admin = ac.DEFAULT_ADMIN_ROLE();
        ac.grantRole(admin, multisig);
        if (opRole != bytes32(0)) {
            ac.grantRole(opRole, multisig);
            ac.renounceRole(opRole, deployer);
        }
        ac.renounceRole(admin, deployer);
    }
}
