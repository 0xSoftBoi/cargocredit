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

contract MockStable is ERC20 {
    constructor(string memory s) ERC20(s, s) {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/**
 * @notice One cargo, one lien — across markets. A USDT market and a USDC market share the
 * registries (one approval of issuers, LPs and attestors; one lien book). The same cargo
 * commitment is created on both. Only one lien can be live on it, so only one controller may
 * draw against it.
 */
contract LienBindingTest is Test {
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory usdtFactory;
    CargoFactory usdcFactory;
    MockStable usdt;
    MockStable usdc;

    address issuer = address(0x1A);
    address lp = address(0x51);
    address trader = address(0x7EAD);
    address squatter = address(0xBAD);

    bytes32 cargo = keccak256(unicode"shared-cargo-001");
    uint256 landedCost = 1_816_000e6;
    uint256 paidOut = 1_569_980e6;

    uint256 inspectorKey = 0xA11CE;
    uint256 carrierKey = 0xCA221E2;
    uint256 bankKey = 0xBA22;
    bytes32 constant ATTESTATION_TYPEHASH = keccak256(
        "Attestation(bytes32 cargo,string docType,bytes32 docHash,string role,uint64 issuedAt)"
    );

    AdvanceController onUsdt;
    AdvanceController onUsdc;

    function setUp() public {
        lienRegistry = new LienRegistry();
        attestationRegistry = new AttestationRegistry();
        issuerRegistry = new IssuerRegistry();
        lpRegistry = new LPRegistry();
        usdt = new MockStable("USDT");
        usdc = new MockStable("USDC");
        usdtFactory = new CargoFactory(address(usdt), address(lienRegistry), address(attestationRegistry), address(issuerRegistry), address(lpRegistry));
        lienRegistry.setFactory(address(usdtFactory), true);
        usdcFactory = new CargoFactory(address(usdc), address(lienRegistry), address(attestationRegistry), address(issuerRegistry), address(lpRegistry));
        lienRegistry.setFactory(address(usdcFactory), true);
        issuerRegistry.approveIssuer(issuer, "Inter-Asia Energy", "Hong Kong");
        lpRegistry.approveLP(lp, LPRegistry.Tier.INSTITUTION, "Switzerland");
        onUsdt = _createAndFund(usdtFactory, usdt);
        onUsdc = _createAndFund(usdcFactory, usdc);
        attestationRegistry.registerAttestor(vm.addr(inspectorKey), "inspector");
        attestationRegistry.registerAttestor(vm.addr(carrierKey), "carrier");
        attestationRegistry.registerAttestor(vm.addr(bankKey), "bank");
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "ebl", "carrier");
    }

    function _createAndFund(CargoFactory f, MockStable token) internal returns (AdvanceController c) {
        token.mint(issuer, 1_000_000e6);
        vm.startPrank(issuer);
        token.approve(address(f), type(uint256).max);
        c = AdvanceController(f.createCargo(
            address(0xA990), address(0), cargo, landedCost, paidOut,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            500, 800, address(0xFEE),
            NoteTransferHook.TrancheProfile.DEFAULT, NoteTransferHook.TrancheProfile.DEFAULT
        ));
        vm.stopPrank();
        token.mint(lp, 1_200_000e6);
        vm.startPrank(lp);
        token.approve(address(c), type(uint256).max);
        c.subscribe(1_200_000, 0, 1_200_000e6);
        vm.stopPrank();
    }

    function _attest(uint256 key, string memory docType, string memory role) internal {
        bytes32 docHash = keccak256(bytes(string.concat(docType, "-doc")));
        bytes32 structHash = keccak256(abi.encode(ATTESTATION_TYPEHASH, cargo, keccak256(bytes(docType)), docHash, keccak256(bytes(role)), uint64(1_000_000)));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", attestationRegistry.domainSeparator(), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        attestationRegistry.attest(cargo, docType, docHash, role, 1_000_000, abi.encodePacked(r, s, v));
    }

    /// The controller that takes the lien can draw; the other market cannot finance the same cargo.
    function test_oneLien_onlyItsControllerCanDraw() public {
        vm.prank(issuer);
        onUsdt.requestLien();
        assertEq(lienRegistry.lienHolder(cargo), address(onUsdt));

        vm.prank(issuer);
        onUsdt.drawdown(trader, 1_200_000e6);

        vm.prank(issuer);
        vm.expectRevert(AdvanceController.NoLien.selector);
        onUsdc.drawdown(trader, 1_200_000e6);

        vm.prank(issuer);
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        onUsdc.requestLien();

        assertEq(usdt.balanceOf(trader) + usdc.balanceOf(trader), 1_200_000e6, "financed once, not twice");
    }

    /// Nobody outside the authorized registrars can take a lien: a public commitment cannot be squatted.
    function test_squatterCannotTakeLien() public {
        vm.prank(squatter);
        vm.expectRevert(LienRegistry.NotRegistrar.selector);
        lienRegistry.requestLien(cargo, uint64(block.timestamp + 90 days));
        vm.prank(issuer);
        onUsdt.requestLien();
        assertEq(lienRegistry.lienHolder(cargo), address(onUsdt));
    }

    /// Only an approved factory can authorize registrars, so a rogue factory cannot mint squatters.
    function test_unapprovedFactoryCannotAuthorize() public {
        vm.prank(squatter);
        vm.expectRevert(LienRegistry.NotFactory.selector);
        lienRegistry.authorizeRegistrar(squatter);
    }

    /// A lien held by any other registrar (e.g. an outside lender) does not let this controller draw.
    function test_lienHeldByAnotherAddress_doesNotCount() public {
        address lender = address(0x1E7D);
        lienRegistry.setRegistrar(lender, true);
        vm.prank(lender);
        lienRegistry.requestLien(cargo, uint64(block.timestamp + 90 days));
        vm.prank(issuer);
        vm.expectRevert(AdvanceController.NoLien.selector);
        onUsdt.drawdown(trader, 1_000e6);
    }

    /// While an advance is unpaid the lien neither lapses nor can be released, so no second
    /// market can finance the cargo.
    function test_unpaidAdvance_keepsLien() public {
        vm.startPrank(issuer);
        onUsdt.requestLien();
        onUsdt.drawdown(trader, 1_000e6);
        vm.warp(block.timestamp + 3650 days);
        assertEq(lienRegistry.lienHolder(cargo), address(onUsdt), "lien must not lapse");
        onUsdt.triggerRedemption();
        vm.expectRevert(AdvanceController.NotSettled.selector);
        onUsdt.releaseLien();
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        onUsdc.requestLien();
        vm.stopPrank();
    }

    /// Only the operator can make the controller take a lien.
    function test_requestLien_operatorOnly() public {
        vm.prank(squatter);
        vm.expectRevert();
        onUsdt.requestLien();
    }

    /// Once the waterfall has settled the controller can release its lien so the cargo can be
    /// financed again.
    function test_releaseLien_afterSettlement() public {
        vm.startPrank(issuer);
        onUsdt.requestLien();
        vm.expectRevert(AdvanceController.NotSettled.selector);
        onUsdt.releaseLien();
        onUsdt.triggerRedemption();
        onUsdt.settle();
        onUsdt.releaseLien();
        onUsdc.requestLien();
        vm.stopPrank();
        assertEq(lienRegistry.lienHolder(cargo), address(onUsdc));
    }
}
