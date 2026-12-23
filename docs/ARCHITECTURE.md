# System Architecture

This document defines the technical architecture and exact responsibility boundaries for **Web3 Monopoly Arena** across **Ethereum Sepolia**, **Next.js (Vercel + Neon)**, and the **Realtime WebSocket Game Server (Render)**.

---

## 1. Core Architectural Principle: Hybrid Off-Chain Gameplay + On-Chain Value

To keep gameplay fast, responsive, and completely free of mid-game MetaMask popups while keeping stakes and digital collectibles trustless:

1. **In-game actions use in-game currency on an authoritative Realtime Server (Render):**
   Rolling dice, moving, buying properties, building houses evenly, mortgaging, in-game auctions, trades, 1-minute turn timers, and the 60-minute escalating rent tax require **zero wallet transactions**.
2. **Real value (Sepolia ETH & Sprite NFTs) lives strictly on Ethereum Sepolia:**
   Entry fees (`0.005 ETH`), match prize pool payouts (`60% / 30% / 10%`), and Piece Sprite NFT ownership/fixed-price trading are enforced by Solidity smart contracts.
3. **Stateless Web & Persistence live in Next.js (Vercel) + Neon (Serverless Postgres):**
   Wallet login (SIWE), lobby discovery, room codes/invite links, match history, sprite marketplace UI, and durable match state snapshots run serverlessly.

---

## 2. System Component Diagram

```mermaid
flowchart TD
    Browser["Player Browser (React / Next.js + MetaMask + Ethers.js v6)"]

    subgraph Vercel["Next.js App on Vercel (Serverless)"]
        Pages["Lobby, Game Board UI, Marketplace UI"]
        APIs["REST API Routes (SIWE Auth, Rooms, History, Sync)"]
    end

    subgraph Render["Dedicated Game & WebSocket Service on Render"]
        WS["Socket.IO Server (Rooms & Live Events)"]
        Engine["Authoritative Game Engine (In-Game Currency & Rules)"]
        Timers["1-Min Turn Timer & 60-Min Rent Tax Clock"]
        Signer["EIP-712 Match Result Signer"]
    end

    Neon[("Neon Serverless PostgreSQL")]

    subgraph Sepolia["Ethereum Sepolia (On-Chain)"]
        Escrow["MatchEscrow.sol (0.005 ETH Stakes & 60/30/10 Payouts)"]
        Sprites["SpriteNFT.sol (Playable Piece NFTs)"]
        Market["SpriteMarketplace.sol (Fixed-Price FCFS ETH Market)"]
    end

    Browser <-->|"HTTPS / SSR"| Pages
    Browser <-->|"Auth, Lobby, History APIs"| APIs
    Browser <-->|"WSS Socket.IO (Moves, Builds, Auctions, Timers)"| WS
    Browser -->|"Wallet Tx: 0.005 ETH Stake, Claim Prize, Buy/Sell Sprites"| Sepolia

    WS <--> Engine
    Engine <--> Timers
    Engine -->|"End of Match"| Signer
    Signer -->|"Signed 1st/2nd/3rd Proof"| Browser

    APIs <-->|"Read/Write"| Neon
    Engine -->|"Persist Turn Snapshots & Results"| Neon
    APIs -.->|"Verify Stakes & Sync Listings"| Sepolia
```

---

## 3. Clear Boundary: What Lives Where?

| Capability | Layer | Deployment | Why Here? |
| --- | --- | --- | --- |
| **Wallet Login (SIWE) & Session JWT** | **Next.js API** | Vercel | Standard HTTP auth; shares JWT secret with Render WS |
| **Room Creation, Codes & Invite Links** | **Next.js + Neon** | Vercel + Neon | Fast serverless CRUD & shareable URLs (`/room/[code]`) |
| **Match History, Leaderboards & User Profiles** | **Next.js + Neon** | Vercel + Neon | Indexed query layer over completed games |
| **Sprite Marketplace UI & Listing Cache** | **Next.js + Neon** | Vercel + Neon | SEO/SSR UI + cached reads from Sepolia |
| **Active Match State & In-Game Currency** | **WebSocket Game Server** | **Render** | Must be server-authoritative (prevents browser cheating) with `<200ms` updates |
| **1-Minute Turn Timer & 60-Minute Rent Tax Clock** | **WebSocket Game Server** | **Render** | Vercel serverless functions cannot run persistent 60s/60m timers |
| **Dice RNG, Even House Rules, Mortgages, Auctions, Trades** | **WebSocket Game Server** | **Render** | Zero gas, zero MetaMask popups during gameplay |
| **Entry Fee Escrow (`0.005 Sepolia ETH`) & Refunds** | **Smart Contract (`MatchEscrow.sol`)** | Sepolia | Trustless ETH custody; refunds if match never starts |
| **Prize Pool Payouts (`60% / 30% / 10%`)** | **Smart Contract (`MatchEscrow.sol`)** | Sepolia | Verifies server EIP-712 result signature & pays ETH safely |
| **Piece Sprite Ownership (`ERC-721 / ERC-1155`)** | **Smart Contract (`SpriteNFT.sol`)** | Sepolia | True wallet ownership of earned/purchased board tokens |
| **First-Come, First-Served Sprite Trading** | **Smart Contract (`SpriteMarketplace.sol`)** | Sepolia | Trustless fixed-price ETH swaps (no auctions) |

---

## 4. End-to-End Lifecycle Flows

### 4.1 Pre-Match: Login, Room & `0.005 ETH` Stake
1. Player connects MetaMask and signs a SIWE nonce against **Next.js (`/api/auth`)**, receiving a session JWT.
2. Host creates a room (`2–6 players`) via Next.js → stored in **Neon**, generating a code + invite URL.
3. Players join the lobby, choose their equipped board sprite (verified via `SpriteNFT.sol` or free starter sprite), and sign **one** MetaMask transaction calling `MatchEscrow.joinMatch(matchId)` with **`0.005 Sepolia ETH`**.
4. Once `2–6` players are staked on-chain and the host starts the match, Next.js/Render verifies on-chain stake events and initializes the match in the **Render Game Engine**.

### 4.2 Active Match: Zero-Wallet Real-Time Gameplay
1. Players connect over **Socket.IO** to the **Render** service using their SIWE JWT.
2. Each player has a **60-second turn timer** enforced by Render.
3. All gameplay (dice, movement, buying unowned property, building houses evenly across owned full color groups, mortgaging, in-turn property auctions, and player trades) uses **in-game currency** inside Render memory + periodic snapshots to **Neon**.
4. **Minute 0–60:** Passing Start (GO) grants salary.
5. **After Minute 60:** Start salary becomes `$0` and **Rent Tax** activates on every rent payment, escalating `50% → 60% → 75% → 90% → 99%` until only 1 solvent player remains.

### 4.3 Post-Match: On-Chain Payout & Sprite Market
1. When the last opponent goes bankrupt, Render records exact placement (`1st`, `2nd`, `3rd`) in **Neon** and produces an **EIP-712 Settlement Signature**.
2. `MatchEscrow.settleMatch(...)` verifies the signature on Sepolia and allocates the `0.005 ETH × N` pool (`60% / 30% / 10%`).
3. Winners claim (or receive) Sepolia ETH into their wallets and can immediately buy/sell **Piece Sprite NFTs** on the **first-come, first-served fixed-price `SpriteMarketplace.sol`**.

---

## 5. Security & Trust Considerations

- **Why EIP-712 Settlement Signing?**
  Because active gameplay runs off-chain on Render (for speed and zero gas), `MatchEscrow.sol` only accepts match results signed by the authorized Game Server key for that `matchId`, preventing any user from calling `settleMatch` with fabricated winners.
- **Why Separate Render Service Instead of Only Vercel?**
  Vercel serverless functions have execution timeouts and no persistent in-memory room state or WebSocket server. Isolating *only* the stateful Socket.IO + timer engine onto Render keeps the Next.js frontend/API 100% serverless on Vercel while cleanly supporting 1-minute turn timers and 60-minute match clocks.
- **Anti-Lockout Refunds:**
  If the Render server or host fails before a match officially starts, `MatchEscrow.sol` includes pre-start cancellation and timeout refund paths so `0.005 ETH` deposits are never stranded.
