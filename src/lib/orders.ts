import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, lte, sql } from "drizzle-orm";
import { db } from "./db";
import { cartItems, coupons, orderEvents, orderItems, orders, payments, products, type Address } from "./db/schema";
import { clearCartCoupon, getCartView } from "./cart";
import { sendMail, notifyTeam } from "./mail";
import { inr, SITE_URL, statusLabel } from "./format";
import { round2 } from "./pricing";
import { getSetting } from "./settings";

export function makeOrderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `AVP-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export type CheckoutInput = {
  checkoutKey: string;
  customer: { name: string; email: string; phone: string; company?: string; gstin?: string };
  address: Address;
  billingSame: boolean;
  billing?: Address;
  shippingMethodId: string;
  notes?: string;
  paymentMethod: "razorpay" | "payment-link" | "dev";
  userId: string | null;
};

/**
 * Creates an order from the server-side cart. Prices are always recalculated on
 * the server; nothing from the browser is trusted except selections. Re-submits
 * with the same checkoutKey return the existing order (no duplicates).
 */
export async function createOrderFromCart(input: CheckoutInput) {
  const [existing] = await db.select().from(orders).where(eq(orders.checkoutKey, input.checkoutKey));
  if (existing) return { order: existing, reused: true as const };

  const view = await getCartView(input.shippingMethodId);
  if (!view.cart || view.lines.length === 0) throw new UserError("Your cart is empty.");
  const bad = view.lines.find((l) => l.error);
  if (bad) throw new UserError(`${bad.name}: ${bad.error}`);
  if (!view.totals.shippingMethod || view.totals.shippingMethod.id !== input.shippingMethodId) throw new UserError("Please choose a delivery method.");
  if (view.totals.couponError) {
    // The coupon stopped working after checkout opened. Remove it, but let the customer see the new total before paying.
    await clearCartCoupon(view.cart.id);
    throw new UserError(`${view.totals.couponError} We've removed it, so please check the new total and pay again.`);
  }
  if (view.totals.total <= 0) throw new UserError("Order total must be greater than zero.");

  const t = view.totals;
  const order = await db.transaction(async (tx) => {
    let orderNumber = makeOrderNumber();
    for (let i = 0; i < 3; i++) {
      const [clash] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.orderNumber, orderNumber));
      if (!clash) break;
      orderNumber = makeOrderNumber();
    }
    const [o] = await tx
      .insert(orders)
      .values({
        orderNumber,
        userId: input.userId,
        customerName: input.customer.name,
        email: input.customer.email,
        phone: input.customer.phone,
        company: input.customer.company || null,
        gstin: input.customer.gstin || null,
        shippingAddress: input.address,
        billingAddress: input.billingSame ? input.address : input.billing ?? input.address,
        deliveryMethod: t.shippingMethod!.label,
        subtotal: String(t.subtotal),
        discount: String(t.discount),
        tax: String(t.tax),
        shipping: String(t.shipping),
        total: String(t.total),
        couponCode: t.coupon?.code ?? null,
        status: "placed",
        paymentStatus: "pending",
        paymentMethod: input.paymentMethod,
        checkoutKey: input.checkoutKey,
        customerNotes: input.notes || null,
        sourceCartId: view.cart!.id,
      })
      .returning();
    for (const l of view.lines) {
      await tx.insert(orderItems).values({
        orderId: o.id,
        productId: l.productId,
        productName: l.name,
        productSlug: l.slug,
        image: l.image,
        options: l.optionLabels,
        optionValues: l.options,
        quantity: l.quantity,
        unitPrice: String(l.unitPrice),
        lineTotal: String(l.subtotal),
        gstRate: String(l.gstRate),
        artworkFileIds: l.artwork.map((a) => a.id),
        artworkMode: l.artworkMode,
        artworkStatus: l.artwork.length ? "in-review" : "awaiting",
        notes: l.notes,
      });
    }
    await tx.insert(orderEvents).values({ orderId: o.id, status: "placed", note: "Order placed. Awaiting payment confirmation." });
    return o;
  });
  return { order, reused: false as const };
}

export class UserError extends Error {}

/** Idempotently marks an order paid. Safe to call from both verify endpoint and webhook. */
export async function markOrderPaid(orderId: string, info: { provider: string; providerOrderId?: string; providerPaymentId: string; amount: number; method?: string; raw?: unknown }) {
  // Read settings before opening the transaction (embedded PGlite has a single connection).
  const tax = await getSetting("tax");
  const result = await db.transaction(async (tx) => {
    const [o] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
    if (!o) throw new Error("Order not found");
    if (o.paymentStatus === "paid") return { order: o, changed: false };
    if (Math.round(Number(o.total) * 100) !== Math.round(info.amount * 100)) {
      await tx.insert(orderEvents).values({ orderId, note: `Payment amount mismatch: expected ${o.total}, received ${info.amount}. Manual review needed.`, isPublic: false });
      throw new Error("Payment amount mismatch");
    }
    await tx
      .insert(payments)
      .values({ orderId, provider: info.provider, providerOrderId: info.providerOrderId, providerPaymentId: info.providerPaymentId, amount: String(info.amount), status: "captured", method: info.method, raw: info.raw ?? null })
      .onConflictDoNothing();
    const [u] = await tx
      .update(orders)
      .set({ paymentStatus: "paid", status: "payment-confirmed", razorpayPaymentId: info.providerPaymentId, paidAt: new Date(), updatedAt: new Date() })
      .where(and(eq(orders.id, orderId), sql`${orders.paymentStatus} <> 'paid'`))
      .returning();
    if (!u) return { order: o, changed: false };
    // Sequential GST invoice numbers are issued only once a GSTIN is configured in Admin → Settings.
    if (tax.gstin) {
      const now = new Date();
      const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
      const prefix = `AVP/${String(fy).slice(2)}-${String(fy + 1).slice(2)}/`;
      const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(orders).where(sql`${orders.invoiceNumber} like ${prefix + "%"}`);
      const invoiceNumber = `${prefix}${String(Number(n) + 1).padStart(5, "0")}`;
      await tx.update(orders).set({ invoiceNumber }).where(eq(orders.id, orderId));
      u.invoiceNumber = invoiceNumber;
    }
    await tx.insert(orderEvents).values({ orderId, status: "payment-confirmed", note: `Payment of ${inr(info.amount)} received${info.method ? ` via ${info.method.toUpperCase()}` : ""}.` });

    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    if (items.some((i) => i.artworkFileIds.length > 0)) {
      await tx.insert(orderEvents).values({ orderId, status: "artwork-review", note: "Our team is reviewing your artwork." });
      await tx.update(orders).set({ status: "artwork-review" }).where(eq(orders.id, orderId));
    }
    for (const it of items) {
      if (!it.productId) continue;
      await tx.update(products).set({ salesCount: sql`${products.salesCount} + ${it.quantity}`, stock: sql`case when ${products.stock} is null then null else greatest(${products.stock} - ${it.quantity}, 0) end` }).where(eq(products.id, it.productId));
    }
    if (o.couponCode) await tx.update(coupons).set({ usedCount: sql`${coupons.usedCount} + 1` }).where(eq(coupons.code, o.couponCode));
    if (o.sourceCartId) await tx.delete(cartItems).where(and(eq(cartItems.cartId, o.sourceCartId), lte(cartItems.createdAt, o.createdAt)));
    return { order: u, changed: true };
  });

  if (result.changed) {
    const o = result.order;
    await sendMail(o.email, `Order confirmed: ${o.orderNumber}`, "Thank you! Your order is confirmed.", [
      `Hi ${o.customerName.split(" ")[0]}, we've received your payment of ${inr(o.total)} for order ${o.orderNumber}.`,
      "Next, our team reviews your artwork. If anything needs changing, or if you asked for design help, we'll send a proof for your approval before printing.",
      "You can follow every step from your order page.",
    ], { label: "Track your order", href: `${SITE_URL}/track-order?order=${o.orderNumber}` });
    await notifyTeam(`New paid order ${o.orderNumber}: ${inr(o.total)}`, [`${o.customerName} · ${o.email} · ${o.phone}`, `Delivery: ${o.deliveryMethod}`], `${SITE_URL}/admin/orders/${o.id}`);
  }
  return result;
}

export async function addOrderEvent(orderId: string, status: string | null, note: string | null, isPublic: boolean, createdBy?: string) {
  await db.insert(orderEvents).values({ orderId, status, note, isPublic, createdBy });
  if (status) {
    const [o] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, orderId)).returning();
    if (o && isPublic) {
      await sendMail(o.email, `Order ${o.orderNumber}: ${statusLabel(status)}`, `Your order is now: ${statusLabel(status)}`, [note ?? "", `Order ${o.orderNumber}`].filter(Boolean), {
        label: "View order",
        href: `${SITE_URL}/track-order?order=${o.orderNumber}`,
      });
    }
  }
}

export const orderTotalPaise = (total: string | number) => Math.round(round2(Number(total)) * 100);
