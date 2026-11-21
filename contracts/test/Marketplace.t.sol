// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { CargoFactory } from "../src/CargoFactory.sol";
import { AdvanceController } from "../src/AdvanceController.sol";
import { NoteTransferHook } from "../src/NoteTransferHook.sol";
import { CargoNote } from "../src/CargoNote.sol";

contract MockUSDT2 is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

contract MarketplaceTest is Test {
    MockUSDT2 usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;

    address issuerA = address(0x1A);
    address issuerB = address(0x1B);
    address approver = address(0xA990);
    address stranger = address(0xBE);
    address lp1 = address(0x1A2B);
    address lp2 = address(0x2B3C);
    address feeRecipient = address(0xFEE);

    uint256 constant COVER_BPS = 500; // 5%
    uint256 constant COUPON_BPS = 800; // 8%

    function setUp() public {
        usdt = new MockUSDT2();
        lienRegistry = new LienRegistry();
        attestationRegistry = new AttestationRegistry();
        issuerRegistry = new IssuerRegistry();
        lpRegistry = new LPRegistry();
        factory = new CargoFactory(
            address(usdt), address(lienRegistry), address(attestationRegistry),
            address(issuerRegistry), address(lpRegistry)
        );
        lienRegistry.grantRole(lienRegistry.FACTORY_ROLE(), address(factory));
        issuerRegistry.approveIssuer(issuerA, "Inter-Asia Energy", "Hong Kong");
        issuerRegistry.approveIssuer(issuerB, "Pacific Fuels Ltd", "Singapore");
        lpRegistry.approveLP(lp1, LPRegistry.Tier.INSTITUTION, "Switzerland");
        lpRegistry.approveLP(lp2, LPRegistry.Tier.ACCREDITED, "Singapore");
        // Fund issuers so they can post first-loss cover
        usdt.mint(issuerA, 100_000e6);
        usdt.mint(issuerB, 100_000e6);
        vm.prank(issuerA);
        usdt.approve(address(factory), type(uint256).max);
        vm.prank(issuerB);
        usdt.approve(address(factory), type(uint256).max);
    }

    function _createCargo(address issuer, bytes32 cargo, uint256 landed, uint256 paidOut)
        internal
        returns (address)
    {
        vm.prank(issuer);
        return factory.createCargo(
            approver, address(0), cargo, landed, paidOut,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 90 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
    }

    function test_registeredIssuerCanCreateCargo() public {
        address controller = _createCargo(issuerA, keccak256(unicode"cargo-001"), 90_800e6, 78_499e6);
        assertTrue(controller != address(0));
        assertEq(factory.dealCount(), 1);
        // Cover was pulled: 5% of 90,800 = 4,540 USDT
        assertEq(AdvanceController(controller).firstLossCover(), 4_540e6);
        assertEq(AdvanceController(controller).issuer(), issuerA);
    }

    function test_coverBelowFloorRejected() public {
        vm.prank(issuerA);
        vm.expectRevert(abi.encodeWithSelector(CargoFactory.CoverTooLow.selector, 100, 200));
        factory.createCargo(
            approver, address(0), keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 90 days),
            100, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
    }

    function test_unregisteredIssuerCannotCreateCargo() public {
        vm.prank(stranger);
        vm.expectRevert(IssuerRegistry.NotRegisteredIssuer.selector);
        factory.createCargo(
            approver, address(0), keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 90 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
    }

    function test_deactivatedIssuerCannotCreateCargo() public {
        issuerRegistry.deactivateIssuer(issuerA);
        vm.prank(issuerA);
        vm.expectRevert(IssuerRegistry.NotRegisteredIssuer.selector);
        factory.createCargo(
            approver, address(0), keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 90 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
    }

    function test_multipleIssuersMultipleCargos() public {
        _createCargo(issuerA, keccak256(unicode"cargo-001"), 90_800e6, 78_499e6);
        _createCargo(issuerB, keccak256(unicode"cargo-002"), 150_000e6, 120_000e6);
        _createCargo(issuerA, keccak256(unicode"cargo-003"), 200_000e6, 180_000e6);
        assertEq(factory.dealCount(), 3);

        CargoFactory.CargoDeal[] memory deals = factory.listDeals(0, 10);
        assertEq(deals.length, 3);
        assertEq(deals[0].issuer, issuerA);
        assertEq(deals[1].issuer, issuerB);
        assertEq(deals[2].issuer, issuerA);
    }

    function test_duplicateCargoRejected() public {
        bytes32 cargo = keccak256(unicode"cargo-001");
        _createCargo(issuerA, cargo, 90_800e6, 78_499e6);
        vm.prank(issuerB);
        vm.expectRevert(CargoFactory.CargoExists.selector);
        factory.createCargo(
            approver, address(0), cargo, 90_800e6, 78_499e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 90 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
    }

    function test_onlyApprovedLPCanSubscribe() public {
        address controllerAddr = _createCargo(issuerA, keccak256(unicode"cargo-001"), 90_800e6, 78_499e6);
        AdvanceController controller = AdvanceController(controllerAddr);

        // Stranger (not an approved LP) cannot subscribe
        usdt.mint(stranger, 10_000e6);
        vm.startPrank(stranger);
        usdt.approve(controllerAddr, 10_000e6);
        vm.expectRevert(LPRegistry.NotApprovedLP.selector);
        controller.subscribe(10_000, 0, 10_000e6);
        vm.stopPrank();

        // Approved LP can subscribe (INSTITUTION tier: $1M minimum)
        usdt.mint(lp1, 1_000_000e6);
        vm.startPrank(lp1);
        usdt.approve(controllerAddr, 1_000_000e6);
        controller.subscribe(1_000_000, 0, 1_000_000e6);
        vm.stopPrank();
        assertEq(controller.seniorNote().balanceOf(lp1), 1_000_000);
    }

    function test_deactivatedLPCannotSubscribe() public {
        address controllerAddr = _createCargo(issuerA, keccak256(unicode"cargo-001"), 90_800e6, 78_499e6);
        lpRegistry.deactivateLP(lp1);
        usdt.mint(lp1, 10_000e6);
        vm.startPrank(lp1);
        usdt.approve(controllerAddr, 10_000e6);
        vm.expectRevert(LPRegistry.NotApprovedLP.selector);
        AdvanceController(controllerAddr).subscribe(10_000, 0, 10_000e6);
        vm.stopPrank();
    }

    function test_transferHook_blocksNonLPTransfer() public {
        address controllerAddr = _createCargo(issuerA, keccak256(unicode"cargo-001"), 90_800e6, 78_499e6);
        AdvanceController controller = AdvanceController(controllerAddr);

        usdt.mint(lp1, 1_000_000e6);
        vm.startPrank(lp1);
        usdt.approve(controllerAddr, 1_000_000e6);
        controller.subscribe(1_000_000, 0, 1_000_000e6);
        // LP -> LP transfer works
        controller.seniorNote().transfer(lp2, 1_000);
        vm.stopPrank();
        assertEq(controller.seniorNote().balanceOf(lp2), 1_000);

        // LP -> non-LP transfer blocked by the hook
        // (hoist the getter: a chained seniorNote() call would consume the prank)
        CargoNote senior = controller.seniorNote();
        vm.prank(lp1);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        senior.transfer(stranger, 1_000);
    }

    function test_transferHook_freeze() public {
        address controllerAddr = _createCargo(issuerA, keccak256(unicode"cargo-001"), 90_800e6, 78_499e6);
        AdvanceController controller = AdvanceController(controllerAddr);

        usdt.mint(lp1, 1_000_000e6);
        vm.startPrank(lp1);
        usdt.approve(controllerAddr, 1_000_000e6);
        controller.subscribe(1_000_000, 0, 1_000_000e6);
        vm.stopPrank();

        address hookAddr = address(controller.seniorNote().hook());
        address seniorAddr = address(controller.seniorNote());
        // Approver is hook manager: freeze lp1
        vm.prank(approver);
        NoteTransferHook(hookAddr).freeze(seniorAddr, lp1);

        CargoNote senior = CargoNote(seniorAddr);
        vm.prank(lp1);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        senior.transfer(lp2, 1_000);

        vm.prank(approver);
        NoteTransferHook(hookAddr).unfreeze(seniorAddr, lp1);

        vm.prank(lp1);
        senior.transfer(lp2, 1_000);
        assertEq(senior.balanceOf(lp2), 1_000);
    }

    function test_issuerSovereign_factorySteppedAway() public {
        address controllerAddr = _createCargo(issuerA, keccak256(unicode"cargo-001"), 90_800e6, 78_499e6);
        AdvanceController controller = AdvanceController(controllerAddr);
        bytes32 adminRole = controller.DEFAULT_ADMIN_ROLE();
        assertTrue(controller.hasRole(adminRole, issuerA));
        assertFalse(controller.hasRole(adminRole, address(factory)));
    }
}
