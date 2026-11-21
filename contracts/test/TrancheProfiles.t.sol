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

contract MockUSDT6 is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/// @notice Tests for per-tranche restriction profiles (competitor parity gap
/// #4): the 506(c)/Reg S dual-tranche design — e.g. senior = NON_US_ONLY
/// (Reg S), junior = ACCREDITED_ONLY (506(c)) — enforced in the transfer hook.
contract TrancheProfilesTest is Test {
    MockUSDT6 usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;

    address issuerA = address(0x1A);
    address approver = address(0xA990);
    address stranger = address(0xBEAD);
    // ACCREDITED individuals: one US person, two non-US
    address lpUS = address(0x501);
    address lpSG = address(0x502);
    address lpSG2 = address(0x503);
    // INSTITUTION, non-US
    address lpCH = address(0x504);
    address feeRecipient = address(0xFEE);

    function setUp() public {
        usdt = new MockUSDT6();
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
        lpRegistry.approveLP(lpUS, LPRegistry.Tier.ACCREDITED, "United States");
        lpRegistry.approveLP(lpSG, LPRegistry.Tier.ACCREDITED, "Singapore");
        lpRegistry.approveLP(lpSG2, LPRegistry.Tier.ACCREDITED, "Singapore");
        lpRegistry.approveLP(lpCH, LPRegistry.Tier.INSTITUTION, "Switzerland");
        // Onboarding flags the US person (cf. waitlist `us_person`)
        lpRegistry.setUSPerson(lpUS, true);

        usdt.mint(issuerA, 2_000_000e6);
        vm.prank(issuerA);
        usdt.approve(address(factory), type(uint256).max);
    }

    function _createCargo(
        NoteTransferHook.TrancheProfile seniorProfile,
        NoteTransferHook.TrancheProfile juniorProfile
    ) internal returns (AdvanceController controller, NoteTransferHook hook) {
        vm.prank(issuerA);
        address c = factory.createCargo(
            approver, address(0), keccak256(abi.encode(seniorProfile, juniorProfile, block.timestamp)),
            1_000_000e6, 900_000e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            500, 800, feeRecipient,
            seniorProfile, juniorProfile
        );
        controller = AdvanceController(c);
        hook = NoteTransferHook(address(controller.seniorNote().hook()));
    }

    function _subscribe(address lp, AdvanceController controller, uint256 seniorNotes, uint256 juniorNotes)
        internal
    {
        uint256 usdtIn = (seniorNotes + juniorNotes) * 1e6;
        usdt.mint(lp, usdtIn);
        vm.startPrank(lp);
        usdt.approve(address(controller), usdtIn);
        controller.subscribe(seniorNotes, juniorNotes, usdtIn);
        vm.stopPrank();
    }

    // --- factory wiring ---

    function test_factorySetsProfilesAtCreation() public {
        (AdvanceController controller, NoteTransferHook hook) = _createCargo(
            NoteTransferHook.TrancheProfile.NON_US_ONLY,
            NoteTransferHook.TrancheProfile.ACCREDITED_ONLY
        );
        assertTrue(
            hook.profileOf(address(controller.seniorNote())) == NoteTransferHook.TrancheProfile.NON_US_ONLY
        );
        assertTrue(
            hook.profileOf(address(controller.juniorNote()))
                == NoteTransferHook.TrancheProfile.ACCREDITED_ONLY
        );
    }

    function test_defaultProfileIsBackwardCompatible() public {
        (AdvanceController controller,) = _createCargo(
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        // Any approved LP — either tier — can hold and move notes, as before
        _subscribe(lpSG, controller, 200_000, 0);
        CargoNote senior = controller.seniorNote();
        vm.prank(lpSG);
        senior.transfer(lpCH, 1_000);
        assertEq(senior.balanceOf(lpCH), 1_000);
        // Non-LPs are still blocked, exactly as before profiles existed
        vm.prank(lpSG);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        senior.transfer(stranger, 1_000);
    }

    // --- NON_US_ONLY (Reg S senior) ---

    function test_nonUSOnly_blocksUSPerson() public {
        (AdvanceController controller,) = _createCargo(
            NoteTransferHook.TrancheProfile.NON_US_ONLY,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        CargoNote senior = controller.seniorNote();

        // Non-US accredited LP subscribes fine
        _subscribe(lpSG, controller, 200_000, 0);
        assertEq(senior.balanceOf(lpSG), 200_000);

        // US person cannot receive (mint-time and transfer-time enforcement)
        usdt.mint(lpUS, 200_000e6);
        vm.startPrank(lpUS);
        usdt.approve(address(controller), 200_000e6);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        controller.subscribe(200_000, 0, 200_000e6);
        vm.stopPrank();

        vm.prank(lpSG);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        senior.transfer(lpUS, 1_000);

        // Non-US -> non-US transfer works
        vm.prank(lpSG);
        senior.transfer(lpSG2, 1_000);
        assertEq(senior.balanceOf(lpSG2), 1_000);
    }

    // --- ACCREDITED_ONLY (506(c) junior) ---

    function test_accreditedOnly_blocksInstitution() public {
        (AdvanceController controller,) = _createCargo(
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.ACCREDITED_ONLY
        );
        CargoNote junior = controller.juniorNote();

        // Accredited individual subscribes fine
        _subscribe(lpSG, controller, 0, 200_000);
        assertEq(junior.balanceOf(lpSG), 200_000);

        // Institution cannot mint or receive the 506(c)-individual tranche
        usdt.mint(lpCH, 1_000_000e6);
        vm.startPrank(lpCH);
        usdt.approve(address(controller), 1_000_000e6);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        controller.subscribe(0, 1_000_000, 1_000_000e6);
        vm.stopPrank();

        vm.prank(lpSG);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        junior.transfer(lpCH, 1_000);

        // Accredited -> accredited works
        vm.prank(lpSG);
        junior.transfer(lpSG2, 1_000);
        assertEq(junior.balanceOf(lpSG2), 1_000);
    }

    // --- INSTITUTION_ONLY ---

    function test_institutionOnly() public {
        (AdvanceController controller,) = _createCargo(
            NoteTransferHook.TrancheProfile.INSTITUTION_ONLY,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        CargoNote senior = controller.seniorNote();

        // Accredited individual blocked...
        usdt.mint(lpSG, 200_000e6);
        vm.startPrank(lpSG);
        usdt.approve(address(controller), 200_000e6);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        controller.subscribe(200_000, 0, 200_000e6);
        vm.stopPrank();

        // ...institution admitted
        _subscribe(lpCH, controller, 1_000_000, 0);
        assertEq(senior.balanceOf(lpCH), 1_000_000);
    }

    // --- usPerson flag (LPRegistry) ---

    function test_usPerson_defaultsFalse() public view {
        assertFalse(lpRegistry.getLP(lpSG).usPerson);
        assertTrue(lpRegistry.getLP(lpUS).usPerson);
    }

    function test_setUSPerson_accessControl() public {
        // Hoist the getter: calling it after vm.prank would consume the prank
        bytes32 approverRole = lpRegistry.APPROVER_ROLE();
        // Stranger (no APPROVER_ROLE) cannot flag
        vm.prank(stranger);
        vm.expectRevert(
            abi.encodeWithSignature(
                "AccessControlUnauthorizedAccount(address,bytes32)",
                stranger,
                approverRole
            )
        );
        lpRegistry.setUSPerson(lpSG, true);

        // Unregistered wallet cannot be flagged
        vm.expectRevert("not registered");
        lpRegistry.setUSPerson(stranger, true);

        // Approver can set and clear
        lpRegistry.setUSPerson(lpSG, true);
        assertTrue(lpRegistry.getLP(lpSG).usPerson);
        lpRegistry.setUSPerson(lpSG, false);
        assertFalse(lpRegistry.getLP(lpSG).usPerson);
    }

    // --- profile management ---

    function test_setTrancheProfile_accessControlAndUpdate() public {
        (AdvanceController controller, NoteTransferHook hook) = _createCargo(
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        CargoNote junior = controller.juniorNote();
        _subscribe(lpSG, controller, 0, 200_000);

        // Hoist the getter: calling it after vm.prank would consume the prank
        bytes32 managerRole = hook.MANAGER_ROLE();
        // Stranger cannot change profiles
        vm.prank(stranger);
        vm.expectRevert(
            abi.encodeWithSignature(
                "AccessControlUnauthorizedAccount(address,bytes32)",
                stranger,
                managerRole
            )
        );
        hook.setTrancheProfile(address(junior), NoteTransferHook.TrancheProfile.INSTITUTION_ONLY);

        // Approver (hook manager) tightens the junior tranche post-creation...
        vm.prank(approver);
        hook.setTrancheProfile(address(junior), NoteTransferHook.TrancheProfile.INSTITUTION_ONLY);
        assertTrue(
            hook.profileOf(address(junior)) == NoteTransferHook.TrancheProfile.INSTITUTION_ONLY
        );

        // ...and enforcement follows immediately
        vm.prank(lpSG);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        junior.transfer(lpSG2, 1_000);
    }

    function test_freezeAppliesRegardlessOfProfile() public {
        (AdvanceController controller, NoteTransferHook hook) = _createCargo(
            NoteTransferHook.TrancheProfile.NON_US_ONLY,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        CargoNote senior = controller.seniorNote();
        _subscribe(lpSG, controller, 200_000, 0);

        vm.prank(approver);
        hook.freeze(address(senior), lpSG);
        vm.prank(lpSG);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        senior.transfer(lpSG2, 1_000);

        vm.prank(approver);
        hook.unfreeze(address(senior), lpSG);
        vm.prank(lpSG);
        senior.transfer(lpSG2, 1_000);
        assertEq(senior.balanceOf(lpSG2), 1_000);
    }
}
