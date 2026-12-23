import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionWallet } from "@/lib/auth";

export async function GET() {
  const wallet = await getSessionWallet();
  if (!wallet) {
    return NextResponse.json({ user: null });
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.walletAddress, wallet))
    .limit(1);

  return NextResponse.json({ user: user ?? null });
}
