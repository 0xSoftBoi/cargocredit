// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { AdvanceController } from "../src/AdvanceController.sol";

/// @notice Mock USDT (6 decimals) for testing
contract MockUSDT is ERC20 {
    constructor() ERC20("Tether USD", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

contract AdvanceControllerTest is Test {
    MockUSDT usdt;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    AdvanceController controller;

    uint256 inspectorKey = 0xA11CE;
    uint256 carrierKey = 0xCA221E2;
    uint256 bankKey = 0xBA22;
    address inspector;
    address carrier;
    address bank;

    bytes32 cargo = keccak256(unicode"trader-x‖biofuel‖100t‖MN-TJ-KR‖salt-001");
    uint256 landedCost = 90_800e6; // US$90,800 in 6-decimal USDT
    uint256 paidOut = 78_499e6;

    bytes32 constant ATTESTATION_TYPEHASH = keccak256(
        "Attestation(bytes32 cargo,string docType,bytes32 docHash,string role,uint64 issuedAt)"
    );

    function setUp() public {
        usdt = new MockUSDT();
        lienRegistry = new LienRegistry();
        attestationRegistry = new AttestationRegistry();
        controller = new AdvanceController(
            address(usdt), address(lienRegistry), address(attestationRegistry),
            address(0), address(0), // verifier, lpRegistry
                        cargo, landedCost, paidOut
        );

        inspector = vm.addr(inspectorKey);
        carrier = vm.addr(carrierKey);
        bank = vm.addr(bankKey);
        attestationRegistry.registerAttestor(inspector, "inspector");
        attestationRegistry.registerAttestor(carrier, "carrier");
        attestationRegistry.registerAttestor(bank, "bank");

        // Fund the controller with USDT for drawdowns
        usdt.mint(address(controller), 1_000_000e6);

        // Register the controller in the lien book as a factory would (this test plays the factory)
        lienRegistry.grantRole(lienRegistry.FACTORY_ROLE(), address(this));
        lienRegistry.registerController(address(controller), cargo);

        // The controller takes the cargo's lien in its own name (drawdown requires it to hold it)
        controller.requestLien(uint64(block.timestamp + 90 days));
    }

    function _attest(uint256 key, string memory docType, string memory role) internal {
        bytes32 docHash = keccak256(bytes(string.concat(docType, "-doc")));
        bytes32 structHash = keccak256(
            abi.encode(
                ATTESTATION_TYPEHASH, cargo,
                keccak256(bytes(docType)), docHash,
                keccak256(bytes(role)), uint64(1_000_000)
            )
        );
        bytes32 digest = keccak256(
            abi.encodePacked("\x19\x01", attestationRegistry.domainSeparator(), structHash)
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        attestationRegistry.attest(
            cargo, docType, docHash, role, 1_000_000, abi.encodePacked(r, s, v)
        );
    }

    function test_advanceRate_zeroWithoutAssayAndLc() public view {
        assertEq(controller.advanceRate(), 0);
    }

    function test_advanceRate_transitWithSmgs() public {
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "smgs", "carrier");
        assertEq(controller.advanceRate(), 40);
    }

    function test_advanceRate_capWithEbl() public {
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "ebl", "carrier");
        assertEq(controller.advanceRate(), 80);
    }

    function test_maxAdvance_cappedByPaidOut() public {
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "ebl", "carrier");
        // 80% of 90,800 = 72,640 < paidOut 78,499 → rate governs
        assertEq(controller.maxAdvance(), 72_640e6);
    }

    function test_drawdown_withinAdvance() public {
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "ebl", "carrier");
        address trader = address(0x7EAD);
        controller.drawdown(trader, 40_000e6);
        assertEq(usdt.balanceOf(trader), 40_000e6);
        assertEq(controller.drawn(), 40_000e6);
    }

    function test_drawdown_revertsExceedingAdvance() public {
        _attest(inspectorKey, "assay", "inspector");
        _attest(bankKey, "lc", "bank");
        _attest(carrierKey, "ebl", "carrier");
        vm.expectRevert(
            abi.encodeWithSelector(
                AdvanceController.ExceedsAdvance.selector, 80_000e6, 72_640e6
            )
        );
        controller.drawdown(address(0x7EAD), 80_000e6);
    }

    function test_drawdown_revertsWithoutAttestations() public {
        vm.expectRevert(
            abi.encodeWithSelector(AdvanceController.ExceedsAdvance.selector, 1e6, 0)
        );
        controller.drawdown(address(0x7EAD), 1e6);
    }

    function test_subscribe_mintsNotes() public {
        controller.deployNotes("Senior 001", "SNR001", "Junior 001", "JNR001", 1e6, uint64(block.timestamp + 90 days), 800, address(0xFEE));
        address sub = address(0x5B5C);
        usdt.mint(sub, 100_000e6);
        vm.startPrank(sub);
        usdt.approve(address(controller), 100_000e6);
        controller.subscribe(51_200, 12_800, 64_000e6);
        vm.stopPrank();
        assertEq(controller.seniorNote().balanceOf(sub), 51_200);
        assertEq(controller.juniorNote().balanceOf(sub), 12_800);
        assertEq(usdt.balanceOf(address(controller)), 1_064_000e6); // 1M + 64k
    }
}
