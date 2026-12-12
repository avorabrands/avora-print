import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { reorder } from "@/app/actions/account";
import { dateFmt, inr, PAYMENT_LABELS, statusLabel } from "@/lib/format";

export const metadata: Metadata = { title: "My orders", robots: { index: false } };

export default async function MyOrders() {
  const u = await requireUser("/account/orders");
  const rows = await db.select().from(orders).where(eq(orders.userId, u.id)).orderBy(desc(orders.createdAt));
  return (
    <div className="stack">
      <h1 className="h2">My orders</h1>
      {rows.length === 0 ? <div className="empty"><h2>No orders yet</h2><p>When you place an order it will appear here with live status updates.</p><Link className="btn btn--primary" href="/products">Explore products</Link></div> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Payment</th><th>Total</th><th></th></tr></thead>
          <tbody>{rows.map((o) => (
            <tr key={o.id}>
              <td><Link className="link" href={`/order/${o.orderNumber}`}>{o.orderNumber}</Link></td>
              <td>{dateFmt(o.createdAt)}</td><td>{statusLabel(o.status)}</td><td>{PAYMENT_LABELS[o.paymentStatus] ?? o.paymentStatus}</td><td>{inr(o.total, { decimals: true })}</td>
              <td className="nowrap"><Link className="btn btn--outline btn--sm" href={`/order/${o.orderNumber}`}>View</Link>{" "}
                {o.paymentStatus === "paid" && <form action={reorder.bind(null, o.id)} style={{ display: "inline" }}><button className="btn btn--ghost btn--sm">Reorder</button></form>}</td>
            </tr>))}</tbody>
        </table></div>
      )}
    </div>
  );
}
