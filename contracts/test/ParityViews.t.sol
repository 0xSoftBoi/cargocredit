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

contract MockUSDT5 is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/// @notice Tests for the dashboard view helpers (competitor parity gaps #1-#3):
/// lpPosition, redemptionStatus, previewWaterfall — including a fuzz
/// differential proving previewWaterfall replicates settle() exactly.
contract ParityViewsTest is Test {
    MockUSDT5 usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;
    AdvanceController controller;

    address issuerA = address(0x1A);
    address approver = address(0xA990);
    address lpSenior = address(0x51);
    address lpJunior = address(0x6A);
    address feeRecipient = address(0xFEE);

    uint256 constant LANDED = 1_000_000e6;
    uint256 constant PAID_OUT = 900_000e6;
    uint256 constant COVER_BPS = 500; // 5% -> 50,000 USDT cover
    uint256 constant COUPON_BPS = 800; // 8% p.a.

    function setUp() public {
        usdt = new MockUSDT5();
        lienRegistry = new LienRegistry();
        attestationRegistry = new AttestationRegistry();
        issuerRegistry = new IssuerRegistry();
        lpRegistry = new LPRegistry();
        factory = new CargoFactory(
            address(usdt), address(lienRegistry), address(attestationRegistry),
            address(issuerRegistry), address(lpRegistry)
        );
        lienRegistry.setFactory(address(factory), true);
        issuerRegistry.approveIssuer(issuerA, "Inter-Asia Energy", "Hong Kong");
        lpRegistry.approveLP(lpSenior, LPRegistry.Tier.INSTITUTION, "Switzerland");
        lpRegistry.approveLP(lpJunior, LPRegistry.Tier.ACCREDITED, "Singapore");

        usdt.mint(issuerA, 2_000_000e6);
        vm.prank(issuerA);
        usdt.approve(address(factory), type(uint256).max);
        vm.prank(issuerA);
        address c = factory.createCargo(
            approver, address(0), keccak256(unicode"parity-views-cargo"), LANDED, PAID_OUT,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        controller = AdvanceController(c);

        // 1M senior (INSTITUTION minimum), 200k junior (ACCREDITED minimum)
        usdt.mint(lpSenior, 1_000_000e6);
        usdt.mint(lpJunior, 200_000e6);
        vm.startPrank(lpSenior);
        usdt.approve(address(controller), 1_000_000e6);
        controller.subscribe(1_000_000, 0, 1_000_000e6);
        vm.stopPrank();
        vm.startPrank(lpJunior);
        usdt.approve(address(controller), 200_000e6);
        controller.subscribe(0, 200_000, 200_000e6);
        vm.stopPrank();
        // Controller holds 1.2M subscriptions + 50k cover = 1,250,000 USDT
    }

    // --- lpPosition ---

    function test_lpPosition_preSettle() public view {
        AdvanceController.LPPosition memory pos = controller.lpPosition(lpSenior);
        assertEq(pos.seniorBalance, 1_000_000);
        assertEq(pos.juniorBalance, 0);
        assertEq(pos.claimableSenior, 0);
        assertEq(pos.claimableJunior, 0);
        assertFalse(pos.canClaim);

        pos = controller.lpPosition(lpJunior);
        assertEq(pos.seniorBalance, 0);
        assertEq(pos.juniorBalance, 200_000);
        assertFalse(pos.canClaim);
    }

    /// @notice Defensive zero-address guards: views don't revert before notes exist.
    function test_lpPosition_noNotesDeployed() public {
        AdvanceController bare = new AdvanceController(
            address(usdt), address(lienRegistry), address(attestationRegistry),
            address(0), address(0), // verifier, lpRegistry
                        keccak256(unicode"bare"), LANDED, PAID_OUT
        );
        AdvanceController.LPPosition memory pos = bare.lpPosition(lpSenior);
        assertEq(pos.seniorBalance, 0);
        assertEq(pos.juniorBalance, 0);
        assertFalse(pos.canClaim);
        AdvanceController.RedemptionStatus memory st = bare.redemptionStatus();
        assertTrue(st.stage == AdvanceController.RedemptionStage.NONE);
        assertEq(st.legalFinal, 0);
    }

    // --- redemptionStatus ---

    function test_redemptionStatus_none() public view {
        AdvanceController.RedemptionStatus memory st = controller.redemptionStatus();
        assertTrue(st.stage == AdvanceController.RedemptionStage.NONE);
        assertEq(st.triggeredAt, 0);
        assertEq(st.settledAt, 0);
        assertEq(st.legalFinal, uint64(block.timestamp + 180 days));
    }

    function test_redemptionStatus_triggered() public {
        vm.warp(block.timestamp + 45 days);
        vm.prank(issuerA);
        controller.triggerRedemption();
        AdvanceController.RedemptionStatus memory st = controller.redemptionStatus();
        assertTrue(st.stage == AdvanceController.RedemptionStage.TRIGGERED);
        assertEq(st.triggeredAt, block.timestamp);
        assertEq(st.settledAt, 0);
    }

    function test_redemptionStatus_settled() public {
        vm.prank(issuerA);
        controller.triggerRedemption();
        vm.prank(issuerA); // the operator settles; others wait SETTLE_GRACE
        controller.settle();
        AdvanceController.RedemptionStatus memory st = controller.redemptionStatus();
        assertTrue(st.stage == AdvanceController.RedemptionStage.SETTLED);
        assertEq(st.settledAt, block.timestamp);
        assertEq(controller.settledAt(), block.timestamp);
    }

    // --- lpPosition post-settle + claim ---

    function test_lpPosition_postSettle_andClaim() public {
        vm.warp(block.timestamp + 45 days);
        vm.prank(issuerA);
        controller.triggerRedemption();

        // Independent re-derivation of the expected waterfall. The controller
        // holds 1.25M (1.2M subscriptions + 50k cover) against 1.25M of
        // principal + cover claims, so the 45-day senior coupon is unfunded
        // and the first-loss cover absorbs it — cover mechanics working as
        // designed (cover is the most junior absorber).
        uint256 coupon = (1_000_000e6 * COUPON_BPS * 45) / (10_000 * 365);
        uint256 seniorOwed_ = 1_000_000e6 + coupon;

        vm.prank(issuerA); // the operator settles; others wait SETTLE_GRACE
        controller.settle();
        assertEq(controller.totalSeniorPaid(), seniorOwed_);
        assertEq(controller.totalJuniorPaid(), 200_000e6);
        assertEq(controller.coverReturnable(), 50_000e6 - coupon);
        assertEq(controller.totalJuniorResidual(), 0);
        assertEq(controller.feeShare(), 0);

        AdvanceController.LPPosition memory sPos = controller.lpPosition(lpSenior);
        assertTrue(sPos.canClaim);
        assertEq(sPos.claimableSenior, seniorOwed_); // sole senior holder
        assertEq(sPos.claimableJunior, 0);

        AdvanceController.LPPosition memory jPos = controller.lpPosition(lpJunior);
        assertTrue(jPos.canClaim);
        assertEq(jPos.claimableJunior, 200_000e6); // sole junior holder, no residual

        // Claim pays exactly the previewed claimable amount
        uint256 before = usdt.balanceOf(lpSenior);
        vm.prank(lpSenior);
        controller.claim();
        assertEq(usdt.balanceOf(lpSenior) - before, sPos.claimableSenior);
        assertFalse(controller.lpPosition(lpSenior).canClaim);
    }

    // --- previewWaterfall ---

    function test_previewWaterfall_preTrigger_accruesCouponToNow() public {
        vm.warp(block.timestamp + 30 days);
        // Not triggered: preview accrues the senior coupon to "now"
        AdvanceController.WaterfallResult memory r =
            controller.previewWaterfall(usdt.balanceOf(address(controller)));
        uint256 coupon = (1_000_000e6 * COUPON_BPS * 30) / (10_000 * 365);
        uint256 expectedOwed = 1_000_000e6 + coupon;
        assertEq(r.seniorOwed, expectedOwed);
        assertEq(r.juniorOwed, 200_000e6);
        assertEq(r.seniorPaid, expectedOwed); // fully covered: 1.25M available
        assertEq(r.juniorPaid, 200_000e6);
        // The unfunded coupon eats into the cover (most junior absorber)
        assertEq(r.coverReturned, 50_000e6 - coupon);
        assertEq(r.juniorResidual, 0);
        assertEq(r.feeShare, 0);
        // Read-only: nothing settled
        assertFalse(controller.settled());
    }

    function test_previewWaterfall_shortfallBranches() public {
        vm.warp(block.timestamp + 45 days);
        uint256 seniorOwed_ = 1_000_000e6 + (1_000_000e6 * COUPON_BPS * 45) / (10_000 * 365);

        // Recovery covers only part of senior: senior takes a haircut, rest zero
        AdvanceController.WaterfallResult memory r = controller.previewWaterfall(500_000e6);
        assertEq(r.seniorPaid, 500_000e6);
        assertEq(r.juniorPaid, 0);
        assertEq(r.coverReturned, 0);
        assertEq(r.juniorResidual, 0);
        assertEq(r.feeShare, 0);
        assertEq(r.seniorOwed, seniorOwed_);

        // Recovery covers senior + part of junior: junior haircut, cover untouched
        r = controller.previewWaterfall(1_100_000e6);
        assertEq(r.seniorPaid, seniorOwed_);
        assertEq(r.juniorPaid, 1_100_000e6 - seniorOwed_);
        assertEq(r.coverReturned, 0);
        assertEq(r.juniorResidual, 0);
    }

    /**
     * @notice Fuzz differential: previewWaterfall(input) must equal exactly
     * what settle() records when the controller holds `input` USDT. Varies
     * the recovery top-up (surplus path) and the coupon accrual window —
     * long delays push senior/junior into shortfall, exercising every
     * waterfall branch.
     */
    function testFuzz_previewWaterfall_matchesSettle(uint256 topUp, uint16 delayDays) public {
        topUp = bound(topUp, 0, 5_000_000e6);
        uint256 delay = bound(uint256(delayDays), 0, 2000 days);

        if (topUp > 0) usdt.mint(address(controller), topUp);
        vm.warp(block.timestamp + delay);
        vm.prank(issuerA);
        controller.triggerRedemption();

        uint256 balance = usdt.balanceOf(address(controller));
        AdvanceController.WaterfallResult memory preview = controller.previewWaterfall(balance);

        uint256 settledAt_ = block.timestamp;
        vm.prank(issuerA); // the operator settles; others wait SETTLE_GRACE
        controller.settle();

        assertEq(preview.seniorPaid, controller.totalSeniorPaid(), "seniorPaid");
        assertEq(preview.juniorPaid, controller.totalJuniorPaid(), "juniorPaid");
        assertEq(preview.coverReturned, controller.coverReturnable(), "coverReturned");
        assertEq(preview.juniorResidual, controller.totalJuniorResidual(), "juniorResidual");
        assertEq(preview.feeShare, controller.feeShare(), "feeShare");
        assertEq(preview.seniorOwed, controller.seniorOwed(), "seniorOwed");
        assertEq(preview.juniorOwed, controller.juniorOwed(), "juniorOwed");
        assertEq(controller.settledAt(), settledAt_, "settledAt");

        // Waterfall conservation: payouts never exceed what was available
        uint256 paidOut_ = controller.totalSeniorPaid() + controller.totalJuniorPaid()
            + controller.coverReturnable() + controller.totalJuniorResidual() + controller.feeShare();
        assertLe(paidOut_, balance);

        // Settle is once-only
        vm.expectRevert("settled");
        controller.settle();
    }
}
