// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test, console } from "forge-std/Test.sol";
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

contract MockUSDT4 is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/// @notice Trivial verifier that accepts everything. Models the
/// issuer-deployed malicious verifier from Tier-1 finding #3: the code
/// places no constraint on WHAT the verifier verifies, only that it
/// returns true.
contract AlwaysTrueVerifier is IZKAdvanceVerifier {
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
 * @notice Runnable proofs for the Tier-1 audit findings.
 * Each test executes the attack/impact on-chain. Nothing here modifies
 * existing tests or contracts.
 */
contract Tier1ProofsTest is Test {
    MockUSDT4 usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;

    address issuerA = address(0x1A);
    address lp1 = address(0x1A2B); // INSTITUTION
    address lp2 = address(0x2B3C); // ACCREDITED
    address trader = address(0x7EAD);
    address feeRecipient = address(0xFEE);
    address stranger = address(0xBE);
    address approver = address(0xA990);

    uint256 constant COVER_BPS = 500; // 5%
    uint256 constant COUPON_BPS = 800; // 8%

    function setUp() public {
        usdt = new MockUSDT4();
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
        lienRegistry.setFactory(address(factory), true);
        issuerRegistry.approveIssuer(issuerA, "Inter-Asia Energy", "Hong Kong");
        lpRegistry.approveLP(lp1, LPRegistry.Tier.INSTITUTION, "Switzerland");
        lpRegistry.approveLP(lp2, LPRegistry.Tier.ACCREDITED, "Singapore");
        usdt.mint(issuerA, 2_000_000e6);
        vm.prank(issuerA);
        usdt.approve(address(factory), type(uint256).max);
    }

    /// @notice Forward time. NOTE: two steps because
    /// `vm.warp(block.timestamp + X)` inline miscompiles under via_ir in
    /// some call contexts (warp silently no-ops); the local works reliably.
    function _warpForward(uint256 delta) internal {
        uint256 t = block.timestamp + delta;
        vm.warp(t);
    }

    function _createCargo(bytes32 cargoId, uint256 landed, uint256 paidOut)
        internal
        returns (AdvanceController)
    {
        return _createCargoWithVerifier(cargoId, landed, paidOut, address(0));
    }

    function _createCargoWithVerifier(
        bytes32 cargoId,
        uint256 landed,
        uint256 paidOut,
        address zkVerifier
    ) internal returns (AdvanceController) {
        vm.prank(issuerA);
        address c = factory.createCargo(
            approver, zkVerifier, cargoId,
            landed,
            paidOut,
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

    /// @notice Subscribe `lp` for 1000 senior notes (1M USDT @ 1e6 face).
    function _subscribeSenior(address lp, AdvanceController c) internal {
        usdt.mint(lp, 1_000_000e6);
        vm.startPrank(lp);
        usdt.approve(address(c), 1_000_000e6);
        c.subscribe(1000, 0, 1_000_000e6);
        vm.stopPrank();
    }

    function _triggerAndSettle(AdvanceController c) internal {
        vm.prank(issuerA);
        c.triggerRedemption();
        vm.warp(block.timestamp + c.SETTLE_GRACE());
        c.settle(); // permissionless once the grace period has passed
    }

    /// @notice Pack ZK public inputs: [0..32) cargo bytes, [32] root,
    /// [33..65) domain bytes, [65] now, [66] rate.
    /// @notice 68 public inputs: [0..32] cargo, [32] root, [33..65] domain,
    /// [65] now, [66] min_issued_at (NEW), [67] rate.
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

    // ------------------------------------------------------------------
    // Fix 1: factory keeps no roles on the deployed controller — the
    // latent OPERATOR_ROLE privilege is renounced at creation.
    // ------------------------------------------------------------------
    function test_Fix1_FactoryKeepsNoRoles() public {
        AdvanceController c = _createCargo(
            keccak256("poc1"), 90_800e6, 78_499e6
        );
        // FIXED: the factory holds nothing on the controller.
        assertFalse(
            c.hasRole(c.OPERATOR_ROLE(), address(factory)),
            "factory must not retain OPERATOR_ROLE"
        );
        assertFalse(
            c.hasRole(c.DEFAULT_ADMIN_ROLE(), address(factory)),
            "factory must not retain DEFAULT_ADMIN_ROLE"
        );
        // Issuer (msg.sender at creation) holds admin + operator.
        assertTrue(c.hasRole(c.OPERATOR_ROLE(), issuerA), "issuer holds operator");
        assertTrue(c.hasRole(c.DEFAULT_ADMIN_ROLE(), issuerA), "issuer holds admin");
        // The deployer EOA does NOT hold it directly...
        assertFalse(
            c.hasRole(c.OPERATOR_ROLE(), address(this)),
            "deployer EOA holds no OPERATOR_ROLE"
        );
        // ...and a stranger cannot draw down (role check fires first).
        vm.prank(stranger);
        vm.expectRevert();
        c.drawdown(trader, 1);
    }

    // ------------------------------------------------------------------
    // Fix 2: freeze power sits with the approver, never the borrower.
    // The issuer cannot freeze; the approver can freeze and unfreeze.
    // ------------------------------------------------------------------
    function test_Fix2_FreezeSitsWithApprover() public {
        AdvanceController c = _createCargo(
            keccak256("poc2"), 90_800e6, 78_499e6
        );
        _subscribeSenior(lp1, c);
        _subscribeSenior(lp2, c); // control claimant, subscribed pre-trigger
        _triggerAndSettle(c);
        NoteTransferHook hook = _hookOf(c);
        address senior = address(c.seniorNote());

        // Role table: approver holds manager; issuer does not.
        assertTrue(
            hook.hasRole(hook.MANAGER_ROLE(), approver),
            "approver holds hook MANAGER_ROLE"
        );
        assertFalse(
            hook.hasRole(hook.MANAGER_ROLE(), issuerA),
            "issuer must NOT hold hook MANAGER_ROLE"
        );
        // The hook admin is granted to the approver (no longer renounced to
        // nobody), so manager membership can be delegated/rotated later.
        assertTrue(
            hook.hasRole(hook.DEFAULT_ADMIN_ROLE(), approver),
            "approver holds hook DEFAULT_ADMIN_ROLE"
        );

        // Issuer (borrower) freeze attempt reverts. (Hoist the role getter:
        // calling it after vm.prank would consume the single-use prank.)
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

        // Sanity: claim works before any freeze (control LP).
        uint256 balBefore = usdt.balanceOf(lp1);
        uint256 lp2Before = usdt.balanceOf(lp2);
        vm.prank(lp2);
        c.claim();
        assertGt(usdt.balanceOf(lp2), lp2Before, "control claim paid out");

        // Approver freezes lp1: claim() reverts atomically on the claim burn.
        vm.prank(approver);
        hook.freeze(senior, lp1);
        vm.prank(lp1);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        c.claim();
        assertFalse(c.hasClaimed(lp1), "claim not consumed by reverted attempt");

        // Approver unfreeze restores exit.
        vm.prank(approver);
        hook.unfreeze(senior, lp1);
        vm.prank(lp1);
        c.claim();
        assertGt(usdt.balanceOf(lp1), balBefore, "claim works after unfreeze");
    }

    // ------------------------------------------------------------------
    // ------------------------------------------------------------------
    // Fix 3: the ZK verifier is immutable at construction — setZKVerifier
    // no longer exists, so the verifier cannot be swapped mid-flight after
    // LPs subscribe. The constructor-chosen verifier is the only one.
    // ------------------------------------------------------------------
    function test_Fix3_VerifierImmutableAfterCreation() public {
        bytes32 cargoId = keccak256("poc3");
        AlwaysTrueVerifier evil = new AlwaysTrueVerifier();
        bytes32 evilRoot = keccak256("issuer-picks-anything");
        AdvanceController c =
            _createCargoWithVerifier(cargoId, 1_000_000e6, 900_000e6, address(evil));

        // The constructor-wired verifier is in place...
        assertEq(address(c.zkVerifier()), address(evil), "constructor verifier set");

        // ...and there is no setZKVerifier to call: a low-level call to the
        // removed selector reverts (no fallback on the controller).
        (bool ok,) = address(c).call(
            abi.encodeWithSignature("setZKVerifier(address)", address(0x1234))
        );
        assertFalse(ok, "setZKVerifier must not exist");

        // The wired verifier still works for honest proofs (root via timelock).
        vm.prank(issuerA);
        c.proposeAttestorRegistryRoot(evilRoot);
        _warpForward(48 hours + 1);
        vm.prank(issuerA);
        c.applyAttestorRegistryRoot();
        uint64 t = uint64(block.timestamp);
        c.submitZKProof("", _zkInputs(c, evilRoot, t, 100));
        assertEq(c.zkRate(), 100, "proof through constructor verifier accepted");
    }

    // ------------------------------------------------------------------
    // Fix 4: reactivateLP restores a deactivated LP — deactivation no longer
    // bricks claim() permanently.
    // ------------------------------------------------------------------
    function test_Fix4_ReactivateLPRestoresClaim() public {
        AdvanceController c = _createCargo(
            keccak256("poc4"), 90_800e6, 78_499e6
        );
        _subscribeSenior(lp1, c);
        _triggerAndSettle(c);

        // Approver deactivates the LP: claim() reverts on the burn because
        // the hook's FULLY_RESTRICTED check now fails for the holder.
        lpRegistry.deactivateLP(lp1);
        assertFalse(lpRegistry.isLP(lp1), "lp is deactivated");
        vm.prank(lp1);
        vm.expectRevert(NoteTransferHook.TransferBlocked.selector);
        c.claim();
        assertFalse(c.hasClaimed(lp1), "claim not consumed");

        // FIXED: the approver can reactivate, restoring the exit path.
        lpRegistry.reactivateLP(lp1);
        assertTrue(lpRegistry.isLP(lp1), "lp reactivated");
        uint256 before = usdt.balanceOf(lp1);
        vm.prank(lp1);
        c.claim();
        assertGt(usdt.balanceOf(lp1), before, "claim paid after reactivation");
    }

    // ------------------------------------------------------------------
    // Fix 5: ZK content monotonicity — a stale subset proof (older
    // min_issued_at) cannot override a fresher proof. Legitimate downgrades
    // (newer data, lower rate) still work; root rotation resets the baseline
    // and invalidates the recorded rate.
    // ------------------------------------------------------------------
    function test_Fix5_StaleProofReverts() public {
        bytes32 cargoId = keccak256("poc5");
        AlwaysTrueVerifier v = new AlwaysTrueVerifier();
        bytes32 root = keccak256("some-root");
        AdvanceController c =
            _createCargoWithVerifier(cargoId, 1_000_000e6, 900_000e6, address(v));
        vm.prank(issuerA);
        c.proposeAttestorRegistryRoot(root);
        _warpForward(48 hours + 1);
        vm.prank(issuerA);
        c.applyAttestorRegistryRoot();

        // Honest rate 80 recorded first, min_issued_at = t1.
        uint64 t1 = uint64(block.timestamp);
        c.submitZKProof("", _zkInputs(c, root, t1, 80));
        assertEq(c.advanceRate(), 80, "honest rate recorded");
        assertEq(c.lastZkMinIssuedAt(), t1, "baseline recorded");

        // Griefer submits a *valid* rate-0 proof with OLDER data:
        // bindings check out, but min_issued_at < lastZkMinIssuedAt.
        // (Build the inputs first: _zkInputs' view calls would consume the
        // expectRevert.)
        bytes32[] memory grief = _zkInputs(c, root, t1 - 1, 0);
        vm.expectRevert(
            abi.encodeWithSelector(
                AdvanceController.StaleProof.selector, t1 - 1, t1
            )
        );
        c.submitZKProof("", grief);
        assertEq(c.zkRate(), 80, "rate untouched by stale proof");

        // Legitimate downgrade: newer attestations, lower rate — accepted.
        c.submitZKProof("", _zkInputs(c, root, t1 + 1, 0));
        assertEq(c.zkRate(), 0, "newer-data downgrade accepted");
        assertEq(c.lastZkMinIssuedAt(), t1 + 1, "baseline advanced");

        // Root rotation (revocation) invalidates the recorded rate AND
        // resets the freshness baseline.
        bytes32 root2 = keccak256("rotated-root");
        vm.prank(issuerA);
        c.proposeAttestorRegistryRoot(root2);
        _warpForward(48 hours + 1);
        vm.prank(issuerA);
        c.applyAttestorRegistryRoot();
        assertEq(c.zkRateExpiresAt(), 0, "rotation kills the recorded rate");
        assertEq(c.lastZkMinIssuedAt(), 0, "rotation resets the baseline");
        assertEq(c.advanceRate(), 0, "direct path resumes (no attestations)");
    }
}
