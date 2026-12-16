"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { addresses, orders } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { createOrderFromCart, UserError, orderTotalPaise } from "@/lib/orders";
import { createRazorpayOrder, razorpayKeyId } from "@/lib/razorpay";
import { paymentMode } from "@/lib/payment-mode";
import { getCartView } from "@/lib/cart";
import { clientIp, rateLimit } from "@/lib/security";
import { notifyTeam, sendMail } from "@/lib/mail";
import { inr, SITE_URL } from "@/lib/format";
import { rememberOrder } from "@/lib/order-access";

const phone = z.string().trim().regex(/^[+]?[\d\s-]{10,15}$/, "Enter a valid phone number.");
const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter the recipient's name.").max(100),
  phone,
  line1: z.string().trim().min(5, "Enter house / building and street.").max(200),
  line2: z.string().trim().max(200).optional(),
  landmark: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, "Enter city.").max(80),
  state: z.string().trim().min(2, "Choose state.").max(80),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode."),
});
const schema = z.object({
  checkoutKey: z.string().uuid(),
  customer: z.object({
    name: z.string().trim().min(2, "Enter your name.").max(100),
    email: z.string().trim().toLowerCase().email("Enter a valid email."),
    phone,
    company: z.string().trim().max(120).optional(),
    gstin: z.string().trim().toUpperCase().regex(/^$|^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter a valid 15-character GSTIN.").optional(),
  }),
  address: addressSchema,
  billingSame: z.boolean(),
  billing: addressSchema.optional(),
  shippingMethodId: z.string().min(1),
  notes: z.string().max(1000).optional(),
  saveAddress: z.boolean().optional(),
});

export type CheckoutPayload = z.infer<typeof schema>;
export type PlaceOrderResult =
  | { ok: false; error: string; fieldErrors?: Record<string, string> }
  | { ok: true; orderNumber: string; mode: "razorpay"; razorpay: { key: string; orderId: string; amount: number; name: string; email: string; contact: string } }
  | { ok: true; orderNumber: string; mode: "dev" | "payment-link" };

export async function quoteCheckout(shippingMethodId: string) {
  const v = await getCartView(shippingMethodId);
  return { totals: v.totals, lines: v.lines.map((l) => ({ id: l.id, name: l.name, quantity: l.quantity, subtotal: l.subtotal, image: l.image, optionLabels: l.optionLabels, error: l.error, artworkMode: l.artworkMode, artworkCount: l.artwork.length })) };
}

export async function placeOrder(payload: CheckoutPayload): Promise<PlaceOrderResult> {
  const ip = clientIp(await headers());
  if (!rateLimit(`checkout:${ip}`, 15, 10 * 60_000)) return { ok: false, error: "Too many attempts. Please wait a few minutes." };
  const p = schema.safeParse(payload);
  if (!p.success) {
    const fe: Record<string, string> = {};
    for (const i of p.error.issues) fe[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Please check the highlighted details.", fieldErrors: fe };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please log in or create an account to place your order." };
  const mode = paymentMode();
  try {
    const { order } = await createOrderFromCart({ ...p.data, userId: user?.id ?? null, paymentMethod: mode, address: p.data.address, billing: p.data.billing });
    await rememberOrder(order.orderNumber);
    if (user && p.data.saveAddress) {
      const existing = await db.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, user.id));
      await db.insert(addresses).values({ userId: user.id, label: "Saved at checkout", data: p.data.address, isDefault: existing.length === 0 });
    }
    if (order.paymentStatus === "paid") return { ok: true, orderNumber: order.orderNumber, mode: "payment-link" };

    if (mode === "razorpay") {
      let rzpId = order.razorpayOrderId;
      if (!rzpId) {
        const r = await createRazorpayOrder(orderTotalPaise(order.total), order.orderNumber, { order_number: order.orderNumber });
        rzpId = r.id;
        await db.update(orders).set({ razorpayOrderId: rzpId }).where(eq(orders.id, order.id));
      }
      return { ok: true, orderNumber: order.orderNumber, mode, razorpay: { key: razorpayKeyId(), orderId: rzpId, amount: orderTotalPaise(order.total), name: order.customerName, email: order.email, contact: order.phone } };
    }
    if (mode === "payment-link") {
      await sendMail(order.email, `Order received — ${order.orderNumber}`, "We've received your order.", [
        `Order ${order.orderNumber} for ${inr(order.total)} is reserved.`,
        "Our team will send you a secure payment link shortly. Production begins once payment is received and artwork is approved.",
      ], { label: "View order", href: `${SITE_URL}/track-order?order=${order.orderNumber}` });
      await notifyTeam(`Order ${order.orderNumber} awaiting payment link — ${inr(order.total)}`, [`${order.customerName} · ${order.email} · ${order.phone}`], `${SITE_URL}/admin/orders/${order.id}`);
    }
    return { ok: true, orderNumber: order.orderNumber, mode };
  } catch (e) {
    if (e instanceof UserError) return { ok: false, error: e.message };
    console.error("[checkout]", e);
    return { ok: false, error: "We couldn't start the payment. Please try again, or contact us on WhatsApp." };
  }
}

/** Starts a new payment attempt for an unpaid order owned by the visitor. */
export async function retryPayment(orderNumber: string, email: string): Promise<PlaceOrderResult> {
  const [o] = await db.select().from(orders).where(and(eq(orders.orderNumber, orderNumber), eq(orders.email, email.toLowerCase().trim())));
  if (!o) return { ok: false, error: "Order not found." };
  if (o.paymentStatus === "paid") return { ok: false, error: "This order is already paid." };
  if (o.status === "cancelled") return { ok: false, error: "This order was cancelled." };
  const mode = paymentMode();
  if (mode !== "razorpay") return { ok: true, orderNumber: o.orderNumber, mode };
  let rzpId = o.razorpayOrderId;
  if (!rzpId) {
    const r = await createRazorpayOrder(orderTotalPaise(o.total), o.orderNumber, { order_number: o.orderNumber });
    rzpId = r.id;
    await db.update(orders).set({ razorpayOrderId: rzpId }).where(eq(orders.id, o.id));
  }
  return { ok: true, orderNumber: o.orderNumber, mode, razorpay: { key: razorpayKeyId(), orderId: rzpId, amount: orderTotalPaise(o.total), name: o.customerName, email: o.email, contact: o.phone } };
}
