import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, orderEvents } from "@/lib/db/schema";
import { verifyCheckoutSignature, fetchRazorpayPayment } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";
import { sameOrigin } from "@/lib/security";

export const runtime = "nodejs";

/** Called by the browser after Razorpay Checkout succeeds. Never trusts the client: verifies HMAC and re-fetches the payment. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as Record<string, string>;
  const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!orderNumber || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return NextResponse.json({ ok: false, error: "Missing payment details." }, { status: 400 });
  const [o] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
  if (!o || o.razorpayOrderId !== razorpay_order_id) return NextResponse.json({ ok: false, error: "Order mismatch." }, { status: 400 });
  if (!verifyCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    await db.insert(orderEvents).values({ orderId: o.id, note: "Payment signature verification failed.", isPublic: false });
    return NextResponse.json({ ok: false, error: "Payment could not be verified." }, { status: 400 });
  }
  try {
    const pay = await fetchRazorpayPayment(razorpay_payment_id);
    if (pay.order_id !== razorpay_order_id) return NextResponse.json({ ok: false, error: "Payment does not belong to this order." }, { status: 400 });
    if (pay.status !== "captured" && pay.status !== "authorized") return NextResponse.json({ ok: false, pending: true, error: "Payment is still processing. We'll confirm it automatically." }, { status: 202 });
    await markOrderPaid(o.id, { provider: "razorpay", providerOrderId: razorpay_order_id, providerPaymentId: pay.id, amount: pay.amount / 100, method: pay.method, raw: pay });
    return NextResponse.json({ ok: true, orderNumber });
  } catch (e) {
    console.error("[razorpay verify]", e);
    return NextResponse.json({ ok: false, pending: true, error: "We're confirming your payment. You'll receive an email once it's verified." }, { status: 202 });
  }
}
