# System Architecture

This document defines the technical architecture, trust boundaries, data flows, and design decisions for **Web3 Monopoly** on Ethereum Sepolia.

---

## 1. Architectural Principle

> **The backend manages communication, but the blockchain determines ownership and validates important game actions.**

In an online multiplayer Web3 game, latency and coordination require an off-chain server, while asset integrity requires deterministic on-chain enforcement:

- **Ethereum Sepolia** is the authoritative state machine for game sessions, balances, dice randomness, property NFTs, auctions, trades, and match completion.
- **Node.js + TypeScript Backend** handles room discovery, matchmaking, player presence, push notifications, and real-time WebSocket broadcasting by indexing smart contract events.
- **Failure Isolation:** If the backend crashes, disconnects, or is compromised, it **cannot** mint NFTs, transfer another player's property, forge dice rolls, or alter game credit balances—because every state-changing action must be signed by the acting player's MetaMask wallet and validated by Solidity smart contracts.

---

## 2. High-Level System Diagram

```mermaid
flowchart TD
    subgraph Client["Frontend (React + TypeScript + Vite + Tailwind)"]
        UI["Game Board, Dashboard, Auctions & Trade UI"]
        MM["MetaMask + Ethers.js v6"]
    end

    subgraph OffChain["Backend (Node.js + TypeScript)"]
        API["REST API (Rooms & History)"]
        WS["Socket.IO Server (Live Sync & Presence)"]
        IDX["Sepolia Event Indexer"]
        DB[("PostgreSQL")]
    end

    subgraph OnChain["Ethereum Sepolia"]
        MG["MonopolyGame.sol"]
        NFT["PropertyNFT.sol (ERC-721)"]
        AM["AuctionManager.sol"]
        VRF["Chainlink VRF"]
    end

    IPFS["IPFS (NFT Metadata & Artwork)"]

    UI -->|"Sign & send transactions"| MM
    MM -->|"On-chain actions"| MG
    MM -->|"Bids & claims"| AM
    MG <-->|"Mint / Transfer deeds"| NFT
    MG <-->|"Trigger / Settle auctions"| AM
    MG <-->|"Request / Fulfill dice randomness"| VRF

    UI <-->|"HTTP + Socket.IO"| API
    UI <-->|"Real-time updates"| WS
    MG -->|"Contract events"| IDX
    NFT -->|"Transfer / Mint events"| IDX
    AM -->|"Auction events"| IDX
    IDX -->|"Persist history"| DB
    IDX -->|"Broadcast updates"| WS
    API <-->|"Read/Write rooms & history"| DB
    NFT -.->|"tokenURI"| IPFS
    UI -.->|"Load card art & attributes"| IPFS
```

---

## 3. On-Chain vs. Off-Chain Responsibilities

Putting every UI interaction or lobby message on Ethereum would make gameplay slow and expensive. Conversely, keeping ownership or dice rolls off-chain would allow cheating. The responsibility boundary is strictly partitioned as follows:

| Operation | Execution Layer | Rationale |
| --- | --- | --- |
| Creating a game | **Blockchain** | Establishes canonical `gameId`, creator, and initial rules |
| Joining a game | **Blockchain** | Locks player wallet addresses into the match roster |
| Rolling dice | **Blockchain (Chainlink VRF)** | Prevents predictable or manipulated outcomes |
| Player movement | **Blockchain** | Enforces board wrapping, pass-GO rewards, and turn order |
| Purchasing properties | **Blockchain** | Deducts game credits and mints the property NFT atomically |
| Property ownership | **Blockchain (ERC-721)** | Enforces verifiable ownership in player wallets |
| Rent payments | **Blockchain** | Automatically routes credits from visitor to current deed owner |
| Auctions | **Blockchain** | Enforces transparent bids, deadlines, and settlement |
| Property trading | **Blockchain** | Executes atomic multi-asset swaps only with both owners' approval |
| Finding available rooms | **Backend** | Fast indexing, filtering, and lobby discovery |
| Live notifications | **Backend** | Low-latency turn alerts and trade/auction pings |
| Player presence | **Backend** | Tracks online/connected indicators via Socket.IO |
| Game history display | **Backend + Blockchain events** | Fast queries backed by verified Sepolia event logs |
| Game board rendering | **Frontend** | Renders board state, animations, and IPFS deed cards |

---

## 4. Per-Game Property NFT Economy

A foundational design decision is **creating one ERC-721 NFT per property per game session**, rather than a single global NFT per board tile.

### Why Game-Scoped NFTs?

If "Boardwalk" were a single global NFT owned by Player A from Game #104, no player in Game #105 could ever purchase Boardwalk. Scoping deeds by `(gameId, propertyId)` gives every match an independent property economy:

- **Game #104:** Property NFT `#001` represents Boardwalk in Game `#104` (e.g., owned by Player A).
- **Game #105:** A distinct token represents Boardwalk in Game `#105` (e.g., owned by Player C).

### Lifecycle & Transfer Rules

1. **Mint on Acquisition:** When a player buys an unowned property (or wins an auction for it), `MonopolyGame` / `AuctionManager` instructs `PropertyNFT` to mint the deed directly to the buyer's wallet.
2. **Synchronized Transfers During Match:** Direct ERC-721 transfers (`transferFrom` / `safeTransferFrom`) initiated outside the game contracts are **blocked while the match is active**. All mid-game ownership changes (trades, auction settlements, bankruptcy liquidation) must route through `MonopolyGame` / `AuctionManager` so on-chain game ownership and NFT wallet ownership never diverge.
3. **Post-Match Collectibles:** Once a game transitions to `Finished`, the restriction can lift so players retain their match NFTs as commemorative collectibles on Sepolia—while no longer granting rights in any running match.

---

## 5. Secure Randomness (Chainlink VRF)

Predictable on-chain entropy (such as `keccak256(abi.encodePacked(block.timestamp)) % 6 + 1` or `blockhash`) can be inspected or manipulated by validators/searchers and is strictly forbidden.

### Dice Roll Flow

1. Current player signs a `requestDiceRoll(gameId)` transaction via MetaMask.
2. `MonopolyGame.sol` verifies it is the caller's turn and the game is awaiting a roll, then calls the Chainlink VRF Coordinator.
3. `MonopolyGame.sol` enters a `WaitingForRandomness` sub-state for that turn so the player cannot re-roll or skip.
4. Chainlink VRF fulfills the request via `fulfillRandomWords(requestId, randomWords)`.
5. `MonopolyGame.sol` derives the two dice values (each `1..6`) from the verified random word, advances the player's board position, processes pass-GO credits if applicable, and emits `DiceRolled` and `PlayerMoved`.
6. The backend indexer catches the events and broadcasts the live update over Socket.IO to all players in the room.

> [!NOTE]
> Exact Sepolia VRF Coordinator address, key hash, and subscription/direct-funding setup will be verified against current Chainlink Sepolia documentation during Phase 2 implementation.

---

## 6. Gameplay Lifecycle

1. **Create Room:** Player 1 connects MetaMask and submits `createGame(...)` on Sepolia; `MonopolyGame.sol` emits `GameCreated(gameId, creator)`. Backend indexes the event and opens a Socket.IO room.
2. **Join Room:** Players 2–N discover the room via the backend lobby, connect MetaMask, and call `joinGame(gameId)`.
3. **Start Match:** Once the required player count is reached (2–4 players in v1), the match starts; initial internal game credits and turn order are initialized on-chain.
4. **Turn Execution:** Active player rolls via Chainlink VRF -> moves -> buys unowned property (minting NFT), triggers auction, or pays rent to the NFT owner.
5. **Trades & Auctions:** Players negotiate trades off-chain via Socket.IO/UI and commit atomic swaps on-chain; unclaimed or liquidated properties go through `AuctionManager.sol`.
6. **Completion:** When bankruptcy or victory conditions are met, `MonopolyGame.sol` finalizes the match, records the winner on-chain, and unlocks match NFTs as finished collectibles.

---

## 7. Backend Event Indexing & Real-Time Sync

- The backend maintains a persistent **Ethers.js v6** listener (plus periodic block-range catch-up polling) subscribed to `MonopolyGame`, `PropertyNFT`, and `AuctionManager`.
- Every event is deduplicated by `(transactionHash, logIndex)` in **PostgreSQL** so restarts or reorgs do not corrupt history.
- After indexing a confirmed (or latest, with reorg awareness) event, the backend pushes structured updates to the corresponding Socket.IO room so all connected players see dice rolls, moves, rent transfers, and NFT ownership updates in real time.

---

## 8. Frozen Baseline Decisions

- **Blockchain & Network:** Ethereum Sepolia Testnet
- **Contract Stack:** Solidity + Hardhat + OpenZeppelin + Chainlink VRF
- **Property Standard:** ERC-721 (`PropertyNFT.sol`), game-scoped per match
- **Game Currency:** Internal contract-managed game credits initially (no real-money wagering)
- **Property Marketplace:** In-game auctions and on-chain player-to-player trading
- **Frontend:** React + TypeScript + Vite + Tailwind CSS + MetaMask + Ethers.js v6
- **Backend:** Node.js + TypeScript + Socket.IO + PostgreSQL
- **Metadata Storage:** IPFS
