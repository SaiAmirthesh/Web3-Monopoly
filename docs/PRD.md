# Product Requirements Document (PRD)

**Product Name:** Web3 Monopoly Arena  
**Version:** 1.0 (Draft for Review)  
**Target Network:** Ethereum Sepolia Testnet  

---

## 1. Product Vision

**Web3 Monopoly Arena** is an online multiplayer, Monopoly-inspired board game that combines **fast, gasless real-time gameplay** with **meaningful Web3 stakes and collectible cosmetics**.

- **Frictionless Gameplay:** Players do **not** sign MetaMask transactions during turns. Every roll, property purchase, house build, mortgage, auction, and trade uses **in-game currency** managed in real time.
- **High-Stakes Entry & Rewards:** Players stake **0.005 Sepolia ETH** to enter a match. Final standings (**1st / 2nd / 3rd**) automatically earn **60% / 30% / 10%** of the match prize pool directly in their wallets.
- **On-Chain Cosmetic Economy:** Players spend earned Sepolia ETH in a **first-come, first-served fixed-price marketplace** to buy and sell **on-chain Piece Sprite NFTs** used as their playable board tokens.

---

## 2. Target Users & Personas

1. **Competitive Casual Player:** Wants fast-paced Monopoly matches with friends or online lobbies without waiting for blockchain confirmations on every dice roll.
2. **Web3 Collector / Trader:** Enjoys staking small testnet ETH amounts (`0.005 ETH`), winning prize pools, and collecting or flipping rare board piece sprite NFTs.
3. **Room Host:** Creates private or public lobbies (2–6 players), shares an invite code or URL, and starts the match once players stake their entry fees.

---

## 3. Core User Flows

### 3.1 Wallet Login & Profile
- User opens the Next.js web app and connects **MetaMask** (Sepolia network).
- User signs an authentication message (**SIWE / EIP-191 nonce**) to create an authenticated session stored in Neon Postgres.
- New users receive access to free default board piece tokens; users owning **Sprite NFTs** can equip any owned sprite before entering a match.

### 3.2 Lobby, Room Creation & Joining
- **Host Flow:** Creates a room (configuring 2–6 max players, public or private visibility). Receives a shareable **room code** and **invite link**.
- **Join Flow:** Other players join via room code, invite link, or public lobby list.
- **Stake & Start:** To lock their seat and start the match, each joined player signs **one** wallet transaction depositing **0.005 Sepolia ETH** into the match escrow contract. Once 2–6 players have deposited and the host clicks **Start** (or all slots are ready), the match begins.
- **Cancel / Refund:** If the host cancels before the match starts—or a player leaves before start—deposited `0.005 ETH` stakes are refundable from escrow.

### 3.3 Real-Time In-Game Loop (Zero Wallet Prompts)
- All players start with equal **in-game currency** (e.g., `$1,500`) and **0 wallet involvement** during the match.
- **1-Minute Turn Timer:** Each player has **60 seconds** per turn to roll, buy/decline properties, manage builds/mortgages/auctions, and end their turn.
- **Classic Property Mechanics:**
  - Buy unowned properties (or trigger an in-game currency auction).
  - Build houses **evenly** across a color group only once the player owns **all properties in that color group** (2 or 3 depending on the group; hotels after 4 houses).
  - **Mortgage** or **auction** an owned property during your turn to raise in-game cash.
  - Trade properties and in-game currency with other players.
- **60-Minute Sudden Death Accelerator:**
  - **Minutes 0–60:** Passing through **Start (GO)** pays the standard salary.
  - **After 60 Minutes:** Start salary stops, and an escalating **Rent Tax** applies to every rent payment (`50% → 60% → 75% → 90% → 99%`) until only **1 solvent player** remains.

### 3.4 Match Completion & Prize Pool Payout
- Elimination order determines final ranks (**last standing = 1st**, **last eliminated = 2nd**, **second-to-last eliminated = 3rd**).
- The authoritative Game Server produces a signed match settlement proof; the **MatchEscrow** smart contract distributes the collected `0.005 ETH × N` pool:
  - **1st Place:** `60%`
  - **2nd Place:** `30%`
  - **3rd Place:** `10%`
  - *(Note: 2-player match split must be finalized—recommended `70% / 30%` or `100%` winner-take-all.)*

### 3.5 On-Chain Piece Sprite Marketplace
- Players browse **Piece Sprites** (ERC-721 NFTs representing board tokens).
- Primary drops and player-to-player resale use a **first-come, first-served fixed-price ETH marketplace** (**no auctions**).
- Purchasing or listing a sprite requires a wallet transaction on Sepolia. Purchased sprites appear in the player's locker immediately for use in future matches.

---

## 4. Functional Scope Split (High-Level)

| Domain | Where It Lives | Wallet Prompt Required? |
| --- | --- | --- |
| Wallet Login (SIWE) | Next.js + Neon | 1 signature (no gas) |
| Lobby, Room Codes, Invite Links, Match History | Next.js + Neon | No |
| Entry Fee Escrow (`0.005 ETH`) & Refunds | Sepolia Smart Contract | Yes (1 tx before match) |
| Active Game Loop (Dice, Moves, Houses, Mortgages, Auctions, Trades, 1-min & 60-min Timers) | Render WebSocket Game Server | **No** |
| Prize Pool Distribution (`60% / 30% / 10%`) | Sepolia Smart Contract | Yes (claim or server-relayed tx) |
| Piece Sprite NFTs & Fixed-Price ETH Marketplace | Sepolia Smart Contract + Next.js UI | Yes (buy / list / cancel) |

---

## 5. Non-Goals (v1)
- Mainnet ETH or real-money fiat wagering (Sepolia testnet ETH only).
- On-chain property deeds per tile during matches (removed in favor of zero-popup in-game currency gameplay).
- Auction-based sprite marketplace (sprites are strictly fixed-price, first-come, first-served).
- Native mobile apps (responsive web browser first).

---

## 6. Phase 1 Baseline Defaults (Confirmed for Implementation)
1. **2-Player Prize Split:** `70%` to 1st place and `30%` to 2nd place (`60% / 30% / 10%` for 3–6 players).
2. **Rent Tax Escalation Interval:** Every 5 minutes after minute 60 (`60m: 50%`, `65m: 60%`, `70m: 75%`, `75m: 90%`, `80m+: 99%`).
3. **Prize Claim Pattern:** Pull-based (`claimPrize()` by winners after `settleMatch` verifies EIP-712 server proof) to prevent reverting-recipient DoS.
4. **2-Property Color Groups:** Brown and Dark Blue require owning both tiles; all other color sets require all 3 tiles.
