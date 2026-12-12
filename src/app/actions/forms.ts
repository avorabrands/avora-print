"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { clientIp, looksLikeSpam, rateLimit } from "@/lib/security";
import { createEnquiry, ownedFileIds } from "@/lib/enquiries";
import { getCurrentUser } from "@/lib/auth";
import { getGuestToken } from "@/lib/cart";
import type { FormState } from "@/components/FormBits";

const phoneRe = /^[+]?[\d\s-]{10,15}$/;
const base = {
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  phone: z.string().trim().regex(phoneRe, "Please enter a valid 10-digit phone number."),
};

function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[String(i.path[0])] ??= i.message;
  return out;
}

async function guard(form: FormData, bucket: string): Promise<FormState | null> {
  if (looksLikeSpam(form)) return { ok: true, message: "Thanks! We'll be in touch." }; // silently drop bots
  const ip = clientIp(await headers());
  if (!rateLimit(`${bucket}:${ip}`, 6, 10 * 60_000)) return { error: "Too many submissions. Please try again in a few minutes or contact us on WhatsApp." };
  return null;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function subscribeNewsletter(_: FormState, form: FormData): Promise<FormState> {
  const g = await guard(form, "nl");
  if (g) return g;
  const email = z.string().trim().toLowerCase().email().safeParse(form.get("email"));
  if (!email.success) return { error: "Please enter a valid email address." };
  await db.insert(newsletterSubscribers).values({ email: email.data }).onConflictDoNothing();
  return { ok: true, message: "You're subscribed. Thanks for joining!" };
}

const contactSchema = z.object({ ...base, subject: z.string().trim().min(2, "Choose a topic.").max(80), message: z.string().trim().min(10, "Please add a few more details (at least 10 characters).").max(4000), orderNumber: z.string().trim().max(40).optional() });

export async function submitContact(_: FormState, form: FormData): Promise<FormState> {
  const g = await guard(form, "contact");
  if (g) return g;
  const raw = { name: str(form, "name"), email: str(form, "email"), phone: str(form, "phone"), subject: str(form, "subject"), message: str(form, "message"), orderNumber: str(form, "orderNumber") || undefined };
  const p = contactSchema.safeParse(raw);
  if (!p.success) return { fieldErrors: fieldErrors(p.error), error: "Please fix the highlighted fields.", data: raw as Record<string, string> };
  const user = await getCurrentUser();
  const type = ["Order support", "Artwork support", "Delivery support", "Replacement request"].includes(p.data.subject) ? "support" : "contact";
  const row = await createEnquiry({ type, name: p.data.name, email: p.data.email, phone: p.data.phone, category: p.data.subject, message: p.data.message, orderNumber: p.data.orderNumber ?? null, userId: user?.id ?? null, source: "contact-page" });
  return { ok: true, message: `Thanks, ${p.data.name.split(" ")[0]}! Your reference is ${row.reference}. We'll reply during working hours.` };
}

const bulkSchema = z.object({
  ...base,
  business: z.string().trim().min(2, "Please enter your business name.").max(120),
  category: z.string().trim().min(2, "Choose a product category."),
  quantity: z.string().trim().min(1, "Enter an estimated quantity.").max(60),
  requirements: z.string().trim().max(4000).optional(),
  deliveryLocation: z.string().trim().min(2, "Enter the delivery city or pincode.").max(120),
  requiredBy: z.string().trim().max(20).optional(),
  message: z.string().trim().max(4000).optional(),
});

export async function submitBulk(_: FormState, form: FormData): Promise<FormState> {
  const g = await guard(form, "bulk");
  if (g) return g;
  const raw = Object.fromEntries(["name", "email", "phone", "business", "category", "quantity", "requirements", "deliveryLocation", "requiredBy", "message"].map((k) => [k, str(form, k)]));
  const p = bulkSchema.safeParse(raw);
  if (!p.success) return { fieldErrors: fieldErrors(p.error), error: "Please fix the highlighted fields.", data: raw };
  if (p.data.requiredBy && new Date(p.data.requiredBy) < new Date(new Date().toDateString())) return { fieldErrors: { requiredBy: "Choose a future date." }, error: "Please fix the highlighted fields.", data: raw };
  const user = await getCurrentUser();
  const fileIds = await ownedFileIds(form.getAll("fileIds").map(String), user?.id ?? null, await getGuestToken());
  const type = str(form, "kind") === "corporate" ? "corporate" : "bulk";
  const row = await createEnquiry({
    type, name: p.data.name, email: p.data.email, phone: p.data.phone, business: p.data.business, category: p.data.category,
    productInterest: str(form, "product") || null, quantity: p.data.quantity, deliveryLocation: p.data.deliveryLocation, requiredBy: p.data.requiredBy || null,
    message: [p.data.requirements && `Customisation: ${p.data.requirements}`, p.data.message].filter(Boolean).join("\n\n") || null,
    fileIds, userId: user?.id ?? null, source: str(form, "source") || "bulk-orders",
  });
  return { ok: true, message: `Thank you! Your quotation request ${row.reference} has been received. Our team will contact you with a quotation.` };
}

const designSchema = z.object({
  ...base,
  business: z.string().trim().max(120).optional(),
  service: z.string().trim().min(2, "Choose what you need."),
  product: z.string().trim().min(2, "Tell us which product this is for.").max(120),
  brief: z.string().trim().min(15, "Describe your requirement in a little more detail (15+ characters).").max(5000),
  deadline: z.string().trim().max(20).optional(),
});

export async function submitDesign(_: FormState, form: FormData): Promise<FormState> {
  const g = await guard(form, "design");
  if (g) return g;
  const raw = Object.fromEntries(["name", "email", "phone", "business", "service", "product", "brief", "deadline"].map((k) => [k, str(form, k)]));
  const p = designSchema.safeParse(raw);
  if (!p.success) return { fieldErrors: fieldErrors(p.error), error: "Please fix the highlighted fields.", data: raw };
  const user = await getCurrentUser();
  const fileIds = await ownedFileIds(form.getAll("fileIds").map(String), user?.id ?? null, await getGuestToken());
  const row = await createEnquiry({
    type: "design", name: p.data.name, email: p.data.email, phone: p.data.phone, business: p.data.business || null, category: p.data.service,
    productInterest: p.data.product, requiredBy: p.data.deadline || null, message: p.data.brief, fileIds, userId: user?.id ?? null, source: str(form, "source") || "design-services",
  });
  return { ok: true, message: `Thanks! Design request ${row.reference} is with our creative team. We'll contact you to confirm the brief and timeline.` };
}

const quoteSchema = z.object({ ...base, business: z.string().trim().max(120).optional(), quantity: z.string().trim().min(1, "Enter a quantity."), message: z.string().trim().max(4000).optional(), deliveryLocation: z.string().trim().max(120).optional() });

/** Quotation request from a product page (quote-only products or custom specs). */
export async function submitProductQuote(_: FormState, form: FormData): Promise<FormState> {
  const g = await guard(form, "quote");
  if (g) return g;
  const raw = Object.fromEntries(["name", "email", "phone", "business", "quantity", "message", "deliveryLocation"].map((k) => [k, str(form, k)]));
  const p = quoteSchema.safeParse(raw);
  if (!p.success) return { fieldErrors: fieldErrors(p.error), error: "Please fix the highlighted fields.", data: raw };
  const user = await getCurrentUser();
  const fileIds = await ownedFileIds(form.getAll("fileIds").map(String), user?.id ?? null, await getGuestToken());
  let details: Record<string, string> = {};
  try { details = JSON.parse(str(form, "selections") || "{}"); } catch {}
  const row = await createEnquiry({
    type: "quote", name: p.data.name, email: p.data.email, phone: p.data.phone, business: p.data.business || null,
    productInterest: str(form, "productName"), category: str(form, "categoryName") || null, quantity: p.data.quantity,
    deliveryLocation: p.data.deliveryLocation || null, message: p.data.message || null, details, fileIds, userId: user?.id ?? null, source: `product:${str(form, "productSlug")}`,
  });
  return { ok: true, message: `Quotation request ${row.reference} received. We'll send pricing for your selected specifications shortly.` };
}
