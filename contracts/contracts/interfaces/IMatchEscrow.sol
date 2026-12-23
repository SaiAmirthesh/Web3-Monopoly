// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IMatchEscrow {
    enum MatchStatus {
        None,
        Waiting,
        Active,
        Settled,
        Cancelled
    }

    event MatchCreated(bytes32 indexed matchId, address indexed host, uint8 maxPlayers);
    event PlayerStaked(bytes32 indexed matchId, address indexed player, uint8 playerCount);
    event PlayerLeft(bytes32 indexed matchId, address indexed player);
    event MatchStarted(bytes32 indexed matchId, address[] players);
    event MatchCancelled(bytes32 indexed matchId, address indexed triggeredBy);
    event RefundClaimed(bytes32 indexed matchId, address indexed player, uint256 amount);
    event MatchSettled(
        bytes32 indexed matchId,
        address[3] winners,
        uint256 firstShare,
        uint256 secondShare,
        uint256 thirdShare
    );
    event PrizeClaimed(address indexed player, uint256 amount);
    event GameServerSignerUpdated(address indexed newSigner);

    function createMatch(bytes32 matchId, uint8 maxPlayers) external payable;
    function joinMatch(bytes32 matchId) external payable;
    function startMatch(bytes32 matchId) external;
    function leaveBeforeStart(bytes32 matchId) external;
    function cancelWaitingMatch(bytes32 matchId) external;
    function claimRefund(bytes32 matchId) external;
    function settleMatch(bytes32 matchId, address[3] calldata winners, bytes calldata signature) external;
    function claimPrize() external;
}
