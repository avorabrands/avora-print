import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { markOrderPaid } from "@/lib/orders";
import { paymentMode } from "@/lib/payment-mode";
import { sameOrigin } from "@/lib/security";

/** DEVELOPMENT ONLY. Disabled unless NODE_ENV !== production AND ALLOW_DEV_PAYMENTS=true AND no Razorpay keys. */
export async function POST(req: Request) {
  if (paymentMode() !== "dev" || process.env.NODE_ENV === "production") return NextResponse.json({ ok: false }, { status: 404 });
  if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  const { orderNumber } = (await req.json()) as { orderNumber: string };
  const [o] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
  if (!o) return NextResponse.json({ ok: false }, { status: 404 });
  await markOrderPaid(o.id, { provider: "dev-simulated", providerPaymentId: `dev_${o.orderNumber}`, amount: Number(o.total), method: "test" });
  return NextResponse.json({ ok: true });
}
