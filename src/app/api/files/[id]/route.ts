import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { files, orderItems, orders, proofs } from "@/lib/db/schema";
import { canViewOrder } from "@/lib/order-access";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { getGuestToken } from "@/lib/cart";
import { readFile } from "@/lib/storage";

export const runtime = "nodejs";

/** Serves private uploads to their owner or to staff. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const [f] = await db.select().from(files).where(eq(files.id, id));
  if (!f) return new NextResponse("Not found", { status: 404 });
  const user = await getCurrentUser();
  const guest = await getGuestToken();
  let allowed = (user && (isStaff(user.role) || f.userId === user.id)) || (!f.userId && guest && f.guestToken === guest);
  if (!allowed) {
    // proofs (uploaded by staff) and order artwork are visible to whoever can view the order
    const [viaProof] = await db.select({ orderId: orderItems.orderId }).from(proofs).innerJoin(orderItems, eq(orderItems.id, proofs.orderItemId)).where(eq(proofs.fileId, f.id));
    const [viaItem] = viaProof ? [viaProof] : await db.select({ orderId: orderItems.orderId }).from(orderItems).where(sql`${orderItems.artworkFileIds} @> ${JSON.stringify([f.id])}::jsonb`);
    if (viaItem) {
      const [o] = await db.select().from(orders).where(eq(orders.id, viaItem.orderId));
      allowed = !!o && (await canViewOrder(o, user));
    }
  }
  if (!allowed) return new NextResponse("Not found", { status: 404 });
  const buf = await readFile(f.storageKey);
  if (!buf) return new NextResponse("File unavailable", { status: 410 });
  const inline = ["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(f.mimeType);
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": f.mimeType,
      "Content-Length": String(buf.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${encodeURIComponent(f.originalName)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
