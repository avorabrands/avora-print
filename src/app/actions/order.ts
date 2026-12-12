"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { orderItems, orders, proofs, orderEvents, reviews } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getGuestToken } from "@/lib/cart";
import { canViewOrder, rememberOrder } from "@/lib/order-access";
import { ownedFileIds } from "@/lib/enquiries";
import { clientIp, rateLimit } from "@/lib/security";
import { notifyTeam } from "@/lib/mail";
import { SITE_URL } from "@/lib/format";
import type { FormState } from "@/components/FormBits";

async function viewable(orderId: string) {
  const [o] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!o) return null;
  return (await canViewOrder(o, await getCurrentUser())) ? o : null;
}

export async function attachOrderArtwork(orderId: string, itemId: number, fileIds: string[]) {
  const o = await viewable(orderId);
  if (!o) return { ok: false, error: "Order not found." };
  if (["shipped", "delivered", "cancelled", "printing"].includes(o.status)) return { ok: false, error: "Artwork can't be changed at this stage. Please contact us." };
  const [it] = await db.select().from(orderItems).where(and(eq(orderItems.id, itemId), eq(orderItems.orderId, o.id)));
  if (!it) return { ok: false, error: "Item not found." };
  const user = await getCurrentUser();
  const ids = await ownedFileIds(fileIds, user?.id ?? null, await getGuestToken());
  const merged = Array.from(new Set([...it.artworkFileIds, ...ids]));
  await db.update(orderItems).set({ artworkFileIds: merged, artworkMode: "upload", artworkStatus: merged.length ? "in-review" : it.artworkStatus }).where(eq(orderItems.id, it.id));
  await db.insert(orderEvents).values({ orderId: o.id, note: `Customer uploaded ${ids.length} artwork file(s) for ${it.productName}.`, isPublic: false });
  await notifyTeam(`Artwork uploaded — ${o.orderNumber}`, [`${it.productName}: ${ids.length} file(s)`], `${SITE_URL}/admin/orders/${o.id}`);
  revalidatePath(`/order/${o.orderNumber}`);
  return { ok: true };
}

export async function respondToProof(proofId: number, approve: boolean, comment: string) {
  const [p] = await db.select({ proof: proofs, item: orderItems }).from(proofs).innerJoin(orderItems, eq(orderItems.id, proofs.orderItemId)).where(eq(proofs.id, proofId));
  if (!p) return { ok: false, error: "Proof not found." };
  const o = await viewable(p.item.orderId);
  if (!o) return { ok: false, error: "Proof not found." };
  if (p.proof.status !== "pending") return { ok: false, error: "You've already responded to this proof." };
  if (!approve && comment.trim().length < 3) return { ok: false, error: "Tell us what to change." };
  await db.update(proofs).set({ status: approve ? "approved" : "changes-requested", customerComment: comment.slice(0, 2000) || null, respondedAt: new Date() }).where(eq(proofs.id, proofId));
  await db.update(orderItems).set({ artworkStatus: approve ? "approved" : "changes-requested" }).where(eq(orderItems.id, p.item.id));
  await db.insert(orderEvents).values({ orderId: o.id, note: approve ? `Proof v${p.proof.version} approved for ${p.item.productName}.` : `Changes requested on proof v${p.proof.version} for ${p.item.productName}.`, isPublic: true });
  const all = await db.select({ s: orderItems.artworkStatus }).from(orderItems).where(eq(orderItems.orderId, o.id));
  if (approve && all.every((x) => x.s === "approved") && ["payment-confirmed", "artwork-review", "placed"].includes(o.status) && o.paymentStatus === "paid") {
    await db.update(orders).set({ status: "artwork-approved", updatedAt: new Date() }).where(eq(orders.id, o.id));
    await db.insert(orderEvents).values({ orderId: o.id, status: "artwork-approved", note: "All artwork approved by customer.", isPublic: true });
  }
  await notifyTeam(`Proof ${approve ? "approved" : "changes requested"} — ${o.orderNumber}`, [p.item.productName, comment], `${SITE_URL}/admin/orders/${o.id}`);
  revalidatePath(`/order/${o.orderNumber}`);
  return { ok: true };
}

const trackSchema = z.object({ order: z.string().trim().toUpperCase().min(6).max(40), contact: z.string().trim().min(5).max(120) });

export async function trackOrder(_: FormState, fd: FormData): Promise<FormState> {
  const ip = clientIp(await headers());
  if (!rateLimit(`track:${ip}`, 12, 10 * 60_000)) return { error: "Too many lookups. Please wait a few minutes and try again." };
  const p = trackSchema.safeParse({ order: fd.get("order"), contact: fd.get("contact") });
  const data = { order: String(fd.get("order") ?? ""), contact: String(fd.get("contact") ?? "") };
  if (!p.success) return { error: "Enter your order number and the email or phone used for the order.", data };
  const contact = p.data.contact.toLowerCase();
  const digits = contact.replace(/\D/g, "").slice(-10);
  const [o] = await db.select().from(orders).where(eq(orders.orderNumber, p.data.order));
  const ok = o && (o.email === contact || (digits.length === 10 && o.phone.replace(/\D/g, "").endsWith(digits)));
  if (!ok) return { error: "We couldn't find an order with those details. Check the order number (e.g. AVP-…) and the email or phone you used.", data };
  await rememberOrder(o.orderNumber);
  redirect(`/order/${o.orderNumber}`);
}

/** Customers can review products from delivered orders. Reviews stay hidden until approved in the admin. */
export async function submitReview(orderId: string, itemId: number, _: FormState, fd: FormData): Promise<FormState> {
  const o = await viewable(orderId);
  if (!o || o.status !== "delivered") return { error: "Reviews open once your order is delivered." };
  const [it] = await db.select().from(orderItems).where(and(eq(orderItems.id, itemId), eq(orderItems.orderId, o.id)));
  if (!it?.productId) return { error: "Item not found." };
  const [dupe] = await db.select({ id: reviews.id }).from(reviews).where(and(eq(reviews.orderId, o.id), eq(reviews.productId, it.productId)));
  if (dupe) return { error: "You've already reviewed this item. Thank you!" };
  const rating = Math.round(Number(fd.get("rating")));
  const body = String(fd.get("body") ?? "").trim();
  if (!(rating >= 1 && rating <= 5)) return { error: "Choose a rating." };
  if (body.length < 10) return { error: "Write at least a sentence about the product." };
  const user = await getCurrentUser();
  await db.insert(reviews).values({ productId: it.productId, userId: user?.id ?? o.userId, orderId: o.id, authorName: o.customerName.split(" ")[0] + (o.customerName.split(" ")[1] ? ` ${o.customerName.split(" ")[1][0]}.` : ""), rating, title: String(fd.get("title") ?? "").trim().slice(0, 120) || null, body: body.slice(0, 2000) });
  return { ok: true, message: "Thanks! Your review will appear after a quick check." };
}
