// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";

contract AttestationRegistryTest is Test {
    AttestationRegistry registry;

    uint256 inspectorKey = 0xA11CE;
    uint256 carrierKey = 0xCA221E2;
    address inspector;
    address carrier;

    bytes32 cargo = keccak256(unicode"trader-x‖biofuel‖100t‖MN-TJ-KR‖salt-001");
    bytes32 docHash = keccak256(unicode"assay document text");

    bytes32 constant ATTESTATION_TYPEHASH = keccak256(
        "Attestation(bytes32 cargo,string docType,bytes32 docHash,string role,uint64 issuedAt)"
    );

    function setUp() public {
        registry = new AttestationRegistry();
        inspector = vm.addr(inspectorKey);
        carrier = vm.addr(carrierKey);
        registry.registerAttestor(inspector, "inspector");
        registry.registerAttestor(carrier, "carrier");
    }

    function _sign(
        uint256 key,
        bytes32 cargo_,
        string memory docType,
        bytes32 docHash_,
        string memory role,
        uint64 issuedAt
    ) internal view returns (bytes memory) {
        bytes32 structHash = keccak256(
            abi.encode(
                ATTESTATION_TYPEHASH,
                cargo_,
                keccak256(bytes(docType)),
                docHash_,
                keccak256(bytes(role)),
                issuedAt
            )
        );
        bytes32 digest = keccak256(
            abi.encodePacked("\x19\x01", registry.domainSeparator(), structHash)
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        return abi.encodePacked(r, s, v);
    }

    function test_attest_validSignature() public {
        bytes memory sig = _sign(inspectorKey, cargo, "assay", docHash, "inspector", 1_000_000);
        bool ok = registry.attest(cargo, "assay", docHash, "inspector", 1_000_000, sig);
        assertTrue(ok);
        assertTrue(registry.hasAttestation(cargo, "assay"));
    }

    function test_attest_tamperedDocHashFails() public {
        bytes memory sig = _sign(inspectorKey, cargo, "assay", docHash, "inspector", 1_000_000);
        // Submit with a different docHash than was signed — the recovered signer
        // won't match a registered attestor, so the attestation is rejected.
        // (Exact revert reason depends on what the tampered digest recovers to.)
        vm.expectRevert();
        registry.attest(cargo, "assay", keccak256(unicode"forged"), "inspector", 1_000_000, sig);
        assertFalse(registry.hasAttestation(cargo, "assay"));
    }

    function test_attest_unregisteredSignerRejected() public {
        uint256 strangerKey = 0xBAD;
        bytes memory sig = _sign(strangerKey, cargo, "assay", docHash, "inspector", 1_000_000);
        vm.expectRevert(AttestationRegistry.NotRegisteredAttestor.selector);
        registry.attest(cargo, "assay", docHash, "inspector", 1_000_000, sig);
    }

    function test_attest_wrongRoleRejected_selfAttestation() public {
        // Carrier signs the assay (inspector's document) — must fail
        bytes memory sig = _sign(carrierKey, cargo, "assay", docHash, "carrier", 1_000_000);
        vm.expectRevert(
            abi.encodeWithSelector(
                AttestationRegistry.RoleMismatch.selector, "carrier", "inspector"
            )
        );
        registry.attest(cargo, "assay", docHash, "carrier", 1_000_000, sig);
    }

    function test_attest_carrierCanSignEbl() public {
        bytes32 eblHash = keccak256(unicode"ebl document");
        bytes memory sig = _sign(carrierKey, cargo, "ebl", eblHash, "carrier", 1_000_000);
        bool ok = registry.attest(cargo, "ebl", eblHash, "carrier", 1_000_000, sig);
        assertTrue(ok);
    }

    function test_registerAttestor_onlyRegistrar() public {
        vm.prank(address(0xBEEF));
        vm.expectRevert();
        registry.registerAttestor(address(0xCAFE), "bank");
    }
}
