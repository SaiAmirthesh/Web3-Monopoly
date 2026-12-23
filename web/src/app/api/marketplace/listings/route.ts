import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { ethers } from "ethers";
import { db } from "@/db";
import { spriteListings } from "@/db/schema";
import {
  CONTRACT_ADDRESSES,
  SPRITE_MARKETPLACE_ABI,
  SPRITE_NFT_ABI,
  getSepoliaProvider,
} from "@/lib/contracts";

export async function GET() {
  const provider = getSepoliaProvider();

  // Best-effort live sync of active listings from SpriteMarketplace on Sepolia
  if (
    provider &&
    CONTRACT_ADDRESSES.spriteMarketplace &&
    CONTRACT_ADDRESSES.spriteNft
  ) {
    try {
      const market = new ethers.Contract(
        CONTRACT_ADDRESSES.spriteMarketplace,
        SPRITE_MARKETPLACE_ABI,
        provider
      );
      const nft = new ethers.Contract(
        CONTRACT_ADDRESSES.spriteNft,
        SPRITE_NFT_ABI,
        provider
      );

      const nextId = Number(await market.nextListingId());
      const startId = Math.max(1, nextId - 50);

      for (let id = startId; id < nextId; id++) {
        const [seller, tokenId, priceWei, active] = await market.listings(id);
        if (seller === ethers.ZeroAddress) continue;
        const spriteTypeId = Number(await nft.tokenSpriteType(tokenId));

        await db
          .insert(spriteListings)
          .values({
            listingId: id,
            tokenId: Number(tokenId),
            spriteTypeId,
            sellerWallet: seller.toLowerCase(),
            priceWei: priceWei.toString(),
            active: Boolean(active),
            updatedBlock: 0,
          })
          .onConflictDoUpdate({
            target: spriteListings.listingId,
            set: {
              priceWei: priceWei.toString(),
              active: Boolean(active),
            },
          });
      }
    } catch (err) {
      console.warn("Marketplace sync skipped:", err);
    }
  }

  const listings = await db
    .select()
    .from(spriteListings)
    .where(eq(spriteListings.active, true))
    .orderBy(desc(spriteListings.listingId));

  return NextResponse.json({ listings });
}
