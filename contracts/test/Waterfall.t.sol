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

contract MockUSDT3 is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

contract WaterfallTest is Test {
    MockUSDT3 usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;

    address issuerA = address(0x1A);
    address approver = address(0xA990);
    address lpSenior = address(0x51);
    address lpJunior = address(0x6A);
    address trader = address(0x7EAD);
    address feeRecipient = address(0xFEE);

    bytes32 cargo = keccak256(unicode"waterfall-cargo-001");
    uint256 landedCost = 1_816_000e6;
    uint256 paidOut = 1_569_980e6;
    uint256 constant COVER_BPS = 500; // 5% -> 90,800 USDT
    uint256 constant COUPON_BPS = 800; // 8% p.a.

    uint256 inspectorKey = 0xA11CE;
    uint256 carrierKey = 0xCA221E2;
    uint256 bankKey = 0xBA22;

    bytes32 constant ATTESTATION_TYPEHASH = keccak256(
        "Attestation(bytes32 cargo,string docType,bytes32 docHash,string role,uint64 issuedAt)"
    );

    AdvanceController controller;

    function setUp() public {
        usdt = new MockUSDT3();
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
            approver, address(0), cargo, landedCost, paidOut,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        controller = AdvanceController(c);

        // LPs subscribe: 1M senior (INSTITUTION minimum), 200k junior (ACCREDITED minimum)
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

        // Attestations -> 80% advance; lien; draw 60k to trader
        address inspector = vm.addr(inspectorKey);
        address carrier = vm.addr(carrierKey);
        address bank = vm.addr(bankKey);
        attestationRegistry.registerAttestor(inspector, "inspector");
        attestationRegistry.registerAttestor(carrier, "carrier");
        attestationRegistry.registerAttestor(bank, "bank");
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "ebl", "carrier");
        vm.prank(issuerA);
        controller.requestLien();
        vm.prank(issuerA);
        controller.drawdown(trader, 1_200_000e6);
        // Controller now holds only the 90,800 cover
        assertEq(usdt.balanceOf(address(controller)), 90_800e6);
    }

    function _attest(uint256 key, string memory docType, string memory role) internal {
        bytes32 docHash = keccak256(bytes(string.concat(docType, "-doc")));
        bytes32 structHash = keccak256(
            abi.encode(
                ATTESTATION_TYPEHASH, cargo,
                keccak256(bytes(docType)), docHash,
                keccak256(bytes(role)), uint64(1_000_000)
            )
        );
        bytes32 digest = keccak256(
            abi.encodePacked("\x19\x01", attestationRegistry.domainSeparator(), structHash)
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        attestationRegistry.attest(
            cargo, docType, docHash, role, 1_000_000, abi.encodePacked(r, s, v)
        );
    }

    /// @notice Full repayment: LC pays 65k; everyone whole, cover returned, residual split.
    function test_waterfall_fullRepayment() public {
        vm.warp(block.timestamp + 90 days);
        vm.prank(issuerA);
        controller.triggerRedemption();

        // LC payment arrives: 1.3M collections
        usdt.mint(address(controller), 1_300_000e6);
        vm.prank(issuerA); // the operator settles; others wait SETTLE_GRACE
        controller.settle();

        // Senior owed: 1,000,000 principal + 90d coupon at 8% = 19,726.027397 USDT
        uint256 expectedSenior = 1_000_000e6 + 19_726_027_397;
        assertEq(controller.totalSeniorPaid(), expectedSenior);
        assertEq(controller.totalJuniorPaid(), 200_000e6);
        assertEq(controller.coverReturnable(), 90_800e6);

        uint256 expectedResidual = 1_300_000e6 + 90_800e6 - expectedSenior - 200_000e6 - 90_800e6;
        assertEq(controller.totalJuniorResidual(), (expectedResidual * 85) / 100);
        assertEq(controller.feeShare(), expectedResidual - (expectedResidual * 85) / 100);

        uint256 balBefore = usdt.balanceOf(lpSenior);
        vm.prank(lpSenior);
        controller.claim();
        assertEq(usdt.balanceOf(lpSenior) - balBefore, expectedSenior);

        balBefore = usdt.balanceOf(lpJunior);
        vm.prank(lpJunior);
        controller.claim();
        assertEq(usdt.balanceOf(lpJunior) - balBefore, 200_000e6 + (expectedResidual * 85) / 100);

        vm.prank(issuerA);
        controller.claimCover();
        assertEq(usdt.balanceOf(issuerA), 2_000_000e6 - 90_800e6 + 90_800e6);

        vm.prank(feeRecipient);
        controller.claimFee();
        assertEq(usdt.balanceOf(feeRecipient), expectedResidual - (expectedResidual * 85) / 100);

        // Notes burned
        assertEq(controller.seniorNote().totalSupply(), 0);
        assertEq(controller.juniorNote().totalSupply(), 0);
    }

    /// @notice Loss: LC pays only 1.1M. Cover (90,800) absorbs first, junior takes the rest.
    function test_waterfall_coverAbsorbsFirstLoss() public {
        vm.warp(block.timestamp + 90 days);
        vm.prank(issuerA);
        controller.triggerRedemption();

        usdt.mint(address(controller), 1_100_000e6);
        vm.prank(issuerA); // the operator settles; others wait SETTLE_GRACE
        controller.settle();

        uint256 expectedSenior = 1_000_000e6 + 19_726_027_397;
        assertEq(controller.totalSeniorPaid(), expectedSenior); // senior whole
        // Junior haircut: available 1,190,800 - senior 1,019,726.03 = 171,073.97 of 200,000
        uint256 expectedJunior = 1_190_800e6 - expectedSenior;
        assertEq(controller.totalJuniorPaid(), expectedJunior);
        assertTrue(expectedJunior < 200_000e6);
        assertEq(controller.coverReturnable(), 0); // cover fully consumed
        assertEq(controller.totalJuniorResidual(), 0);
        assertEq(controller.feeShare(), 0);

        vm.prank(lpJunior);
        controller.claim();
        assertEq(usdt.balanceOf(lpJunior), expectedJunior);
    }

    function test_waterfall_doubleSettleReverted() public {
        vm.prank(issuerA);
        controller.triggerRedemption();
        vm.prank(issuerA); // the operator settles; others wait SETTLE_GRACE
        controller.settle();
        vm.expectRevert("settled");
        controller.settle();
    }

    function test_waterfall_claimBeforeSettleReverted() public {
        vm.prank(lpSenior);
        vm.expectRevert("not settled");
        controller.claim();
    }

    function test_noSubscribeOrDrawdownAfterRedemption() public {
        vm.prank(issuerA);
        controller.triggerRedemption();
        usdt.mint(lpSenior, 1_000e6);
        vm.startPrank(lpSenior);
        usdt.approve(address(controller), 1_000e6);
        vm.expectRevert(AdvanceController.AlreadyTriggered.selector);
        controller.subscribe(1_000, 0, 1_000e6);
        vm.stopPrank();
        vm.prank(issuerA);
        vm.expectRevert(AdvanceController.AlreadyTriggered.selector);
        controller.drawdown(trader, 1e6);
    }

    /// @notice Liveness: anyone can trigger redemption after legal final
    /// (notes' legalFinal = +180d in setUp); before that it reverts.
    function test_redemption_permissionlessAfterLegalFinal() public {
        address stranger = address(0xBEEF);

        vm.prank(stranger);
        vm.expectRevert("before legal final");
        controller.triggerRedemptionAfterLegalFinal();

        vm.warp(block.timestamp + 181 days);
        vm.prank(stranger);
        controller.triggerRedemptionAfterLegalFinal();
        assertEq(controller.redeemedAt(), block.timestamp);

        // Second trigger reverts, whichever path
        vm.prank(stranger);
        vm.expectRevert(AdvanceController.AlreadyTriggered.selector);
        controller.triggerRedemptionAfterLegalFinal();
        vm.prank(issuerA);
        vm.expectRevert(AdvanceController.AlreadyTriggered.selector);
        controller.triggerRedemption();
    }
}
