// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import { LienRegistry } from "./LienRegistry.sol";
import { AttestationRegistry } from "./AttestationRegistry.sol";
import { AdvanceController } from "./AdvanceController.sol";
import { IssuerRegistry } from "./IssuerRegistry.sol";
import { LPRegistry } from "./LPRegistry.sol";
import { NoteTransferHook } from "./NoteTransferHook.sol";
import { ControllerDeployer } from "./ControllerDeployer.sol";
import { HookDeployer } from "./HookDeployer.sol";

/**
 * @title CargoFactory
 * @notice Deploys new cargo deals for registered issuers. The marketplace entry point.
 * @dev Each cargo gets its own AdvanceController + senior/junior CargoNotes +
 * a NoteTransferHook. The factory tracks all cargos for the open marketplace view.
 *
 * Maple-style: the issuer's first-loss cover is pulled atomically at creation —
 * skin in the game is not optional. Role table at creation (per cargo):
 *   - controller admin: the issuer (economic control; policy setters are
 *     timelocked, so LPs see changes coming)
 *   - controller operator: the issuer (drawdown, redemption trigger); the
 *     factory renounces its own operator role — it keeps nothing
 *   - hook admin + manager (freeze): the approver (operational trust anchor),
 *     never the borrower
 *   - emergency role (instant ZK pause): the approver
 * The issuer is sovereign over the deal's economics; lender-adverse powers
 * (freeze, verifier/root wiring, emergency pause) sit with the approver.
 */
contract CargoFactory is AccessControl {
    using SafeERC20 for IERC20;

    IERC20 public immutable usdt;
    LienRegistry public immutable lienRegistry;
    AttestationRegistry public immutable attestationRegistry;
    IssuerRegistry public immutable issuerRegistry;
    LPRegistry public immutable lpRegistry;
    /// @notice Creates each cargo's AdvanceController. Created in the constructor so its code
    /// lives in this factory's init code, not its runtime code (EIP-170: 24,576 bytes).
    ControllerDeployer public immutable controllerDeployer;
    /// @notice Creates each cargo's NoteTransferHook (same reason).
    HookDeployer public immutable hookDeployer;

    /// @notice Minimum first-loss cover, bps of landed cost (Maple: ~2% floor)
    uint256 public constant MIN_COVER_BPS = 200;

    struct CargoDeal {
        address controller;
        address issuer;
        bytes32 cargo;
        uint64 createdAt;
    }

    CargoDeal[] public deals;
    mapping(bytes32 => address) public controllerForCargo;

    event CargoCreated(
        bytes32 indexed cargo,
        address indexed issuer,
        address controller,
        address seniorNote,
        address juniorNote,
        uint256 cover
    );

    error CargoExists();
    error CoverTooLow(uint256 bps, uint256 minBps);
    error ZeroApprover();

    constructor(
        address usdt_,
        address lienRegistry_,
        address attestationRegistry_,
        address issuerRegistry_,
        address lpRegistry_
    ) {
        usdt = IERC20(usdt_);
        lienRegistry = LienRegistry(lienRegistry_);
        attestationRegistry = AttestationRegistry(attestationRegistry_);
        issuerRegistry = IssuerRegistry(issuerRegistry_);
        lpRegistry = LPRegistry(lpRegistry_);
        controllerDeployer = new ControllerDeployer();
        hookDeployer = new HookDeployer();
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /**
     * @notice Create a new cargo deal. Only registered issuers.
     * @param approver Operational trust anchor for this cargo: receives the
     * hook admin + manager (freeze) roles and the controller emergency role.
     * Must be non-zero. Never the borrower.
     * @param zkVerifier ZK verifier wired immutably at construction
     * (zero address = direct mode). Visible on-chain from deployment.
     * @param cargo Cargo commitment (bytes32)
     * @param landedCost Landed cost in USDT (6 decimals)
     * @param paidOut What the trader has paid, in USDT
     * @param coverBps First-loss cover in bps of landed cost (min 200)
     * @param couponRateBps Senior coupon, bps p.a.
     * @param feeRecipient Receives the 15% residual fee share
     * @param seniorProfile Transfer eligibility profile for the senior tranche
     * (e.g. NON_US_ONLY for a Reg S senior)
     * @param juniorProfile Transfer eligibility profile for the junior tranche
     * (e.g. ACCREDITED_ONLY for a 506(c) junior). DEFAULT preserves the
     * pre-profile behavior (any approved LP).
     */
    function createCargo(
        address approver,
        address zkVerifier,
        bytes32 cargo,
        uint256 landedCost,
        uint256 paidOut,
        string calldata seniorName, string calldata seniorSymbol,
        string calldata juniorName, string calldata juniorSymbol,
        uint256 faceValue,
        uint64 legalFinal,
        uint256 coverBps,
        uint256 couponRateBps,
        address feeRecipient,
        NoteTransferHook.TrancheProfile seniorProfile,
        NoteTransferHook.TrancheProfile juniorProfile
    ) external returns (address controller) {
        if (approver == address(0)) revert ZeroApprover();
        issuerRegistry.requireIssuer(msg.sender);
        if (controllerForCargo[cargo] != address(0)) revert CargoExists();
        if (coverBps < MIN_COVER_BPS) revert CoverTooLow(coverBps, MIN_COVER_BPS);

        AdvanceController c = controllerDeployer.deploy(
            address(usdt),
            address(lienRegistry),
            address(attestationRegistry),
            zkVerifier,
            address(lpRegistry),
            cargo,
            landedCost,
            paidOut
        );
        // Bind the controller to its cargo in the lien book: only it (or an approved
        // lender) may take this commitment's lien, so a third party who reads the
        // commitment from the mempool or CargoCreated cannot squat it. Requires this
        // factory to hold LienRegistry.FACTORY_ROLE.
        lienRegistry.registerController(address(c), cargo);
        c.deployNotes(
            seniorName, seniorSymbol, juniorName, juniorSymbol,
            faceValue, legalFinal, couponRateBps, feeRecipient
        );

        // Maple-style: pull first-loss cover from the issuer atomically
        uint256 cover = (landedCost * coverBps) / 10_000;
        usdt.safeTransferFrom(msg.sender, address(c), cover);
        c.setCover(msg.sender, cover);

        // Centrifuge-style: per-cargo transfer hook, approver manages it.
        // Per-tranche 506(c)/Reg S eligibility profiles (competitor parity):
        // e.g. senior = NON_US_ONLY (Reg S), junior = ACCREDITED_ONLY (506(c)).
        NoteTransferHook hook = hookDeployer.deploy(address(lpRegistry));
        hook.setMode(address(c.seniorNote()), NoteTransferHook.Mode.FULLY_RESTRICTED);
        hook.setMode(address(c.juniorNote()), NoteTransferHook.Mode.FULLY_RESTRICTED);
        hook.setTrancheProfile(address(c.seniorNote()), seniorProfile);
        hook.setTrancheProfile(address(c.juniorNote()), juniorProfile);
        c.wireNoteHook(address(hook));
        // Freeze power sits with the approver, never the borrower. The hook
        // admin is granted (not renounced to nobody) so the approver can
        // delegate or rotate managers later.
        hook.grantRole(hook.DEFAULT_ADMIN_ROLE(), approver);
        hook.grantRole(hook.MANAGER_ROLE(), approver);
        hook.renounceRole(hook.DEFAULT_ADMIN_ROLE(), address(this));
        hook.renounceRole(hook.MANAGER_ROLE(), address(this));

        // Issuer sovereign over the deal's economics; factory steps away
        // completely — including renouncing the operator role it held at
        // construction (previously retained as a latent privilege).
        c.grantRole(c.EMERGENCY_ROLE(), approver);
        c.grantRole(c.DEFAULT_ADMIN_ROLE(), msg.sender);
        c.grantRole(c.OPERATOR_ROLE(), msg.sender);
        c.renounceRole(c.DEFAULT_ADMIN_ROLE(), address(this));
        c.renounceRole(c.OPERATOR_ROLE(), address(this));

        controller = address(c);
        controllerForCargo[cargo] = controller;
        deals.push(CargoDeal({
            controller: controller,
            issuer: msg.sender,
            cargo: cargo,
            createdAt: uint64(block.timestamp)
        }));

        emit CargoCreated(cargo, msg.sender, controller, address(c.seniorNote()), address(c.juniorNote()), cover);
    }

    function dealCount() external view returns (uint256) {
        return deals.length;
    }

    /**
     * @notice Paginated marketplace view of all cargo deals.
     */
    function listDeals(uint256 offset, uint256 limit) external view returns (CargoDeal[] memory) {
        uint256 total = deals.length;
        if (offset >= total) return new CargoDeal[](0);
        uint256 end = offset + limit > total ? total : offset + limit;
        CargoDeal[] memory out = new CargoDeal[](end - offset);
        for (uint256 i = offset; i < end; i++) out[i - offset] = deals[i];
        return out;
    }
}
