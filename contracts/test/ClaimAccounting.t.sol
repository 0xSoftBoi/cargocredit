// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { WaterfallTest } from "./Waterfall.t.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { AdvanceController } from "../src/AdvanceController.sol";

/**
 * @notice Claims with several holders per tranche: every holder gets exactly its pro-rata share,
 * whatever order they claim in, and the controller stays solvent for every claim, the issuer's
 * cover and the Manager's fee.
 * @dev Reuses WaterfallTest's cargo (1M senior, 200k junior, 1.2M drawn, 90,800 cover).
 */
contract ClaimAccountingTest is WaterfallTest {
    address lpSenior2 = address(0x52);
    address lpJunior2 = address(0x6B);
    address stranger = address(0x5717);

    function _addHolders() internal {
        lpRegistry.approveLP(lpSenior2, LPRegistry.Tier.INSTITUTION, "Switzerland");
        lpRegistry.approveLP(lpJunior2, LPRegistry.Tier.ACCREDITED, "Singapore");
        usdt.mint(lpSenior2, 1_000_000e6);
        usdt.mint(lpJunior2, 200_000e6);
        vm.startPrank(lpSenior2);
        usdt.approve(address(controller), 1_000_000e6);
        controller.subscribe(1_000_000, 0, 1_000_000e6);
        vm.stopPrank();
        vm.startPrank(lpJunior2);
        usdt.approve(address(controller), 200_000e6);
        controller.subscribe(0, 200_000, 200_000e6);
        vm.stopPrank();
    }

    function _claim(address who) internal returns (uint256 got) {
        uint256 before = usdt.balanceOf(who);
        vm.prank(who);
        controller.claim();
        got = usdt.balanceOf(who) - before;
    }

    /// Two holders per tranche, full repayment: equal holders are paid equally, and the last
    /// claims (cover, fee) still succeed.
    function test_claims_proRata_andSolvent() public {
        _addHolders();
        vm.warp(block.timestamp + 90 days);
        vm.prank(issuerA);
        controller.triggerRedemption();
        usdt.mint(address(controller), 1_300_000e6);
        vm.prank(issuerA);
        controller.settle();

        uint256 s1 = _claim(lpSenior);
        uint256 s2 = _claim(lpSenior2);
        assertEq(s1, s2, "equal senior holders paid equally");
        assertApproxEqAbs(s1 + s2, controller.totalSeniorPaid(), 2, "senior leg paid once (to rounding)");

        uint256 j1 = _claim(lpJunior);
        uint256 j2 = _claim(lpJunior2);
        assertEq(j1, j2, "equal junior holders paid equally");
        assertApproxEqAbs(j1 + j2, controller.totalJuniorPaid() + controller.totalJuniorResidual(), 4);

        vm.prank(issuerA);
        controller.claimCover();
        vm.prank(feeRecipient);
        controller.claimFee();
        assertLe(usdt.balanceOf(address(controller)), 4, "only rounding dust left");
    }

    /// A shortfall: claim order must not change who absorbs the loss.
    function test_claims_orderIndependent_onShortfall() public {
        _addHolders();
        vm.prank(issuerA);
        controller.triggerRedemption();
        usdt.mint(address(controller), 300_000e6); // well short of 2M senior
        vm.prank(issuerA);
        controller.settle();
        uint256 s2 = _claim(lpSenior2);
        uint256 s1 = _claim(lpSenior);
        assertEq(s1, s2);
        assertApproxEqAbs(s1 + s2, controller.totalSeniorPaid(), 2);
    }

    /// Nobody but the operator can settle until the grace period has passed, so a stranger
    /// cannot settle between the trigger and the collections arriving.
    function test_settle_strangerMustWaitForGrace() public {
        vm.prank(issuerA);
        controller.triggerRedemption();
        vm.prank(stranger);
        vm.expectRevert();
        controller.settle();

        usdt.mint(address(controller), 1_300_000e6); // collections land
        vm.warp(block.timestamp + controller.SETTLE_GRACE());
        vm.prank(stranger);
        controller.settle();
        assertEq(controller.totalSeniorPaid(), controller.seniorOwed());
    }
}
