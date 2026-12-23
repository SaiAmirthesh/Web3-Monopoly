import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { ethers } from "ethers";
import { db } from "@/db";
import { roomPlayers, rooms, users } from "@/db/schema";
import { getSessionWallet } from "@/lib/auth";
import {
  CONTRACT_ADDRESSES,
  MATCH_ESCROW_ABI,
  getSepoliaProvider,
} from "@/lib/contracts";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const wallet = await getSessionWallet();
  if (!wallet) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  const body = await req.json().catch(() => ({}));
  const stakeTxHash =
    typeof body.stakeTxHash === "string" ? body.stakeTxHash : undefined;

  // Ensure caller exists in users & roomPlayers
  await db.insert(users).values({ walletAddress: wallet }).onConflictDoNothing();
  const [callerUser] = await db
    .select()
    .from(users)
    .where(eq(users.walletAddress, wallet))
    .limit(1);

  await db
    .insert(roomPlayers)
    .values({
      roomId: room.id,
      walletAddress: wallet,
      spriteId: callerUser?.equippedSpriteType ?? 0,
      stakeTxHash: stakeTxHash ?? null,
      isStaked: false,
    })
    .onConflictDoUpdate({
      target: [roomPlayers.roomId, roomPlayers.walletAddress],
      set: stakeTxHash ? { stakeTxHash } : { spriteId: callerUser?.equippedSpriteType ?? 0 },
    });

  // Verify on-chain stakes on Sepolia if MatchEscrow is configured
  const provider = getSepoliaProvider();
  if (provider && CONTRACT_ADDRESSES.matchEscrow) {
    try {
      const escrow = new ethers.Contract(
        CONTRACT_ADDRESSES.matchEscrow,
        MATCH_ESCROW_ABI,
        provider
      );

      const [, , status] = await escrow.getMatchInfo(room.matchId);
      const onChainPlayers: string[] = await escrow.getMatchPlayers(
        room.matchId
      );

      for (const addr of onChainPlayers) {
        const lower = addr.toLowerCase();
        await db
          .insert(users)
          .values({ walletAddress: lower })
          .onConflictDoNothing();

        await db
          .insert(roomPlayers)
          .values({
            roomId: room.id,
            walletAddress: lower,
            isStaked: true,
            stakeTxHash: lower === wallet && stakeTxHash ? stakeTxHash : null,
          })
          .onConflictDoUpdate({
            target: [roomPlayers.roomId, roomPlayers.walletAddress],
            set: {
              isStaked: true,
              ...(lower === wallet && stakeTxHash ? { stakeTxHash } : {}),
            },
          });
      }

      // MatchStatus enum: 0=NONE, 1=WAITING, 2=ACTIVE, 3=SETTLED, 4=CANCELLED
      const statusNum = Number(status);
      if (statusNum === 2 && room.status === "WAITING") {
        await db
          .update(rooms)
          .set({ status: "ACTIVE" })
          .where(eq(rooms.id, room.id));
      } else if (statusNum === 3 && room.status !== "SETTLED") {
        await db
          .update(rooms)
          .set({ status: "SETTLED" })
          .where(eq(rooms.id, room.id));
      } else if (statusNum === 4 && room.status !== "CANCELLED") {
        await db
          .update(rooms)
          .set({ status: "CANCELLED" })
          .where(eq(rooms.id, room.id));
      }
    } catch (err) {
      console.error("Failed to sync MatchEscrow on Sepolia:", err);
      return NextResponse.json(
        { error: "Failed to verify on-chain stakes on Sepolia" },
        { status: 502 }
      );
    }
  } else if (stakeTxHash) {
    // Local / unconfigured fallback: record tx hash without marking verified
    await db
      .update(roomPlayers)
      .set({ stakeTxHash })
      .where(
        and(
          eq(roomPlayers.roomId, room.id),
          eq(roomPlayers.walletAddress, wallet)
        )
      );
  }

  const players = await db
    .select()
    .from(roomPlayers)
    .where(eq(roomPlayers.roomId, room.id));

  const [updatedRoom] = await db
    .select()
    .from(rooms)
    .where(eq(rooms.id, room.id))
    .limit(1);

  return NextResponse.json({ room: updatedRoom, players });
}
