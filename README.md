# Web3 Monopoly (`monopoly-web3`)

An online multiplayer, Monopoly-inspired property trading game where **every property deed is an ERC-721 NFT on Ethereum Sepolia** scoped to an individual match.

> [!IMPORTANT]
> **Core Architectural Principle:** The Node.js backend coordinates rooms, presence, and real-time updates, **but the Ethereum Sepolia smart contracts are the sole source of truth for property ownership, balances, randomness, and game rules.** A backend failure or compromise must never allow a player's property to be stolen or its owner altered.

---

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React + TypeScript + Vite | Game interface (board, dice, dashboard, NFT cards, auctions, trading) |
| **Styling** | Tailwind CSS | Responsive UI design |
| **Wallet** | MetaMask | Player wallet connection & transaction signing |
| **Blockchain Client** | Ethers.js v6 | Frontend & backend contract interaction |
| **Smart Contracts** | Solidity + OpenZeppelin | Game logic, ERC-721 deeds, access control & security |
| **Contract Tooling** | Hardhat | Compilation, local testing, and Sepolia deployment |
| **Randomness** | Chainlink VRF | Verifiable, tamper-resistant on-chain dice rolls |
| **Backend** | Node.js + TypeScript | Room management, matchmaking, event indexing, notifications |
| **Real-Time** | Socket.IO | Live multiplayer state synchronization |
| **Database** | PostgreSQL | Room metadata, indexed game history, and notifications |
| **Network** | Ethereum Sepolia | Contract deployment, transactions, NFTs, and events |
| **Metadata** | IPFS | NFT property deed metadata and artwork |

---

## Repository Structure

```text
monopoly-web3/
├── contracts/                  # Solidity contracts, Hardhat config, scripts & tests
│   ├── contracts/
│   │   ├── MonopolyGame.sol    # Sessions, turns, dice, movement, rent, trades, win state
│   │   ├── PropertyNFT.sol     # Game-scoped ERC-721 property deeds
│   │   ├── AuctionManager.sol  # Bidding, auction deadlines & settlement (Phase 2)
│   │   └── interfaces/         # Shared Solidity interfaces
│   ├── scripts/
│   │   └── deploy.ts           # Deployment script for Sepolia & local networks
│   ├── test/
│   │   ├── MonopolyGame.test.ts
│   │   ├── PropertyNFT.test.ts
│   │   └── AuctionManager.test.ts
│   ├── hardhat.config.ts
│   └── package.json
├── backend/                    # Node.js + TypeScript coordination & indexing service
│   ├── src/
│   │   ├── rooms/              # Room creation & matchmaking coordination
│   │   ├── sockets/            # Socket.IO handlers & presence tracking
│   │   ├── blockchain/         # Sepolia provider & contract listeners
│   │   ├── events/             # Event indexing & player notifications
│   │   └── server.ts           # Express + Socket.IO server entry point
│   └── package.json
├── frontend/                   # React + TypeScript + Vite web application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Lobby, Room, and Match views
│   │   ├── game/               # Board layout, tiles & game state helpers
│   │   ├── wallet/             # MetaMask connection & network switching
│   │   ├── contracts/          # ABIs & Ethers.js v6 contract wrappers
│   │   └── hooks/              # Custom React hooks for wallet, game & sockets
│   └── package.json
├── docs/                       # Architecture, rules, contract & API specifications
│   ├── ARCHITECTURE.md
│   ├── GAME_RULES.md
│   ├── SMART_CONTRACTS.md
│   └── API.md
└── README.md
```

---

## Documentation Index

- **[Architecture Overview](docs/ARCHITECTURE.md)** — Trust boundaries, on-chain vs. off-chain split, per-game NFT economy, Chainlink VRF flow, and event indexing.
- **[Game Rules](docs/GAME_RULES.md)** — Match lifecycle, board layout, credits, property deeds, rent, auctions, trading, bankruptcy, and win conditions.
- **[Smart Contracts](docs/SMART_CONTRACTS.md)** — Detailed design of `MonopolyGame.sol`, `PropertyNFT.sol`, `AuctionManager.sol`, security invariants, and Sepolia VRF notes.
- **[Backend & Socket API](docs/API.md)** — REST endpoints, Socket.IO events, PostgreSQL persistence, and blockchain event indexing pipeline.

---

## Development Roadmap

1. **Phase 1 — Smart Contract Foundation**
   - Define board properties and core rules.
   - Implement game creation, joining, turns, and movement in `MonopolyGame.sol`.
   - Implement game-scoped ERC-721 deeds in `PropertyNFT.sol`.
   - Write comprehensive Hardhat unit tests.
2. **Phase 2 — Complete Game Mechanics**
   - Property purchases and rent payments.
   - `AuctionManager.sol` bidding, deadlines, and settlement.
   - Atomic on-chain property trading, bankruptcy, and win conditions.
   - Chainlink VRF integration for verifiable dice rolls.
3. **Phase 3 — Multiplayer Backend**
   - Room management and matchmaking.
   - Socket.IO real-time communication and player presence.
   - Sepolia event listener and PostgreSQL persistence.
4. **Phase 4 — Frontend**
   - Interactive Monopoly-style board.
   - MetaMask wallet integration and Ethers.js v6 contract calls.
   - Player dashboard, NFT property cards, auction panel, and trade negotiation UI.
5. **Phase 5 — Deployment & End-to-End Testing**
   - Deploy contracts to Ethereum Sepolia.
   - Multi-wallet, multi-device testing.
   - Verify NFT transfers, multiplayer synchronization, and failure/security edge cases.

---

## Frozen Scope & Open Decision

- **Scope Boundary:** Initial releases use **Ethereum Sepolia testnet assets** and **internal contract-managed game credits**—no real-money wagering.
- **Pending Gameplay Decision (v1):** Finalize players per match before Phase 1 contract coding begins (**2–4 players** recommended for manageable contracts, sync, and testing).
