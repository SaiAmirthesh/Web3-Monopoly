CREATE TABLE "auth_nonces" (
	"nonce" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "game_snapshots" (
	"match_id" text PRIMARY KEY NOT NULL,
	"state_json" jsonb NOT NULL,
	"elapsed_ms" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match_settlements" (
	"match_id" text PRIMARY KEY NOT NULL,
	"first_wallet" text NOT NULL,
	"second_wallet" text,
	"third_wallet" text,
	"signature" text NOT NULL,
	"settled_tx_hash" text,
	"settled_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "room_players" (
	"room_id" uuid NOT NULL,
	"wallet_address" text NOT NULL,
	"sprite_id" integer DEFAULT 0 NOT NULL,
	"stake_tx_hash" text,
	"is_staked" boolean DEFAULT false NOT NULL,
	"placement" integer,
	"payout_wei" text,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "room_players_room_id_wallet_address_pk" PRIMARY KEY("room_id","wallet_address")
);
--> statement-breakpoint
CREATE TABLE "rooms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_code" text NOT NULL,
	"match_id" text NOT NULL,
	"host_wallet" text NOT NULL,
	"max_players" integer DEFAULT 4 NOT NULL,
	"visibility" text DEFAULT 'PUBLIC' NOT NULL,
	"status" text DEFAULT 'WAITING' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rooms_room_code_unique" UNIQUE("room_code"),
	CONSTRAINT "rooms_match_id_unique" UNIQUE("match_id")
);
--> statement-breakpoint
CREATE TABLE "sprite_listings" (
	"listing_id" integer PRIMARY KEY NOT NULL,
	"token_id" integer NOT NULL,
	"sprite_type_id" integer NOT NULL,
	"seller_wallet" text NOT NULL,
	"price_wei" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_block" bigint DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"wallet_address" text PRIMARY KEY NOT NULL,
	"display_name" text,
	"equipped_sprite_type" integer DEFAULT 0 NOT NULL,
	"equipped_token_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "room_players" ADD CONSTRAINT "room_players_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "room_players" ADD CONSTRAINT "room_players_wallet_address_users_wallet_address_fk" FOREIGN KEY ("wallet_address") REFERENCES "public"."users"("wallet_address") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_host_wallet_users_wallet_address_fk" FOREIGN KEY ("host_wallet") REFERENCES "public"."users"("wallet_address") ON DELETE no action ON UPDATE no action;