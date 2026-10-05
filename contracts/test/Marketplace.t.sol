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
    address stranger = address(0xBE);
    address lp1 = address(0x1A2B);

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
        issuerRegistry.approveIssuer(issuerA, "Inter-Asia Energy", "Hong Kong");
        issuerRegistry.approveIssuer(issuerB, "Pacific Fuels Ltd", "Singapore");
        lpRegistry.approveLP(lp1, LPRegistry.Tier.INSTITUTION, "Switzerland");
    }

    function test_registeredIssuerCanCreateCargo() public {
        vm.prank(issuerA);
        address controller = factory.createCargo(
            keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
        assertTrue(controller != address(0));
        assertEq(factory.dealCount(), 1);
    }

    function test_unregisteredIssuerCannotCreateCargo() public {
        vm.prank(stranger);
        vm.expectRevert(IssuerRegistry.NotRegisteredIssuer.selector);
        factory.createCargo(
            keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
    }

    function test_deactivatedIssuerCannotCreateCargo() public {
        issuerRegistry.deactivateIssuer(issuerA);
        vm.prank(issuerA);
        vm.expectRevert(IssuerRegistry.NotRegisteredIssuer.selector);
        factory.createCargo(
            keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
    }

    function test_multipleIssuersMultipleCargos() public {
        vm.prank(issuerA);
        factory.createCargo(
            keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
        vm.prank(issuerB);
        factory.createCargo(
            keccak256(unicode"cargo-002"), 150_000e6, 120_000e6,
            "SNR-002", "SNR002", "JNR-002", "JNR002", 1e6, uint64(block.timestamp + 90 days)
        );
        vm.prank(issuerA);
        factory.createCargo(
            keccak256(unicode"cargo-003"), 200_000e6, 180_000e6,
            "SNR-003", "SNR003", "JNR-003", "JNR003", 1e6, uint64(block.timestamp + 90 days)
        );
        assertEq(factory.dealCount(), 3);

        CargoFactory.CargoDeal[] memory deals = factory.listDeals(0, 10);
        assertEq(deals.length, 3);
        assertEq(deals[0].issuer, issuerA);
        assertEq(deals[1].issuer, issuerB);
        assertEq(deals[2].issuer, issuerA);
    }

    function test_duplicateCargoRejected() public {
        bytes32 cargo = keccak256(unicode"cargo-001");
        vm.prank(issuerA);
        factory.createCargo(
            cargo, 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
        vm.prank(issuerB);
        vm.expectRevert(CargoFactory.CargoExists.selector);
        factory.createCargo(
            cargo, 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
    }

    function test_onlyApprovedLPCanSubscribe() public {
        vm.prank(issuerA);
        address controllerAddr = factory.createCargo(
            keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
        AdvanceController controller = AdvanceController(controllerAddr);

        // Stranger (not an approved LP) cannot subscribe
        usdt.mint(stranger, 10_000e6);
        vm.startPrank(stranger);
        usdt.approve(controllerAddr, 10_000e6);
        vm.expectRevert(LPRegistry.NotApprovedLP.selector);
        controller.subscribe(10_000, 0, 10_000e6);
        vm.stopPrank();

        // Approved LP can subscribe
        usdt.mint(lp1, 10_000e6);
        vm.startPrank(lp1);
        usdt.approve(controllerAddr, 10_000e6);
        controller.subscribe(10_000, 0, 10_000e6);
        vm.stopPrank();
        assertEq(controller.seniorNote().balanceOf(lp1), 10_000);
    }

    function test_deactivatedLPCannotSubscribe() public {
        vm.prank(issuerA);
        address controllerAddr = factory.createCargo(
            keccak256(unicode"cargo-001"), 90_800e6, 78_499e6,
            "SNR-001", "SNR001", "JNR-001", "JNR001", 1e6, uint64(block.timestamp + 90 days)
        );
        lpRegistry.deactivateLP(lp1);
        usdt.mint(lp1, 10_000e6);
        vm.startPrank(lp1);
        usdt.approve(controllerAddr, 10_000e6);
        vm.expectRevert(LPRegistry.NotApprovedLP.selector);
        AdvanceController(controllerAddr).subscribe(10_000, 0, 10_000e6);
        vm.stopPrank();
    }
}
