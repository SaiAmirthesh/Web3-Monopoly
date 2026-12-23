# Web3 Monopoly Arena

An online multiplayer, Monopoly-inspired property trading game combining **zero-popup real-time gameplay** in in-game currency with **Ethereum Sepolia entry stakes (`0.005 ETH`)**, **prize pool payouts (`60% / 30% / 10%`)**, and an **on-chain Piece Sprite NFT marketplace**.

> [!IMPORTANT]
> **Architecture Split:**
> - **Ethereum Sepolia (Smart Contracts)** owns real value: `0.005 ETH` match entry escrow, pre-start refunds, EIP-712 verified `60% / 30% / 10%` prize payouts, on-chain Piece Sprite NFTs, and first-come, first-served fixed-price ETH sprite trading.
> - **Next.js + Neon Postgres (Vercel)** handles wallet authentication (SIWE), room creation & invite links, lobby discovery, match history, sprite marketplace UI, and durable snapshots.
> - **Realtime Game Engine & Socket.IO (Render)** runs the authoritative `2–6` player match loop in in-game currency, 1-minute turn timers, 60-minute Start salary cutoff, and escalating rent tax (`50% → 60% → 75% → 90% → 99%`).

---

## Technology Stack

| Layer | Technology | Hosting | Purpose |
| --- | --- | --- | --- |
| **Web App & APIs** | Next.js (App Router) + TypeScript + Tailwind CSS | Vercel (Serverless) | UI, SIWE wallet auth, rooms, invite links, marketplace UI, REST APIs |
| **Database** | Neon (Serverless PostgreSQL) + Drizzle ORM | Neon Cloud | Users, rooms, player records, match snapshots, listing cache |
| **Realtime Engine** | Node.js + TypeScript + Socket.IO | Render | Authoritative active match state, 60s turn timer, 60m sudden-death tax clock |
| **Wallet & Client** | MetaMask + Ethers.js v6 | Browser | Wallet login, `0.005 ETH` match stake, prize claim, sprite buy/sell |
| **Smart Contracts** | Solidity + OpenZeppelin + Hardhat | Ethereum Sepolia | `MatchEscrow.sol`, `SpriteNFT.sol`, `SpriteMarketplace.sol` |
| **Metadata** | IPFS | IPFS | Piece Sprite NFT artwork & JSON metadata |

---

## Repository Structure

```text
Web3-Monopoly/
├── contracts/                      # Solidity + Hardhat + OpenZeppelin (Sepolia)
│   ├── contracts/
│   │   ├── MatchEscrow.sol         # 0.005 ETH deposits, refunds, EIP-712 60/30/10 payouts
│   │   ├── SpriteNFT.sol           # On-chain playable piece sprite NFTs (ERC-721)
│   │   ├── SpriteMarketplace.sol   # First-come, first-served fixed-price ETH marketplace
│   │   └── interfaces/             # IMatchEscrow.sol, ISpriteNFT.sol
│   ├── scripts/
│   │   └── deploy.ts               # Sepolia & local Hardhat deployment script
│   ├── test/
│   │   ├── MatchEscrow.test.ts
│   │   └── SpriteMarketplace.test.ts
│   ├── hardhat.config.ts
│   └── package.json
├── web/                            # Next.js App Router + Neon (Planned Phase 2 & 4)
├── realtime/                       # Socket.IO + Game Engine + Timers (Planned Phase 3)
├── docs/                           # Product & technical specifications
│   ├── PRD.md
│   ├── SRS.md
│   ├── PLAN.md
│   ├── ARCHITECTURE.md
│   ├── GAME_RULES.md
│   ├── SMART_CONTRACTS.md
│   └── API.md
└── README.md
```

---

## Documentation Index

- **[Product Requirements (PRD)](docs/PRD.md)** — Product vision, user flows, entry fee & prize splits, and scope boundaries.
- **[Software Requirements (SRS)](docs/SRS.md)** — Detailed functional & non-functional requirements and edge-case rules.
- **[Implementation Plan](docs/PLAN.md)** — 5-phase delivery roadmap across Sepolia, Vercel/Neon, and Render.
- **[System Architecture](docs/ARCHITECTURE.md)** — Clear boundary between Sepolia, Next.js/Neon, and Render Socket.IO server.
- **[Game Rules](docs/GAME_RULES.md)** — Complete rules: 2–6 players, in-game currency, even building, mortgages, auctions, 1-min turns, and 60-min escalating rent tax.
- **[Smart Contracts](docs/SMART_CONTRACTS.md)** — Design of `MatchEscrow.sol`, `SpriteNFT.sol`, and `SpriteMarketplace.sol`.
- **[API & Realtime Protocol](docs/API.md)** — Next.js Route Handlers, Neon PostgreSQL schema, and Render Socket.IO events.

---

## Scope Boundary

- Uses **Ethereum Sepolia testnet ETH** (`0.005 ETH` entry fee) and **in-game currency** during matches—no mainnet real-money wagering.
- Sprite Marketplace is **fixed-price, first-come, first-served** (no auctions for sprites).
