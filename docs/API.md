# API & Realtime Protocol Specification

This document specifies the **Next.js Route Handlers (Vercel + Neon)** and the **Socket.IO Protocol (Render Realtime Service)**.

---

## 1. Next.js API Routes (`web/app/api/`)

Deployed serverlessly on **Vercel** backed by **Neon PostgreSQL**.

### Authentication (SIWE)
- `GET /api/auth/nonce` — Generates a one-time cryptographic nonce for MetaMask signing.
- `POST /api/auth/verify` — Verifies EIP-4361 / EIP-191 signature, upserts user in Neon, sets HTTP-only session JWT (shared secret with Render).
- `POST /api/auth/logout` — Clears session cookie.
- `GET /api/auth/me` — Returns current wallet profile, equipped sprite, and stats.

### Rooms & Lobby
- `GET /api/rooms` — Lists public `WAITING` and `ACTIVE` rooms with player counts (`2–6`).
- `POST /api/rooms` — Creates a room in Neon (`roomCode`, `matchId` bytes32, `maxPlayers`, `visibility`) and returns invite link `/room/[code]`.
- `GET /api/rooms/[code]` — Returns room metadata, joined players, selected sprites, and on-chain stake status (`0.005 ETH` confirmed per player).
- `POST /api/rooms/[code]/sync-stakes` — Verifies `MatchEscrow` on Sepolia via Ethers.js v6 and updates confirmed stake flags in Neon.

### History, Leaderboard & Sprites
- `GET /api/matches/[matchId]` — Final placements (`1st / 2nd / 3rd`), duration, rent-tax tier reached, and EIP-712 settlement signature (if settled).
- `GET /api/players/[address]/stats` — Match history, wins, net ETH won, and owned `SpriteNFT` tokens.
- `GET /api/marketplace/listings` — Active fixed-price `SpriteMarketplace` listings synced from Sepolia.
- `POST /api/profile/sprite` — Equips a player's owned `SpriteNFT` (or free starter sprite) after verifying ownership on Sepolia.

---

## 2. Render Socket.IO Protocol (`realtime/`)

Stateful WebSocket server handling live matches, **1-minute turn timers**, and the **60-minute escalating rent tax clock**.

### Connection Handshake
- Client connects with `{ auth: { token: "<JWT>" }, query: { matchId } }`.
- Server verifies JWT signature and confirms the wallet is a staked participant in `matchId`.

### Client → Server Events
| Event | Payload | Validation & Action |
| --- | --- | --- |
| `match:join_socket` | `{ matchId }` | Joins room channel and receives full current state snapshot |
| `turn:roll_dice` | `{ matchId }` | Active turn player only; generates server RNG dice & moves token |
| `property:buy` | `{ matchId, propertyId }` | Deducts in-game cash if landed tile is unowned |
| `property:decline` | `{ matchId, propertyId }` | Starts fast in-game currency auction for the property |
| `property:build_house` | `{ matchId, propertyId }` | Verifies full color set owned & even-building rule |
| `property:sell_house` | `{ matchId, propertyId }` | Verifies even-selling rule & credits 50% build cost |
| `property:mortgage` | `{ matchId, propertyId }` | Verifies no houses on color set; credits 50% price |
| `property:unmortgage` | `{ matchId, propertyId }` | Deducts 55% price |
| `property:auction_owned` | `{ matchId, propertyId }` | Active player auctions own unimproved property during their turn |
| `auction:bid` | `{ matchId, auctionId, amount }` | Active non-bankrupt player bids in-game currency |
| `trade:propose` | `{ matchId, toWallet, offer, request }` | Sends live trade offer to target player |
| `trade:respond` | `{ matchId, tradeId, accept }` | Executes atomic in-game swap if accepted |
| `jail:pay_bail` | `{ matchId }` | Pays `$50` in-game cash to exit Jail |
| `turn:end` | `{ matchId }` | Passes turn to next solvent player and resets 60s timer |

### Server → Client Events
- `match:state_sync` — Full snapshot (board ownership, houses, balances, timers, rent tax %, turn player).
- `turn:started` — `{ activeWallet, turnEndsAt }` (60-second countdown).
- `dice:rolled` — `{ wallet, die1, die2, newPosition, passedGo, goSalaryPaid }`.
- `rent:paid` — `{ fromWallet, toWallet, grossRent, taxRate, taxBurned, netReceived }`.
- `sudden_death:tax_updated` — `{ elapsedMinutes, startSalary: 0, rentTaxPercent }` (`50 → 60 → 75 → 90 → 99`).
- `auction:started` / `auction:bid_placed` / `auction:ended`.
- `trade:proposed` / `trade:resolved`.
- `player:bankrupt` — `{ wallet, eliminationRank, remainingPlayers }`.
- `match:finished` — `{ matchId, winners: [first, second, third], settlementSignature }`.

---

## 3. Neon PostgreSQL Schema (Planned)

- **`users`** — `wallet_address` (PK), `display_name`, `equipped_sprite_type`, `equipped_token_id`, `created_at`
- **`rooms`** — `id`, `room_code` (unique), `match_id` (unique bytes32), `host_wallet`, `max_players`, `visibility`, `status`, `created_at`
- **`room_players`** — `(room_id, wallet_address)` (PK), `sprite_id`, `stake_tx_hash`, `is_staked`, `placement`, `payout_wei`
- **`game_snapshots`** — `match_id` (PK), `state_json`, `elapsed_ms`, `updated_at`
- **`match_settlements`** — `match_id` (PK), `first_wallet`, `second_wallet`, `third_wallet`, `signature`, `settled_tx_hash`
- **`sprite_listings`** — `listing_id` (PK), `token_id`, `sprite_type_id`, `seller_wallet`, `price_wei`, `active`, `updated_block`
