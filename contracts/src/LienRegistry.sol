// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title LienRegistry
 * @notice Blind one-cargo-one-lien registry for Ethereum mainnet.
 * @dev The Hin Leong test: commitment = keccak256(docNo ‖ ids ‖ loadDate ‖ salt).
 * The registrar sees commitments only — never a cargo description, never the loan.
 * A second live lien on the same commitment reverts with nothing but
 * `AlreadyPledged`, leaking nothing about the first lien.
 */
contract LienRegistry {
    struct Lien {
        address holder;
        uint64 until;
    }

    /// @notice commitment => live lien
    mapping(bytes32 => Lien) private liens;

    event LienRequested(bytes32 indexed commitment, address indexed holder, uint64 until);
    event LienReleased(bytes32 indexed commitment);

    error AlreadyPledged();
    error NotHolder();
    error NoLien();

    /**
     * @notice Request a lien on a cargo commitment.
     * @param commitment keccak256(docNo ‖ ids ‖ loadDate ‖ salt)
     * @param until Unix timestamp when the lien expires
     */
    function requestLien(bytes32 commitment, uint64 until) external returns (bool) {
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
