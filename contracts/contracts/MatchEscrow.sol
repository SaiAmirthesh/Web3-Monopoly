// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "./interfaces/IMatchEscrow.sol";

/**
 * @title MatchEscrow
 * @notice Holds 0.005 Sepolia ETH entry stakes for 2-6 player Web3 Monopoly matches
 *         and distributes prize pools (60/30/10 for 3-6 players, 70/30 for 2 players)
 *         using EIP-712 settlement proofs signed by the authoritative game server.
 */
contract MatchEscrow is IMatchEscrow, Ownable, ReentrancyGuard, EIP712 {
    using ECDSA for bytes32;

    uint256 public constant ENTRY_FEE = 0.005 ether;
    uint8 public constant MIN_PLAYERS = 2;
    uint8 public constant MAX_PLAYERS = 6;
    uint256 public constant STALE_LOBBY_TIMEOUT = 30 minutes;

    bytes32 public constant SETTLEMENT_TYPEHASH =
        keccak256("MatchSettlement(bytes32 matchId,address first,address second,address third)");

    struct Match {
        address host;
        uint64 createdAt;
        uint8 maxPlayers;
        MatchStatus status;
        uint256 totalPool;
        address[] players;
        address[3] winners;
    }

    address public gameServerSigner;
    mapping(bytes32 => Match) private _matches;
    mapping(bytes32 => mapping(address => bool)) public hasStaked;
    mapping(bytes32 => mapping(address => bool)) public refundClaimed;
    mapping(address => uint256) public claimablePrizes;

    error InvalidMatchId();
    error MatchAlreadyExists();
    error InvalidMaxPlayers();
    error IncorrectEntryFee();
    error InvalidStatus();
    error AlreadyStaked();
    error MatchFull();
    error NotAuthorized();
    error NotEnoughPlayers();
    error HostCannotLeave();
    error NotStaked();
    error RefundAlreadyClaimed();
    error InvalidSignature();
    error InvalidWinners();
    error ZeroAddress();
    error NothingToClaim();
    error TransferFailed();

    constructor(address initialOwner, address initialGameServerSigner)
        Ownable(initialOwner)
        EIP712("Web3MonopolyMatchEscrow", "1")
    {
        if (initialGameServerSigner == address(0)) revert ZeroAddress();
        gameServerSigner = initialGameServerSigner;
        emit GameServerSignerUpdated(initialGameServerSigner);
    }

    /**
     * @notice Updates the authorized EIP-712 game server signer.
     */
    function setGameServerSigner(address newSigner) external onlyOwner {
        if (newSigner == address(0)) revert ZeroAddress();
        gameServerSigner = newSigner;
        emit GameServerSignerUpdated(newSigner);
    }

    /**
     * @notice Host creates a new match lobby and deposits the 0.005 ETH entry fee.
     */
    function createMatch(bytes32 matchId, uint8 maxPlayers) external payable {
        if (matchId == bytes32(0)) revert InvalidMatchId();
        if (_matches[matchId].status != MatchStatus.None) revert MatchAlreadyExists();
        if (maxPlayers < MIN_PLAYERS || maxPlayers > MAX_PLAYERS) revert InvalidMaxPlayers();
        if (msg.value != ENTRY_FEE) revert IncorrectEntryFee();

        Match storage m = _matches[matchId];
        m.host = msg.sender;
        m.createdAt = uint64(block.timestamp);
        m.maxPlayers = maxPlayers;
        m.status = MatchStatus.Waiting;
        m.totalPool = ENTRY_FEE;
        m.players.push(msg.sender);

        hasStaked[matchId][msg.sender] = true;

        emit MatchCreated(matchId, msg.sender, maxPlayers);
        emit PlayerStaked(matchId, msg.sender, 1);
    }

    /**
     * @notice Additional player joins a waiting match and deposits 0.005 ETH.
     */
    function joinMatch(bytes32 matchId) external payable {
        Match storage m = _matches[matchId];
        if (m.status != MatchStatus.Waiting) revert InvalidStatus();
        if (hasStaked[matchId][msg.sender]) revert AlreadyStaked();
        if (m.players.length >= m.maxPlayers) revert MatchFull();
        if (msg.value != ENTRY_FEE) revert IncorrectEntryFee();

        m.players.push(msg.sender);
        m.totalPool += ENTRY_FEE;
        hasStaked[matchId][msg.sender] = true;

        emit PlayerStaked(matchId, msg.sender, uint8(m.players.length));
    }

    /**
     * @notice Locks deposits and marks the match Active once at least 2 players staked.
     */
    function startMatch(bytes32 matchId) external {
        Match storage m = _matches[matchId];
        if (m.status != MatchStatus.Waiting) revert InvalidStatus();
        if (msg.sender != m.host && msg.sender != gameServerSigner) revert NotAuthorized();
        if (m.players.length < MIN_PLAYERS) revert NotEnoughPlayers();

        m.status = MatchStatus.Active;
        emit MatchStarted(matchId, m.players);
    }

    /**
     * @notice Non-host player leaves a waiting match and receives an immediate 0.005 ETH refund.
     */
    function leaveBeforeStart(bytes32 matchId) external nonReentrant {
        Match storage m = _matches[matchId];
        if (m.status != MatchStatus.Waiting) revert InvalidStatus();
        if (!hasStaked[matchId][msg.sender]) revert NotStaked();
        if (msg.sender == m.host) revert HostCannotLeave();

        hasStaked[matchId][msg.sender] = false;
        m.totalPool -= ENTRY_FEE;
        _removePlayer(m.players, msg.sender);

        (bool ok, ) = payable(msg.sender).call{value: ENTRY_FEE}("");
        if (!ok) revert TransferFailed();

        emit PlayerLeft(matchId, msg.sender);
    }

    /**
     * @notice Cancels a waiting match so staked players can claim refunds.
     *         Callable by host, gameServerSigner, or any staked player after STALE_LOBBY_TIMEOUT.
     */
    function cancelWaitingMatch(bytes32 matchId) external {
        Match storage m = _matches[matchId];
        if (m.status != MatchStatus.Waiting) revert InvalidStatus();

        bool canCancelStale = hasStaked[matchId][msg.sender] && block.timestamp >= m.createdAt + STALE_LOBBY_TIMEOUT;
        if (msg.sender != m.host && msg.sender != gameServerSigner && !canCancelStale) {
            revert NotAuthorized();
        }

        m.status = MatchStatus.Cancelled;
        emit MatchCancelled(matchId, msg.sender);
    }

    /**
     * @notice Pull-based refund of 0.005 ETH for a cancelled match.
     */
    function claimRefund(bytes32 matchId) external nonReentrant {
        Match storage m = _matches[matchId];
        if (m.status != MatchStatus.Cancelled) revert InvalidStatus();
        if (!hasStaked[matchId][msg.sender]) revert NotStaked();
        if (refundClaimed[matchId][msg.sender]) revert RefundAlreadyClaimed();

        refundClaimed[matchId][msg.sender] = true;
        m.totalPool -= ENTRY_FEE;

        (bool ok, ) = payable(msg.sender).call{value: ENTRY_FEE}("");
        if (!ok) revert TransferFailed();

        emit RefundClaimed(matchId, msg.sender, ENTRY_FEE);
    }

    /**
     * @notice Settles an active match using the game server's EIP-712 signature and credits prizes.
     *         3-6 players: 60% / 30% / 10%. 2 players: 70% / 30% (winners[2] == address(0)).
     */
    function settleMatch(bytes32 matchId, address[3] calldata winners, bytes calldata signature) external {
        Match storage m = _matches[matchId];
        if (m.status != MatchStatus.Active) revert InvalidStatus();

        bytes32 structHash = keccak256(
            abi.encode(SETTLEMENT_TYPEHASH, matchId, winners[0], winners[1], winners[2])
        );
        address recovered = _hashTypedDataV4(structHash).recover(signature);
        if (recovered != gameServerSigner) revert InvalidSignature();

        if (winners[0] == address(0) || winners[1] == address(0) || winners[0] == winners[1]) {
            revert InvalidWinners();
        }
        if (!hasStaked[matchId][winners[0]] || !hasStaked[matchId][winners[1]]) {
            revert InvalidWinners();
        }

        uint256 pool = m.totalPool;
        uint256 firstShare;
        uint256 secondShare;
        uint256 thirdShare;

        if (m.players.length == 2) {
            if (winners[2] != address(0)) revert InvalidWinners();
            secondShare = (pool * 30) / 100;
            firstShare = pool - secondShare;
        } else {
            if (
                winners[2] == address(0) ||
                winners[2] == winners[0] ||
                winners[2] == winners[1] ||
                !hasStaked[matchId][winners[2]]
            ) {
                revert InvalidWinners();
            }
            secondShare = (pool * 30) / 100;
            thirdShare = (pool * 10) / 100;
            firstShare = pool - secondShare - thirdShare;
        }

        m.status = MatchStatus.Settled;
        m.winners = winners;
        m.totalPool = 0;

        claimablePrizes[winners[0]] += firstShare;
        claimablePrizes[winners[1]] += secondShare;
        if (thirdShare > 0) {
            claimablePrizes[winners[2]] += thirdShare;
        }

        emit MatchSettled(matchId, winners, firstShare, secondShare, thirdShare);
    }

    /**
     * @notice Withdraws all accumulated prize ETH earned by msg.sender.
     */
    function claimPrize() external nonReentrant {
        uint256 amount = claimablePrizes[msg.sender];
        if (amount == 0) revert NothingToClaim();

        claimablePrizes[msg.sender] = 0;

        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        if (!ok) revert TransferFailed();

        emit PrizeClaimed(msg.sender, amount);
    }

    function getMatchInfo(bytes32 matchId)
        external
        view
        returns (
            address host,
            uint64 createdAt,
            uint8 maxPlayers,
            MatchStatus status,
            uint256 totalPool,
            uint256 playerCount,
            address[3] memory winners
        )
    {
        Match storage m = _matches[matchId];
        return (m.host, m.createdAt, m.maxPlayers, m.status, m.totalPool, m.players.length, m.winners);
    }

    function getMatchPlayers(bytes32 matchId) external view returns (address[] memory) {
        return _matches[matchId].players;
    }

    function _removePlayer(address[] storage players, address target) private {
        uint256 len = players.length;
        for (uint256 i = 0; i < len; ++i) {
            if (players[i] == target) {
                players[i] = players[len - 1];
                players.pop();
                return;
            }
        }
    }
}
