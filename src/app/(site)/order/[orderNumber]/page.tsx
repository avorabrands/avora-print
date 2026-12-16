import type { Metadata } from "next";
import Link from "next/link";
import { loadOrder } from "@/lib/order-view";
import { paymentMode } from "@/lib/payment-mode";
import { OrderView } from "@/components/OrderView";
import { getSettings, whatsappLink } from "@/lib/settings";
import { minutesSince } from "@/lib/format";
import { canSendEmail } from "@/lib/mail";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const b = await loadOrder(decodeURIComponent(orderNumber).toUpperCase());
  const { contact } = await getSettings();
  if (!b)
    return (
      <div className="container"><div className="empty">
        <h1>We can&apos;t show this order</h1>
        <p>For your privacy, order details are visible only in the browser used to place the order, in your account, or after verifying with your email or phone.</p>
        <div className="row" style={{ gap: 10, justifyContent: "center" }}><Link className="btn btn--primary" href={`/track-order?order=${encodeURIComponent(orderNumber)}`}>Verify &amp; track order</Link><Link className="btn btn--outline" href="/login">Log in</Link></div>
      </div></div>
    );
  const justPaid = b.order.paymentStatus === "paid" && minutesSince(b.order.paidAt) < 30;
  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 72 }}>
      {justPaid && <div className="alert alert--success" style={{ marginBottom: 24 }}><strong>Thank you! Payment received.</strong> {canSendEmail() ? `A confirmation has been sent to ${b.order.email}. ` : `Keep your order number ${b.order.orderNumber} to track this order. `}Our team will review your artwork next.</div>}
      <OrderView b={b} mode={paymentMode()} />
      <p className="small muted" style={{ marginTop: 32 }}>Questions about this order? <a className="link" href={whatsappLink(contact.whatsapp, `Hi Avora, I have a question about order ${b.order.orderNumber}.`)} target="_blank" rel="noopener noreferrer">WhatsApp us</a> or email <a className="link" href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
    </div>
  );
}
