// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { LienRegistry } from "./LienRegistry.sol";
import { AttestationRegistry } from "./AttestationRegistry.sol";
import { CargoNote } from "./CargoNote.sol";
import { IZKAdvanceVerifier } from "./interfaces/IZKAdvanceVerifier.sol";
import { LPRegistry } from "./LPRegistry.sol";

/**
 * @title AdvanceController
 * @notice Controls USDT advances against verified attestations for a single cargo.
 * @dev The borrowing base: advance % is a function of verified attestations.
 * - assay + LC required, always
 * - eBL or bonded receipt → 80% (title proven)
 * - consignment note only → 40% (carriage proven, not title)
 * - never more than the trader has paid out, never more than 90% of landed cost
 *
 * Two modes for advance verification:
 * 1. Direct: attestations verified on-chain via AttestationRegistry
 * 2. ZK: a zero-knowledge proof attests to a valid attestation set without
 *    revealing cargo details (see IZKAdvanceVerifier)
 */
contract AdvanceController is AccessControl {
    using SafeERC20 for IERC20;

    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    /// @notice Emergency role: held by the approver (never the borrower).
    /// Can instantly pause the ZK path and unfreeze hooks — no timelock.
    bytes32 public constant EMERGENCY_ROLE = keccak256("EMERGENCY_ROLE");

    /// @notice Delay before admin policy changes take effect (timelock)
    uint256 public constant ADMIN_DELAY = 48 hours;

    /// @notice USDT on Ethereum mainnet
    IERC20 public immutable usdt;

    LienRegistry public immutable lienRegistry;
    AttestationRegistry public immutable attestationRegistry;
    /// @notice ZK verifier, immutable at construction. There is no setter:
    /// swapping the verifier mid-flight would let whoever holds admin
    /// silently replace the cryptography. Choose it before LPs subscribe;
    /// it is visible on-chain from deployment. Zero address = direct mode.
    IZKAdvanceVerifier public immutable zkVerifier;
    /// @notice LP registry for subscription gating. Set at construction
    /// (zero address = open subscriptions); changes are timelocked.
    LPRegistry public lpRegistry;

    CargoNote public seniorNote;
    CargoNote public juniorNote;

    bytes32 public immutable cargo;
    uint256 public immutable landedCost; // in USDT (6 decimals)
    uint256 public immutable paidOut;    // what the trader has paid, in USDT
    /// @notice EIP-712 domain separator of the attestation registry (for ZK proofs)
    bytes32 public immutable domainSeparator;

    uint256 public constant ADVANCE_CAP = 80;     // eBL / receipt
    uint256 public constant ADVANCE_TRANSIT = 40; // consignment note only
    uint256 public constant MAX_LTV = 90;         // never more than 90% of landed

    // --- Rule 506(c) minimum investments (USDT has 6 decimals) ---
    /// @notice Minimum subscription for ACCREDITED (individual) LPs: $200,000.
    /// @dev SEC Division of Corporation Finance no-action letter (Mar. 12, 2025):
    /// a Rule 506(c) issuer satisfies "reasonable steps to verify" accredited
    /// status via a minimum-investment method — $200k for natural persons /
    /// $1M for legal entities, plus written reps and no contrary knowledge.
    uint256 public constant MIN_INVESTMENT_ACCREDITED = 200_000 * 1e6;
    /// @notice Minimum subscription for INSTITUTION LPs: $1,000,000 (same letter).
    uint256 public constant MIN_INVESTMENT_INSTITUTION = 1_000_000 * 1e6;

    // --- ZK advance rate (wired to the Honk verifier) ---
    /// @notice Anchored attestor-registry Merkle root. The ZK circuit proves
    /// membership against this root as a PUBLIC input. Admin updates it when
    /// attestors are added/removed; proofs against a stale root are rejected,
    /// which is the attestor-revocation mechanism for the ZK path.
    bytes32 public attestorRegistryRoot;
    /// @notice Last verified ZK advance rate (0-100)
    uint256 public zkRate;
    /// @notice When the recorded ZK rate expires; 0 = none recorded
    uint64 public zkRateExpiresAt;
    /// @notice Max age of a proof's `now` timestamp at submission (replay bound)
    uint256 public constant PROOF_MAX_AGE = 1 days;
    /// @notice How long a verified ZK rate stays authoritative
    uint256 public constant ZK_RATE_VALIDITY = 7 days;
    /// @notice Number of public inputs the advance circuit expects
    uint256 public constant ZK_PUBLIC_INPUTS = 68;
    /// @notice min_issued_at of the attestation set in the last accepted ZK
    /// proof (public input [66]). Replacements must be non-decreasing —
    /// a stale subset proof cannot override a fresher full one. Reset to 0
    /// on attestor-root rotation (revocation changes the baseline).
    uint64 public lastZkMinIssuedAt;

    uint256 public drawn; // USDT drawn by trader

    // --- Timelocked admin policy changes ---
    /// @dev Policy setters (LP registry, note hook, attestor root) are
    /// propose/apply with ADMIN_DELAY so LPs can see changes coming and
    /// exit before they take effect. Structural wiring at deployment
    /// (constructor LP registry, one-shot note-hook wiring) is instant.
    struct PendingAddress {
        address value;
        uint64 effectiveAt; // 0 = nothing pending
    }
    struct PendingRoot {
        bytes32 value;
        uint64 effectiveAt; // 0 = nothing pending
    }
    PendingAddress private pendingLPRegistry;
    PendingAddress private pendingNoteHook;
    PendingRoot private pendingRoot;
    /// @notice True once the factory has wired the per-cargo transfer hook.
    /// One-shot: subsequent hook changes go through the timelock.
    bool public noteHookWired;

    // --- First-loss cover (Maple-style) ---
    /// @notice Issuer of this cargo (posts first-loss cover)
    address public issuer;
    /// @notice USDT posted by the issuer as first-loss cover (most junior)
    uint256 public firstLossCover;

    // --- Note economics ---
    /// @notice Senior coupon, basis points per annum (ACT/365)
    uint256 public couponRateBps;
    /// @notice When the notes were issued (coupon accrual start)
    uint64 public closedAt;
    /// @notice 15% residual recipient (manager); 85% goes to junior holders
    address public feeRecipient;

    // --- Redemption / waterfall ---
    /// @notice When redemption was triggered (coupon accrual end); 0 = not triggered
    uint64 public redeemedAt;
    /// @notice Waterfall settled once
    bool public settled;
    /// @notice When the waterfall was settled; 0 = not settled
    uint64 public settledAt;
    uint256 public totalSeniorPaid;
    uint256 public totalJuniorPaid;
    uint256 public totalJuniorResidual;
    /// @notice Note supplies when the waterfall settled. Claims burn notes, so pro-rata shares
    /// must divide by these, not by the live supply (which would overpay later claimers).
    uint256 public seniorSupplyAtSettle;
    uint256 public juniorSupplyAtSettle;
    /// @notice After redemption is triggered, only the operator can settle until this has
    /// passed, so nobody can settle between the trigger and the collections arriving
    /// (settle runs once; anything deposited later would be stranded).
    uint256 public constant SETTLE_GRACE = 7 days;
    uint256 public coverReturnable;
    uint256 public feeShare;
    mapping(address => bool) public hasClaimed;
    bool public coverClaimed;
    bool public feeClaimed;

    event Drawdown(address indexed trader, uint256 amount, uint256 totalDrawn);
    event NotesIssued(address indexed subscriber, uint256 senior, uint256 junior, uint256 usdtIn);
    event CoverFunded(address indexed issuer, uint256 amount);
    event RedemptionTriggered(uint64 at);
    event Settled(uint256 seniorPaid, uint256 juniorPaid, uint256 coverReturned, uint256 residual);
    event Claimed(address indexed holder, uint256 amount);
    event AttestorRegistryRootUpdated(bytes32 indexed root);
    event AttestorRegistryRootProposed(bytes32 indexed root, uint64 effectiveAt);
    event LPRegistryProposed(address indexed registry, uint64 effectiveAt);
    event LPRegistryUpdated(address indexed registry);
    event NoteHookProposed(address indexed hook, uint64 effectiveAt);
    event NoteHookUpdated(address indexed hook);
    event ZKRatePaused(uint64 at);
    event ZKRateSubmitted(uint256 indexed rate, uint64 expiresAt);

    error ExceedsAdvance(uint256 requested, uint256 maxAdvance);
    error ExceedsPaidOut();
    error NoLien();
    error AlreadyTriggered();
    error NotTriggered();
    error NotSettled();
    error SettleTooEarly(uint256 allowedAt);
    error BelowMinimumInvestment(uint256 required, uint256 provided);
    error TimelockNotElapsed(uint64 effectiveAt);
    error NothingPending();
    error StaleProof(uint64 minIssuedAt, uint64 lastMinIssuedAt);

    constructor(
        address usdt_,
        address lienRegistry_,
        address attestationRegistry_,
        address zkVerifier_,
        address lpRegistry_,
        bytes32 cargo_,
        uint256 landedCost_,
        uint256 paidOut_
    ) {
        usdt = IERC20(usdt_);
        lienRegistry = LienRegistry(lienRegistry_);
        attestationRegistry = AttestationRegistry(attestationRegistry_);
        zkVerifier = IZKAdvanceVerifier(zkVerifier_);
        lpRegistry = LPRegistry(lpRegistry_);
        cargo = cargo_;
        landedCost = landedCost_;
        paidOut = paidOut_;
        domainSeparator = AttestationRegistry(attestationRegistry_).domainSeparator();
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
    }

    /**
     * @notice Deploy the note tokens for this cargo. Called once by operator.
     */
    function deployNotes(
        string calldata seniorName, string calldata seniorSymbol,
        string calldata juniorName, string calldata juniorSymbol,
        uint256 faceValue, uint64 legalFinal,
        uint256 couponRateBps_, address feeRecipient_
    ) external onlyRole(OPERATOR_ROLE) {
        require(address(seniorNote) == address(0), "notes deployed");
        seniorNote = new CargoNote(seniorName, seniorSymbol, cargo, faceValue, legalFinal);
        juniorNote = new CargoNote(juniorName, juniorSymbol, cargo, faceValue, legalFinal);
        seniorNote.grantRole(seniorNote.MINTER_ROLE(), address(this));
        juniorNote.grantRole(juniorNote.MINTER_ROLE(), address(this));
        couponRateBps = couponRateBps_;
        feeRecipient = feeRecipient_;
        closedAt = uint64(block.timestamp);
    }

    /**
     * @notice Record the issuer's first-loss cover. Called once by the factory
     * after pulling cover USDT from the issuer (Maple-style atomic funding).
     */
    function setCover(address issuer_, uint256 cover_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(issuer == address(0), "cover set");
        issuer = issuer_;
        firstLossCover = cover_;
        emit CoverFunded(issuer_, cover_);
    }

    /**
     * @notice One-shot wiring of the transfer restriction hook, called by the
     * factory at cargo creation. Later hook changes go through the timelock
     * (proposeNoteHook/applyNoteHook).
     */
    function wireNoteHook(address hook_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(!noteHookWired, "hook wired");
        _setNoteHook(hook_);
        noteHookWired = true;
    }

    /**
     * @notice Propose a new transfer hook. Takes effect after ADMIN_DELAY.
     */
    function proposeNoteHook(address hook_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(noteHookWired, "hook not wired");
        require(hook_ != address(0), "zero hook");
        pendingNoteHook = PendingAddress({value: hook_, effectiveAt: uint64(block.timestamp + ADMIN_DELAY)});
        emit NoteHookProposed(hook_, pendingNoteHook.effectiveAt);
    }

    /**
     * @notice Apply a proposed hook change once the timelock has elapsed.
     */
    function applyNoteHook() external onlyRole(DEFAULT_ADMIN_ROLE) {
        PendingAddress memory p = pendingNoteHook;
        if (p.effectiveAt == 0) revert NothingPending();
        if (block.timestamp < p.effectiveAt) revert TimelockNotElapsed(p.effectiveAt);
        delete pendingNoteHook;
        _setNoteHook(p.value);
        emit NoteHookUpdated(p.value);
    }

    function _setNoteHook(address hook_) internal {
        require(address(seniorNote) != address(0), "notes not deployed");
        seniorNote.setHook(hook_);
        juniorNote.setHook(hook_);
    }

    /**
     * @notice Propose a new LP registry for subscription gating. Takes
     * effect after ADMIN_DELAY. Zero address = open subscriptions (as today).
     */
    function proposeLPRegistry(address registry) external onlyRole(DEFAULT_ADMIN_ROLE) {
        pendingLPRegistry = PendingAddress({value: registry, effectiveAt: uint64(block.timestamp + ADMIN_DELAY)});
        emit LPRegistryProposed(registry, pendingLPRegistry.effectiveAt);
    }

    /**
     * @notice Apply a proposed LP registry change once the timelock elapsed.
     */
    function applyLPRegistry() external onlyRole(DEFAULT_ADMIN_ROLE) {
        PendingAddress memory p = pendingLPRegistry;
        if (p.effectiveAt == 0) revert NothingPending();
        if (block.timestamp < p.effectiveAt) revert TimelockNotElapsed(p.effectiveAt);
        delete pendingLPRegistry;
        lpRegistry = LPRegistry(p.value);
        emit LPRegistryUpdated(p.value);
    }

    /**
     * @notice Emergency pause of the ZK rate path. Instant, no timelock —
     * that is the point of the emergency role (held by the approver, never
     * the borrower). Use when the verifier is suspect or a bad proof was
     * accepted; the direct attestation path keeps working.
     */
    function emergencyPauseZK() external onlyRole(EMERGENCY_ROLE) {
        zkRateExpiresAt = 0;
        emit ZKRatePaused(uint64(block.timestamp));
    }

    /**
     * @notice Current advance rate (0-100).
     * @dev ZK path takes precedence while a verified rate is fresh: in ZK
     * mode attestations may never touch the chain, so there is nothing to
     * read directly. Falls back to live on-chain attestations otherwise.
     * Staleness is bounded: proofs expire (PROOF_MAX_AGE at submission,
     * ZK_RATE_VALIDITY afterwards) and attestor revocation is enforced by
     * rotating attestorRegistryRoot, which rejects older proofs.
     */
    function advanceRate() public view returns (uint256) {
        if (block.timestamp < zkRateExpiresAt) return zkRate;
        bool assay = attestationRegistry.hasAttestation(cargo, "assay");
        bool lc = attestationRegistry.hasAttestation(cargo, "lc");
        if (!assay || !lc) return 0;
        if (attestationRegistry.hasAttestation(cargo, "ebl")) return ADVANCE_CAP;
        if (attestationRegistry.hasAttestation(cargo, "receipt")) return ADVANCE_CAP;
        if (attestationRegistry.hasAttestation(cargo, "smgs")) return ADVANCE_TRANSIT;
        return 0;
    }

    /**
     * @notice Maximum USDT advanceable right now.
     */
    function maxAdvance() public view returns (uint256) {
        uint256 byRate = (landedCost * advanceRate()) / 100;
        uint256 byLtv = (landedCost * MAX_LTV) / 100;
        uint256 cap = byRate < byLtv ? byRate : byLtv;
        // Never more than the trader has paid out
        return cap < paidOut ? cap : paidOut;
    }

    /**
     * @notice Take the cargo's lien in this controller's name.
     * @dev One live lien per commitment (LienRegistry). Holding it here, rather than accepting a
     * lien held by any address, is what stops the same cargo being financed twice: by a second
     * market (a USDC factory sharing the registries) or by any other controller or lender that
     * points at the same commitment. Reverts with `AlreadyPledged` if anyone else holds it.
     * The lien never expires: it lasts until releaseLien, which needs the waterfall settled.
     * An expiring lien would let a second market finance the cargo while this one's advance
     * is still unpaid.
     */
    function requestLien() external onlyRole(OPERATOR_ROLE) {
        if (redeemedAt != 0) revert AlreadyTriggered();
        lienRegistry.requestLien(cargo, type(uint64).max);
    }

    /**
     * @notice Release this controller's lien once the waterfall has settled (collections paid
     * out to holders), so the cargo can be financed again (e.g. a later voyage reusing the
     * commitment). Triggering redemption alone is not enough: the notes are still outstanding.
     */
    function releaseLien() external onlyRole(OPERATOR_ROLE) {
        if (!settled) revert NotSettled();
        lienRegistry.releaseLien(cargo);
    }

    /**
     * @notice Draw USDT against the advance. Requires a live lien held by this controller
     * (see requestLien): a lien held by any other address does not count.
     * @param to Trader address receiving USDT
     * @param amount USDT amount (6 decimals)
     */
    function drawdown(address to, uint256 amount) external onlyRole(OPERATOR_ROLE) {
        if (redeemedAt != 0) revert AlreadyTriggered();
        if (lienRegistry.lienHolder(cargo) != address(this)) revert NoLien();
        uint256 max = maxAdvance();
        if (drawn + amount > max) revert ExceedsAdvance(drawn + amount, max);
        drawn += amount;
        usdt.safeTransfer(to, amount);
        emit Drawdown(to, amount, drawn);
    }

    /**
     * @notice Subscribe to notes with USDT. Mints senior + junior notes.
     * @dev If an LP registry is set, only approved LPs can subscribe, and the
     * subscription must meet the Rule 506(c) minimum for the LP's tier
     * (see MIN_INVESTMENT_*). Skipped entirely when no registry is set
     * (open/demo mode).
     * @param seniorAmount Senior notes to mint, @param juniorAmount Junior notes
     * @param usdtIn USDT subscribed (must cover face value)
     */
    function subscribe(uint256 seniorAmount, uint256 juniorAmount, uint256 usdtIn) external {
        require(address(seniorNote) != address(0), "notes not deployed");
        if (redeemedAt != 0) revert AlreadyTriggered();
        if (address(lpRegistry) != address(0)) {
            lpRegistry.requireLP(msg.sender);
            uint256 min = lpRegistry.getLP(msg.sender).tier == LPRegistry.Tier.INSTITUTION
                ? MIN_INVESTMENT_INSTITUTION
                : MIN_INVESTMENT_ACCREDITED;
            if (usdtIn < min) revert BelowMinimumInvestment(min, usdtIn);
        }
        uint256 required = (seniorAmount + juniorAmount) * seniorNote.faceValue();
        require(usdtIn >= required, "insufficient USDT");
        usdt.safeTransferFrom(msg.sender, address(this), usdtIn);
        if (seniorAmount > 0) seniorNote.mint(msg.sender, seniorAmount);
        if (juniorAmount > 0) juniorNote.mint(msg.sender, juniorAmount);
        emit NotesIssued(msg.sender, seniorAmount, juniorAmount, usdtIn);
    }

    /**
     * @notice Propose a new attestor-registry Merkle root for the ZK path.
     * @dev Takes effect after ADMIN_DELAY via applyAttestorRegistryRoot.
     * Rotate it whenever attestors are added or removed — proofs against the
     * old root stop verifying, which revokes their authority.
     */
    function proposeAttestorRegistryRoot(bytes32 root) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(root != bytes32(0), "zero root");
        pendingRoot = PendingRoot({value: root, effectiveAt: uint64(block.timestamp + ADMIN_DELAY)});
        emit AttestorRegistryRootProposed(root, pendingRoot.effectiveAt);
    }

    /**
     * @notice Apply a proposed root rotation once the timelock has elapsed.
     * @dev Rotation immediately invalidates the recorded ZK rate: the old
     * rate was proved against a revoked attestor set and must not stay live
     * until its 7-day expiry. It also resets the freshness baseline
     * (lastZkMinIssuedAt) — revocation changes what "fresher" means.
     */
    function applyAttestorRegistryRoot() external onlyRole(DEFAULT_ADMIN_ROLE) {
        PendingRoot memory p = pendingRoot;
        if (p.effectiveAt == 0) revert NothingPending();
        if (block.timestamp < p.effectiveAt) revert TimelockNotElapsed(p.effectiveAt);
        delete pendingRoot;
        attestorRegistryRoot = p.value;
        zkRateExpiresAt = 0;
        lastZkMinIssuedAt = 0;
        emit AttestorRegistryRootUpdated(p.value);
    }

    /**
     * @notice Submit a ZK advance proof. Permissionless: the proof is the
     * authorization. A valid proof records its rate until ZK_RATE_VALIDITY.
     * @dev Public input layout (68 fields): [0..32] cargo bytes,
     * [32] registry root, [33..65] domain separator bytes, [65] now,
     * [66] min_issued_at of the attestation set (0 = empty set),
     * [67] advance rate. Replay protection:
     *   - cargo binding: proof must be for THIS controller's cargo
     *     (cross-cargo replay impossible — cargo is inside every signed struct)
     *   - root binding: proof must use the CURRENT anchored root
     *     (rotation revokes old proofs)
     *   - domain binding: proof must use this registry's EIP-712 domain
     *   - freshness: proof `now` within PROOF_MAX_AGE of block.timestamp,
     *     and the recorded rate expires after ZK_RATE_VALIDITY
     *   - content monotonicity: the proof's min_issued_at must be
     *     non-decreasing vs the last accepted proof — a stale subset proof
     *     cannot override a fresher full one. (The proof's `now` is
     *     prover-chosen and attestation content is private, so monotonicity
     *     has to bind to the public min_issued_at the circuit commits to.)
     * @param proof Honk proof bytes, @param publicInputs 68 circuit public inputs
     */
    function submitZKProof(bytes calldata proof, bytes32[] calldata publicInputs) external {
        require(address(zkVerifier) != address(0), "ZK not enabled");
        require(publicInputs.length == ZK_PUBLIC_INPUTS, "bad public inputs");

        // 1. Cargo binding — cross-cargo replay impossible
        require(_fieldsToBytes32(publicInputs, 0) == cargo, "cargo mismatch");

        // 2. Root binding — attestor revocation via rotation
        require(attestorRegistryRoot != bytes32(0), "root not set");
        require(publicInputs[32] == attestorRegistryRoot, "stale registry root");

        // 3. Domain binding
        require(_fieldsToBytes32(publicInputs, 33) == domainSeparator, "domain mismatch");

        // 4. Freshness — proof `now` is the prover's timestamp
        uint256 proofNow = uint256(publicInputs[65]);
        require(proofNow <= block.timestamp, "proof from future");
        require(block.timestamp - proofNow <= PROOF_MAX_AGE, "proof stale");

        // 5. Content monotonicity — a stale subset proof cannot override a
        //    fresher full one. Legitimate downgrades still work: they come
        //    from newer attestations, so their min_issued_at is >= the last.
        uint64 minIssuedAt = uint64(uint256(publicInputs[66]));
        if (minIssuedAt < lastZkMinIssuedAt) {
            revert StaleProof(minIssuedAt, lastZkMinIssuedAt);
        }

        // 6. Rate sanity
        uint256 rate = uint256(publicInputs[67]);
        require(rate <= 100, "rate > 100");

        // 7. The proof itself
        require(zkVerifier.verify(proof, publicInputs), "bad ZK proof");

        // 8. Record with bounded validity
        zkRate = rate;
        zkRateExpiresAt = uint64(block.timestamp + ZK_RATE_VALIDITY);
        lastZkMinIssuedAt = minIssuedAt;
        emit ZKRateSubmitted(rate, zkRateExpiresAt);
    }

    /**
     * @dev Reconstruct a bytes32 from 32 public-input field elements
     * (each a single byte, big-endian). The circuit declares these as u8,
     * so a proof over out-of-range values cannot verify.
     */
    function _fieldsToBytes32(bytes32[] calldata inputs, uint256 offset)
        internal
        pure
        returns (bytes32 out)
    {
        for (uint256 i = 0; i < 32; i++) {
            out |= bytes32(uint256(inputs[offset + i]) << (8 * (31 - i)));
        }
    }

    // ------------------------------------------------------------------
    // Redemption waterfall — coded seniority (none of the surveyed RWA
    // protocols code this on-chain; everywhere else it is manager
    // discretion). Loss absorption order, most junior first:
    //   issuer first-loss cover → junior notes → senior notes
    // Residual: 85% to junior holders pro-rata, 15% to feeRecipient.
    // ------------------------------------------------------------------

    /**
     * @notice Trigger redemption (e.g. LC paid, or legal final reached).
     * Stops coupon accrual and freezes new subscriptions/drawdowns.
     */
    function triggerRedemption() external onlyRole(OPERATOR_ROLE) {
        _triggerRedemption();
    }

    /**
     * @notice Permissionless redemption trigger once the notes' legal final
     * maturity has passed.
     * @dev Liveness backstop: if the operator disappears, anyone can start
     * redemption after legal final so subscribed USDT cannot lock forever.
     * Before legal final, only the operator can trigger.
     */
    function triggerRedemptionAfterLegalFinal() external {
        require(address(seniorNote) != address(0), "notes not deployed");
        require(block.timestamp >= seniorNote.legalFinal(), "before legal final");
        _triggerRedemption();
    }

    function _triggerRedemption() internal {
        if (redeemedAt != 0) revert AlreadyTriggered();
        redeemedAt = uint64(block.timestamp);
        emit RedemptionTriggered(redeemedAt);
    }

    /**
     * @notice Senior obligation: principal + coupon from close to redemption.
     */
    function seniorOwed() public view returns (uint256) {
        if (redeemedAt == 0) revert NotTriggered();
        return _seniorOwed(redeemedAt);
    }

    /**
     * @notice Junior obligation: principal (junior takes the residual).
     */
    function juniorOwed() public view returns (uint256) {
        return juniorNote.totalSupply() * juniorNote.faceValue();
    }

    /**
     * @dev Senior obligation with an explicit coupon-accrual end. Identical
     * math to the pre-refactor seniorOwed(); extracted so the dashboard
     * preview can simulate the waterfall before redemption is triggered
     * (accruing the coupon to "now") without changing settle()'s behavior.
     */
    function _seniorOwed(uint64 accrualEnd) internal view returns (uint256) {
        uint256 principal = seniorNote.totalSupply() * seniorNote.faceValue();
        uint256 daysElapsed = (accrualEnd - closedAt) / 1 days;
        uint256 coupon = (principal * couponRateBps * daysElapsed) / (10_000 * 365);
        return principal + coupon;
    }

    /// @notice One run of the coded waterfall, as recorded by settle() and
    /// simulated by previewWaterfall().
    struct WaterfallResult {
        uint256 seniorPaid;    // to senior holders pro-rata
        uint256 juniorPaid;    // junior principal, pro-rata
        uint256 coverReturned; // un-consumed first-loss cover back to issuer
        uint256 juniorResidual;// 85% of the leftover, pro-rata to junior holders
        uint256 feeShare;      // 15% of the leftover to feeRecipient
        uint256 seniorOwed;    // senior obligation entering the waterfall
        uint256 juniorOwed;    // junior obligation entering the waterfall
    }

    /**
     * @dev The waterfall math, shared by settle() and previewWaterfall() so
     * the two can never diverge. Payout order: senior principal + coupon,
     * junior principal, cover back, residual 85/15. Cover absorbs the first
     * loss because it is paid out last.
     */
    function _waterfall(uint256 available, uint256 sOwed, uint256 jOwed)
        internal
        view
        returns (WaterfallResult memory r)
    {
        r.seniorOwed = sOwed;
        r.juniorOwed = jOwed;
        r.seniorPaid = sOwed < available ? sOwed : available;
        available -= r.seniorPaid;
        r.juniorPaid = jOwed < available ? jOwed : available;
        available -= r.juniorPaid;
        r.coverReturned = firstLossCover < available ? firstLossCover : available;
        available -= r.coverReturned;
        r.juniorResidual = (available * 85) / 100;
        r.feeShare = available - r.juniorResidual;
    }

    /**
     * @notice Simulate the waterfall without settling it.
     * @dev Dashboard / pre-subscribe simulator: given a hypothetical USDT
     * recovery amount (`usdtIn`, e.g. the controller's current balance for
     * "settle now"), returns exactly what settle() would record. Before
     * redemption is triggered the senior coupon is accrued to the current
     * block timestamp ("as if triggered now"). Read-only: settles nothing.
     * @param usdtIn Hypothetical USDT available to the waterfall (6 decimals)
     */
    function previewWaterfall(uint256 usdtIn) external view returns (WaterfallResult memory) {
        uint64 accrualEnd = redeemedAt == 0 ? uint64(block.timestamp) : redeemedAt;
        return _waterfall(usdtIn, _seniorOwed(accrualEnd), juniorOwed());
    }

    /**
     * @notice Run the waterfall once. The operator can call it any time after redemption;
     * anyone else after SETTLE_GRACE (the liveness backstop).
     * @dev Pays from the controller's whole USDT balance (collections +
     * un-drawn subscriptions + cover). Cover absorbs the first loss because
     * it is paid out last. Records the note supplies so claims stay pro-rata.
     */
    function settle() external {
        if (redeemedAt == 0) revert NotTriggered();
        require(!settled, "settled");
        if (!hasRole(OPERATOR_ROLE, msg.sender) && block.timestamp < redeemedAt + SETTLE_GRACE) {
            revert SettleTooEarly(redeemedAt + SETTLE_GRACE);
        }
        settled = true;
        settledAt = uint64(block.timestamp);
        seniorSupplyAtSettle = seniorNote.totalSupply();
        juniorSupplyAtSettle = juniorNote.totalSupply();

        WaterfallResult memory r =
            _waterfall(usdt.balanceOf(address(this)), _seniorOwed(redeemedAt), juniorOwed());
        totalSeniorPaid = r.seniorPaid;
        totalJuniorPaid = r.juniorPaid;
        coverReturnable = r.coverReturned;
        totalJuniorResidual = r.juniorResidual;
        feeShare = r.feeShare;

        emit Settled(totalSeniorPaid, totalJuniorPaid, coverReturnable, r.juniorResidual + r.feeShare);
    }

    /**
     * @notice Claim a holder's waterfall payout. Burns their notes.
     */
    function claim() external {
        require(settled, "not settled");
        require(!hasClaimed[msg.sender], "claimed");
        hasClaimed[msg.sender] = true;

        uint256 sBal = seniorNote.balanceOf(msg.sender);
        uint256 jBal = juniorNote.balanceOf(msg.sender);
        uint256 payout;

        uint256 sSupply = seniorSupplyAtSettle;
        uint256 jSupply = juniorSupplyAtSettle;
        if (sSupply > 0 && sBal > 0) {
            payout += (totalSeniorPaid * sBal) / sSupply;
            seniorNote.burn(msg.sender, sBal);
        }
        if (jSupply > 0 && jBal > 0) {
            payout += (totalJuniorPaid * jBal) / jSupply;
            payout += (totalJuniorResidual * jBal) / jSupply;
            juniorNote.burn(msg.sender, jBal);
        }

        usdt.safeTransfer(msg.sender, payout);
        emit Claimed(msg.sender, payout);
    }

    /**
     * @notice Issuer reclaims un-consumed first-loss cover.
     */
    function claimCover() external {
        require(settled, "not settled");
        require(msg.sender == issuer, "not issuer");
        require(!coverClaimed, "claimed");
        coverClaimed = true;
        usdt.safeTransfer(issuer, coverReturnable);
    }

    /**
     * @notice Manager claims the 15% residual fee share.
     */
    function claimFee() external {
        require(settled, "not settled");
        require(msg.sender == feeRecipient, "not fee recipient");
        require(!feeClaimed, "claimed");
        feeClaimed = true;
        usdt.safeTransfer(feeRecipient, feeShare);
    }

    // ------------------------------------------------------------------
    // Dashboard views — read-only helpers for the LP portfolio dashboard,
    // cargo detail pages and the redemption flow (competitor parity gaps
    // #1-#3). All replicate claim()/settle() math exactly; none mutate.
    // ------------------------------------------------------------------

    /// @notice One LP's position in this cargo.
    struct LPPosition {
        uint256 seniorBalance;  // senior notes held
        uint256 juniorBalance;  // junior notes held
        uint256 claimableSenior;// USDT claimable from the senior waterfall leg (0 until settled)
        uint256 claimableJunior;// USDT claimable from junior principal + residual (0 until settled)
        bool canClaim;         // settled && not yet claimed && holds notes
    }

    /**
     * @notice LP portfolio view: balances plus post-settle claimable amounts.
     * @dev Claimable math replicates claim() exactly (pro-rata of the
     * recorded waterfall totals). `canClaim` mirrors claim()'s guards; note
     * the transfer hook can still block the claim burn for frozen or
     * deactivated wallets (see README known limitations).
     */
    function lpPosition(address lp) external view returns (LPPosition memory pos) {
        pos.seniorBalance = address(seniorNote) == address(0) ? 0 : seniorNote.balanceOf(lp);
        pos.juniorBalance = address(juniorNote) == address(0) ? 0 : juniorNote.balanceOf(lp);
        if (settled) {
            uint256 sSupply = seniorSupplyAtSettle;
            uint256 jSupply = juniorSupplyAtSettle;
            if (sSupply > 0 && pos.seniorBalance > 0) {
                pos.claimableSenior = (totalSeniorPaid * pos.seniorBalance) / sSupply;
            }
            if (jSupply > 0 && pos.juniorBalance > 0) {
                pos.claimableJunior = (totalJuniorPaid * pos.juniorBalance) / jSupply
                    + (totalJuniorResidual * pos.juniorBalance) / jSupply;
            }
            pos.canClaim =
                !hasClaimed[lp] && (pos.seniorBalance > 0 || pos.juniorBalance > 0);
        }
        return pos;
    }

    /// @notice Redemption lifecycle stage.
    enum RedemptionStage {
        NONE,     // redemption not triggered
        TRIGGERED,// triggered, waterfall not yet settled
        SETTLED   // waterfall settled; holders can claim
    }

    /// @notice Redemption lifecycle snapshot for the cargo detail page.
    struct RedemptionStatus {
        RedemptionStage stage;
        uint64 triggeredAt;       // redeemedAt; 0 if not triggered
        uint64 settledAt;         // 0 if not settled
        uint64 couponAccrualStart;// closedAt
        uint64 legalFinal;        // permissionless trigger opens at this timestamp
    }

    /**
     * @notice Where this cargo is in the trigger → settle → claim lifecycle,
     * with the timestamps the redemption UI needs.
     */
    function redemptionStatus() external view returns (RedemptionStatus memory s) {
        s.stage = settled
            ? RedemptionStage.SETTLED
            : (redeemedAt != 0 ? RedemptionStage.TRIGGERED : RedemptionStage.NONE);
        s.triggeredAt = redeemedAt;
        s.settledAt = settledAt;
        s.couponAccrualStart = closedAt;
        s.legalFinal = address(seniorNote) == address(0) ? 0 : seniorNote.legalFinal();
        return s;
    }
}
