// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test } from "forge-std/Test.sol";
import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { Deploy } from "../script/Deploy.s.sol";
import { CargoFactory } from "../src/CargoFactory.sol";
import { LienRegistry } from "../src/LienRegistry.sol";
import { AttestationRegistry } from "../src/AttestationRegistry.sol";
import { IssuerRegistry } from "../src/IssuerRegistry.sol";
import { LPRegistry } from "../src/LPRegistry.sol";
import { AdvanceController } from "../src/AdvanceController.sol";
import { NoteTransferHook } from "../src/NoteTransferHook.sol";

contract MockStableDeploy is ERC20 {
    constructor() ERC20("USDT", "USDT") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 amount) external { _mint(to, amount); }
}

/**
 * @notice The deploy script wires the factory into the lien book and, with OPS_MULTISIG set,
 * leaves the deployer key holding nothing.
 */
contract DeployScriptTest is Test {
    address multisig = address(0x5AFE);
    address issuer = address(0x1A);
    MockStableDeploy stable;

    function setUp() public {
        stable = new MockStableDeploy();
    }

    function _setUpEnv() internal {
        vm.setEnv("STABLECOIN", vm.toString(address(stable)));
        vm.setEnv("LIEN_REGISTRY", vm.toString(address(0)));
        vm.setEnv("ATTESTATION_REGISTRY", vm.toString(address(0)));
        vm.setEnv("ISSUER_REGISTRY", vm.toString(address(0)));
        vm.setEnv("LP_REGISTRY", vm.toString(address(0)));
    }

    function _deployer() internal returns (address d) {
        vm.startBroadcast();
        (, d,) = vm.readCallers();
        vm.stopBroadcast();
    }

    /// One entry point, run in order: vm.setEnv is process-wide and forge runs test functions
    /// in parallel, so separate tests could see each other's environment.
    function test_deployScript() public {
        _setUpEnv();
        _handsRolesToMultisig_andWiresFactory();
        _setUpEnv();
        _secondMarket_reusedRegistries();
        _setUpEnv();
        _noMultisig_deployerKeepsRoles();
    }

    function _handsRolesToMultisig_andWiresFactory() internal {
        vm.setEnv("OPS_MULTISIG", vm.toString(multisig));
        address deployer = _deployer();
        CargoFactory factory = new Deploy().run();

        LienRegistry lien = factory.lienRegistry();
        AttestationRegistry att = factory.attestationRegistry();
        IssuerRegistry iss = factory.issuerRegistry();
        LPRegistry lp = factory.lpRegistry();
        bytes32 admin = lien.DEFAULT_ADMIN_ROLE();

        assertTrue(lien.hasRole(lien.FACTORY_ROLE(), address(factory)), "factory wired");
        assertTrue(lien.hasRole(admin, multisig));
        assertTrue(att.hasRole(admin, multisig) && att.hasRole(att.REGISTRAR_ROLE(), multisig));
        assertTrue(iss.hasRole(admin, multisig) && iss.hasRole(iss.APPROVER_ROLE(), multisig));
        assertTrue(lp.hasRole(admin, multisig) && lp.hasRole(lp.APPROVER_ROLE(), multisig));
        assertTrue(factory.hasRole(admin, multisig));

        assertFalse(lien.hasRole(admin, deployer), "deployer keeps no lien admin");
        assertFalse(lien.hasRole(lien.LENDER_ROLE(), deployer));
        assertFalse(att.hasRole(admin, deployer) || att.hasRole(att.REGISTRAR_ROLE(), deployer));
        assertFalse(iss.hasRole(admin, deployer) || iss.hasRole(iss.APPROVER_ROLE(), deployer));
        assertFalse(lp.hasRole(admin, deployer) || lp.hasRole(lp.APPROVER_ROLE(), deployer));
        assertFalse(factory.hasRole(admin, deployer));

        // and the deployed market works end to end: the multisig admits an issuer, the issuer
        // creates a cargo, its controller takes the lien.
        vm.prank(multisig);
        iss.approveIssuer(issuer, "Inter-Asia Energy", "Hong Kong");
        stable.mint(issuer, 1_000_000e6);
        vm.startPrank(issuer);
        stable.approve(address(factory), type(uint256).max);
        AdvanceController c = AdvanceController(factory.createCargo(
            address(0xA990), address(0), keccak256("deploy-cargo"), 1_816_000e6, 1_569_980e6,
            "SNR", "SNR", "JNR", "JNR", 1e6, uint64(block.timestamp + 180 days),
            500, 800, address(0xFEE),
            NoteTransferHook.TrancheProfile.DEFAULT, NoteTransferHook.TrancheProfile.DEFAULT
        ));
        c.requestLien(uint64(block.timestamp + 90 days));
        vm.stopPrank();
        assertEq(lien.lienHolder(keccak256("deploy-cargo")), address(c));
    }

    /// A second market reusing a registry the multisig administers: the script cannot wire
    /// the factory itself (the multisig must), and leaves the reused registries alone.
    function _secondMarket_reusedRegistries() internal {
        vm.setEnv("OPS_MULTISIG", vm.toString(multisig));
        CargoFactory first = new Deploy().run();
        LienRegistry lien = first.lienRegistry();

        vm.setEnv("LIEN_REGISTRY", vm.toString(address(lien)));
        vm.setEnv("ATTESTATION_REGISTRY", vm.toString(address(first.attestationRegistry())));
        vm.setEnv("ISSUER_REGISTRY", vm.toString(address(first.issuerRegistry())));
        vm.setEnv("LP_REGISTRY", vm.toString(address(first.lpRegistry())));
        CargoFactory second = new Deploy().run();

        assertEq(address(second.lienRegistry()), address(lien));
        assertFalse(lien.hasRole(lien.FACTORY_ROLE(), address(second)), "multisig must wire it");
        bytes32 factoryRole = lien.FACTORY_ROLE();
        vm.prank(multisig);
        lien.grantRole(factoryRole, address(second));
        assertTrue(lien.hasRole(factoryRole, address(second)));
        assertTrue(second.hasRole(second.DEFAULT_ADMIN_ROLE(), multisig));
    }

    /// Without OPS_MULTISIG the deployer keeps its roles (and the script warns).
    function _noMultisig_deployerKeepsRoles() internal {
        vm.setEnv("OPS_MULTISIG", vm.toString(address(0)));
        address deployer = _deployer();
        CargoFactory factory = new Deploy().run();
        LienRegistry lien = factory.lienRegistry();
        assertTrue(lien.hasRole(lien.DEFAULT_ADMIN_ROLE(), deployer));
        assertTrue(lien.hasRole(lien.FACTORY_ROLE(), address(factory)));
    }
}
