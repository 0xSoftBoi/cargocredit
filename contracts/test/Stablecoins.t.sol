// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { CargoFactory } from "../src/CargoFactory.sol";
import { AdvanceController } from "../src/AdvanceController.sol";
import { NoteTransferHook } from "../src/NoteTransferHook.sol";

/// @notice Minimal stablecoin interface the tests drive (mint is test-only).
interface ITestStable {
    function mint(address to, uint256 amount) external;
    function balanceOf(address who) external view returns (uint256);
}

/**
 * @notice Behaves like mainnet USDT (TetherToken at 0xdAC1…1ec7) where the protocol touches it:
 * transfer, transferFrom and approve return NOTHING, and approve refuses to change a non-zero
 * allowance to another non-zero value. Every other test in this suite uses a standard OpenZeppelin
 * ERC20 as "USDT", so the token the protocol is built for was not under test until now.
 */
contract TetherLike {
    string public constant name = "Tether USD";
    string public constant symbol = "USDT";
    uint8 public constant decimals = 6;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external { balanceOf[to] += amount; totalSupply += amount; }

    function transfer(address to, uint256 value) external {
        require(balanceOf[msg.sender] >= value, "balance");
        balanceOf[msg.sender] -= value;
        balanceOf[to] += value;
    }

    function transferFrom(address from, address to, uint256 value) external {
        uint256 a = allowance[from][msg.sender];
        require(a >= value, "allowance");
        require(balanceOf[from] >= value, "balance");
        if (a != type(uint256).max) allowance[from][msg.sender] = a - value;
        balanceOf[from] -= value;
        balanceOf[to] += value;
    }

    function approve(address spender, uint256 value) external {
        require(!(value != 0 && allowance[msg.sender][spender] != 0), "USDT: reset allowance to 0 first");
        allowance[msg.sender][spender] = value;
    }
}

/**
 * @notice Behaves like USDC (FiatTokenV2) where it matters here: standard ERC20 return values,
 * plus an issuer blocklist under which any transfer to or from a blocklisted address reverts.
 */
contract USDCLike {
    string public constant name = "USD Coin";
    string public constant symbol = "USDC";
    uint8 public constant decimals = 6;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    mapping(address => bool) public isBlacklisted;

    function mint(address to, uint256 amount) external { balanceOf[to] += amount; totalSupply += amount; }
    function blacklist(address who) external { isBlacklisted[who] = true; }

    function transfer(address to, uint256 value) external returns (bool) {
        _move(msg.sender, to, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        require(!isBlacklisted[msg.sender], "Blacklistable: account is blacklisted");
        uint256 a = allowance[from][msg.sender];
        require(a >= value, "ERC20: transfer amount exceeds allowance");
        if (a != type(uint256).max) allowance[from][msg.sender] = a - value;
        _move(from, to, value);
        return true;
    }

    function approve(address spender, uint256 value) external returns (bool) {
        allowance[msg.sender][spender] = value;
        return true;
    }

    function _move(address from, address to, uint256 value) internal {
        require(!isBlacklisted[from] && !isBlacklisted[to], "Blacklistable: account is blacklisted");
        require(balanceOf[from] >= value, "ERC20: transfer amount exceeds balance");
        balanceOf[from] -= value;
        balanceOf[to] += value;
    }
}

/**
 * @notice The full cargo lifecycle (create with cover, subscribe senior and junior, attest, lien,
 * draw, redeem, settle, every claim), run once per stablecoin. Same deal as Waterfall.t.sol.
 */
abstract contract StablecoinLifecycleBase is Test {
    address stable;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;
    AdvanceController controller;

    address issuerA = address(0x1A);
    address approver = address(0xA990);
    address lpSenior = address(0x51);
    address lpJunior = address(0x6A);
    address trader = address(0x7EAD);
    address feeRecipient = address(0xFEE);

    bytes32 cargo = keccak256(unicode"stablecoin-cargo-001");
    uint256 landedCost = 1_816_000e6;
    uint256 paidOut = 1_569_980e6;
    uint256 constant COVER_BPS = 500;  // 90,800
    uint256 constant COUPON_BPS = 800; // 8% p.a.

    uint256 inspectorKey = 0xA11CE;
    uint256 carrierKey = 0xCA221E2;
    uint256 bankKey = 0xBA22;

    bytes32 constant ATTESTATION_TYPEHASH = keccak256(
        "Attestation(bytes32 cargo,string docType,bytes32 docHash,string role,uint64 issuedAt)"
    );

    function _deployStable() internal virtual returns (address);

    function _approve(address token, address spender) internal {
        (bool ok,) = token.call(abi.encodeWithSignature("approve(address,uint256)", spender, type(uint256).max));
        require(ok, "approve failed");
    }

    function setUp() public {
        stable = _deployStable();
        lienRegistry = new LienRegistry();
        attestationRegistry = new AttestationRegistry();
        issuerRegistry = new IssuerRegistry();
        lpRegistry = new LPRegistry();
        factory = new CargoFactory(
            stable, address(lienRegistry), address(attestationRegistry),
            address(issuerRegistry), address(lpRegistry)
        );
        lienRegistry.setFactory(address(factory), true);
        issuerRegistry.approveIssuer(issuerA, "Inter-Asia Energy", "Hong Kong");
        lpRegistry.approveLP(lpSenior, LPRegistry.Tier.INSTITUTION, "Switzerland");
        lpRegistry.approveLP(lpJunior, LPRegistry.Tier.ACCREDITED, "Singapore");

        ITestStable(stable).mint(issuerA, 2_000_000e6);
        vm.prank(issuerA);
        _approve(stable, address(factory));

        vm.prank(issuerA);
        address c = factory.createCargo(
            approver, address(0), cargo, landedCost, paidOut,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            COVER_BPS, COUPON_BPS, feeRecipient,
            NoteTransferHook.TrancheProfile.DEFAULT,
            NoteTransferHook.TrancheProfile.DEFAULT
        );
        controller = AdvanceController(c);

        ITestStable(stable).mint(lpSenior, 1_000_000e6);
        ITestStable(stable).mint(lpJunior, 200_000e6);
        vm.prank(lpSenior);
        _approve(stable, address(controller));
        vm.prank(lpSenior);
        controller.subscribe(1_000_000, 0, 1_000_000e6);
        vm.prank(lpJunior);
        _approve(stable, address(controller));
        vm.prank(lpJunior);
        controller.subscribe(0, 200_000, 200_000e6);

        attestationRegistry.registerAttestor(vm.addr(inspectorKey), "inspector");
        attestationRegistry.registerAttestor(vm.addr(carrierKey), "carrier");
        attestationRegistry.registerAttestor(vm.addr(bankKey), "bank");
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "ebl", "carrier");
        vm.prank(issuerA);
        controller.requestLien();
        vm.prank(issuerA);
        controller.drawdown(trader, 1_200_000e6);
    }

    function _attest(uint256 key, string memory docType, string memory role) internal {
        bytes32 docHash = keccak256(bytes(string.concat(docType, "-doc")));
        bytes32 structHash = keccak256(
            abi.encode(
                ATTESTATION_TYPEHASH, cargo, keccak256(bytes(docType)), docHash,
                keccak256(bytes(role)), uint64(1_000_000)
            )
        );
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", attestationRegistry.domainSeparator(), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        attestationRegistry.attest(cargo, docType, docHash, role, 1_000_000, abi.encodePacked(r, s, v));
    }

    function _redeemAndSettle(uint256 collections) internal {
        vm.warp(block.timestamp + 90 days);
        vm.prank(issuerA);
        controller.triggerRedemption();
        ITestStable(stable).mint(address(controller), collections);
        vm.prank(issuerA); // the operator settles; others wait SETTLE_GRACE
        controller.settle();
    }

    function test_coverPulledAtCreation_andDrawdownPaidToTrader() public view {
        assertEq(ITestStable(stable).balanceOf(trader), 1_200_000e6);
        assertEq(ITestStable(stable).balanceOf(address(controller)), 90_800e6);
        assertEq(ITestStable(stable).balanceOf(issuerA), 2_000_000e6 - 90_800e6);
    }

    function test_fullLifecycle_everyClaimPaysOut() public {
        _redeemAndSettle(1_300_000e6);
        uint256 seniorOwed = 1_000_000e6 + 19_726_027_397;
        uint256 residual = 1_300_000e6 - seniorOwed - 200_000e6;
        uint256 juniorResidual = (residual * 85) / 100;

        vm.prank(lpSenior);
        controller.claim();
        vm.prank(lpJunior);
        controller.claim();
        vm.prank(issuerA);
        controller.claimCover();
        vm.prank(feeRecipient);
        controller.claimFee();

        assertEq(ITestStable(stable).balanceOf(lpSenior), seniorOwed);
        assertEq(ITestStable(stable).balanceOf(lpJunior), 200_000e6 + juniorResidual);
        assertEq(ITestStable(stable).balanceOf(issuerA), 2_000_000e6);
        assertEq(ITestStable(stable).balanceOf(feeRecipient), residual - juniorResidual);
        // nothing left behind but rounding dust
        assertLe(ITestStable(stable).balanceOf(address(controller)), 2);
    }

    function test_loss_coverThenJunior_seniorWhole() public {
        _redeemAndSettle(1_100_000e6);
        uint256 seniorOwed = 1_000_000e6 + 19_726_027_397;
        vm.prank(lpSenior);
        controller.claim();
        vm.prank(lpJunior);
        controller.claim();
        assertEq(ITestStable(stable).balanceOf(lpSenior), seniorOwed);
        assertEq(ITestStable(stable).balanceOf(lpJunior), 1_190_800e6 - seniorOwed);
        // cover fully consumed: the claim succeeds and pays nothing
        uint256 before = ITestStable(stable).balanceOf(issuerA);
        vm.prank(issuerA);
        controller.claimCover();
        assertEq(ITestStable(stable).balanceOf(issuerA), before);
        assertEq(controller.coverReturnable(), 0);
    }
}

/// @notice Mainnet USDT behaviour: no return values. Proves SafeERC20 handles it on every path.
contract StablecoinUSDTQuirkTest is StablecoinLifecycleBase {
    function _deployStable() internal override returns (address) { return address(new TetherLike()); }

    function test_usdtApproveQuirk_resettingNonZeroAllowanceReverts() public {
        vm.startPrank(lpSenior);
        (bool ok,) = stable.call(abi.encodeWithSignature("approve(address,uint256)", address(0xBEEF), 1));
        assertTrue(ok);
        (ok,) = stable.call(abi.encodeWithSignature("approve(address,uint256)", address(0xBEEF), 2));
        assertFalse(ok, "USDT refuses non-zero to non-zero; the protocol never calls approve itself");
        vm.stopPrank();
    }
}

/// @notice USDC behaviour: standard returns plus the issuer blocklist.
contract StablecoinUSDCTest is StablecoinLifecycleBase {
    function _deployStable() internal override returns (address) { return address(new USDCLike()); }

    /// A blocklisted LP cannot claim, but because claims are pulled one holder at a time,
    /// every other holder, the issuer's cover and the fee are still paid.
    function test_blocklistedLP_isolated_othersStillPaid() public {
        _redeemAndSettle(1_300_000e6);
        USDCLike(stable).blacklist(lpJunior);

        vm.prank(lpJunior);
        vm.expectRevert(bytes("Blacklistable: account is blacklisted"));
        controller.claim();

        vm.prank(lpSenior);
        controller.claim();
        vm.prank(issuerA);
        controller.claimCover();
        vm.prank(feeRecipient);
        controller.claimFee();
        assertEq(ITestStable(stable).balanceOf(lpSenior), 1_000_000e6 + 19_726_027_397);
        assertEq(ITestStable(stable).balanceOf(issuerA), 2_000_000e6);
    }

    /// If the issuer of the stablecoin blocklists the controller itself, every claim reverts.
    /// This is the concentration risk of a single-issuer stablecoin, and it is the same for USDT
    /// (Tether also freezes addresses). It belongs in the risk disclosure, not in code.
    function test_blocklistedController_freezesAllClaims() public {
        _redeemAndSettle(1_300_000e6);
        USDCLike(stable).blacklist(address(controller));
        vm.prank(lpSenior);
        vm.expectRevert(bytes("Blacklistable: account is blacklisted"));
        controller.claim();
        vm.prank(issuerA);
        vm.expectRevert(bytes("Blacklistable: account is blacklisted"));
        controller.claimCover();
    }
}
