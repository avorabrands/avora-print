import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { and, eq, gt } from "drizzle-orm";
import { db } from "./db";
import { sessions, users, type User } from "./db/schema";
import { randomToken, sha256 } from "./password";

export const SESSION_COOKIE = "ap_session";
const SESSION_DAYS = 30;

export type SessionUser = Pick<User, "id" | "email" | "name" | "phone" | "role">;

export const STAFF_ROLES = ["admin", "manager", "designer", "support"] as const;
export type Permission = "dashboard" | "products" | "orders" | "artwork" | "enquiries" | "customers" | "promotions" | "content" | "reports" | "staff" | "settings";

const ROLE_PERMS: Record<string, Permission[]> = {
  admin: ["dashboard", "products", "orders", "artwork", "enquiries", "customers", "promotions", "content", "reports", "staff", "settings"],
  manager: ["dashboard", "products", "orders", "artwork", "enquiries", "customers", "promotions", "content", "reports", "settings"],
  designer: ["dashboard", "orders", "artwork", "enquiries"],
  support: ["dashboard", "orders", "enquiries", "customers"],
};

export function can(role: string | undefined, perm: Permission) {
  return !!role && (ROLE_PERMS[role] ?? []).includes(perm);
}

export const isStaff = (role?: string) => !!role && (STAFF_ROLES as readonly string[]).includes(role);

export async function createSession(userId: string) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  await db.insert(sessions).values({ id: sha256(token), userId, expiresAt, userAgent: ua });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, userId));
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, sha256(token)));
  jar.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({ id: users.id, email: users.email, name: users.name, phone: users.phone, role: users.role, isActive: users.isActive })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sha256(token)), gt(sessions.expiresAt, new Date())));
  const u = rows[0];
  if (!u || !u.isActive) return null;
  return { id: u.id, email: u.email, name: u.name, phone: u.phone, role: u.role };
});

export async function requireUser(next = "/account") {
  const u = await getCurrentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireStaff(perm: Permission = "dashboard") {
  const u = await getCurrentUser();
  if (!u) redirect(`/login?next=/admin`);
  if (!isStaff(u.role)) redirect("/account");
  if (!can(u.role, perm)) redirect("/admin?denied=1");
  return u;
}
