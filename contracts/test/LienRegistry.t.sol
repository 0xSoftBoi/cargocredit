// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { LienRegistry } from "../src/LienRegistry.sol";

contract LienRegistryTest is Test {
    LienRegistry registry;
    bytes32 commitment = keccak256(unicode"SMGS-001‖wagon-1‖2026-10-01‖salt-abc");

    function setUp() public {
        registry = new LienRegistry();
        registry.setRegistrar(address(this), true);
        registry.setRegistrar(address(0xBEEF), true);
    }

    function test_requestLien_registrarsOnly() public {
        vm.prank(address(0x5017));
        vm.expectRevert(LienRegistry.NotRegistrar.selector);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
    }

    function test_adminOnly() public {
        vm.startPrank(address(0x5017));
        vm.expectRevert(LienRegistry.NotAdmin.selector);
        registry.setRegistrar(address(0x5017), true);
        vm.expectRevert(LienRegistry.NotAdmin.selector);
        registry.setFactory(address(0x5017), true);
        vm.expectRevert(LienRegistry.NotAdmin.selector);
        registry.transferAdmin(address(0x5017));
        vm.stopPrank();
    }

    function test_approvedFactory_authorizesRegistrar() public {
        address factory = address(0xFAC);
        address controller = address(0xC0);
        vm.prank(factory);
        vm.expectRevert(LienRegistry.NotFactory.selector);
        registry.authorizeRegistrar(controller);
        registry.setFactory(factory, true);
        vm.prank(factory);
        registry.authorizeRegistrar(controller);
        assertTrue(registry.isRegistrar(controller));
        vm.prank(controller);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        assertEq(registry.lienHolder(commitment), controller);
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
