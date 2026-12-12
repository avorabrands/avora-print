"use server";
import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { banners, coupons, faqs, pages, sessions, solutions, users, type SolutionContent } from "@/lib/db/schema";
import { b, logActivity, n, s, staff } from "@/lib/admin";
import { getSettings, setSetting, type ShippingMethod } from "@/lib/settings";
import { hashPassword } from "@/lib/password";
import { STAFF_ROLES } from "@/lib/auth";
import type { FormState } from "@/components/FormBits";

const done = (path: string, message = "Saved."): FormState => { revalidatePath(path); revalidatePath("/", "layout"); return { ok: true, message }; };

/* ---------- settings ---------- */
export async function saveContact(_: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("settings");
  const v = { phone: s(fd, "phone"), whatsapp: s(fd, "whatsapp").replace(/\D/g, ""), email: s(fd, "email"), hours: s(fd, "hours"), address: s(fd, "address"), secondaryAddress: s(fd, "secondaryAddress") || undefined, instagram: s(fd, "instagram") || undefined, linkedin: s(fd, "linkedin") || undefined };
  if (!/^\S+@\S+\.\S+$/.test(v.email) || v.whatsapp.length < 10) return { error: "Enter a valid email and WhatsApp number (with country code)." };
  await setSetting("contact", v);
  await logActivity(u, "updated contact settings", "settings");
  return done("/admin/settings");
}

export async function saveShipping(_: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("settings");
  const current = (await getSettings()).shipping.methods;
  const methods: ShippingMethod[] = current.map((m) => ({ ...m, label: s(fd, `${m.id}.label`) || m.label, description: s(fd, `${m.id}.description`), fee: Math.max(0, n(fd, `${m.id}.fee`) ?? 0), freeAbove: n(fd, `${m.id}.freeAbove`), enabled: b(fd, `${m.id}.enabled`) }));
  if (!methods.some((m) => m.enabled)) return { error: "Keep at least one delivery method enabled." };
  await setSetting("shipping", { methods });
  await logActivity(u, "updated shipping", "settings");
  return done("/admin/settings");
}

export async function saveTax(_: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("settings");
  const gstin = s(fd, "gstin").toUpperCase();
  if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return { error: "Enter a valid GSTIN or leave it blank." };
  await setSetting("tax", { pricesIncludeTax: false, defaultGstRate: n(fd, "defaultGstRate") ?? 18, gstin });
  await setSetting("uploads", { maxSizeMb: Math.min(100, Math.max(5, n(fd, "maxSizeMb") ?? 50)), allowed: s(fd, "allowed").split(",").map((x) => x.trim().toLowerCase()).filter((x) => ["pdf", "png", "jpg", "jpeg", "svg", "ai", "eps"].includes(x)) });
  await setSetting("pricingReviewed", b(fd, "pricingReviewed"));
  await logActivity(u, "updated tax/uploads/pricing settings", "settings");
  return done("/admin/settings");
}

export async function saveAnnouncements(_: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("content");
  const items = s(fd, "announcements").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [text, href] = l.split("|").map((x) => x.trim()); return { text, href: href?.startsWith("/") ? href : undefined }; });
  await setSetting("announcements", items);
    await logActivity(u, "updated announcements", "content");
  return done("/admin/content");
}

/* ---------- staff ---------- */
export async function saveStaff(_: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("staff");
  const email = s(fd, "email").toLowerCase();
  const role = s(fd, "role");
  if (!(STAFF_ROLES as readonly string[]).includes(role) && role !== "customer") return { error: "Choose a role." };
  const [ex] = await db.select().from(users).where(eq(users.email, email));
  if (ex) {
    if (ex.id === u.id && role !== "admin") return { error: "You can't remove your own admin role." };
    await db.update(users).set({ role }).where(eq(users.id, ex.id));
    await logActivity(u, `set role ${role}`, "user", ex.id);
    return done("/admin/staff", `${ex.name} is now ${role}.`);
  }
  const name = s(fd, "name");
  const password = s(fd, "password");
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter name and email for the new staff member." };
  if (password.length < 10) return { error: "Set a temporary password of at least 10 characters (share it privately; they can change it in their profile)." };
  const [nu] = await db.insert(users).values({ name, email, role, passwordHash: await hashPassword(password) }).returning();
  await logActivity(u, `created staff (${role})`, "user", nu.id);
  return done("/admin/staff", "Staff account created.");
}

export async function toggleUserActive(id: string) {
  const u = await staff("staff");
  if (id === u.id) return;
  const [row] = await db.select().from(users).where(eq(users.id, id));
  if (!row) return;
  await db.update(users).set({ isActive: !row.isActive }).where(eq(users.id, id));
  if (row.isActive) await db.delete(sessions).where(eq(sessions.userId, id));
  await logActivity(u, row.isActive ? "disabled user" : "enabled user", "user", id);
  revalidatePath("/admin/staff");
  revalidatePath(`/admin/customers/${id}`);
}

/* ---------- coupons ---------- */
export async function saveCoupon(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("promotions");
  const code = s(fd, "code").toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const type = s(fd, "type") === "fixed" ? "fixed" : "percent";
  const value = n(fd, "value") ?? 0;
  if (code.length < 3) return { error: "Code must be at least 3 characters (A–Z, 0–9)." };
  if (value <= 0 || (type === "percent" && value > 90)) return { error: "Enter a sensible discount value." };
  const [dupe] = await db.select({ id: coupons.id }).from(coupons).where(and(eq(coupons.code, code), id ? ne(coupons.id, id) : undefined));
  if (dupe) return { error: "That code already exists." };
  const date = (k: string) => (s(fd, k) ? new Date(s(fd, k)) : null);
  const values = { code, type, value: String(value), description: s(fd, "description") || null, minOrder: String(n(fd, "minOrder") ?? 0), maxDiscount: n(fd, "maxDiscount") === null ? null : String(n(fd, "maxDiscount")), startsAt: date("startsAt"), expiresAt: date("expiresAt"), usageLimit: n(fd, "usageLimit"), perUserLimit: n(fd, "perUserLimit"), isActive: b(fd, "isActive"), isPublic: b(fd, "isPublic") };
  if (id) await db.update(coupons).set(values).where(eq(coupons.id, id));
  else await db.insert(coupons).values(values);
  await logActivity(u, id ? "updated coupon" : "created coupon", "coupon", code);
  return done("/admin/coupons", "Coupon saved.");
}

/* ---------- content ---------- */
export async function saveFaq(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("content");
  const question = s(fd, "question"), answer = s(fd, "answer");
  if (fd.get("delete") === "on" && id) { await db.delete(faqs).where(eq(faqs.id, id)); return done("/admin/content/faqs", "FAQ deleted."); }
  if (question.length < 5 || answer.length < 5) return { error: "Write the question and answer." };
  const values = { question, answer, topic: s(fd, "topic") || "General", sortOrder: n(fd, "sortOrder") ?? 0, showOnHome: b(fd, "showOnHome"), isActive: b(fd, "isActive") };
  if (id) await db.update(faqs).set(values).where(eq(faqs.id, id)); else await db.insert(faqs).values(values);
  await logActivity(u, id ? "updated FAQ" : "added FAQ", "faq", id ?? undefined);
  return done("/admin/content/faqs");
}

export async function savePage(slug: string, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("content");
  const title = s(fd, "title"), body = s(fd, "body");
  if (title.length < 2 || body.length < 20) return { error: "Title and content are required." };
  await db.insert(pages).values({ slug, title, body, updatedAt: new Date() }).onConflictDoUpdate({ target: pages.slug, set: { title, body, updatedAt: new Date() } });
  await logActivity(u, "updated page", "page", slug);
  return done("/admin/content/pages");
}

export async function saveBanner(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("content");
  if (fd.get("delete") === "on" && id) { await db.delete(banners).where(eq(banners.id, id)); return done("/admin/content/banners", "Banner deleted."); }
  const title = s(fd, "title"), image = s(fd, "image");
  if (title.length < 3 || !(image.startsWith("/") || image.startsWith("https://"))) return { error: "Title and a valid image URL are required." };
  const href = s(fd, "ctaHref");
  const values = { placement: s(fd, "placement") === "hero" ? "hero" : "promo", eyebrow: s(fd, "eyebrow") || null, title, subtitle: s(fd, "subtitle") || null, image, ctaLabel: s(fd, "ctaLabel") || null, ctaHref: href.startsWith("/") || href.startsWith("https://") ? href : null, sortOrder: n(fd, "sortOrder") ?? 0, isActive: b(fd, "isActive") };
  if (id) await db.update(banners).set(values).where(eq(banners.id, id)); else await db.insert(banners).values(values);
  await logActivity(u, id ? "updated banner" : "added banner", "banner", id ?? undefined);
  return done("/admin/content/banners");
}

const solutionSchema = z.object({ heroTitle: z.string().min(5), heroText: z.string().min(5), intro: z.string().min(5), useCases: z.array(z.object({ title: z.string(), text: z.string(), image: z.string().optional() })), benefits: z.array(z.object({ title: z.string(), text: z.string() })), faqs: z.array(z.object({ q: z.string(), a: z.string() })), gallery: z.array(z.string()) });

export async function saveSolution(id: number, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("content");
  let content: SolutionContent;
  try { content = solutionSchema.parse(JSON.parse(s(fd, "content"))); } catch { return { error: "Content JSON is invalid — check commas and quotes." }; }
  await db.update(solutions).set({ name: s(fd, "name"), shortName: s(fd, "shortName"), summary: s(fd, "summary"), image: s(fd, "image"), content, productSlugs: s(fd, "productSlugs").split(",").map((x) => x.trim()).filter(Boolean), isActive: b(fd, "isActive"), sortOrder: n(fd, "sortOrder") ?? 0 }).where(eq(solutions.id, id));
  await logActivity(u, "updated solution page", "solution", id);
  return done("/admin/content/solutions");
}
