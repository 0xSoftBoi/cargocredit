// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { LienRegistry } from "../src/LienRegistry.sol";

contract LienRegistryTest is Test {
    LienRegistry registry;
    bytes32 commitment = keccak256(unicode"SMGS-001‖wagon-1‖2026-10-01‖salt-abc");

    function setUp() public {
        registry = new LienRegistry();
    }

    function test_requestLien_acceptsFirst() public {
        bool ok = registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        assertTrue(ok);
        assertEq(registry.lienHolder(commitment), address(this));
    }

    function test_requestLien_rejectsDoublePledge() public {
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        vm.prank(address(0xBEEF));
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
    }

    function test_requestLien_expiredCanRepledge() public {
        registry.requestLien(commitment, uint64(block.timestamp + 1));
        vm.warp(block.timestamp + 2);
        vm.prank(address(0xBEEF));
        bool ok = registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        assertTrue(ok);
        assertEq(registry.lienHolder(commitment), address(0xBEEF));
    }

    function test_releaseLien_onlyHolder() public {
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        vm.prank(address(0xBEEF));
        vm.expectRevert(LienRegistry.NotHolder.selector);
        registry.releaseLien(commitment);
        registry.releaseLien(commitment);
        assertEq(registry.lienHolder(commitment), address(0));
    }

    function test_lienHolder_expiredReturnsZero() public {
        registry.requestLien(commitment, uint64(block.timestamp + 1));
        vm.warp(block.timestamp + 2);
        assertEq(registry.lienHolder(commitment), address(0));
    }
}
