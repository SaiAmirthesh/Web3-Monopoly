import { NextResponse } from "next/server";
import { generateNonce } from "siwe";
import { db } from "@/db";
import { authNonces } from "@/db/schema";

export async function GET() {
  const nonce = generateNonce();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.insert(authNonces).values({
    nonce,
    expiresAt,
  });

  return NextResponse.json({ nonce });
}
