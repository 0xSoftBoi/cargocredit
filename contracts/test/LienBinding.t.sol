// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { IAccessControl } from "@openzeppelin/contracts/access/IAccessControl.sol";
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
        usdcFactory = new CargoFactory(address(usdc), address(lienRegistry), address(attestationRegistry), address(issuerRegistry), address(lpRegistry));
        lienRegistry.grantRole(lienRegistry.FACTORY_ROLE(), address(usdtFactory));
        lienRegistry.grantRole(lienRegistry.FACTORY_ROLE(), address(usdcFactory));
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
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
        assertEq(lienRegistry.lienHolder(cargo), address(onUsdt));

        vm.prank(issuer);
        onUsdt.drawdown(trader, 1_200_000e6);

        vm.prank(issuer);
        vm.expectRevert(AdvanceController.NoLien.selector);
        onUsdc.drawdown(trader, 1_200_000e6);

        vm.prank(issuer);
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        onUsdc.requestLien(uint64(block.timestamp + 90 days));

        assertEq(usdt.balanceOf(trader) + usdc.balanceOf(trader), 1_200_000e6, "financed once, not twice");
    }

    /// A lien held by another address (here an approved outside lender) does not let this
    /// controller draw, and stops it taking its own.
    function test_lienHeldByAnotherAddress_doesNotCount() public {
        address bank = address(0xBA2C);
        lienRegistry.grantRole(lienRegistry.LENDER_ROLE(), bank);
        vm.prank(bank);
        lienRegistry.requestLien(cargo, uint64(block.timestamp + 90 days));
        vm.startPrank(issuer);
        vm.expectRevert(AdvanceController.NoLien.selector);
        onUsdt.drawdown(trader, 1_000e6);
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
        vm.stopPrank();
    }

    /// The squatting attack: a third party reads the commitment from CargoCreated (or the
    /// mempool) and races to take the lien with a long expiry. It is refused, and the cargo's
    /// own controller then takes the lien and draws.
    function test_squatter_cannotBlockFinancing() public {
        vm.prank(squatter);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        lienRegistry.requestLien(cargo, type(uint64).max);

        vm.startPrank(issuer);
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
        onUsdt.drawdown(trader, 1_200_000e6);
        vm.stopPrank();
        assertEq(usdt.balanceOf(trader), 1_200_000e6);
    }

    /// Both factories registered their own controller for the shared commitment.
    function test_bothFactories_registeredTheirControllers() public view {
        assertEq(lienRegistry.controllerCargo(address(onUsdt)), cargo);
        assertEq(lienRegistry.controllerCargo(address(onUsdc)), cargo);
        assertEq(lienRegistry.controllerFactory(address(onUsdt)), address(usdtFactory));
        assertEq(lienRegistry.controllerFactory(address(onUsdc)), address(usdcFactory));
        assertTrue(lienRegistry.canRequestLien(address(onUsdt), cargo));
        assertTrue(lienRegistry.canRequestLien(address(onUsdc), cargo));
        assertFalse(lienRegistry.canRequestLien(squatter, cargo));
    }

    /// Either market's controller may take the lien first; whichever does, the other is
    /// refused. After release, the other market can finance the cargo.
    function test_otherMarket_canTakeLienAfterRelease() public {
        vm.startPrank(issuer);
        onUsdc.requestLien(uint64(block.timestamp + 90 days));
        vm.expectRevert(LienRegistry.AlreadyPledged.selector);
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
        onUsdc.triggerRedemption();
        onUsdc.releaseLien();
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
        vm.stopPrank();
        assertEq(lienRegistry.lienHolder(cargo), address(onUsdt));
    }

    /// A factory without FACTORY_ROLE on the registry cannot create cargos (it could not
    /// bind their controllers), so nothing ships with an unlienable controller.
    function test_unregisteredFactory_cannotCreateCargo() public {
        CargoFactory rogue = new CargoFactory(address(usdt), address(lienRegistry), address(attestationRegistry), address(issuerRegistry), address(lpRegistry));
        usdt.mint(issuer, 1_000_000e6);
        vm.startPrank(issuer);
        usdt.approve(address(rogue), type(uint256).max);
        vm.expectRevert(abi.encodeWithSelector(
            IAccessControl.AccessControlUnauthorizedAccount.selector, address(rogue), lienRegistry.FACTORY_ROLE()
        ));
        rogue.createCargo(
            address(0xA990), address(0), keccak256("rogue-cargo"), landedCost, paidOut,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            500, 800, address(0xFEE),
            NoteTransferHook.TrancheProfile.DEFAULT, NoteTransferHook.TrancheProfile.DEFAULT
        );
        vm.stopPrank();
    }

    /// Revoking a factory's role stops its controllers taking new liens.
    function test_revokedFactory_controllerCannotTakeLien() public {
        lienRegistry.revokeRole(lienRegistry.FACTORY_ROLE(), address(usdcFactory));
        vm.startPrank(issuer);
        vm.expectRevert(LienRegistry.NotAuthorizedRequester.selector);
        onUsdc.requestLien(uint64(block.timestamp + 90 days));
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
        vm.stopPrank();
    }

    /// Only the operator can make the controller take a lien.
    function test_requestLien_operatorOnly() public {
        vm.prank(squatter);
        vm.expectRevert();
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
    }

    /// After redemption the controller can release its lien so the cargo can be financed again.
    function test_releaseLien_afterRedemption() public {
        vm.startPrank(issuer);
        onUsdt.requestLien(uint64(block.timestamp + 90 days));
        vm.expectRevert(AdvanceController.NotTriggered.selector);
        onUsdt.releaseLien();
        onUsdt.triggerRedemption();
        onUsdt.releaseLien();
        vm.stopPrank();
        assertEq(lienRegistry.lienHolder(cargo), address(0));
    }
}
