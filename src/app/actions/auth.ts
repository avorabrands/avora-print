"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { users, sessions, orders } from "@/lib/db/schema";
import { hashPassword, verifyPassword, randomToken, sha256 } from "@/lib/password";
import { createSession, destroySession, getCurrentUser, isStaff } from "@/lib/auth";
import { mergeGuestCart } from "@/lib/cart";
import { clientIp, looksLikeSpam, rateLimit } from "@/lib/security";
import { canSendEmail, sendMail } from "@/lib/mail";
import { SITE_URL } from "@/lib/format";
import type { FormState } from "@/components/FormBits";

const safeNext = (n: unknown, fallback = "/account") => {
  const s = String(n ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
};
const pw = z.string().min(8, "Use at least 8 characters.").max(128).regex(/[A-Za-z]/, "Include a letter.").regex(/\d/, "Include a number.");

async function limited(bucket: string, n = 10) {
  const ip = clientIp(await headers());
  return !rateLimit(`${bucket}:${ip}`, n, 15 * 60_000);
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const data = { email };
  if (await limited("login")) return { error: "Too many attempts. Please wait 15 minutes or reset your password.", data };
  const password = String(fd.get("password") ?? "");
  const [u] = await db.select().from(users).where(eq(users.email, email));
  const ok = u && u.isActive && (await verifyPassword(password, u.passwordHash));
  if (!ok) return { error: "Incorrect email or password.", data };
  await createSession(u.id);
  await mergeGuestCart(u.id);
  redirect(safeNext(fd.get("next"), isStaff(u.role) ? "/admin" : "/account"));
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
  phone: z.string().trim().regex(/^[+]?[\d\s-]{10,15}$/, "Enter a valid phone number."),
  password: pw,
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const raw = { name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), phone: String(fd.get("phone") ?? ""), password: String(fd.get("password") ?? "") };
  const data = { name: raw.name, email: raw.email, phone: raw.phone };
  if (looksLikeSpam(fd)) return { error: "Please try again.", data };
  if (await limited("register", 5)) return { error: "Too many sign-ups from this network. Please try later.", data };
  const p = registerSchema.safeParse(raw);
  if (!p.success) {
    const fe: Record<string, string> = {};
    for (const i of p.error.issues) fe[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors: fe, data };
  }
  const [ex] = await db.select({ id: users.id }).from(users).where(eq(users.email, p.data.email));
  if (ex) return { error: "An account with this email already exists. Log in or reset your password.", data };
  const [u] = await db.insert(users).values({ name: p.data.name, email: p.data.email, phone: p.data.phone, passwordHash: await hashPassword(p.data.password), marketingOptIn: fd.get("marketing") === "on" }).returning();
  // link earlier guest orders placed with the same email
  await db.update(orders).set({ userId: u.id }).where(and(eq(orders.email, u.email)));
  await createSession(u.id);
  await mergeGuestCart(u.id);
  await sendMail(u.email, "Welcome to Avora Print", `Welcome, ${u.name.split(" ")[0]}!`, ["Your Avora Print account is ready. You can track orders, approve proofs, save addresses and reorder in a click."], { label: "Go to my account", href: `${SITE_URL}/account` });
  redirect(safeNext(fd.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (await limited("forgot", 5)) return { error: "Too many requests. Please try again later." };
  if (!canSendEmail()) return { error: "Password reset by email isn't available yet. Please message us on WhatsApp from your registered phone number and we'll help you get back in.", data: { email } };
  const done: FormState = { ok: true, message: "If an account exists for that email, we've sent a reset link. It expires in 1 hour." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email.", data: { email } };
  const [u] = await db.select().from(users).where(eq(users.email, email));
  if (!u || !u.isActive) return done;
  const token = randomToken();
  await db.update(users).set({ resetTokenHash: sha256(token), resetExpires: new Date(Date.now() + 3600_000) }).where(eq(users.id, u.id));
  await sendMail(u.email, "Reset your Avora Print password", "Reset your password", ["We received a request to reset your password. This link expires in 1 hour. If you didn't ask for this, you can ignore this email."], { label: "Choose a new password", href: `${SITE_URL}/reset-password?token=${token}` });
  return done;
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const token = String(fd.get("token") ?? "");
  const password = String(fd.get("password") ?? "");
  if (password !== String(fd.get("confirm") ?? "")) return { error: "Passwords don't match.", fieldErrors: { confirm: "Passwords don't match." } };
  const p = pw.safeParse(password);
  if (!p.success) return { error: p.error.issues[0].message, fieldErrors: { password: p.error.issues[0].message } };
  const [u] = await db.select().from(users).where(and(eq(users.resetTokenHash, sha256(token)), gt(users.resetExpires, new Date())));
  if (!u) return { error: "This reset link is invalid or has expired. Request a new one." };
  await db.update(users).set({ passwordHash: await hashPassword(password), resetTokenHash: null, resetExpires: null }).where(eq(users.id, u.id));
  await db.delete(sessions).where(eq(sessions.userId, u.id));
  await createSession(u.id);
  redirect("/account?reset=1");
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  phone: z.string().trim().regex(/^[+]?[\d\s-]{10,15}$/, "Enter a valid phone number."),
  company: z.string().trim().max(120),
  gstin: z.string().trim().toUpperCase().regex(/^$|^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter a valid GSTIN or leave blank."),
});

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const u = await getCurrentUser();
  if (!u) return { error: "Please log in again." };
  const p = profileSchema.safeParse({ name: fd.get("name"), phone: fd.get("phone"), company: fd.get("company") ?? "", gstin: fd.get("gstin") ?? "" });
  if (!p.success) {
    const fe: Record<string, string> = {};
    for (const i of p.error.issues) fe[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors: fe };
  }
  await db.update(users).set({ name: p.data.name, phone: p.data.phone, company: p.data.company || null, gstin: p.data.gstin || null, marketingOptIn: fd.get("marketing") === "on" }).where(eq(users.id, u.id));
  return { ok: true, message: "Profile saved." };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const u = await getCurrentUser();
  if (!u) return { error: "Please log in again." };
  const [row] = await db.select().from(users).where(eq(users.id, u.id));
  if (!(await verifyPassword(String(fd.get("current") ?? ""), row.passwordHash))) return { error: "Current password is incorrect.", fieldErrors: { current: "Incorrect password." } };
  const p = pw.safeParse(String(fd.get("password") ?? ""));
  if (!p.success) return { error: p.error.issues[0].message, fieldErrors: { password: p.error.issues[0].message } };
  await db.update(users).set({ passwordHash: await hashPassword(p.data) }).where(eq(users.id, u.id));
  return { ok: true, message: "Password updated." };
}
