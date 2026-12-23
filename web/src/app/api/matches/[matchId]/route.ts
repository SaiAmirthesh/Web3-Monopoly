import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { gameSnapshots, matchSettlements, roomPlayers, rooms } from "@/db/schema";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ matchId: string }> }
) {
  const { matchId } = await context.params;

  const [room] = await db
    .select()
    .from(rooms)
    .where(eq(rooms.matchId, matchId))
    .limit(1);

  if (!room) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  const [settlement] = await db
    .select()
    .from(matchSettlements)
    .where(eq(matchSettlements.matchId, matchId))
    .limit(1);

  const [snapshot] = await db
    .select({
      elapsedMs: gameSnapshots.elapsedMs,
      updatedAt: gameSnapshots.updatedAt,
    })
    .from(gameSnapshots)
    .where(eq(gameSnapshots.matchId, matchId))
    .limit(1);

  const players = await db
    .select()
    .from(roomPlayers)
    .where(eq(roomPlayers.roomId, room.id));

  return NextResponse.json({
    room,
    players,
    settlement: settlement ?? null,
    snapshotMeta: snapshot ?? null,
  });
}
