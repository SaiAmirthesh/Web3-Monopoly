# Smart Contracts Specification

All real-value custody and cosmetic ownership live in Solidity smart contracts on **Ethereum Sepolia**, built with **Hardhat** and **OpenZeppelin**.

> [!IMPORTANT]
> **What Is NOT On-Chain:** Dice rolls, board tile purchases, house building, mortgages, in-game property auctions, and 1-min / 60-min timers happen off-chain in the Render Game Engine using **in-game currency** so players never get MetaMask popups during gameplay.

---

## 1. Contract Suite Overview

```text
contracts/contracts/
├── MatchEscrow.sol          # 0.005 ETH stakes, refunds, EIP-712 verified 60/30/10 payouts
├── SpriteNFT.sol            # On-chain playable piece sprite NFTs (ERC-721)
├── SpriteMarketplace.sol    # First-come, first-served fixed-price ETH marketplace (no auctions)
└── interfaces/
    ├── IMatchEscrow.sol
    └── ISpriteNFT.sol
```

---

## 2. `MatchEscrow.sol`

### Purpose
Trustless escrow for **`0.005 Sepolia ETH`** match entry fees, pre-start refunds, and verifiable **`60% / 30% / 10%`** prize pool distribution.

### Key Constants & State
- `uint256 public constant ENTRY_FEE = 0.005 ether;`
- `uint8 public constant MIN_PLAYERS = 2;`
- `uint8 public constant MAX_PLAYERS = 6;`
- `uint256 public constant STALE_LOBBY_TIMEOUT = 30 minutes;`
- `address public gameServerSigner;` — public address whose EIP-712 signatures certify final match placements.

```solidity
enum MatchStatus {
    None,
    Waiting,    // Accepting 0.005 ETH deposits up to maxPlayers
    Active,     // Locked; game in progress on Render server
    Settled,    // Winners credited; pool distributed
    Cancelled   // Pre-start cancel; players can refund 0.005 ETH
}
```

### Core Functions
1. `createMatch(bytes32 matchId, uint8 maxPlayers) payable`:
   - Validates `2 <= maxPlayers <= 6` and `msg.value == ENTRY_FEE` (host stakes `0.005 ETH` on creation).
   - Stores match host, `createdAt`, `maxPlayers`, and marks host as staked.
2. `joinMatch(bytes32 matchId) payable`:
   - Requires `status == Waiting`, `players.length < maxPlayers`, caller not already joined, and `msg.value == ENTRY_FEE`.
   - Adds caller to `players` and increments `totalPool`.
3. `startMatch(bytes32 matchId)`:
   - Callable by `host` or `gameServerSigner` once `players.length >= MIN_PLAYERS`.
   - Locks `status = Active` so players can no longer withdraw deposits mid-game.
4. `leaveBeforeStart(bytes32 matchId)` & `cancelWaitingMatch(bytes32 matchId)`:
   - If `status == Waiting`:
     - Non-host players can leave via `leaveBeforeStart` and receive a pull-claimable `0.005 ETH` refund (or direct safe refund).
     - Host (or any staked player after `STALE_LOBBY_TIMEOUT`) can call `cancelWaitingMatch`, setting `status = Cancelled` so staked players withdraw `0.005 ETH` via `claimRefund(matchId)`.
5. `settleMatch(bytes32 matchId, address[3] calldata winners, bytes calldata signature)`:
   - Verifies `status == Active`.
   - Verifies EIP-712 signature from `gameServerSigner` over `(matchId, winners[0], winners[1], winners[2])`.
   - Validates each required winner actually staked in `matchId` and there are no duplicate non-zero winners.
   - Splits `totalPool`:
     - If `playerCount == 2` (`winners[2] == address(0)`): **70% to `winners[0]`**, **30% to `winners[1]`** (any integer remainder goes to `winners[0]`).
     - If `playerCount >= 3`: **60% to `winners[0]`**, **30% to `winners[1]`**, **10% to `winners[2]`** (any integer division remainder goes to `winners[0]`).
   - Credits `claimableBalances[winner] += share` (pull-over-push pattern so a reverting contract wallet can never block payouts for other winners).
6. `claimPrize()`:
   - Transfers `claimableBalances[msg.sender]` using `nonReentrant` and low-level `call`.

---

## 3. `SpriteNFT.sol` (ERC-721)

### Purpose
Represents collectible, playable **board piece sprites** owned in players' wallets on Ethereum Sepolia.

### Key Design
- Inherits OpenZeppelin `ERC721`, `ERC721URIStorage`, and `Ownable`.
- Supports **Sprite Templates / Editions** (`spriteTypeId`, `priceWei`, `maxSupply`, `mintedCount`, `metadataURI`, `active`) so official game sprites can be minted directly on a **first-come, first-served fixed-price ETH** basis via `buyOfficialSprite(uint256 spriteTypeId)` while `mintedCount < maxSupply`.
- Standard ERC-721 transfers enabled at all times so players freely hold, equip, or list their sprites on `SpriteMarketplace.sol`.

---

## 4. `SpriteMarketplace.sol`

### Purpose
A **first-come, first-served fixed-price ETH marketplace** for player-to-player Piece Sprite trading (**explicitly no auctions**).

### Key Functions
- `listSprite(uint256 tokenId, uint256 priceWei)`:
  - Caller must own `tokenId` and have approved `SpriteMarketplace` (or `setApprovalForAll`).
  - Requires `priceWei > 0`.
  - Records active listing `{ seller, tokenId, priceWei, active }`.
- `buySprite(uint256 listingId) payable`:
  - Requires `listing.active == true`, `msg.value == listing.priceWei`, and `msg.sender != listing.seller`.
  - Marks listing inactive immediately (first buyer wins; concurrent transactions for the same listing cleanly revert).
  - Credits/transfers optional marketplace fee (capped at `<= 5%`, `0%` default) + seller proceeds via pull-claimable balance or direct transfer with `ReentrancyGuard`, and transfers `tokenId` via `safeTransferFrom(seller, msg.sender, tokenId)`.
- `cancelListing(uint256 listingId)`:
  - Seller cancels an active listing at any time.

---

## 5. Security Invariants

1. **Pull-Based Payouts & Refunds:** `claimPrize()` and `claimRefund()` isolate external ETH transfers per recipient with `ReentrancyGuard`, preventing DoS by malicious receiver contracts.
2. **EIP-712 Domain Separation:** Settlement signatures include `chainId`, `address(this)`, and `matchId` to prevent cross-chain or cross-match replay attacks.
3. **Exact Value Enforcement:** `createMatch` and `joinMatch` require exact `0.005 ether`; `buySprite` requires exact `listing.priceWei`.
4. **No Admin Drain:** Contract owner cannot withdraw staked player escrow pools (`totalPool` is strictly reserved for winners or refunds).
