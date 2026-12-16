import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, orderEvents, webhookEvents } from "@/lib/db/schema";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";

export const runtime = "nodejs";

/**
 * Razorpay webhook (configure in Razorpay Dashboard → Webhooks):
 * URL: https://print.avorabrands.in/api/webhooks/razorpay
 * Events: payment.captured, payment.failed, order.paid
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, sig)) return NextResponse.json({ ok: false }, { status: 401 });
  const event = JSON.parse(raw) as { event: string; payload: { payment?: { entity: { id: string; order_id: string; amount: number; status: string; method: string; error_description?: string } } } };
  const eventId = req.headers.get("x-razorpay-event-id") ?? `${event.event}:${event.payload.payment?.entity.id}`;
  const inserted = await db.insert(webhookEvents).values({ id: eventId, provider: "razorpay", type: event.event }).onConflictDoNothing().returning();
  if (!inserted.length) return NextResponse.json({ ok: true, duplicate: true });

  const pay = event.payload.payment?.entity;
  if (!pay?.order_id) return NextResponse.json({ ok: true });
  const [o] = await db.select().from(orders).where(eq(orders.razorpayOrderId, pay.order_id));
  if (!o) return NextResponse.json({ ok: true, unknown: true });

  try {
    if (event.event === "payment.captured" || event.event === "order.paid") {
      await markOrderPaid(o.id, { provider: "razorpay", providerOrderId: pay.order_id, providerPaymentId: pay.id, amount: pay.amount / 100, method: pay.method, raw: pay });
    } else if (event.event === "payment.failed" && o.paymentStatus !== "paid") {
      await db.insert(orderEvents).values({ orderId: o.id, note: `Payment attempt failed${pay.error_description ? `: ${pay.error_description.replace(/\.+$/, "")}` : ""}.`, isPublic: false });
    }
  } catch (e) {
    console.error("[razorpay webhook]", e);
    await db.delete(webhookEvents).where(eq(webhookEvents.id, eventId)); // allow Razorpay to retry
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
