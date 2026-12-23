import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ethers } from "ethers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionWallet } from "@/lib/auth";
import {
  CONTRACT_ADDRESSES,
  SPRITE_NFT_ABI,
  STARTER_SPRITES,
  getSepoliaProvider,
} from "@/lib/contracts";

export async function POST(req: NextRequest) {
  const wallet = await getSessionWallet();
  if (!wallet) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const spriteType = Number(body.spriteType ?? 0);
  const tokenId =
    body.tokenId !== undefined && body.tokenId !== null
      ? Number(body.tokenId)
      : null;
  const displayName =
    typeof body.displayName === "string"
      ? body.displayName.trim().slice(0, 24)
      : undefined;

  if (tokenId === null) {
    const validStarter = STARTER_SPRITES.some((s) => s.id === spriteType);
    if (!validStarter) {
      return NextResponse.json(
        { error: "Invalid starter sprite ID" },
        { status: 400 }
      );
    }
  } else {
    const provider = getSepoliaProvider();
    if (!provider || !CONTRACT_ADDRESSES.spriteNft) {
      return NextResponse.json(
        { error: "SpriteNFT contract not configured" },
        { status: 503 }
      );
    }
    const nft = new ethers.Contract(
      CONTRACT_ADDRESSES.spriteNft,
      SPRITE_NFT_ABI,
      provider
    );
    const owner: string = await nft.ownerOf(tokenId);
    if (owner.toLowerCase() !== wallet) {
      return NextResponse.json(
        { error: "You do not own this SpriteNFT" },
        { status: 403 }
      );
    }
  }

  const [updated] = await db
    .update(users)
    .set({
      equippedSpriteType: spriteType,
      equippedTokenId: tokenId,
      ...(displayName !== undefined ? { displayName: displayName || null } : {}),
    })
    .where(eq(users.walletAddress, wallet))
    .returning();

  return NextResponse.json({ user: updated });
}
