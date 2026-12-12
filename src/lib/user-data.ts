import "server-only";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { wishlist } from "./db/schema";
import { getCurrentUser } from "./auth";

export async function getWishlistIds(): Promise<Set<number>> {
  const u = await getCurrentUser();
  if (!u) return new Set();
  const rows = await db.select({ id: wishlist.productId }).from(wishlist).where(eq(wishlist.userId, u.id));
  return new Set(rows.map((r) => r.id));
}
