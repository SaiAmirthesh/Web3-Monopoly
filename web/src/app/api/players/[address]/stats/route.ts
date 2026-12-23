import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { roomPlayers, rooms, users } from "@/db/schema";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ address: string }> }
) {
  const { address } = await context.params;
  const wallet = address.trim().toLowerCase();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.walletAddress, wallet))
    .limit(1);

  const history = await db
    .select({
      roomCode: rooms.roomCode,
      matchId: rooms.matchId,
      status: rooms.status,
      placement: roomPlayers.placement,
      payoutWei: roomPlayers.payoutWei,
      isStaked: roomPlayers.isStaked,
      joinedAt: roomPlayers.joinedAt,
    })
    .from(roomPlayers)
    .innerJoin(rooms, eq(roomPlayers.roomId, rooms.id))
    .where(eq(roomPlayers.walletAddress, wallet))
    .orderBy(desc(roomPlayers.joinedAt))
    .limit(25);

  let wins = 0;
  let totalPayoutWei = BigInt(0);
  for (const row of history) {
    if (row.placement === 1) wins += 1;
    if (row.payoutWei) {
      try {
        totalPayoutWei += BigInt(row.payoutWei);
      } catch {
        // ignore malformed value
      }
    }
  }

  return NextResponse.json({
    user: user ?? null,
    stats: {
      matchesPlayed: history.filter((h) => h.isStaked).length,
      wins,
      totalPayoutWei: totalPayoutWei.toString(),
    },
    history,
  });
}
