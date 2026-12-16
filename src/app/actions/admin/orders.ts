"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { files, orderEvents, orderItems, orders, proofs } from "@/lib/db/schema";
import { addOrderEvent, markOrderPaid } from "@/lib/orders";
import { logActivity, s, staff } from "@/lib/admin";
import { ORDER_STATUSES, SITE_URL } from "@/lib/format";
import { canSendEmail, sendMail } from "@/lib/mail";
import type { FormState } from "@/components/FormBits";

export async function updateOrderStatus(orderId: string, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("orders");
  const status = s(fd, "status");
  const note = s(fd, "note");
  const notify = fd.get("public") === "on";
  if (!ORDER_STATUSES.some((x) => x.key === status)) return { error: "Choose a valid status." };
  await addOrderEvent(orderId, status, note || null, notify, u.id);
  await logActivity(u, `set status to ${status}`, "order", orderId);
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: !notify ? "Status updated (internal)." : canSendEmail() ? "Status updated and customer notified." : "Status updated. The customer sees it on their order page (email isn't set up)." };
}

export async function addOrderNote(orderId: string, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("orders");
  const note = s(fd, "note");
  if (note.length < 2) return { error: "Write a note." };
  await db.insert(orderEvents).values({ orderId, note, isPublic: fd.get("public") === "on", createdBy: u.id });
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Note added." };
}

export async function updateTracking(orderId: string, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("orders");
  const url = s(fd, "trackingUrl");
  if (url && !/^https:\/\//.test(url)) return { error: "Tracking link must start with https://" };
  await db.update(orders).set({ trackingCarrier: s(fd, "trackingCarrier") || null, trackingNumber: s(fd, "trackingNumber") || null, trackingUrl: url || null, updatedAt: new Date() }).where(eq(orders.id, orderId));
  await logActivity(u, "updated tracking", "order", orderId);
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Tracking saved." };
}

/** Records a payment received outside the gateway (e.g. via a payment link or bank transfer). Requires a reference. */
export async function recordOfflinePayment(orderId: string, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("orders");
  if (u.role !== "admin" && u.role !== "manager") return { error: "Only admins or managers can record payments." };
  const ref = s(fd, "reference");
  const amount = Number(s(fd, "amount"));
  if (ref.length < 4) return { error: "Enter the payment reference (e.g. Razorpay payment link ID or UTR)." };
  try {
    await markOrderPaid(orderId, { provider: `manual:${s(fd, "method") || "other"}`, providerPaymentId: `manual_${ref}`, amount, method: s(fd, "method") || "manual" });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't record payment." };
  }
  await db.insert(orderEvents).values({ orderId, note: `Payment recorded manually by ${u.name}. Ref: ${ref}`, isPublic: false, createdBy: u.id });
  await logActivity(u, "recorded offline payment", "order", orderId);
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Payment recorded." };
}

export async function setArtworkStatus(orderId: string, itemId: number, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("artwork");
  const st = s(fd, "artworkStatus");
  if (!["awaiting", "in-review", "proof-sent", "approved", "changes-requested"].includes(st)) return { error: "Invalid status." };
  await db.update(orderItems).set({ artworkStatus: st }).where(and(eq(orderItems.id, itemId), eq(orderItems.orderId, orderId)));
  await logActivity(u, `set artwork to ${st}`, "order-item", itemId);
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Artwork status saved." };
}

export async function sendProof(orderId: string, itemId: number, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("artwork");
  const fileId = s(fd, "fileId");
  const message = s(fd, "message");
  if (!/^[0-9a-f-]{36}$/i.test(fileId)) return { error: "Upload the proof file first." };
  const [f] = await db.select().from(files).where(and(eq(files.id, fileId), eq(files.purpose, "proof")));
  if (!f) return { error: "Proof file not found." };
  const [it] = await db.select().from(orderItems).where(and(eq(orderItems.id, itemId), eq(orderItems.orderId, orderId)));
  if (!it) return { error: "Item not found." };
  const existing = await db.select({ v: proofs.version }).from(proofs).where(eq(proofs.orderItemId, itemId));
  const version = Math.max(0, ...existing.map((e) => e.v)) + 1;
  await db.insert(proofs).values({ orderItemId: itemId, fileId, version, message: message || null });
  await db.update(orderItems).set({ artworkStatus: "proof-sent" }).where(eq(orderItems.id, itemId));
  await db.insert(orderEvents).values({ orderId, note: `Proof v${version} shared for ${it.productName}. Please review and approve.`, isPublic: true, createdBy: u.id });
  const [o] = await db.select().from(orders).where(eq(orders.id, orderId));
  await sendMail(o.email, `Proof ready for approval — ${o.orderNumber}`, "Your proof is ready", [`We've prepared proof v${version} for ${it.productName}.`, message, "Please review it and approve, or request changes. Printing starts after approval."].filter(Boolean), { label: "Review proof", href: `${SITE_URL}/track-order?order=${o.orderNumber}` });
  await logActivity(u, `sent proof v${version}`, "order", orderId);
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: canSendEmail() ? `Proof v${version} sent to customer.` : `Proof v${version} saved. Email isn't set up, so let the customer know on WhatsApp or phone.` };
}
