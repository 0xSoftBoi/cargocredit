// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { CargoFactory } from "../src/CargoFactory.sol";
import { ControllerDeployer } from "../src/ControllerDeployer.sol";
import { HookDeployer } from "../src/HookDeployer.sol";
import { AdvanceController } from "../src/AdvanceController.sol";
import { NoteTransferHook } from "../src/NoteTransferHook.sol";

contract MockStableSize is ERC20 {
    constructor() ERC20("USDT", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/**
 * @notice Everything the marketplace deploys must fit Ethereum's contract size limit.
 * @dev Test runners lift EIP-170, so an oversized contract passes every functional test and
 * then fails to deploy. Before ControllerDeployer and HookDeployer, CargoFactory compiled to
 * about 32.5 KB. These checks fail the suite instead. (`forge build --sizes` in CI is the
 * second line.)
 */
contract DeploySizeTest is Test {
    uint256 constant EIP170_LIMIT = 24_576;

    MockStableSize stable;
    LienRegistry lienRegistry;
    AttestationRegistry attestationRegistry;
    IssuerRegistry issuerRegistry;
    LPRegistry lpRegistry;
    CargoFactory factory;
    address issuer = address(0x1A);
    address approver = address(0xA990);

    function setUp() public {
        stable = new MockStableSize();
        lienRegistry = new LienRegistry();
        attestationRegistry = new AttestationRegistry();
        issuerRegistry = new IssuerRegistry();
        lpRegistry = new LPRegistry();
        factory = new CargoFactory(address(stable), address(lienRegistry), address(attestationRegistry), address(issuerRegistry), address(lpRegistry));
        lienRegistry.grantRole(lienRegistry.FACTORY_ROLE(), address(factory));
        issuerRegistry.approveIssuer(issuer, "Inter-Asia Energy", "Hong Kong");
        stable.mint(issuer, 1_000_000e6);
        vm.prank(issuer);
        stable.approve(address(factory), type(uint256).max);
    }

    function _create() internal returns (AdvanceController c) {
        vm.prank(issuer);
        c = AdvanceController(factory.createCargo(
            approver, address(0), keccak256("size-cargo"), 1_816_000e6, 1_569_980e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            500, 800, address(0xFEE),
            NoteTransferHook.TrancheProfile.DEFAULT, NoteTransferHook.TrancheProfile.DEFAULT
        ));
    }

    function test_everyDeployedContractFitsEIP170() public {
        AdvanceController c = _create();
        address[9] memory deployed = [
            address(factory), address(factory.controllerDeployer()), address(factory.hookDeployer()),
            address(c), address(c.seniorNote()), address(c.seniorNote().hook()),
            address(lienRegistry), address(attestationRegistry), address(lpRegistry)
        ];
        for (uint256 i = 0; i < deployed.length; i++) {
            assertLe(deployed[i].code.length, EIP170_LIMIT, "contract exceeds the EIP-170 size limit");
        }
        assertLe(address(issuerRegistry).code.length, EIP170_LIMIT);
    }

    function test_deployers_onlyFactoryMayCall() public {
        ControllerDeployer cd = factory.controllerDeployer();
        HookDeployer hd = factory.hookDeployer();
        assertEq(cd.factory(), address(factory));
        assertEq(hd.factory(), address(factory));
        vm.expectRevert(ControllerDeployer.OnlyFactory.selector);
        cd.deploy(address(stable), address(lienRegistry), address(attestationRegistry), address(0), address(lpRegistry), bytes32("x"), 1, 1);
        vm.expectRevert(HookDeployer.OnlyFactory.selector);
        hd.deploy(address(lpRegistry));
    }

    function test_deployers_keepNoRoles() public {
        AdvanceController c = _create();
        address cd = address(factory.controllerDeployer());
        address hd = address(factory.hookDeployer());
        assertFalse(c.hasRole(c.DEFAULT_ADMIN_ROLE(), cd));
        assertFalse(c.hasRole(c.OPERATOR_ROLE(), cd));
        assertFalse(c.hasRole(c.EMERGENCY_ROLE(), cd));
        NoteTransferHook hook = NoteTransferHook(address(c.seniorNote().hook()));
        assertFalse(hook.hasRole(hook.DEFAULT_ADMIN_ROLE(), hd));
        assertFalse(hook.hasRole(hook.MANAGER_ROLE(), hd));
        // and the issuer and approver hold what they held before
        assertTrue(c.hasRole(c.DEFAULT_ADMIN_ROLE(), issuer));
        assertTrue(c.hasRole(c.OPERATOR_ROLE(), issuer));
        assertTrue(c.hasRole(c.EMERGENCY_ROLE(), approver));
        assertTrue(hook.hasRole(hook.DEFAULT_ADMIN_ROLE(), approver));
        assertTrue(hook.hasRole(hook.MANAGER_ROLE(), approver));
    }
}
