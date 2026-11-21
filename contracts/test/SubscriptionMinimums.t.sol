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

contract MockUSDT4 is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/// @notice Rule 506(c) minimum investments (SEC no-action letter, Mar. 12, 2025):
/// $200k for natural persons (ACCREDITED tier), $1M for legal entities
/// (INSTITUTION tier). Skipped entirely when no LP registry is set.
contract SubscriptionMinimumsTest is Test {
    MockUSDT4 usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;
    AdvanceController controller;

    address issuerA = address(0x1A);
    address approver = address(0xA990);
    address lpAcc = address(0xACC);
    address lpInst = address(0x1A57);
    address feeRecipient = address(0xFEE);

    function setUp() public {
        usdt = new MockUSDT4();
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
        lpRegistry.approveLP(lpAcc, LPRegistry.Tier.ACCREDITED, "Singapore");
        lpRegistry.approveLP(lpInst, LPRegistry.Tier.INSTITUTION, "Switzerland");

        usdt.mint(issuerA, 100_000e6);
        vm.prank(issuerA);
        usdt.approve(address(factory), type(uint256).max);
        vm.prank(issuerA);
        address c = factory.createCargo(
            approver, address(0), keccak256(unicode"minimums-cargo"), 90_800e6, 78_499e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 90 days),
            500, 800, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        controller = AdvanceController(c);
    }

    function _subscribeAs(address lp, uint256 usdtIn) internal {
        usdt.mint(lp, usdtIn);
        vm.startPrank(lp);
        usdt.approve(address(controller), usdtIn);
        controller.subscribe(usdtIn / 1e6, 0, usdtIn);
        vm.stopPrank();
    }

    function test_minimumConstants() public view {
        assertEq(controller.MIN_INVESTMENT_ACCREDITED(), 200_000e6);
        assertEq(controller.MIN_INVESTMENT_INSTITUTION(), 1_000_000e6);
    }

    function test_accreditedBelowMinimumReverts() public {
        usdt.mint(lpAcc, 199_999e6);
        vm.startPrank(lpAcc);
        usdt.approve(address(controller), 199_999e6);
        vm.expectRevert(
            abi.encodeWithSelector(
                AdvanceController.BelowMinimumInvestment.selector, 200_000e6, 199_999e6
            )
        );
        controller.subscribe(199_999, 0, 199_999e6);
        vm.stopPrank();
    }

    function test_accreditedAtMinimumSucceeds() public {
        _subscribeAs(lpAcc, 200_000e6);
        assertEq(controller.seniorNote().balanceOf(lpAcc), 200_000);
    }

    function test_institutionBelowMinimumReverts() public {
        usdt.mint(lpInst, 999_999e6);
        vm.startPrank(lpInst);
        usdt.approve(address(controller), 999_999e6);
        vm.expectRevert(
            abi.encodeWithSelector(
                AdvanceController.BelowMinimumInvestment.selector, 1_000_000e6, 999_999e6
            )
        );
        controller.subscribe(999_999, 0, 999_999e6);
        vm.stopPrank();
    }

    function test_institutionAtMinimumSucceeds() public {
        _subscribeAs(lpInst, 1_000_000e6);
        assertEq(controller.seniorNote().balanceOf(lpInst), 1_000_000);
    }

    /// @notice No LP registry set (open/demo mode): minimums do not apply.
    function test_noRegistrySkipsMinimum() public {
        AdvanceController open = new AdvanceController(
            address(usdt), address(lienRegistry), address(attestationRegistry),
            address(0), address(0), // verifier, lpRegistry
                        keccak256(unicode"open-cargo"), 90_800e6, 78_499e6
        );
        assertEq(address(open.lpRegistry()), address(0));
        open.deployNotes(
            "Senior", "SNR", "Junior", "JNR", 1e6,
            uint64(block.timestamp + 90 days), 800, feeRecipient
        );
        address sub = address(0x5B5C);
        usdt.mint(sub, 1_000e6);
        vm.startPrank(sub);
        usdt.approve(address(open), 1_000e6);
        open.subscribe(1_000, 0, 1_000e6); // far below either minimum: fine
        vm.stopPrank();
        assertEq(open.seniorNote().balanceOf(sub), 1_000);
    }
}
