import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { roomPlayers, rooms, users } from "@/db/schema";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const normalizedCode = code.trim().toUpperCase();

  const [room] = await db
    .select()
    .from(rooms)
    .where(eq(rooms.roomCode, normalizedCode))
    .limit(1);

  if (!room) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  const players = await db
    .select({
      walletAddress: roomPlayers.walletAddress,
      spriteId: roomPlayers.spriteId,
      stakeTxHash: roomPlayers.stakeTxHash,
      isStaked: roomPlayers.isStaked,
      placement: roomPlayers.placement,
      payoutWei: roomPlayers.payoutWei,
      joinedAt: roomPlayers.joinedAt,
      displayName: users.displayName,
      equippedTokenId: users.equippedTokenId,
    })
    .from(roomPlayers)
    .leftJoin(users, eq(roomPlayers.walletAddress, users.walletAddress))
    .where(eq(roomPlayers.roomId, room.id));

  return NextResponse.json({ room, players });
}
