// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title LienRegistry
 * @notice Blind one-cargo-one-lien registry for Ethereum mainnet.
 * @dev The Hin Leong test: commitment = keccak256(docNo ‖ ids ‖ loadDate ‖ salt).
 * The registrar sees commitments only — never a cargo description, never the loan.
 * A second live lien on the same commitment reverts with nothing but
 * `AlreadyPledged`, leaking nothing about the first lien.
 *
 * Only authorized registrars can take a lien. A cargo's commitment is public once its
 * controller is deployed, so an open registry would let anyone take the lien first and
 * block the cargo from being financed (squatting). The admin approves factories; each
 * factory authorizes the controllers it creates. The admin can also authorize another
 * registrar directly (e.g. an outside lender checking the same registry).
 */
contract LienRegistry {
    struct Lien {
        address holder;
        uint64 until;
    }

    /// @notice commitment => live lien
    mapping(bytes32 => Lien) private liens;

    /// @notice Approves factories and registrars. The deployer; transferable.
    address public admin;
    /// @notice Factories allowed to authorize the controllers they create.
    mapping(address => bool) public isFactory;
    /// @notice Addresses allowed to take liens.
    mapping(address => bool) public isRegistrar;

    event LienRequested(bytes32 indexed commitment, address indexed holder, uint64 until);
    event LienReleased(bytes32 indexed commitment);
    event AdminTransferred(address indexed admin);
    event FactorySet(address indexed factory, bool allowed);
    event RegistrarSet(address indexed registrar, bool allowed, address indexed by);

    error AlreadyPledged();
    error NotHolder();
    error NoLien();
    error NotAdmin();
    error NotRegistrar();
    error NotFactory();
    error ZeroAddress();

    constructor() {
        admin = msg.sender;
        emit AdminTransferred(msg.sender);
    }

    modifier onlyAdmin() {
        if (msg.sender != admin) revert NotAdmin();
        _;
    }

    function transferAdmin(address admin_) external onlyAdmin {
        if (admin_ == address(0)) revert ZeroAddress();
        admin = admin_;
        emit AdminTransferred(admin_);
    }

    /// @notice Approve or revoke a factory. Revoking stops new authorizations only.
    function setFactory(address factory, bool allowed) external onlyAdmin {
        isFactory[factory] = allowed;
        emit FactorySet(factory, allowed);
    }

    /// @notice Authorize or revoke a registrar directly.
    function setRegistrar(address registrar, bool allowed) external onlyAdmin {
        isRegistrar[registrar] = allowed;
        emit RegistrarSet(registrar, allowed, msg.sender);
    }

    /// @notice Called by an approved factory for each controller it creates.
    function authorizeRegistrar(address registrar) external {
        if (!isFactory[msg.sender]) revert NotFactory();
        isRegistrar[registrar] = true;
        emit RegistrarSet(registrar, true, msg.sender);
    }

    /**
     * @notice Request a lien on a cargo commitment. Authorized registrars only.
     * @param commitment keccak256(docNo ‖ ids ‖ loadDate ‖ salt)
     * @param until Unix timestamp when the lien expires
     */
    function requestLien(bytes32 commitment, uint64 until) external returns (bool) {
        if (!isRegistrar[msg.sender]) revert NotRegistrar();
        Lien storage existing = liens[commitment];
        if (existing.holder != address(0) && existing.until > block.timestamp) {
            revert AlreadyPledged();
        }
        liens[commitment] = Lien({ holder: msg.sender, until: until });
        emit LienRequested(commitment, msg.sender, until);
        return true;
    }

    /**
     * @notice Release a lien. Only the holder can release.
     */
    function releaseLien(bytes32 commitment) external {
        Lien storage lien = liens[commitment];
        if (lien.holder == address(0)) revert NoLien();
        if (lien.holder != msg.sender) revert NotHolder();
        delete liens[commitment];
        emit LienReleased(commitment);
    }

    /**
     * @notice Check if a commitment has a live lien. Returns holder or zero.
     * @dev Deliberately minimal: reveals nothing beyond liveness.
     */
    function lienHolder(bytes32 commitment) external view returns (address) {
        Lien storage lien = liens[commitment];
        if (lien.holder == address(0) || lien.until <= block.timestamp) return address(0);
        return lien.holder;
    }
}
