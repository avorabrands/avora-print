import "server-only";
import { cookies } from "next/headers";
import { and, eq, gt, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "./db";
import { cartItems, carts, coupons, files, orders, products, type Coupon } from "./db/schema";
import { calculatePrice, round2 } from "./pricing";
import { getCurrentUser } from "./auth";
import { getSettings, type ShippingMethod } from "./settings";
import { randomToken } from "./password";

export const CART_COOKIE = "ap_cart";

export async function getGuestToken(create = false): Promise<string | null> {
  const jar = await cookies();
  let token = jar.get(CART_COOKIE)?.value ?? null;
  if (!token && create) {
    token = randomToken(24);
    jar.set(CART_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 60 });
  }
  return token;
}

/** Finds the current cart (user cart when logged in, else guest cart). */
export async function findCart(create = false) {
  const user = await getCurrentUser();
  if (user) {
    const [c] = await db.select().from(carts).where(eq(carts.userId, user.id)).limit(1);
    if (c) return c;
    if (!create) return null;
    const [n] = await db.insert(carts).values({ userId: user.id }).returning();
    return n;
  }
  const token = await getGuestToken(create);
  if (!token) return null;
  const [c] = await db.select().from(carts).where(and(eq(carts.guestToken, token), isNull(carts.userId))).limit(1);
  if (c) return c;
  if (!create) return null;
  const [n] = await db.insert(carts).values({ guestToken: token }).returning();
  return n;
}

/** Moves guest cart items and guest uploads into the user's cart after login/registration. */
export async function mergeGuestCart(userId: string) {
  const token = (await cookies()).get(CART_COOKIE)?.value;
  if (!token) return;
  const [guest] = await db.select().from(carts).where(and(eq(carts.guestToken, token), isNull(carts.userId)));
  await db.update(files).set({ userId }).where(and(eq(files.guestToken, token), isNull(files.userId)));
  if (!guest) return;
  let [mine] = await db.select().from(carts).where(eq(carts.userId, userId));
  if (!mine) {
    await db.update(carts).set({ userId, guestToken: null }).where(eq(carts.id, guest.id));
    return;
  }
  await db.update(cartItems).set({ cartId: mine.id }).where(eq(cartItems.cartId, guest.id));
  if (!mine.couponCode && guest.couponCode) [mine] = await db.update(carts).set({ couponCode: guest.couponCode }).where(eq(carts.id, mine.id)).returning();
  await db.delete(carts).where(eq(carts.id, guest.id));
}

export type CartLine = {
  id: number;
  productId: number;
  slug: string;
  name: string;
  image: string | null;
  quantity: number;
  options: Record<string, string>;
  optionLabels: { label: string; value: string }[];
  unitPrice: number;
  subtotal: number;
  gstRate: number;
  error?: string;
  artworkMode: string;
  artwork: { id: string; name: string; size: number }[];
  notes: string | null;
  quantityConfig: { min: number; step?: number; max?: number };
};

export type CartTotals = {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  coupon: { code: string; description: string | null } | null;
  couponError?: string;
  freeShippingGap: number | null;
  shippingMethod: ShippingMethod | null;
};

export async function getCartView(shippingMethodId?: string) {
  const cart = await findCart(false);
  const settings = await getSettings();
  const methods = settings.shipping.methods.filter((m) => m.enabled);
  const method = methods.find((m) => m.id === shippingMethodId) ?? methods[0] ?? null;
  if (!cart) return { cart: null, lines: [] as CartLine[], totals: emptyTotals(method), methods };

  const rows = await db.select({ i: cartItems, p: products }).from(cartItems).innerJoin(products, eq(products.id, cartItems.productId)).where(eq(cartItems.cartId, cart.id)).orderBy(cartItems.id);
  const fileIds = rows.flatMap((r) => r.i.artworkFileIds);
  const fileRows = fileIds.length ? await db.select({ id: files.id, name: files.originalName, size: files.size }).from(files).where(inArray(files.id, fileIds)) : [];

  const lines: CartLine[] = rows.map(({ i, p }) => {
    const gst = Number(p.gstRate);
    const r = calculatePrice({ options: p.options, pricing: p.pricing, quantity: p.quantity, gstRate: gst, selected: i.options, qty: i.quantity });
    let error = r.ok ? undefined : r.error;
    if (p.status !== "active") error = "This product is no longer available.";
    if (p.priceMode !== "configured") error = "This product now needs a quotation. Remove it and request a quote.";
    if (p.stock !== null && p.stock < i.quantity) error = `Only ${p.stock} available.`;
    return {
      id: i.id,
      productId: p.id,
      slug: p.slug,
      name: p.name,
      image: p.images[0]?.url ?? null,
      quantity: i.quantity,
      options: i.options,
      optionLabels: r.selectedLabels,
      unitPrice: r.unitPrice,
      subtotal: r.ok ? r.subtotal : 0,
      gstRate: gst,
      error,
      artworkMode: i.artworkMode,
      artwork: i.artworkFileIds.map((fid) => fileRows.find((f) => f.id === fid)).filter(Boolean) as CartLine["artwork"],
      notes: i.notes,
      quantityConfig: p.quantity,
    };
  });

  const user = await getCurrentUser();
  const totals = await computeTotals(lines, cart.couponCode, method, user?.id ?? null);
  return { cart, lines, totals, methods };
}

function emptyTotals(method: ShippingMethod | null): CartTotals {
  return { subtotal: 0, discount: 0, tax: 0, shipping: 0, total: 0, coupon: null, freeShippingGap: null, shippingMethod: method };
}

/** True when the shop has at least one coupon customers could use, so the cart only offers the box when it is useful. */
export async function hasActiveCoupons() {
  const [c] = await db.select({ id: coupons.id }).from(coupons).where(and(eq(coupons.isActive, true), or(isNull(coupons.expiresAt), gt(coupons.expiresAt, new Date())))).limit(1);
  return !!c;
}

/** Takes the coupon off a cart, for codes that have stopped working. */
export async function clearCartCoupon(cartId: string) {
  await db.update(carts).set({ couponCode: null }).where(eq(carts.id, cartId));
}

export async function validateCoupon(code: string, subtotal: number, userId: string | null): Promise<{ coupon?: Coupon; error?: string }> {
  const [c] = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase().trim()));
  const now = new Date();
  if (!c || !c.isActive) return { error: "This coupon code is not valid." };
  if (c.startsAt && c.startsAt > now) return { error: "This coupon is not active yet." };
  if (c.expiresAt && c.expiresAt < now) return { error: "This coupon has expired." };
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit) return { error: "This coupon has reached its usage limit." };
  if (subtotal < Number(c.minOrder)) return { error: `Add items worth ₹${Number(c.minOrder) - subtotal} more to use this coupon.` };
  if (c.perUserLimit !== null) {
    if (!userId) return { error: "Please log in to use this coupon." };
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(orders).where(and(eq(orders.userId, userId), eq(orders.couponCode, c.code), eq(orders.paymentStatus, "paid")));
    if (n >= c.perUserLimit) return { error: "You have already used this coupon." };
  }
  return { coupon: c };
}

export async function computeTotals(lines: CartLine[], couponCode: string | null, method: ShippingMethod | null, userId: string | null): Promise<CartTotals> {
  const valid = lines.filter((l) => !l.error);
  const subtotal = round2(valid.reduce((s, l) => s + l.subtotal, 0));
  let discount = 0;
  let coupon: CartTotals["coupon"] = null;
  let couponError: string | undefined;
  if (couponCode && subtotal > 0) {
    const v = await validateCoupon(couponCode, subtotal, userId);
    if (v.coupon) {
      const c = v.coupon;
      discount = c.type === "percent" ? (subtotal * Number(c.value)) / 100 : Number(c.value);
      if (c.maxDiscount) discount = Math.min(discount, Number(c.maxDiscount));
      discount = round2(Math.min(discount, subtotal));
      coupon = { code: c.code, description: c.description };
    } else couponError = v.error;
  }
  const ratio = subtotal > 0 ? (subtotal - discount) / subtotal : 0;
  const tax = round2(valid.reduce((s, l) => s + (l.subtotal * ratio * l.gstRate) / 100, 0));
  const afterDiscount = subtotal - discount;
  let shipping = 0;
  let freeShippingGap: number | null = null;
  if (method && subtotal > 0) {
    shipping = method.freeAbove !== null && afterDiscount >= method.freeAbove ? 0 : method.fee;
    if (method.freeAbove !== null && afterDiscount < method.freeAbove) freeShippingGap = round2(method.freeAbove - afterDiscount);
  }
  return { subtotal, discount, tax, shipping, total: round2(afterDiscount + tax + shipping), coupon, couponError, freeShippingGap, shippingMethod: method };
}

export async function cartCount(): Promise<number> {
  const cart = await findCart(false);
  if (!cart) return 0;
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(cartItems).where(eq(cartItems.cartId, cart.id));
  return n;
}
