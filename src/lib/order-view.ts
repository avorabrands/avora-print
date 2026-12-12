import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "./db";
import { files, orderEvents, orderItems, orders, proofs } from "./db/schema";
import { getCurrentUser } from "./auth";
import { canViewOrder } from "./order-access";

export async function loadOrder(orderNumber: string, opts: { staff?: boolean } = {}) {
  const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
  if (!order) return null;
  if (!opts.staff) {
    const user = await getCurrentUser();
    if (!(await canViewOrder(order, user))) return null;
  }
  return loadOrderParts(order);
}

export async function loadOrderParts(order: typeof orders.$inferSelect, includeInternal = false) {
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).orderBy(asc(orderItems.id));
  const events = await db.select().from(orderEvents).where(includeInternal ? eq(orderEvents.orderId, order.id) : and(eq(orderEvents.orderId, order.id), eq(orderEvents.isPublic, true))).orderBy(asc(orderEvents.createdAt), asc(orderEvents.id));
  const pr = items.length ? await db.select().from(proofs).where(inArray(proofs.orderItemId, items.map((i) => i.id))).orderBy(desc(proofs.version)) : [];
  const fileIds = [...items.flatMap((i) => i.artworkFileIds), ...pr.map((p) => p.fileId)];
  const fileRows = fileIds.length ? await db.select({ id: files.id, name: files.originalName, size: files.size, mime: files.mimeType }).from(files).where(inArray(files.id, fileIds)) : [];
  const fileMap = Object.fromEntries(fileRows.map((f) => [f.id, f]));
  return { order, items, events, proofs: pr, files: fileMap };
}
export type OrderBundle = NonNullable<Awaited<ReturnType<typeof loadOrderParts>>>;
