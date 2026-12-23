import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  uuid,
  jsonb,
  bigint,
  primaryKey,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  walletAddress: text("wallet_address").primaryKey(),
  displayName: text("display_name"),
  equippedSpriteType: integer("equipped_sprite_type").notNull().default(0),
  equippedTokenId: integer("equipped_token_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const authNonces = pgTable("auth_nonces", {
  nonce: text("nonce").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rooms = pgTable("rooms", {
  id: uuid("id").defaultRandom().primaryKey(),
  roomCode: text("room_code").notNull().unique(),
  matchId: text("match_id").notNull().unique(),
  hostWallet: text("host_wallet")
    .notNull()
    .references(() => users.walletAddress),
  maxPlayers: integer("max_players").notNull().default(4),
  visibility: text("visibility").notNull().default("PUBLIC"), // PUBLIC | PRIVATE
  status: text("status").notNull().default("WAITING"), // WAITING | ACTIVE | SETTLED | CANCELLED
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const roomPlayers = pgTable(
  "room_players",
  {
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    walletAddress: text("wallet_address")
      .notNull()
      .references(() => users.walletAddress),
    spriteId: integer("sprite_id").notNull().default(0),
    stakeTxHash: text("stake_tx_hash"),
    isStaked: boolean("is_staked").notNull().default(false),
    placement: integer("placement"),
    payoutWei: text("payout_wei"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.roomId, table.walletAddress] })]
);

export const gameSnapshots = pgTable("game_snapshots", {
  matchId: text("match_id").primaryKey(),
  stateJson: jsonb("state_json").notNull(),
  elapsedMs: bigint("elapsed_ms", { mode: "number" }).notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const matchSettlements = pgTable("match_settlements", {
  matchId: text("match_id").primaryKey(),
  firstWallet: text("first_wallet").notNull(),
  secondWallet: text("second_wallet"),
  thirdWallet: text("third_wallet"),
  signature: text("signature").notNull(),
  settledTxHash: text("settled_tx_hash"),
  settledAt: timestamp("settled_at", { withTimezone: true }).notNull().defaultNow(),
});

export const spriteListings = pgTable("sprite_listings", {
  listingId: integer("listing_id").primaryKey(),
  tokenId: integer("token_id").notNull(),
  spriteTypeId: integer("sprite_type_id").notNull(),
  sellerWallet: text("seller_wallet").notNull(),
  priceWei: text("price_wei").notNull(),
  active: boolean("active").notNull().default(true),
  updatedBlock: bigint("updated_block", { mode: "number" }).notNull().default(0),
});
