import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "monopoly_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "web3-monopoly-dev-secret-change-in-production";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(walletAddress: string): Promise<string> {
  return new SignJWT({ wallet: walletAddress.toLowerCase() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<{ walletAddress: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.wallet !== "string") return null;
    return { walletAddress: payload.wallet.toLowerCase() };
  } catch {
    return null;
  }
}

export async function getSessionWallet(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const verified = await verifySessionToken(token);
  return verified?.walletAddress ?? null;
}
