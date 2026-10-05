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

    /// @notice USDT on Ethereum mainnet
    IERC20 public immutable usdt;

    LienRegistry public immutable lienRegistry;
    AttestationRegistry public immutable attestationRegistry;
    IZKAdvanceVerifier public zkVerifier; // optional; zero address = direct mode
    LPRegistry public lpRegistry; // optional; zero address = open subscriptions

    CargoNote public seniorNote;
    CargoNote public juniorNote;

    bytes32 public immutable cargo;
    uint256 public immutable landedCost; // in USDT (6 decimals)
    uint256 public immutable paidOut;    // what the trader has paid, in USDT

    uint256 public constant ADVANCE_CAP = 80;     // eBL / receipt
    uint256 public constant ADVANCE_TRANSIT = 40; // consignment note only
    uint256 public constant MAX_LTV = 90;         // never more than 90% of landed

    uint256 public drawn; // USDT drawn by trader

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
    uint256 public totalSeniorPaid;
    uint256 public totalJuniorPaid;
    uint256 public totalJuniorResidual;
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

    error ExceedsAdvance(uint256 requested, uint256 maxAdvance);
    error ExceedsPaidOut();
    error NoLien();
    error AlreadyTriggered();
    error NotTriggered();

    constructor(
        address usdt_,
        address lienRegistry_,
        address attestationRegistry_,
        bytes32 cargo_,
        uint256 landedCost_,
        uint256 paidOut_
    ) {
        usdt = IERC20(usdt_);
        lienRegistry = LienRegistry(lienRegistry_);
        attestationRegistry = AttestationRegistry(attestationRegistry_);
        cargo = cargo_;
        landedCost = landedCost_;
        paidOut = paidOut_;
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
     * @notice Attach the transfer restriction hook to both note tokens.
     */
    function setNoteHook(address hook_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(address(seniorNote) != address(0), "notes not deployed");
        seniorNote.setHook(hook_);
        juniorNote.setHook(hook_);
    }

    /**
     * @notice Set the ZK verifier. Zero address disables ZK mode.
     */
    function setZKVerifier(address verifier) external onlyRole(DEFAULT_ADMIN_ROLE) {
        zkVerifier = IZKAdvanceVerifier(verifier);
    }

    /**
     * @notice Set the LP registry for subscription gating.
     * Zero address = open subscriptions (single-deal mode).
     */
    function setLPRegistry(address registry) external onlyRole(DEFAULT_ADMIN_ROLE) {
        lpRegistry = LPRegistry(registry);
    }

    /**
     * @notice Current advance rate (0-100) from verified attestations.
     * @dev Mirrors the MVP logic in src/lib/issuance.ts advance().
     */
    function advanceRate() public view returns (uint256) {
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
     * @notice Draw USDT against the advance. Requires a live lien.
     * @param to Trader address receiving USDT
     * @param amount USDT amount (6 decimals)
     */
    function drawdown(address to, uint256 amount) external onlyRole(OPERATOR_ROLE) {
        if (redeemedAt != 0) revert AlreadyTriggered();
        if (lienRegistry.lienHolder(cargo) == address(0)) revert NoLien();
        uint256 max = maxAdvance();
        if (drawn + amount > max) revert ExceedsAdvance(drawn + amount, max);
        drawn += amount;
        usdt.safeTransfer(to, amount);
        emit Drawdown(to, amount, drawn);
    }

    /**
     * @notice Subscribe to notes with USDT. Mints senior + junior notes.
     * @dev If an LP registry is set, only approved LPs can subscribe.
     * @param seniorAmount Senior notes to mint, @param juniorAmount Junior notes
     * @param usdtIn USDT subscribed (must cover face value)
     */
    function subscribe(uint256 seniorAmount, uint256 juniorAmount, uint256 usdtIn) external {
        require(address(seniorNote) != address(0), "notes not deployed");
        if (redeemedAt != 0) revert AlreadyTriggered();
        if (address(lpRegistry) != address(0)) {
            lpRegistry.requireLP(msg.sender);
        }
        uint256 required = (seniorAmount + juniorAmount) * seniorNote.faceValue();
        require(usdtIn >= required, "insufficient USDT");
        usdt.safeTransferFrom(msg.sender, address(this), usdtIn);
        if (seniorAmount > 0) seniorNote.mint(msg.sender, seniorAmount);
        if (juniorAmount > 0) juniorNote.mint(msg.sender, juniorAmount);
        emit NotesIssued(msg.sender, seniorAmount, juniorAmount, usdtIn);
    }

    /**
     * @notice Verify advance via ZK proof instead of on-chain attestations.
     * @dev The proof attests: "a valid attestation set exists for `cargo`,
     * yielding advance rate `rate`" — without revealing cargo details.
     * @param proof ZK proof bytes, @param rate Claimed advance rate (0-100)
     */
    function verifyAdvanceZK(bytes calldata proof, uint256 rate) external view returns (bool) {
        require(address(zkVerifier) != address(0), "ZK not enabled");
        require(rate <= 100, "rate > 100");
        bytes32[] memory inputs = new bytes32[](2);
        inputs[0] = cargo;
        inputs[1] = bytes32(rate);
        return zkVerifier.verifyProof(proof, inputs);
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
        if (redeemedAt != 0) revert AlreadyTriggered();
        redeemedAt = uint64(block.timestamp);
        emit RedemptionTriggered(redeemedAt);
    }

    /**
     * @notice Senior obligation: principal + coupon from close to redemption.
     */
    function seniorOwed() public view returns (uint256) {
        if (redeemedAt == 0) revert NotTriggered();
        uint256 principal = seniorNote.totalSupply() * seniorNote.faceValue();
        uint256 daysElapsed = (redeemedAt - closedAt) / 1 days;
        uint256 coupon = (principal * couponRateBps * daysElapsed) / (10_000 * 365);
        return principal + coupon;
    }

    /**
     * @notice Junior obligation: principal (junior takes the residual).
     */
    function juniorOwed() public view returns (uint256) {
        return juniorNote.totalSupply() * juniorNote.faceValue();
    }

    /**
     * @notice Run the waterfall once. Anyone can call after redemption.
     * @dev Pays from the controller's whole USDT balance (collections +
     * un-drawn subscriptions + cover). Cover absorbs the first loss because
     * it is paid out last.
     */
    function settle() external {
        if (redeemedAt == 0) revert NotTriggered();
        require(!settled, "settled");
        settled = true;

        uint256 available = usdt.balanceOf(address(this));
        uint256 sOwed = seniorOwed();
        uint256 jOwed = juniorOwed();

        totalSeniorPaid = sOwed < available ? sOwed : available;
        available -= totalSeniorPaid;
        totalJuniorPaid = jOwed < available ? jOwed : available;
        available -= totalJuniorPaid;
        coverReturnable = firstLossCover < available ? firstLossCover : available;
        available -= coverReturnable;
        totalJuniorResidual = (available * 85) / 100;
        feeShare = available - totalJuniorResidual;

        emit Settled(totalSeniorPaid, totalJuniorPaid, coverReturnable, available);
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

        uint256 sSupply = seniorNote.totalSupply();
        uint256 jSupply = juniorNote.totalSupply();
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
}
