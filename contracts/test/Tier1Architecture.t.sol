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
import { IZKAdvanceVerifier } from "../src/interfaces/IZKAdvanceVerifier.sol";

contract MockUSDT5 is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/// @notice Mock verifier: accepts every proof. Lets tests exercise the
/// controller's on-chain enforcement (bindings, monotonicity, expiry)
/// without the real Honk circuit; the real verifier drops in at the
/// feat/tier1-zk integration step with the same IZKAdvanceVerifier ABI.
contract MockVerifier is IZKAdvanceVerifier {
    function verify(bytes calldata, bytes32[] calldata)
        external
        pure
        override
        returns (bool)
    {
        return true;
    }
}

/**
 * @notice Tests for the tier-1 trust architecture:
 *   - CargoFactory role table (approver holds lender-adverse powers)
 *   - Immutable ZK verifier
 *   - Timelocked admin setters (48h)
 *   - EMERGENCY_ROLE instant ZK pause
 *   - ZK content monotonicity (min_issued_at)
 *   - Root rotation invalidates the recorded rate
 *   - reactivateLP round-trip
 */
contract Tier1ArchitectureTest is Test {
    MockUSDT5 usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;

    address issuerA = address(0x1A);
    address approver = address(0xA990);
    address lp1 = address(0x1A2B);
    address stranger = address(0xBE);
    address feeRecipient = address(0xFEE);

    uint256 constant COVER_BPS = 500;
    uint256 constant COUPON_BPS = 800;

    function setUp() public {
        usdt = new MockUSDT5();
        lienRegistry = new LienRegistry();
        attestationRegistry = new AttestationRegistry();
        issuerRegistry = new IssuerRegistry();
        lpRegistry = new LPRegistry();
        factory = new CargoFactory(
            address(usdt),
            address(lienRegistry),
            address(attestationRegistry),
            address(issuerRegistry),
            address(lpRegistry)
        );
        lienRegistry.grantRole(lienRegistry.FACTORY_ROLE(), address(factory));
        issuerRegistry.approveIssuer(issuerA, "Inter-Asia Energy", "Hong Kong");
        lpRegistry.approveLP(lp1, LPRegistry.Tier.INSTITUTION, "Switzerland");
        usdt.mint(issuerA, 2_000_000e6);
        vm.prank(issuerA);
        usdt.approve(address(factory), type(uint256).max);
    }

    function _createCargo(bytes32 cargoId, address zkVerifier)
        internal
        returns (AdvanceController)
    {
        vm.prank(issuerA);
        address c = factory.createCargo(
            approver,
            zkVerifier,
            cargoId,
            1_000_000e6,
            900_000e6,
            "SNR",
            "SNR",
            "JNR",
            "JNR",
            1e6,
            uint64(block.timestamp + 90 days),
            COVER_BPS,
            COUPON_BPS,
            feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        return AdvanceController(c);
    }

    function _hookOf(AdvanceController c) internal view returns (NoteTransferHook) {
        return NoteTransferHook(address(c.seniorNote().hook()));
    }

    /// @notice 68-field inputs matching the tier-1 circuit layout.
    function _zkInputs(AdvanceController c, bytes32 root, uint64 minIssuedAt, uint256 rate)
        internal
        view
        returns (bytes32[] memory pi)
    {
        pi = new bytes32[](68);
        bytes32 cargo = c.cargo();
        for (uint256 i = 0; i < 32; i++) {
            pi[i] = bytes32(uint256(uint8(cargo[i])));
        }
        pi[32] = root;
        bytes32 dom = c.domainSeparator();
        for (uint256 i = 0; i < 32; i++) {
            pi[33 + i] = bytes32(uint256(uint8(dom[i])));
        }
        pi[65] = bytes32(block.timestamp);
        pi[66] = bytes32(uint256(minIssuedAt));
        pi[67] = bytes32(rate);
    }

    /// @notice Forward time. NOTE: written as two steps because
    /// `vm.warp(block.timestamp + X)` inline miscompiles under via_ir in
    /// some call contexts (warp silently no-ops); the local works reliably.
    function _warpForward(uint256 delta) internal {
        uint256 t = block.timestamp + delta;
        vm.warp(t);
    }

    function _anchorRoot(AdvanceController c, bytes32 root) internal {
        vm.prank(issuerA);
        c.proposeAttestorRegistryRoot(root);
        _warpForward(48 hours + 1);
        vm.prank(issuerA);
        c.applyAttestorRegistryRoot();
    }

    // ------------------------------------------------------------------
    // Factory role table
    // ------------------------------------------------------------------

    function test_roleTable_zeroApproverReverts() public {
        vm.prank(issuerA);
        vm.expectRevert(CargoFactory.ZeroApprover.selector);
        factory.createCargo(
            address(0),
            address(0),
            keccak256("zero-approver"),
            1_000_000e6,
            900_000e6,
            "SNR", "SNR", "JNR", "JNR", 1e6,
            uint64(block.timestamp + 90 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
    }

    function test_roleTable_everyHolder() public {
        AdvanceController c = _createCargo(keccak256("roles"), address(0));
        NoteTransferHook hook = _hookOf(c);

        // Controller: issuer holds admin + operator (economic control).
        assertTrue(c.hasRole(c.DEFAULT_ADMIN_ROLE(), issuerA), "issuer admin");
        assertTrue(c.hasRole(c.OPERATOR_ROLE(), issuerA), "issuer operator");
        // Approver holds the emergency role — and only the approver.
        assertTrue(c.hasRole(c.EMERGENCY_ROLE(), approver), "approver emergency");
        assertFalse(c.hasRole(c.EMERGENCY_ROLE(), issuerA), "issuer not emergency");
        assertFalse(c.hasRole(c.EMERGENCY_ROLE(), address(factory)), "factory not emergency");
        // Factory keeps NOTHING on the controller (admin + operator renounced).
        assertFalse(c.hasRole(c.DEFAULT_ADMIN_ROLE(), address(factory)), "factory not admin");
        assertFalse(c.hasRole(c.OPERATOR_ROLE(), address(factory)), "factory not operator");

        // Hook: approver holds admin + manager (freeze). Issuer holds neither.
        assertTrue(hook.hasRole(hook.DEFAULT_ADMIN_ROLE(), approver), "approver hook admin");
        assertTrue(hook.hasRole(hook.MANAGER_ROLE(), approver), "approver hook manager");
        assertFalse(hook.hasRole(hook.DEFAULT_ADMIN_ROLE(), issuerA), "issuer not hook admin");
        assertFalse(hook.hasRole(hook.MANAGER_ROLE(), issuerA), "issuer not hook manager");
        // Factory keeps NOTHING on the hook either.
        assertFalse(hook.hasRole(hook.DEFAULT_ADMIN_ROLE(), address(factory)), "factory not hook admin");
        assertFalse(hook.hasRole(hook.MANAGER_ROLE(), address(factory)), "factory not hook manager");
    }

    function test_issuerCannotFreeze_approverCan() public {
        AdvanceController c = _createCargo(keccak256("freeze-roles"), address(0));
        NoteTransferHook hook = _hookOf(c);
        address senior = address(c.seniorNote());

        bytes32 managerRole = hook.MANAGER_ROLE();
        vm.prank(issuerA);
        vm.expectRevert(
            abi.encodeWithSignature(
                "AccessControlUnauthorizedAccount(address,bytes32)",
                issuerA,
                managerRole
            )
        );
        hook.freeze(senior, lp1);

        vm.prank(approver);
        hook.freeze(senior, lp1);
        assertTrue(hook.frozen(senior, lp1), "frozen by approver");
        vm.prank(approver);
        hook.unfreeze(senior, lp1);
        assertFalse(hook.frozen(senior, lp1), "unfrozen by approver");
    }

    // ------------------------------------------------------------------
    // Timelocked admin setters
    // ------------------------------------------------------------------

    function test_timelock_rootRotation() public {
        AdvanceController c = _createCargo(keccak256("timelock-root"), address(0));
        bytes32 root = keccak256("root-1");

        // Non-admin cannot propose.
        vm.prank(stranger);
        vm.expectRevert();
        c.proposeAttestorRegistryRoot(root);

        // Propose emits with the effective timestamp...
        vm.prank(issuerA);
        c.proposeAttestorRegistryRoot(root);

        // ...but early apply reverts...
        _warpForward(47 hours);
        vm.prank(issuerA);
        vm.expectRevert(
            abi.encodeWithSelector(
                AdvanceController.TimelockNotElapsed.selector,
                uint64(block.timestamp + 1 hours)
            )
        );
        c.applyAttestorRegistryRoot();
        assertEq(c.attestorRegistryRoot(), bytes32(0), "root not yet applied");

        // ...and apply works after the delay.
        _warpForward(2 hours);
        vm.prank(issuerA);
        c.applyAttestorRegistryRoot();
        assertEq(c.attestorRegistryRoot(), root, "root applied after delay");

        // Double-apply reverts (nothing pending).
        vm.prank(issuerA);
        vm.expectRevert(AdvanceController.NothingPending.selector);
        c.applyAttestorRegistryRoot();
    }

    function test_timelock_lpRegistry() public {
        AdvanceController c = _createCargo(keccak256("timelock-lp"), address(0));
        assertEq(address(c.lpRegistry()), address(lpRegistry), "constructor wiring");

        LPRegistry replacement = new LPRegistry();
        vm.prank(issuerA);
        c.proposeLPRegistry(address(replacement));
        vm.prank(issuerA);
        vm.expectRevert();
        c.applyLPRegistry(); // too early

        _warpForward(48 hours + 1);
        vm.prank(issuerA);
        c.applyLPRegistry();
        assertEq(address(c.lpRegistry()), address(replacement), "registry swapped after delay");
    }

    function test_timelock_noteHook() public {
        AdvanceController c = _createCargo(keccak256("timelock-hook"), address(0));
        NoteTransferHook replacement = new NoteTransferHook(address(lpRegistry));

        vm.prank(issuerA);
        c.proposeNoteHook(address(replacement));
        vm.prank(issuerA);
        vm.expectRevert();
        c.applyNoteHook(); // too early

        _warpForward(48 hours + 1);
        vm.prank(issuerA);
        c.applyNoteHook();
        assertEq(address(c.seniorNote().hook()), address(replacement), "hook swapped after delay");
    }

    function test_timelock_rootRejectsZero() public {
        AdvanceController c = _createCargo(keccak256("timelock-zero"), address(0));
        vm.prank(issuerA);
        vm.expectRevert("zero root");
        c.proposeAttestorRegistryRoot(bytes32(0));
    }

    // ------------------------------------------------------------------
    // EMERGENCY_ROLE
    // ------------------------------------------------------------------

    function test_emergencyPauseZK_wipesRateInstantly() public {
        MockVerifier v = new MockVerifier();
        AdvanceController c = _createCargo(keccak256("emergency"), address(v));
        bytes32 root = keccak256("em-root");
        _anchorRoot(c, root);

        uint64 t = uint64(block.timestamp);
        c.submitZKProof("", _zkInputs(c, root, t, 80));
        assertEq(c.advanceRate(), 80, "ZK rate live");

        // Only the approver's emergency role can pause.
        vm.prank(issuerA);
        vm.expectRevert();
        c.emergencyPauseZK();

        // Instant: no timelock, no delay.
        vm.prank(approver);
        c.emergencyPauseZK();
        assertEq(c.zkRateExpiresAt(), 0, "rate wiped");
        assertEq(c.advanceRate(), 0, "direct path resumes");
    }

    // ------------------------------------------------------------------
    // ZK content monotonicity
    // ------------------------------------------------------------------

    function test_monotonicity_olderProofReverts_newerAccepted() public {
        MockVerifier v = new MockVerifier();
        AdvanceController c = _createCargo(keccak256("monotonic"), address(v));
        bytes32 root = keccak256("mono-root");
        _anchorRoot(c, root);

        uint64 t1 = uint64(block.timestamp);
        c.submitZKProof("", _zkInputs(c, root, t1, 80));
        assertEq(c.lastZkMinIssuedAt(), t1, "baseline set");

        // Equal min_issued_at is accepted (non-decreasing).
        c.submitZKProof("", _zkInputs(c, root, t1, 80));
        assertEq(c.zkRate(), 80, "equal freshness accepted");

        // Older min_issued_at reverts — the stale-subset grief.
        // (Build inputs first: _zkInputs' view calls would consume expectRevert.)
        bytes32[] memory stale = _zkInputs(c, root, t1 - 1, 0);
        vm.expectRevert(
            abi.encodeWithSelector(AdvanceController.StaleProof.selector, t1 - 1, t1)
        );
        c.submitZKProof("", stale);
        assertEq(c.zkRate(), 80, "rate untouched");

        // Newer data with a lower rate: legitimate downgrade, accepted.
        c.submitZKProof("", _zkInputs(c, root, t1 + 3600, 40));
        assertEq(c.zkRate(), 40, "newer downgrade accepted");
        assertEq(c.lastZkMinIssuedAt(), t1 + 3600, "baseline advanced");
    }

    function test_rootRotation_invalidatesRateAndResetsBaseline() public {
        MockVerifier v = new MockVerifier();
        AdvanceController c = _createCargo(keccak256("rotation"), address(v));
        bytes32 root = keccak256("rot-root");
        _anchorRoot(c, root);

        uint64 t = uint64(block.timestamp);
        c.submitZKProof("", _zkInputs(c, root, t, 80));
        assertEq(c.advanceRate(), 80, "rate live");

        // Rotation via the timelock path.
        bytes32 root2 = keccak256("rot-root-2");
        vm.prank(issuerA);
        c.proposeAttestorRegistryRoot(root2);
        _warpForward(48 hours + 1);
        vm.prank(issuerA);
        c.applyAttestorRegistryRoot();

        // The old rate dies immediately — not after its 7-day expiry.
        assertEq(c.zkRateExpiresAt(), 0, "recorded rate invalidated");
        assertEq(c.lastZkMinIssuedAt(), 0, "freshness baseline reset");
        assertEq(c.attestorRegistryRoot(), root2, "new root anchored");

        // Proofs against the OLD root are rejected (root binding), and a
        // fresh proof against the new root works with a fresh baseline.
        bytes32[] memory oldRootProof = _zkInputs(c, root, t + 1, 80);
        vm.expectRevert("stale registry root");
        c.submitZKProof("", oldRootProof);
        c.submitZKProof("", _zkInputs(c, root2, 1, 80));
        assertEq(c.advanceRate(), 80, "new-root proof accepted");
    }

    function test_submitZKProof_requires68Inputs() public {
        MockVerifier v = new MockVerifier();
        AdvanceController c = _createCargo(keccak256("68inputs"), address(v));
        bytes32 root = keccak256("r68");
        _anchorRoot(c, root);

        bytes32[] memory old = new bytes32[](67);
        vm.expectRevert("bad public inputs");
        c.submitZKProof("", old);
    }

    // ------------------------------------------------------------------
    // reactivateLP
    // ------------------------------------------------------------------

    function test_reactivateLP_roundTrip() public {
        assertTrue(lpRegistry.isLP(lp1), "active before");
        lpRegistry.deactivateLP(lp1);
        assertFalse(lpRegistry.isLP(lp1), "deactivated");

        // Only the approver can reactivate.
        vm.prank(stranger);
        vm.expectRevert();
        lpRegistry.reactivateLP(lp1);

        lpRegistry.reactivateLP(lp1);
        assertTrue(lpRegistry.isLP(lp1), "reactivated");
        assertEq(uint8(lpRegistry.getLP(lp1).tier), uint8(LPRegistry.Tier.INSTITUTION), "tier preserved");
    }
}
