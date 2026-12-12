"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { addresses, cartItems, orderItems, orders, products } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { findCart } from "@/lib/cart";
import { calculatePrice } from "@/lib/pricing";
import type { FormState } from "@/components/FormBits";

const addrSchema = z.object({
  label: z.string().trim().min(1).max(40),
  name: z.string().trim().min(2, "Enter a name.").max(100),
  phone: z.string().trim().regex(/^[+]?[\d\s-]{10,15}$/, "Enter a valid phone number."),
  line1: z.string().trim().min(5, "Enter house / building and street.").max(200),
  line2: z.string().trim().max(200).optional(),
  landmark: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, "Enter city.").max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode."),
});

export async function saveAddress(_: FormState, fd: FormData): Promise<FormState> {
  const u = await getCurrentUser();
  if (!u) return { error: "Please log in again." };
  const raw = Object.fromEntries(["label", "name", "phone", "line1", "line2", "landmark", "city", "state", "pincode"].map((k) => [k, String(fd.get(k) ?? "")]));
  const p = addrSchema.safeParse(raw);
  if (!p.success) {
    const fe: Record<string, string> = {};
    for (const i of p.error.issues) fe[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors: fe, data: raw };
  }
  const { label, ...data } = p.data;
  const id = Number(fd.get("id") || 0);
  const makeDefault = fd.get("isDefault") === "on";
  if (makeDefault) await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, u.id));
  if (id) await db.update(addresses).set({ label, data, ...(makeDefault ? { isDefault: true } : {}) }).where(and(eq(addresses.id, id), eq(addresses.userId, u.id)));
  else {
    const existing = await db.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, u.id));
    await db.insert(addresses).values({ userId: u.id, label, data, isDefault: makeDefault || existing.length === 0 });
  }
  revalidatePath("/account/addresses");
  return { ok: true, message: "Address saved." };
}

export async function deleteAddress(id: number) {
  const u = await getCurrentUser();
  if (!u) return;
  await db.delete(addresses).where(and(eq(addresses.id, id), eq(addresses.userId, u.id)));
  revalidatePath("/account/addresses");
}

export async function setDefaultAddress(id: number) {
  const u = await getCurrentUser();
  if (!u) return;
  await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, u.id));
  await db.update(addresses).set({ isDefault: true }).where(and(eq(addresses.id, id), eq(addresses.userId, u.id)));
  revalidatePath("/account/addresses");
}

/** Adds the items of a past order back to the cart with the same options and artwork. Prices are recalculated. */
export async function reorder(orderId: string) {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  const [o] = await db.select().from(orders).where(and(eq(orders.id, orderId), eq(orders.userId, u.id)));
  if (!o) redirect("/account/orders");
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
  const cart = (await findCart(true))!;
  for (const it of items) {
    if (!it.productId) continue;
    const [p] = await db.select().from(products).where(eq(products.id, it.productId));
    if (!p || p.status !== "active" || p.priceMode !== "configured") continue;
    const r = calculatePrice({ options: p.options, pricing: p.pricing, quantity: p.quantity, gstRate: Number(p.gstRate), selected: it.optionValues, qty: it.quantity });
    if (!r.ok) continue;
    await db.insert(cartItems).values({ cartId: cart.id, productId: p.id, options: it.optionValues, quantity: it.quantity, artworkFileIds: it.artworkFileIds, artworkMode: it.artworkFileIds.length ? "upload" : "later", notes: `Reorder of ${o.orderNumber}` });
  }
  revalidatePath("/", "layout");
  redirect("/cart");
}
