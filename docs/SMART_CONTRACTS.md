# Smart Contracts Specification

All core game rules, balances, randomness verification, auctions, trades, and property ownership live in Solidity smart contracts deployed to **Ethereum Sepolia**, built with **Hardhat** and **OpenZeppelin**.

---

## 1. Contract Suite Overview

```text
contracts/contracts/
├── MonopolyGame.sol      # Match lifecycle, turns, VRF dice, movement, rent, trades, win state
├── PropertyNFT.sol       # Game-scoped ERC-721 property deeds + transfer lock during active matches
├── AuctionManager.sol    # Bidding, deadlines, and settlement (Phase 2 module)
└── interfaces/           # IMonopolyGame.sol, IPropertyNFT.sol, IAuctionManager.sol
```

---

## 2. `PropertyNFT.sol` (ERC-721)

### Purpose
Represents individual property deeds as ERC-721 tokens scoped to a specific `gameId` and `propertyId`.

### Key Design Requirements
- **Inheritance:** OpenZeppelin `ERC721`, `ERC721URIStorage` (or deterministic base/IPFS URI mapping), and `AccessControl` (or controlled minter/game roles).
- **Game-Scoped Identity:**
  - `mapping(uint256 => mapping(uint8 => uint256)) public propertyTokenId;` — maps `(gameId, propertyId) -> tokenId` (`0` if not yet minted).
  - `mapping(uint256 => TokenMeta) public tokenMeta;` — stores `{ uint256 gameId; uint8 propertyId; }` per `tokenId`.
- **Authorized Roles:**
  - Only `MonopolyGame` (and `AuctionManager` when authorized) may mint deeds or trigger game-mediated transfers (`gameTransfer`).
- **Active-Match Transfer Restriction:**
  - Override OpenZeppelin's `_update` hook (or transfer check):
    - Allow minting (`from == address(0)`) and burning (`to == address(0)`) only from authorized game contracts.
    - While `IMonopolyGame(gameContract).isGameActive(gameId)` is `true`, revert any direct `transferFrom` / `safeTransferFrom` call not initiated by an authorized game contract (`DirectTransferLockedDuringActiveGame`).
    - Once the game is `Finished` or `Cancelled`, standard ERC-721 transfers are permitted so players hold commemorative collectibles.
- **IPFS Metadata:**
  - `tokenURI(tokenId)` points to the IPFS metadata JSON containing property name, color group, board tile index, artwork URI, and game attributes.

---

## 3. `MonopolyGame.sol`

### Purpose
Orchestrates multiplayer sessions, player balances (internal game credits), turn enforcement, Chainlink VRF dice requests, movement, rent payments, property purchases, atomic trades, bankruptcy, and winner determination.

### Core State Machine & Structs

```solidity
enum GameStatus {
    Waiting,    // Room created; accepting players up to maxPlayers
    Active,     // Match in progress
    Finished,   // Winner determined; NFTs unlocked as collectibles
    Cancelled   // Cancelled before start
}

enum TurnPhase {
    AwaitingRoll,
    WaitingForVRF,
    AwaitingAction, // Buy or send to auction
    TurnComplete
}
```

- **`GameSession`:**
  - `uint256 gameId`
  - `address creator`
  - `GameStatus status`
  - `TurnPhase turnPhase`
  - `uint8 maxPlayers` (v1 target: `2..4`)
  - `address[] players`
  - `uint8 currentTurnIndex`
  - `uint256 pendingVrfRequestId`
  - `address winner`
- **`PlayerState`** (per `(gameId, address)`):
  - `bool joined`
  - `bool bankrupt`
  - `uint8 position`
  - `uint256 credits` (internal contract-managed game credits)
  - `uint8 jailTurns`
- **`PropertyConfig`** (global board definition):
  - `uint8 propertyId`
  - `uint256 price`
  - `uint256 baseRent`
  - `uint8 colorGroup`
  - `PropertyType kind` (`Street`, `Railroad`, `Utility`)

### Primary Functions

| Function | Caller | Responsibility |
| --- | --- | --- |
| `createGame(uint8 maxPlayers)` | Any wallet | Creates a `Waiting` game session, registers creator, emits `GameCreated` |
| `joinGame(uint256 gameId)` | Any wallet | Joins a `Waiting` game; auto-starts or enables `startGame` when ready |
| `startGame(uint256 gameId)` | Creator / Auto | Initializes credits (`1500`), sets `status = Active`, emits `GameStarted` |
| `requestDiceRoll(uint256 gameId)` | Active player | Validates turn & phase, requests Chainlink VRF random words |
| `fulfillRandomWords(uint256 requestId, uint256[] words)` | VRF Coordinator | Computes `die1`, `die2`, moves player, awards GO bonus, resolves rent/action |
| `buyProperty(uint256 gameId)` | Active player | Deducts credits, mints `PropertyNFT` to player, advances turn |
| `declineProperty(uint256 gameId)` | Active player | Hands property to `AuctionManager` (or ends action phase) |
| `proposeTrade(...)` / `acceptTrade(...)` | Game players | Atomically swaps credits and `PropertyNFT` deeds inside the same `gameId` |
| `endTurn(uint256 gameId)` | Active player | Advances `currentTurnIndex` to next non-bankrupt player |

### Key Events (Indexed by Backend)
- `GameCreated(uint256 indexed gameId, address indexed creator, uint8 maxPlayers)`
- `PlayerJoined(uint256 indexed gameId, address indexed player, uint8 playerCount)`
- `GameStarted(uint256 indexed gameId, address[] players)`
- `DiceRequested(uint256 indexed gameId, address indexed player, uint256 requestId)`
- `DiceRolled(uint256 indexed gameId, address indexed player, uint8 die1, uint8 die2)`
- `PlayerMoved(uint256 indexed gameId, address indexed player, uint8 fromPos, uint8 toPos, bool passedGo)`
- `PropertyPurchased(uint256 indexed gameId, uint8 indexed propertyId, address indexed buyer, uint256 tokenId, uint256 price)`
- `RentPaid(uint256 indexed gameId, uint8 indexed propertyId, address indexed from, address to, uint256 amount)`
- `TradeExecuted(uint256 indexed gameId, uint256 indexed tradeId, address indexed proposer, address counterparty)`
- `PlayerBankrupt(uint256 indexed gameId, address indexed player)`
- `GameFinished(uint256 indexed gameId, address indexed winner)`

---

## 4. `AuctionManager.sol` (Phase 2 Module)

### Purpose
Handles English-style ascending auctions for unowned or liquidated properties within a specific `gameId`.

### Planned Capabilities
- `startAuction(uint256 gameId, uint8 propertyId, uint256 durationSeconds)` (callable only by `MonopolyGame`).
- `placeBid(uint256 gameId, uint256 auctionId, uint256 amount)`:
  - Verifies bidder is an active, non-bankrupt player in `gameId`.
  - Verifies `block.timestamp < deadline` and `amount > highestBid`.
  - Reserves/escrows internal game credits via `MonopolyGame` (refunding the previous highest bidder cleanly).
- `settleAuction(uint256 gameId, uint256 auctionId)`:
  - Callable once `block.timestamp >= deadline`.
  - Finalizes credit payment and instructs `PropertyNFT` to mint/transfer the deed to `highestBidder`.
- Emits `AuctionStarted`, `BidPlaced`, and `AuctionSettled`.

---

## 5. Security & Correctness Invariants

1. **No Predictable Randomness:** Dice rolls use Chainlink VRF exclusively; never `block.timestamp`, `block.prevrandao`, or `blockhash`.
2. **Backend Cannot Forge Ownership:** Neither `MonopolyGame`, `PropertyNFT`, nor `AuctionManager` grants admin/backend privileges to move player NFTs or spend player credits without player-signed transactions or deterministic contract rules.
3. **Reentrancy & CEI:** All state mutations (credits, ownership, turn phase) follow Checks-Effects-Interactions and OpenZeppelin `ReentrancyGuard`.
4. **Game-Scoped Isolation:** Every trade, rent check, and auction validates that all actors and `PropertyNFT` tokens belong to the exact same `gameId`.
5. **No Real-Money Exposure in v1:** Balances use internal contract-managed game credits on Sepolia.

---

## 6. Testing & Deployment Plan

- **Unit & Integration Tests (`contracts/test/`):**
  - `PropertyNFT.test.ts`: Game-scoped minting, direct transfer lock during active matches, post-match transfer unlock, IPFS URI resolution.
  - `MonopolyGame.test.ts`: Room creation/joining, turn validation, mock VRF dice & movement, GO bonus, purchases, rent routing, trades, bankruptcy, win finalization.
  - `AuctionManager.test.ts`: Bidding rules, outbid credit release, deadline enforcement, settlement NFT transfer.
- **Deployment (`contracts/scripts/deploy.ts`):**
  - Deploy `PropertyNFT`, `MonopolyGame`, and `AuctionManager`.
  - Wire authorized contract addresses and verify contracts on Sepolia Etherscan.
