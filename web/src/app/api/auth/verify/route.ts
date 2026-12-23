import { NextRequest, NextResponse } from "next/server";
import { SiweMessage } from "siwe";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { authNonces, users } from "@/db/schema";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, signature } = body ?? {};

    if (!message || !signature) {
      return NextResponse.json(
        { error: "Missing message or signature" },
        { status: 400 }
      );
    }

    const siweMessage = new SiweMessage(message);

    // Verify nonce exists and is unexpired
    const [storedNonce] = await db
      .select()
      .from(authNonces)
      .where(
        and(
          eq(authNonces.nonce, siweMessage.nonce),
          gt(authNonces.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!storedNonce) {
      return NextResponse.json(
        { error: "Invalid or expired nonce" },
        { status: 401 }
      );
    }

    const result = await siweMessage.verify({
      signature,
      nonce: siweMessage.nonce,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    // Consume nonce (one-time use)
    await db.delete(authNonces).where(eq(authNonces.nonce, siweMessage.nonce));

    const walletAddress = siweMessage.address.toLowerCase();

    // Upsert user
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.walletAddress, walletAddress))
      .limit(1);

    let user = existing[0];
    if (!user) {
      const [inserted] = await db
        .insert(users)
        .values({ walletAddress })
        .returning();
      user = inserted;
    }

    const token = await createSessionToken(walletAddress);
    const res = NextResponse.json({ user });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("SIWE verify error:", err);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 401 }
    );
  }
}
