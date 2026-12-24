"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cartItems, carts, products, wishlist } from "@/lib/db/schema";
import { findCart, getCartView, getGuestToken, validateCoupon } from "@/lib/cart";
import { calculatePrice } from "@/lib/pricing";
import { getCurrentUser } from "@/lib/auth";
import { ownedFileIds } from "@/lib/enquiries";

export type CartInput = {
  productId: number;
  options: Record<string, string>;
  quantity: number;
  artworkFileIds: string[];
  artworkMode: "upload" | "later" | "design-service";
  notes?: string;
  replaceItemId?: number;
};

export async function addToCart(input: CartInput): Promise<{ ok: boolean; error?: string; itemId?: number }> {
  const [p] = await db.select().from(products).where(eq(products.id, Number(input.productId)));
  if (!p || p.status !== "active") return { ok: false, error: "This product is unavailable." };
  if (p.priceMode !== "configured") return { ok: false, error: "This product is priced on quotation. Please request a quote." };
  const qty = Math.floor(Number(input.quantity));
  const r = calculatePrice({ options: p.options, pricing: p.pricing, quantity: p.quantity, gstRate: Number(p.gstRate), selected: input.options ?? {}, qty });
  if (!r.ok) return { ok: false, error: r.error };
  if (p.stock !== null && p.stock < qty) return { ok: false, error: `Only ${p.stock} available right now.` };
  const mode = ["upload", "later", "design-service"].includes(input.artworkMode) ? input.artworkMode : "upload";
  if (p.requiresArtwork && mode === "upload" && !input.artworkFileIds?.length && !p.allowArtworkLater) return { ok: false, error: "Please upload your artwork." };

  const user = await getCurrentUser();
  const cart = (await findCart(true))!;
  const fileIds = await ownedFileIds(input.artworkFileIds ?? [], user?.id ?? null, await getGuestToken());
  const clean = Object.fromEntries(p.options.map((o) => [o.key, input.options[o.key]]).filter(([, v]) => v));
  const values = { cartId: cart.id, productId: p.id, options: clean, quantity: qty, artworkFileIds: fileIds, artworkMode: mode, notes: input.notes?.slice(0, 1000) || null };

  let itemId: number;
  if (input.replaceItemId) {
    const [u] = await db.update(cartItems).set(values).where(and(eq(cartItems.id, input.replaceItemId), eq(cartItems.cartId, cart.id))).returning({ id: cartItems.id });
    if (!u) return { ok: false, error: "Cart item not found." };
    itemId = u.id;
  } else {
    const [n] = await db.insert(cartItems).values(values).returning({ id: cartItems.id });
    itemId = n.id;
  }
  await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cart.id));
  revalidatePath("/", "layout");
  return { ok: true, itemId };
}

async function ownItem(itemId: number) {
  const cart = await findCart(false);
  if (!cart) return null;
  const [i] = await db.select().from(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)));
  return i ? { cart, item: i } : null;
}

export async function updateCartQuantity(itemId: number, quantity: number) {
  const own = await ownItem(itemId);
  if (!own) return { ok: false, error: "Item not found." };
  const [p] = await db.select().from(products).where(eq(products.id, own.item.productId));
  const r = calculatePrice({ options: p.options, pricing: p.pricing, quantity: p.quantity, gstRate: Number(p.gstRate), selected: own.item.options, qty: Math.floor(quantity) });
  if (!r.ok) return { ok: false, error: r.error };
  await db.update(cartItems).set({ quantity: Math.floor(quantity) }).where(eq(cartItems.id, itemId));
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeCartItem(itemId: number) {
  const own = await ownItem(itemId);
  if (own) await db.delete(cartItems).where(eq(cartItems.id, itemId));
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateCartArtwork(itemId: number, fileIds: string[], mode: CartInput["artworkMode"]) {
  const own = await ownItem(itemId);
  if (!own) return { ok: false, error: "Item not found." };
  const user = await getCurrentUser();
  const ids = await ownedFileIds(fileIds, user?.id ?? null, await getGuestToken());
  await db.update(cartItems).set({ artworkFileIds: ids, artworkMode: mode }).where(eq(cartItems.id, itemId));
  revalidatePath("/cart");
  return { ok: true };
}

export async function applyCoupon(code: string) {
  const c = code.trim().toUpperCase().slice(0, 40);
  if (!c) return { ok: false, error: "Enter a coupon code." };
  const { cart, totals } = await getCartView();
  if (!cart) return { ok: false, error: "Your cart is empty." };
  // Only save codes that work: a bad code left on the cart would block checkout.
  const user = await getCurrentUser();
  const v = await validateCoupon(c, totals.subtotal, user?.id ?? null);
  if (!v.coupon) return { ok: false, error: v.error ?? "This coupon code is not valid." };
  await db.update(carts).set({ couponCode: v.coupon.code }).where(eq(carts.id, cart.id));
  revalidatePath("/cart");
  return { ok: true };
}

export async function removeCoupon() {
  const cart = await findCart(false);
  if (cart) await db.update(carts).set({ couponCode: null }).where(eq(carts.id, cart.id));
  revalidatePath("/cart");
  return { ok: true };
}

export async function toggleWishlist(productId: number): Promise<{ ok: boolean; saved?: boolean; needLogin?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, needLogin: true };
  const [ex] = await db.select().from(wishlist).where(and(eq(wishlist.userId, user.id), eq(wishlist.productId, productId)));
  if (ex) await db.delete(wishlist).where(and(eq(wishlist.userId, user.id), eq(wishlist.productId, productId)));
  else await db.insert(wishlist).values({ userId: user.id, productId });
  revalidatePath("/wishlist");
  return { ok: true, saved: !ex };
}
