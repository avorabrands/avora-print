import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { addresses, users } from "@/lib/db/schema";
import { clearCartCoupon, getCartView } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { paymentMode } from "@/lib/payment-mode";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const view = await getCartView();
  if (!view.lines.length) redirect("/cart");
  if (view.lines.some((l) => l.error)) redirect("/cart");
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout&reason=checkout");
  // Totals already exclude a coupon that no longer works; drop it so it cannot block the order.
  if (view.cart && view.totals.couponError) await clearCartCoupon(view.cart.id);
  const saved = user ? await db.select().from(addresses).where(eq(addresses.userId, user.id)).orderBy(desc(addresses.isDefault), desc(addresses.createdAt)) : [];
  const [profile] = user ? await db.select({ company: users.company, gstin: users.gstin }).from(users).where(eq(users.id, user.id)) : [];
  return (
    <div className="container">
      <h1 className="h2" style={{ margin: "32px 0 4px" }}>Checkout</h1>
      <CheckoutClient
        user={{ name: user.name, email: user.email, phone: user.phone ?? "", company: profile?.company ?? "", gstin: profile?.gstin ?? "" }}
        saved={saved.map((a) => ({ id: a.id, label: a.label, data: a.data }))}
        methods={view.methods}
        initial={{ lines: view.lines.map((l) => ({ id: l.id, name: l.name, quantity: l.quantity, subtotal: l.subtotal, image: l.image, optionLabels: l.optionLabels, error: l.error, artworkMode: l.artworkMode, artworkCount: l.artwork.length })), totals: view.totals }}
        mode={paymentMode()}
      />
    </div>
  );
}
