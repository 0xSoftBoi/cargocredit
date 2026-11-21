// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { IAccessControl } from "@openzeppelin/contracts/access/IAccessControl.sol";
import { LienRegistry } from "../src/LienRegistry.sol";

contract LienRegistryTest is Test {
    LienRegistry registry;
    bytes32 commitment = keccak256(unicode"SMGS-001‖wagon-1‖2026-10-01‖salt-abc");
    bytes32 otherCommitment = keccak256(unicode"SMGS-002‖wagon-9‖2026-10-02‖salt-def");

    address factory = address(0xFAC7);
    address controller = address(0xC0);
    address lender = address(0x1E4D);
    address lender2 = address(0x1E4E);
    address squatter = address(0xBAD);

    function setUp() public {
        registry = new LienRegistry();
        registry.grantRole(registry.FACTORY_ROLE(), factory);
        registry.grantRole(registry.LENDER_ROLE(), lender);
        registry.grantRole(registry.LENDER_ROLE(), lender2);
    }

    // ── one cargo, one lien (unchanged semantics, approved requesters) ──

    function test_requestLien_acceptsFirst() public {
        vm.prank(lender);
        bool ok = registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        assertTrue(ok);
        assertEq(registry.lienHolder(commitment), lender);
    }

    function test_requestLien_rejectsDoublePledge() public {
        vm.prank(lender);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        vm.prank(lender2);
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
    }

    function test_requestLien_expiredCanRepledge() public {
        vm.prank(lender);
        registry.requestLien(commitment, uint64(block.timestamp + 1));
        vm.warp(block.timestamp + 2);
        vm.prank(lender2);
        bool ok = registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        assertTrue(ok);
        assertEq(registry.lienHolder(commitment), lender2);
    }

    function test_releaseLien_onlyHolder() public {
        vm.prank(lender);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        vm.prank(lender2);
        vm.expectRevert(LienRegistry.NotHolder.selector);
        registry.releaseLien(commitment);
        // not even the admin can strip a live lien
        vm.expectRevert(LienRegistry.NotHolder.selector);
        registry.releaseLien(commitment);
        vm.prank(lender);
        registry.releaseLien(commitment);
        assertEq(registry.lienHolder(commitment), address(0));
    }

    function test_releaseLien_noLien() public {
        vm.expectRevert(LienRegistry.NoLien.selector);
        registry.releaseLien(commitment);
    }

    function test_lienHolder_expiredReturnsZero() public {
        vm.prank(lender);
        registry.requestLien(commitment, uint64(block.timestamp + 1));
        vm.warp(block.timestamp + 2);
        assertEq(registry.lienHolder(commitment), address(0));
    }

    // ── squatting ──

    /// An unapproved address cannot take a lien, however public the commitment is.
    function test_squatter_cannotRequestLien() public {
        vm.prank(squatter);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        registry.requestLien(commitment, type(uint64).max);
        assertEq(registry.lienHolder(commitment), address(0));
        assertFalse(registry.canRequestLien(squatter, commitment));
    }

    /// The admin (deployer) is not implicitly a lender.
    function test_admin_isNotALender() public {
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
    }

    /// With the squatter shut out, the cargo's own controller takes the lien.
    function test_squatterBlocked_controllerTakesLien() public {
        vm.prank(factory);
        registry.registerController(controller, commitment);

        vm.prank(squatter);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        registry.requestLien(commitment, type(uint64).max);

        vm.prank(controller);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        assertEq(registry.lienHolder(commitment), controller);
    }

    // ── factory-registered controllers ──

    function test_registerController_bindsCommitment() public {
        vm.expectEmit(true, true, true, true);
        emit LienRegistry.ControllerRegistered(controller, commitment, factory);
        vm.prank(factory);
        registry.registerController(controller, commitment);
        assertEq(registry.controllerCargo(controller), commitment);
        assertEq(registry.controllerFactory(controller), factory);
        assertTrue(registry.canRequestLien(controller, commitment));
        assertFalse(registry.canRequestLien(controller, otherCommitment));
    }

    /// A registered controller may lien its own cargo only.
    function test_controller_cannotLienAnotherCargo() public {
        vm.prank(factory);
        registry.registerController(controller, commitment);
        vm.prank(controller);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        registry.requestLien(otherCommitment, uint64(block.timestamp + 90 days));
    }

    function test_registerController_factoryOnly() public {
        bytes32 factoryRole = registry.FACTORY_ROLE();
        vm.prank(squatter);
        vm.expectRevert(abi.encodeWithSelector(
            IAccessControl.AccessControlUnauthorizedAccount.selector, squatter, factoryRole
        ));
        registry.registerController(squatter, commitment);
    }

    /// A binding is set once: no factory can re-point a controller at another cargo.
    function test_registerController_once() public {
        address factory2 = address(0xFAC8);
        registry.grantRole(registry.FACTORY_ROLE(), factory2);
        vm.prank(factory);
        registry.registerController(controller, commitment);
        vm.prank(factory);
        vm.expectRevert(LienRegistry.ControllerAlreadyRegistered.selector);
        registry.registerController(controller, otherCommitment);
        vm.prank(factory2);
        vm.expectRevert(LienRegistry.ControllerAlreadyRegistered.selector);
        registry.registerController(controller, otherCommitment);
    }

    function test_registerController_rejectsZeros() public {
        vm.startPrank(factory);
        vm.expectRevert(LienRegistry.ZeroAddress.selector);
        registry.registerController(address(0), commitment);
        vm.expectRevert(LienRegistry.ZeroCommitment.selector);
        registry.registerController(controller, bytes32(0));
        vm.stopPrank();
    }

    /// Revoking a factory stops its controllers taking new liens; live liens stay put.
    function test_revokedFactory_controllersStop_liveLiensStay() public {
        address controller2 = address(0xC1);
        vm.startPrank(factory);
        registry.registerController(controller, commitment);
        registry.registerController(controller2, otherCommitment);
        vm.stopPrank();
        vm.prank(controller);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));

        registry.revokeRole(registry.FACTORY_ROLE(), factory);

        vm.prank(controller2);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        registry.requestLien(otherCommitment, uint64(block.timestamp + 90 days));
        assertEq(registry.lienHolder(commitment), controller, "live lien untouched");
        // and the holder can still release it
        vm.prank(controller);
        registry.releaseLien(commitment);
    }

    // ── approved lenders outside the marketplace ──

    /// A lender's lien blocks the marketplace controller: the shared book still works.
    function test_lender_blocksMarketplaceDoublePledge() public {
        vm.prank(factory);
        registry.registerController(controller, commitment);
        vm.prank(lender);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        vm.prank(controller);
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
    }

    /// A revoked lender cannot take new liens but keeps (and can release) its live one.
    function test_revokedLender() public {
        vm.prank(lender);
        registry.requestLien(commitment, uint64(block.timestamp + 90 days));
        registry.revokeRole(registry.LENDER_ROLE(), lender);
        vm.prank(lender);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        registry.requestLien(otherCommitment, uint64(block.timestamp + 90 days));
        assertEq(registry.lienHolder(commitment), lender);
        vm.prank(lender);
        registry.releaseLien(commitment);
    }

    function test_roles_adminOnly() public {
        bytes32 lenderRole = registry.LENDER_ROLE();
        bytes32 adminRole = registry.DEFAULT_ADMIN_ROLE();
        vm.prank(squatter);
        vm.expectRevert(abi.encodeWithSelector(
            IAccessControl.AccessControlUnauthorizedAccount.selector, squatter, adminRole
        ));
        registry.grantRole(lenderRole, squatter);
    }

    function testFuzz_unapproved_cannotRequest(address who, bytes32 c, uint64 until) public {
        vm.assume(who != lender && who != lender2);
        vm.prank(who);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        registry.requestLien(c, until);
    }
}
