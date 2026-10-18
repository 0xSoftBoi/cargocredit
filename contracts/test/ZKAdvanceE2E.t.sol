// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { AdvanceController } from "../src/AdvanceController.sol";
import { IZKAdvanceVerifier } from "../src/interfaces/IZKAdvanceVerifier.sol";

/// @notice Mock USDT (6 decimals) for testing
contract MockUSDTZK is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/**
 * @notice End-to-end test of the ZK advance path with a REAL Honk proof.
 *
 * Proof public inputs (68 fields):
 *   cargo   = 0x5417bb715eb9c24e49623954b801078430168909f6b7f3a3a4c36f5a0f6d5a6a
 *   root    = 0x280deaf9aaaff40444d045a47d8780a0b4221e04767c9fc41b1034901323520c
 *   domain  = 0xfbe03aa61298208ee9e41fab67c3a36cf5fa0da099c18ac7d14fe082dd2f362a
 *             (AttestationRegistry deployed via prank(0xDeaDBeef))
 *   now     = 1700000000
 *   min_issued_at = 1699990000  (minimum issued_at over the 3 attestations)
 *   rate    = 80 (assay + lc + ebl)
 */
contract ZKAdvanceE2ETest is Test {
    address constant REG_DEPLOYER = 0x00000000000000000000000000000000DeaDBeef;
    address constant REL_LIB = 0x1111111111111111111111111111111111111111;
    address constant ZKT_LIB = 0x2222222222222222222222222222222222222222;
    address verifierAddr;

    bytes32 constant PROOF_CARGO =
        0x5417bb715eb9c24e49623954b801078430168909f6b7f3a3a4c36f5a0f6d5a6a;
    bytes32 constant PROOF_ROOT =
        0x280deaf9aaaff40444d045a47d8780a0b4221e04767c9fc41b1034901323520c;
    uint256 constant PROOF_NOW = 1700000000;

    MockUSDTZK usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    AdvanceController controller;

    bytes proof;
    bytes32[] publicInputs;

    function setUp() public {
        // Etch the libraries at fixed addresses (they are DELEGATECALLed)
        vm.etch(REL_LIB, vm.readFileBinary("test/fixtures/RelationsLib.bin"));
        vm.etch(ZKT_LIB, vm.readFileBinary("test/fixtures/ZKTranscriptLib.bin"));
        // DEPLOY the verifier (constructor sets immutables; etch would leave them zero)
        bytes memory creationCode = vm.readFileBinary("test/fixtures/HonkVerifier_creation.bin");
        address verifierAddr;
        assembly {
            verifierAddr := create(0, add(creationCode, 0x20), mload(creationCode))
        }
        require(verifierAddr != address(0), "verifier deploy failed");

        // Deterministic registry deployment -> deterministic EIP-712 domain
        vm.prank(REG_DEPLOYER);
        attestationRegistry = new AttestationRegistry();

        usdt = new MockUSDTZK();
        lienRegistry = new LienRegistry();
        controller = new AdvanceController(
            address(usdt), address(lienRegistry), address(attestationRegistry),
            verifierAddr, address(0),
            PROOF_CARGO, 90_800e6, 78_499e6
        );

        // Wire the ZK path (timelocked root rotation on the new API)
        controller.proposeAttestorRegistryRoot(PROOF_ROOT);
        vm.warp(block.timestamp + 48 hours + 1);
        controller.applyAttestorRegistryRoot();

        // Load the real proof + public inputs
        proof = vm.readFileBinary("test/fixtures/proof.bin");
        bytes memory piRaw = vm.readFileBinary("test/fixtures/public_inputs.bin");
        require(piRaw.length == 68 * 32, "bad pi length");
        publicInputs = new bytes32[](68);
        for (uint256 i = 0; i < 68; i++) {
            bytes32 w;
            assembly {
                w := mload(add(add(piRaw, 0x20), mul(i, 0x20)))
            }
            publicInputs[i] = w;
        }

        // Sanity: fixture domain must match the deployed registry's domain
        bytes32 proofDomain;
        for (uint256 i = 0; i < 32; i++) {
            proofDomain |= bytes32(uint256(publicInputs[33 + i]) << (8 * (31 - i)));
        }
        require(proofDomain == attestationRegistry.domainSeparator(), "domain drift");
        require(publicInputs[32] == PROOF_ROOT, "root drift");
    }

    function test_zk_proof_verifies_end_to_end() public {
        // Proof `now` = 1700000000; submit 1h later (within PROOF_MAX_AGE)
        vm.warp(PROOF_NOW + 1 hours);

        // Before: no ZK rate, no on-chain attestations -> 0
        assertEq(controller.advanceRate(), 0);

        controller.submitZKProof(proof, publicInputs);

        // After: ZK rate 80 is authoritative
        assertEq(controller.zkRate(), 80);
        assertEq(controller.advanceRate(), 80);
        assertEq(controller.maxAdvance(), (90_800e6 * 80) / 100);
    }

    function test_reject_stale_proof() public {
        // Submit 2 days after proof `now` (> PROOF_MAX_AGE = 1 day)
        vm.warp(PROOF_NOW + 2 days);
        vm.expectRevert("proof stale");
        controller.submitZKProof(proof, publicInputs);
    }

    function test_reject_wrong_root() public {
        vm.warp(PROOF_NOW + 1 hours);
        // Rotate the root (attestor revocation) -> proof rejected
        controller.proposeAttestorRegistryRoot(bytes32(uint256(12345)));
        vm.warp(block.timestamp + 48 hours + 1);
        controller.applyAttestorRegistryRoot();
        vm.expectRevert("stale registry root");
        controller.submitZKProof(proof, publicInputs);
    }

    function test_reject_tampered_proof() public {
        vm.warp(PROOF_NOW + 1 hours);
        bytes memory bad = proof;
        bad[100] = bytes1(uint8(bad[100]) ^ 0x01);
        // The Honk verifier reverts (custom error) on invalid proofs
        vm.expectRevert();
        controller.submitZKProof(bad, publicInputs);
    }

    function test_zk_rate_expires() public {
        vm.warp(PROOF_NOW + 1 hours);
        controller.submitZKProof(proof, publicInputs);
        assertEq(controller.advanceRate(), 80);
        // After ZK_RATE_VALIDITY (7 days), falls back to direct (0)
        vm.warp(PROOF_NOW + 8 days);
        assertEq(controller.advanceRate(), 0);
    }
}
