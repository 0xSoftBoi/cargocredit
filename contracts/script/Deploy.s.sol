// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Script, console } from "forge-std/Script.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { CargoFactory } from "../src/CargoFactory.sol";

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
 * The deployer receives DEFAULT_ADMIN_ROLE on every registry it deploys plus the
 * registrar/approver roles, and is the LienRegistry admin (it approves this factory there,
 * so the factory's controllers can take liens). After deployment, transfer those roles to the
 * ops multisig and revoke them from the deployer key (see contracts/README).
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

    function run() external {
        address stablecoin = vm.envOr("STABLECOIN", vm.envOr("USDT", MAINNET_USDT));
        address lienAddr = vm.envOr("LIEN_REGISTRY", address(0));
        address attestAddr = vm.envOr("ATTESTATION_REGISTRY", address(0));
        address issuerAddr = vm.envOr("ISSUER_REGISTRY", address(0));
        address lpAddr = vm.envOr("LP_REGISTRY", address(0));

        vm.startBroadcast();

        if (lienAddr == address(0)) lienAddr = address(new LienRegistry());
        if (attestAddr == address(0)) attestAddr = address(new AttestationRegistry());
        if (issuerAddr == address(0)) issuerAddr = address(new IssuerRegistry());
        if (lpAddr == address(0)) lpAddr = address(new LPRegistry());
        // A typo or an EOA here would deploy a market that cannot take liens or check issuers.
        require(
            stablecoin.code.length > 0 && lienAddr.code.length > 0 && attestAddr.code.length > 0
                && issuerAddr.code.length > 0 && lpAddr.code.length > 0,
            "stablecoin or registry address has no code"
        );
        CargoFactory factory = new CargoFactory(stablecoin, lienAddr, attestAddr, issuerAddr, lpAddr);
        // Only controllers from approved factories may take liens (blocks lien squatting).
        // Needs the LienRegistry admin: true for a fresh registry; for a reused one, run this
        // with the admin key or have the admin call setFactory afterwards.
        LienRegistry lien = LienRegistry(lienAddr);
        (, address deployer,) = vm.readCallers();
        if (lien.admin() == deployer) lien.setFactory(address(factory), true);
        else console.log("NOTE: LienRegistry admin must call setFactory(factory, true) before cargoes can draw");

        vm.stopBroadcast();

        string memory label = stablecoin == MAINNET_USDT ? "USDT" : stablecoin == MAINNET_USDC ? "USDC" : "custom";
        console.log("Stablecoin:         ", stablecoin, label);
        console.log("LienRegistry:       ", lienAddr);
        console.log("AttestationRegistry:", attestAddr);
        console.log("IssuerRegistry:     ", issuerAddr);
        console.log("LPRegistry:         ", lpAddr);
        console.log("CargoFactory:       ", address(factory));
    }
}
