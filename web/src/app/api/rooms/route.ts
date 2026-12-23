import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { ethers } from "ethers";
import crypto from "node:crypto";
import { db } from "@/db";
import { roomPlayers, rooms, users } from "@/db/schema";
import { getSessionWallet } from "@/lib/auth";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

export async function GET() {
  const activeRooms = await db
    .select({
      id: rooms.id,
      roomCode: rooms.roomCode,
      matchId: rooms.matchId,
      hostWallet: rooms.hostWallet,
      maxPlayers: rooms.maxPlayers,
      visibility: rooms.visibility,
      status: rooms.status,
      createdAt: rooms.createdAt,
      playerCount: sql<number>`count(${roomPlayers.walletAddress})::int`,
      stakedCount: sql<number>`count(*) filter (where ${roomPlayers.isStaked} = true)::int`,
    })
    .from(rooms)
    .leftJoin(roomPlayers, eq(rooms.id, roomPlayers.roomId))
    .where(
      and(
        eq(rooms.visibility, "PUBLIC"),
        inArray(rooms.status, ["WAITING", "ACTIVE"])
      )
    )
    .groupBy(rooms.id)
    .orderBy(desc(rooms.createdAt))
    .limit(50);

  return NextResponse.json({ rooms: activeRooms });
}

export async function POST(req: NextRequest) {
  const wallet = await getSessionWallet();
  if (!wallet) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const maxPlayersRaw = Number(body.maxPlayers ?? 4);
  const maxPlayers = Math.min(6, Math.max(2, Math.floor(maxPlayersRaw)));
  const visibility = body.visibility === "PRIVATE" ? "PRIVATE" : "PUBLIC";

  const roomCode = generateRoomCode();
  const matchId = ethers.hexlify(ethers.randomBytes(32));

  // Ensure user exists
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.walletAddress, wallet))
    .limit(1);

  if (!user) {
    await db.insert(users).values({ walletAddress: wallet }).onConflictDoNothing();
  }

  const [created] = await db
    .insert(rooms)
    .values({
      roomCode,
      matchId,
      hostWallet: wallet,
      maxPlayers,
      visibility,
      status: "WAITING",
    })
    .returning();

  await db.insert(roomPlayers).values({
    roomId: created.id,
    walletAddress: wallet,
    spriteId: user?.equippedSpriteType ?? 0,
    isStaked: false,
  });

  return NextResponse.json(
    {
      room: created,
      invitePath: `/room/${created.roomCode}`,
    },
    { status: 201 }
  );
}
