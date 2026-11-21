// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";

/**
 * @notice Tests for nonce'd EIP-712 gasless approvals (Goldfinch UID pattern).
 */
contract SigApprovalTest is Test {
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;

    uint256 approverKey = 0xA990E12;
    address approver;

    bytes32 constant APPROVE_LP_TYPEHASH =
        keccak256("ApproveLP(address lp,uint8 tier,string jurisdiction,uint256 nonce,uint256 deadline)");
    bytes32 constant APPROVE_ISSUER_TYPEHASH =
        keccak256("ApproveIssuer(address issuer,string name,string jurisdiction,uint256 nonce,uint256 deadline)");

    function setUp() public {
        issuerRegistry = new IssuerRegistry();
        lpRegistry = new LPRegistry();
        approver = vm.addr(approverKey);
        // Deployer (this) has APPROVER_ROLE; grant to the offline approver too
        issuerRegistry.grantRole(issuerRegistry.APPROVER_ROLE(), approver);
        lpRegistry.grantRole(lpRegistry.APPROVER_ROLE(), approver);
    }

    function _domain(address registry) internal view returns (bytes32) {
        return keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256(bytes("CargoCredit")),
            keccak256(bytes("1")),
            block.chainid,
            registry
        ));
    }

    function _signLP(address lp, LPRegistry.Tier tier, string memory jurisdiction, uint256 nonce, uint256 deadline)
        internal returns (bytes memory)
    {
        bytes32 structHash = keccak256(abi.encode(
            APPROVE_LP_TYPEHASH, lp, uint8(tier), keccak256(bytes(jurisdiction)), nonce, deadline
        ));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", _domain(address(lpRegistry)), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(approverKey, digest);
        return abi.encodePacked(r, s, v);
    }

    function _signIssuer(address issuer, string memory name, string memory jurisdiction, uint256 nonce, uint256 deadline)
        internal returns (bytes memory)
    {
        bytes32 structHash = keccak256(abi.encode(
            APPROVE_ISSUER_TYPEHASH, issuer, keccak256(bytes(name)), keccak256(bytes(jurisdiction)), nonce, deadline
        ));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", _domain(address(issuerRegistry)), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(approverKey, digest);
        return abi.encodePacked(r, s, v);
    }

    function test_approveLPViaSignature() public {
        address lp = address(0x1A2B);
        bytes memory sig = _signLP(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, block.timestamp + 1 days);
        // Anyone can submit
        vm.prank(address(0xBEEF));
        lpRegistry.approveLPViaSignature(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, block.timestamp + 1 days, sig);
        assertTrue(lpRegistry.isLP(lp));
        assertEq(lpRegistry.nonces(approver), 1);
    }

    function test_approveLPViaSignature_replayReverted() public {
        address lp = address(0x1A2B);
        address lp2 = address(0x2B3C);
        uint256 deadline = block.timestamp + 1 days;
        // Two distinct approvals both signed with nonce 0 (second signed before first was submitted)
        bytes memory sig1 = _signLP(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, deadline);
        bytes memory sig2 = _signLP(lp2, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, deadline);
        lpRegistry.approveLPViaSignature(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, deadline, sig1);
        assertEq(lpRegistry.nonces(approver), 1);
        // Stale nonce: the second pre-signed approval is now dead
        vm.expectRevert(LPRegistry.BadNonce.selector);
        lpRegistry.approveLPViaSignature(lp2, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, deadline, sig2);
        assertFalse(lpRegistry.isLP(lp2));
    }

    function test_approveLPViaSignature_wrongNonceReverted() public {
        address lp = address(0x1A2B);
        uint256 deadline = block.timestamp + 1 days;
        bytes memory sig = _signLP(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 5, deadline);
        vm.expectRevert(LPRegistry.BadNonce.selector);
        lpRegistry.approveLPViaSignature(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 5, deadline, sig);
    }

    function test_approveLPViaSignature_expiredReverted() public {
        address lp = address(0x1A2B);
        uint256 deadline = block.timestamp - 1;
        bytes memory sig = _signLP(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, deadline);
        vm.expectRevert(LPRegistry.Expired.selector);
        lpRegistry.approveLPViaSignature(lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, deadline, sig);
    }

    function test_approveLPViaSignature_nonApproverReverted() public {
        address lp = address(0x1A2B);
        uint256 deadline = block.timestamp + 1 days;
        // Sign with a random key that has no APPROVER_ROLE
        bytes32 structHash = keccak256(abi.encode(
            APPROVE_LP_TYPEHASH, lp, uint8(LPRegistry.Tier.INSTITUTION),
            keccak256(bytes("Switzerland")), uint256(0), deadline
        ));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", _domain(address(lpRegistry)), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(0xBAD, digest);
        vm.expectRevert(LPRegistry.NotApprover.selector);
        lpRegistry.approveLPViaSignature(
            lp, LPRegistry.Tier.INSTITUTION, "Switzerland", 0, deadline, abi.encodePacked(r, s, v)
        );
    }

    function test_approveIssuerViaSignature() public {
        address issuer = address(0x1A);
        uint256 deadline = block.timestamp + 1 days;
        bytes memory sig = _signIssuer(issuer, "Pacific Fuels", "Singapore", 0, deadline);
        vm.prank(address(0xBEEF));
        issuerRegistry.approveIssuerViaSignature(issuer, "Pacific Fuels", "Singapore", 0, deadline, sig);
        assertTrue(issuerRegistry.isIssuer(issuer));
    }

    function test_approveIssuerViaSignature_replayAfterDeactivationReverted() public {
        // The Ondo audit caveat: a stale pre-signed approval must not be reusable.
        // Nonce check binds each signature to the approver's state at signing time.
        uint256 deadline = block.timestamp + 1 days;
        bytes memory sig1 = _signIssuer(address(0x1A), "Pacific Fuels", "Singapore", 0, deadline);
        bytes memory sig2 = _signIssuer(address(0x2B), "Other Corp", "HK", 0, deadline);
        issuerRegistry.approveIssuerViaSignature(address(0x1A), "Pacific Fuels", "Singapore", 0, deadline, sig1);
        // The second pre-signed approval used the same nonce: dead on arrival
        vm.expectRevert(IssuerRegistry.BadNonce.selector);
        issuerRegistry.approveIssuerViaSignature(address(0x2B), "Other Corp", "HK", 0, deadline, sig2);
        assertFalse(issuerRegistry.isIssuer(address(0x2B)));
    }
}
