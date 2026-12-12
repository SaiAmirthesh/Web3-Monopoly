# Backend & Real-Time API Specification

The **Node.js + TypeScript** backend (`backend/`) provides room discovery, matchmaking, player presence, real-time Socket.IO broadcasts, notifications, and PostgreSQL history backed by indexed Ethereum Sepolia events.

> [!IMPORTANT]
> The backend is **never authoritative** for game state, credit balances, or property NFT ownership. Every critical action is submitted by the player's MetaMask wallet directly to Ethereum Sepolia and confirmed via indexed on-chain events.

---

## 1. Service Responsibilities

- **Rooms & Matchmaking (`src/rooms/`):** List open `Waiting` games, filter by player count, share room join links/codes.
- **Socket.IO Server (`src/sockets/`):** Real-time room channels, online presence, off-chain trade negotiation drafts, and live match updates.
- **Blockchain Listener (`src/blockchain/`):** Ethers.js v6 provider + contract subscriptions (`MonopolyGame`, `PropertyNFT`, `AuctionManager`).
- **Event Indexer & Notifications (`src/events/`):** Deduplicates and stores contract events in PostgreSQL and emits client notifications.

---

## 2. REST API Endpoints

Base path: `/api/v1`

### Health & Metadata
- `GET /health` — Service health, PostgreSQL connectivity, and latest indexed Sepolia block number.

### Rooms & Matchmaking
- `GET /rooms` — List available rooms (`status=waiting|active|finished`, pagination).
- `GET /rooms/:gameId` — Fetch cached room summary, joined wallet addresses, and recent indexed events for `gameId`.
- `POST /rooms/metadata` — Attach optional off-chain lobby metadata (e.g., room display name, visibility) linked to an existing on-chain `gameId`.

### Match History & Player Profiles
- `GET /games/:gameId/events` — Ordered timeline of indexed blockchain events for a match.
- `GET /players/:address/games` — Match history and wins/collectible NFTs indexed for a wallet address.
- `GET /players/:address/notifications` — Unread turn, auction, and trade alerts for a player.
- `PATCH /players/:address/notifications/read` — Mark notifications as read.

---

## 3. Socket.IO Real-Time Protocol

### Connection & Room Lifecycle
- Clients connect to the Socket.IO server and join a match channel: `room:<gameId>`.
- Optional wallet signature challenge (`SIWE` / EIP-191 nonce signing) associates a socket session with a verified wallet address for presence and targeted notifications.

### Client-to-Server Events
| Event | Payload | Purpose |
| --- | --- | --- |
| `room:subscribe` | `{ gameId, walletAddress? }` | Subscribe to live updates for a match |
| `room:unsubscribe` | `{ gameId }` | Leave a match channel |
| `presence:heartbeat` | `{ gameId, walletAddress }` | Maintain online indicator in UI |
| `trade:draft` | `{ gameId, toWallet, offer, request }` | Off-chain trade negotiation preview before on-chain `proposeTrade` / `acceptTrade` |
| `chat:message` | `{ gameId, text }` | Optional in-room table chat |

### Server-to-Client Events (Blockchain-Backed)
All authoritative gameplay events are emitted **only after** the Sepolia indexer observes the corresponding smart contract event:

| Event | Source Contract Event | Payload Summary |
| --- | --- | --- |
| `game:created` | `MonopolyGame.GameCreated` | `{ gameId, creator, maxPlayers, txHash }` |
| `player:joined` | `MonopolyGame.PlayerJoined` | `{ gameId, player, playerCount, txHash }` |
| `game:started` | `MonopolyGame.GameStarted` | `{ gameId, players, txHash }` |
| `dice:requested` | `MonopolyGame.DiceRequested` | `{ gameId, player, requestId, txHash }` |
| `dice:rolled` | `MonopolyGame.DiceRolled` | `{ gameId, player, die1, die2, txHash }` |
| `player:moved` | `MonopolyGame.PlayerMoved` | `{ gameId, player, fromPos, toPos, passedGo, txHash }` |
| `property:purchased` | `MonopolyGame.PropertyPurchased` | `{ gameId, propertyId, buyer, tokenId, price, txHash }` |
| `rent:paid` | `MonopolyGame.RentPaid` | `{ gameId, propertyId, from, to, amount, txHash }` |
| `auction:started` | `AuctionManager.AuctionStarted` | `{ gameId, auctionId, propertyId, deadline, txHash }` |
| `auction:bid` | `AuctionManager.BidPlaced` | `{ gameId, auctionId, bidder, amount, txHash }` |
| `auction:settled` | `AuctionManager.AuctionSettled` | `{ gameId, auctionId, winner, amount, tokenId, txHash }` |
| `trade:executed` | `MonopolyGame.TradeExecuted` | `{ gameId, tradeId, proposer, counterparty, txHash }` |
| `player:bankrupt` | `MonopolyGame.PlayerBankrupt` | `{ gameId, player, txHash }` |
| `game:finished` | `MonopolyGame.GameFinished` | `{ gameId, winner, txHash }` |
| `room:presence` | Off-chain Socket.IO | `{ gameId, onlineWallets[] }` |

---

## 4. PostgreSQL Data Model (Planned)

- **`games`** — `game_id` (PK), `creator_address`, `status`, `max_players`, `winner_address`, `created_block`, `created_at`, `updated_at`
- **`game_players`** — `(game_id, wallet_address)` (PK), `turn_order`, `is_bankrupt`, `joined_at`
- **`indexed_events`** — `id`, `tx_hash`, `log_index` (unique `(tx_hash, log_index)`), `block_number`, `game_id`, `event_name`, `payload_json`, `created_at`
- **`indexer_cursor`** — `contract_address` (PK), `last_synced_block`
- **`notifications`** — `id`, `wallet_address`, `game_id`, `type`, `message`, `is_read`, `created_at`

---

## 5. Event Indexer Reliability

1. **Idempotency:** Every contract log is uniquely keyed by `(transactionHash, logIndex)` in `indexed_events` so restarts or duplicate RPC deliveries never double-emit or duplicate history.
2. **Catch-Up Sync:** On startup, the indexer queries `indexer_cursor.last_synced_block` and fetches missed Sepolia logs via `provider.getLogs` in bounded block chunks before switching to live subscription.
3. **Frontend Fallback:** If WebSockets drop momentarily, the frontend can re-fetch `/api/v1/rooms/:gameId` or query Sepolia directly via Ethers.js v6 to reconcile canonical state.
