import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, users } from "@/lib/db/schema";
import { createSession, isStaff } from "@/lib/auth";
import { mergeGuestCart } from "@/lib/cart";
import { hashPassword, randomToken } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/security";
import { GOOGLE_STATE_COOKIE, googleEnabled, googleProfileFromCode, googleRedirectUri } from "@/lib/google";

export const runtime = "nodejs";

/** Google sends the visitor back here. Logs them in, creating or linking their account by verified email. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const fail = (reason: string) => NextResponse.redirect(new URL(`/login?google=${reason}`, url.origin));
  if (!googleEnabled()) return fail("off");
  if (!rateLimit(`google:${clientIp(await headers())}`, 20, 15 * 60_000)) return fail("busy");

  const jar = await cookies();
  const saved = jar.get(GOOGLE_STATE_COOKIE)?.value;
  jar.delete({ name: GOOGLE_STATE_COOKIE, path: "/api/auth/google" });
  if (url.searchParams.get("error")) return fail("cancelled");
  let st: { state: string; nonce: string; verifier: string; next: string };
  try {
    st = JSON.parse(saved ?? "");
  } catch {
    return fail("expired");
  }
  const code = url.searchParams.get("code");
  if (!code || url.searchParams.get("state") !== st.state) return fail("expired");

  let profile;
  try {
    profile = await googleProfileFromCode(code, st.verifier, st.nonce, googleRedirectUri(url.origin));
  } catch (e) {
    console.error("[google login]", e);
    return fail("error");
  }

  let [u] = await db.select().from(users).where(eq(users.googleSub, profile.sub));
  if (!u) {
    const [byEmail] = await db.select().from(users).where(eq(users.email, profile.email));
    if (byEmail) {
      // Staff accounts keep password-only login, so a Google account can never open the admin.
      if (isStaff(byEmail.role)) return fail("staff");
      [u] = await db.update(users).set({ googleSub: profile.sub }).where(eq(users.id, byEmail.id)).returning();
    } else {
      // New customer. They have no password; "Forgot password" can set one later if they want email login too.
      [u] = await db.insert(users).values({ name: profile.name, email: profile.email, googleSub: profile.sub, passwordHash: await hashPassword(randomToken()) }).returning();
      await db.update(orders).set({ userId: u.id }).where(eq(orders.email, u.email)); // link earlier guest orders
    }
  }
  if (!u.isActive) return fail("disabled");
  if (isStaff(u.role)) return fail("staff");

  await createSession(u.id);
  await mergeGuestCart(u.id);
  return NextResponse.redirect(new URL(st.next || "/account", url.origin));
}
