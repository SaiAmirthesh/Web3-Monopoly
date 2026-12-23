# Software Requirements Specification (SRS)

**Project:** Web3 Monopoly Arena  
**Target Deployment:** Vercel (Next.js) + Neon (PostgreSQL) + Render (WebSocket Game Engine) + Ethereum Sepolia  

---

## 1. System Boundary & Architecture Overview

The system consists of **four distinct layers**:
1. **Web Client & API Layer (Next.js App Router on Vercel):** UI, MetaMask integration, SIWE auth, lobby management, invite links, leaderboard, match history, and Sprite Marketplace UI.
2. **Database Layer (Neon Serverless PostgreSQL):** Users, room metadata, match logs, snapshots, sprite catalog cache, and indexed on-chain transactions.
3. **Real-Time Game & Timer Service (Node.js + TypeScript + Socket.IO on Render):** Authoritative active match state machine, 1-minute turn timers, 60-minute sudden-death timer, escalating rent tax engine, and live multiplayer synchronization.
4. **Blockchain Layer (Solidity on Ethereum Sepolia):** `MatchEscrow.sol`, `SpriteNFT.sol`, and `SpriteMarketplace.sol`.

---

## 2. Functional Requirements

### 2.1 Authentication & User Profile (`Next.js` + `Neon`)
- **FR-AUTH-01:** Users must authenticate using MetaMask via EIP-4361 (Sign-In With Ethereum) or EIP-191 nonce verification handled by Next.js API routes.
- **FR-AUTH-02:** Authenticated sessions must be issued as HTTP-only cookies / JWT tokens usable by both Next.js API routes and the Render Socket.IO handshake.
- **FR-AUTH-03:** Users may select an equipped board sprite before joining or starting a match (validated against on-chain `SpriteNFT` ownership, with free default sprites available to all users).

### 2.2 Rooms & Matchmaking (`Next.js` + `Neon` + `MatchEscrow.sol`)
- **FR-ROOM-01:** A host can create a room specifying max players (`2 <= maxPlayers <= 6`), room visibility (`public` | `private`), and receive a unique 6–8 character **room code** and **shareable URL** (`/room/[code]`).
- **FR-ROOM-02:** Players join the room off-chain first (reserving a lobby slot), then stake exactly **0.005 Sepolia ETH** on-chain via `MatchEscrow.joinAndStake(matchId)`.
- **FR-ROOM-03:** The match transitions to `ACTIVE` only after at least `2` players (up to `maxPlayers`) have confirmed on-chain `0.005 ETH` deposits.
- **FR-ROOM-04:** If a player leaves before the match starts, or the host cancels before `ACTIVE`, `MatchEscrow` must allow full `0.005 ETH` withdrawal/refund.

### 2.3 Active Match Gameplay Engine (`Render WebSocket Server`)
- **FR-GAME-01 (In-Game Economy):** All match balances, property prices, rents, house costs, mortgages, auctions, and trades must operate purely in **in-game currency** with **zero MetaMask popups**.
- **FR-GAME-02 (Randomness):** Server uses cryptographically secure RNG (`crypto.randomInt(1, 7)`) for two dice per roll and emits results to all room participants.
- **FR-GAME-03 (Turn Timer):** Each turn enforces a strict **60-second countdown**.
  - If time expires before rolling: server auto-rolls and resolves simple movement or ends turn.
  - If time expires during a purchase decision: property goes to auction (or passes).
  - Consecutive AFK timeouts (e.g., 3 consecutive missed turns) mark the player as forfeited/bankrupt to protect active players.
- **FR-GAME-04 (Even House Building):**
  - Houses can only be built when a player owns **every property in the color group** (all 2 for 2-tile sets, all 3 for 3-tile sets) and none in the group are mortgaged.
  - House count across properties in the same color group must never differ by more than `1` (even build & even sell).
  - Maximum 4 houses per property, upgradeable to 1 Hotel (tier 5).
- **FR-GAME-05 (Property Mortgage & In-Turn Auction):**
  - During their turn, a player may **mortgage** an unimproved property (no houses on the color set) to receive `50%` of face value in in-game cash. Unmortgaging costs `55%` (`50% + 10%` fee). Mortgaged properties collect `$0` rent.
  - During their turn, a player may initiate an **in-game currency auction** for an owned unimproved property (or an unowned property they declined to buy). All active players may bid in real time within the auction countdown (e.g., 15 seconds, resetting to 10s on new bid).
- **FR-GAME-06 (60-Minute Match Clock & Escalating Rent Tax):**
  - The server tracks elapsed match time (`matchElapsedMs`).
  - **For `t <= 60 minutes`:** Passing or landing on `Start (GO)` credits the player with the configured salary (e.g., `$200`). Rent tax = `0%`.
  - **For `t > 60 minutes`:**
    1. `Start (GO)` salary drops to **`$0`**.
    2. **Rent Tax** activates on every rent payment: the tenant pays `100%` of the rent owed, the **Rent Tax percentage** is deducted/removed by the Bank, and the landlord receives `rent * (100% - taxRate)`.
    3. Escalation tiers: **`50%` → `60%` → `75%` → `90%` → `99%`** at fixed intervals (e.g., every 5 minutes after minute 60), remaining at `99%` until only 1 non-bankrupt player survives.
- **FR-GAME-07 (Bankruptcy & Elimination Tracking):**
  - When a player owes more than their liquid cash, they enter a brief liquidation state (e.g., 45 seconds) to sell houses, mortgage, or trade.
  - If still unable to pay, the player is declared **bankrupt**, their elimination rank is recorded (`N`, `N-1`, ..., `2`), and remaining assets pass to the creditor (or return unowned to the Bank if owed to Tax/Bank).
  - Match ends immediately when `activePlayers == 1`.

### 2.4 Prize Pool Settlement (`Render` → `MatchEscrow.sol`)
- **FR-PAY-01:** When a match ends, the Render server computes final placements `[first, second, third]` and signs an **EIP-712 Settlement Message** `(matchId, winners[], matchResultHash)` using a dedicated server signer key.
- **FR-PAY-02:** `MatchEscrow.settleMatch(...)` verifies the EIP-712 signature, verifies `matchStatus == Active`, and splits `totalStakedPool` (`0.005 ETH * playerCount`):
  - **3–6 players:** `60%` to 1st, `30%` to 2nd, `10%` to 3rd.
  - **2 players:** Configurable fallback (recommended `70%` to 1st, `30%` to 2nd).
- **FR-PAY-03:** Distribution uses pull-based `claimableBalances[address]` or direct safe transfer with pull fallback so a reverting recipient wallet can never block other winners' payouts.

### 2.5 On-Chain Piece Sprites & Fixed-Price Marketplace (`SpriteNFT.sol` + `SpriteMarketplace.sol` + `Next.js`)
- **FR-NFT-01:** `SpriteNFT.sol` represents collectible board piece sprites on Sepolia with IPFS metadata (name, rarity, image/sprite sheet URI).
- **FR-MKT-01 (First-Come, First-Served Only):** `SpriteMarketplace.sol` supports fixed-price ETH listings (`listSprite(tokenId, priceWei)`), instant purchase (`buySprite(listingId)`), and cancellation (`cancelListing(listingId)`). **No bidding or auctions** are permitted on the sprite marketplace.
- **FR-MKT-02:** Primary mints (official game sprites sold by treasury) also follow fixed-price ETH, first-come-first-served purchase.

---

## 3. Non-Functional Requirements

- **NFR-01 (Latency):** In-game Socket.IO actions (roll, move, build, bid) must propagate to all room clients in `< 200ms` under normal network conditions.
- **NFR-02 (State Authority & Crash Recovery):** The Render server persists match state snapshots after every turn/state mutation to Neon Postgres so a container restart can restore active matches without losing players' games.
- **NFR-03 (Security):**
  - Smart contracts must use OpenZeppelin `ReentrancyGuard`, `ECDSA` / `EIP712`, and Checks-Effects-Interactions.
  - Render WebSocket server must validate JWT + room membership + turn ownership on every socket event; client UI cannot spoof dice, balances, or turn timers.
- **NFR-04 (Serverless Cost Efficiency):** Next.js runs serverlessly on Vercel; Neon runs serverless Postgres; only the stateful WebSocket + timer service runs on Render.

---

## 4. Suggested Additional Rules (Missing Edge Cases to Lock)
1. **2-Player Prize Split:** Define exact payout when `playerCount == 2` (`70% / 30%` or `100% / 0%`).
2. **Free Starter Sprites:** Provide 4–6 free off-chain/default sprites so players without paid NFTs can still join immediately.
3. **2-Tile vs. 3-Tile Color Sets:** Brown and Dark Blue have 2 tiles; all other color sets have 3 tiles. Clarify "all properties in color group" covers both 2-tile and 3-tile sets.
4. **Jail & Doubles Mechanics:** 3 consecutive doubles → Jail; escape via paying `$50` fine, rolling doubles (max 3 attempts), or Get Out of Jail Free card.
5. **Turn Grace / Disconnect Protection:** 60s turn timer; 3 consecutive timeouts = auto-forfeit; players reconnecting within the match regain control seamlessly via JWT + wallet address.
6. **Stale Lobby Timeout:** If a room stays in `WAITING` for > 30 mins without starting, any staked player can trigger self-refund from `MatchEscrow`.
