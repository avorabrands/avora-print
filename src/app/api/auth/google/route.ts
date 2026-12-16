import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { randomToken } from "@/lib/password";
import { GOOGLE_STATE_COOKIE, googleAuthUrl, googleEnabled, googleRedirectUri } from "@/lib/google";

export const runtime = "nodejs";

/** Starts "Continue with Google": remembers a one-time state, nonce and PKCE verifier, then sends the visitor to Google. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (!googleEnabled()) return NextResponse.redirect(new URL("/login?google=off", url.origin));
  const nextRaw = url.searchParams.get("next") ?? "";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "";
  const state = randomToken(24), nonce = randomToken(24), verifier = randomToken(48);
  const codeChallenge = createHash("sha256").update(verifier).digest("base64url");
  (await cookies()).set(GOOGLE_STATE_COOKIE, JSON.stringify({ state, nonce, verifier, next }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 600,
  });
  return NextResponse.redirect(googleAuthUrl({ state, nonce, codeChallenge, redirectUri: googleRedirectUri(url.origin) }));
}
