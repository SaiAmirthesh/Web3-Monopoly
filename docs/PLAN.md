# Implementation Plan (`PLAN.md`)

This roadmap outlines the phased delivery of **Web3 Monopoly Arena** across **Ethereum Sepolia (Contracts)**, **Next.js + Neon (Vercel)**, and the **Realtime Game & WebSocket Service (Render)**.

---

## Target Repository Layout (After Doc Approval)

```text
monopoly-web3/
├── contracts/                  # Solidity + Hardhat + OpenZeppelin (Sepolia)
│   ├── contracts/
│   │   ├── MatchEscrow.sol     # 0.005 ETH deposits, refunds, EIP-712 60/30/10 payouts
│   │   ├── SpriteNFT.sol       # On-chain playable piece sprite NFTs
│   │   └── SpriteMarketplace.sol # First-come, first-served fixed-price ETH market
│   ├── scripts/
│   └── test/
├── web/                        # Next.js (App Router + TypeScript + Tailwind + Neon) -> Vercel
│   ├── app/
│   │   ├── api/                # SIWE auth, rooms, history, sprite sync, webhooks
│   │   ├── lobby/              # Browse / create rooms + invite links
│   │   ├── room/[code]/        # Pre-game stake lobby & live game board
│   │   └── marketplace/        # Buy/sell on-chain piece sprites (fixed price)
│   ├── lib/                    # Neon/Drizzle schema, Wagmi/Ethers v6, SIWE helpers
│   └── components/
├── realtime/                   # Lightweight Socket.IO & Game Engine -> Render
│   ├── src/
│   │   ├── engine/             # Board state, rent, even house building, mortgage, auctions
│   │   ├── timers/             # 1-min turn timer & 60-min escalating rent tax loop
│   │   ├── settlement/         # EIP-712 match result signer & Neon snapshot sync
│   │   └── server.ts           # Authenticated Socket.IO server
│   └── package.json
└── docs/
    ├── PRD.md
    ├── SRS.md
    ├── PLAN.md
    └── ARCHITECTURE.md
```

---

## Phase 0 — Decisions & Repo Alignment (Current)
- [x] Draft `PRD.md`, `SRS.md`, `PLAN.md`, and updated `ARCHITECTURE.md`.
- [ ] Confirm missing edge-case rules with product owner (2-player payout split, tax escalation interval, jail/doubles rules, pull vs. push prize payout).
- [ ] Restructure workspace folders (`contracts/`, `web/`, `realtime/`) once docs are approved.

---

## Phase 1 — Smart Contracts (Sepolia Foundation)
**Goal:** Build and thoroughly test all on-chain value & cosmetic contracts.
1. **`MatchEscrow.sol`:**
   - Constant `ENTRY_FEE = 0.005 ether`.
   - `createMatch(bytes32 matchId, uint8 maxPlayers)` & `joinMatch(bytes32 matchId)` (`payable`, exact `0.005 ETH`).
   - `leaveBeforeStart` / `cancelMatch` / stale-lobby emergency refund.
   - `settleMatch(bytes32 matchId, address[3] winners, bytes signature)` verifying EIP-712 server signature and crediting `60% / 30% / 10%` (plus 2-player rule) to pull-claimable balances (or direct payout).
2. **`SpriteNFT.sol` & `SpriteMarketplace.sol`:**
   - ERC-721 (or ERC-1155) board piece sprites with IPFS metadata.
   - Primary fixed-price minting (`mintSprite`) + secondary fixed-price listings (`listSprite`, `buySprite`, `cancelListing`) on a **first-come, first-served** basis (no auctions).
3. **Hardhat Tests:**
   - Unit tests for exact `0.005 ETH` stakes, refund paths, EIP-712 signature validation, replay protection, reentrancy guards, `60/30/10` math rounding, and fixed-price sprite swaps.

---

## Phase 2 — Neon Database & Next.js Web App (Vercel)
**Goal:** Wallet login, room creation/invite links, lobby, and marketplace UI.
1. **Neon PostgreSQL Schema (Drizzle ORM):**
   - `users` (wallet address, username, selected sprite ID).
   - `rooms` (`room_code`, `match_id`, `host_wallet`, `max_players`, `status`, `created_at`).
   - `room_players` (`room_id`, `wallet`, `stake_tx_hash`, `placement`, `payout_wei`).
   - `game_snapshots` (serialized active match state for Render recovery).
   - `sprite_listings` (cached marketplace listings synced from Sepolia).
2. **Next.js App Router + MetaMask + SIWE:**
   - Wallet connect & EIP-4361 / EIP-191 nonce sign-in issuing session JWT.
   - Host room creation (`roomCode` + `/room/[code]` shareable invite link).
   - Pre-game stake screen calling `MatchEscrow.joinMatch` (`0.005 ETH`).
   - Fixed-price Sprite Marketplace page (`buy`, `list`, `cancel`, `equip`).

---

## Phase 3 — Realtime Game Engine & Socket.IO Service (Render)
**Goal:** Fast, authoritative, zero-wallet-popup multiplayer gameplay.
1. **Core Game Engine (`realtime/src/engine/`):**
   - Full board definition (40 tiles, prices, rents, house costs, color groups).
   - In-game currency ledger (`$1,500` starting cash, `$200` Start salary).
   - Turn state machine: roll, move, buy/auction, pay rent, even house/hotel building, mortgage/unmortgage, in-turn owned-property auction, player-to-player trades, Jail, and bankruptcy liquidation.
2. **Timers & Sudden Death Engine (`realtime/src/timers/`):**
   - **60-second turn timer** with server-enforced timeout actions and 3-strike AFK forfeit.
   - **60-minute match clock:** disables Start salary at `t = 60m` and activates escalating **Rent Tax** (`50% → 60% → 75% → 90% → 99%`) until 1 player remains.
3. **Persistence & Settlement (`realtime/src/settlement/`):**
   - Snapshot match state to Neon after each turn.
   - On match end, record `[1st, 2nd, 3rd]` placements, generate EIP-712 settlement signature, and notify clients so winners can claim (or auto-settle on-chain).

---

## Phase 4 — Frontend Board UI & Realtime Integration
**Goal:** Rich interactive board experience inside Next.js (`web/`).
- Interactive 2D Monopoly board with player piece sprites rendered on tiles.
- Real-time turn countdown bar (`60s`), match clock (`00:00 → 60:00+`), and active **Rent Tax % badge**.
- Property deed drawer (build even houses, mortgage, auction owned property, trade modal).
- Live action feed + in-game audio/visual notifications + reconnection sync.

---

## Phase 5 — Sepolia Deployment, Hosting & End-to-End QA
1. Deploy `MatchEscrow`, `SpriteNFT`, and `SpriteMarketplace` to **Ethereum Sepolia** and verify on Etherscan.
2. Deploy `web/` to **Vercel** connected to **Neon** Postgres.
3. Deploy `realtime/` to **Render** (WebSockets enabled) with shared JWT secret and Neon connection string.
4. End-to-end 2–6 wallet testing: room invite links, `0.005 ETH` stakes, 1-min turn expiry, even house builds, 60-min rent tax escalation, bankruptcy ranking, `60/30/10` payouts, and fixed-price sprite trading.
