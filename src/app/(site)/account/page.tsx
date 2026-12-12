import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, orderItems, proofs } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { dateFmt, inr, statusLabel } from "@/lib/format";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function AccountHome({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const u = await requireUser();
  const { reset } = await searchParams;
  const recent = await db.select().from(orders).where(eq(orders.userId, u.id)).orderBy(desc(orders.createdAt)).limit(5);
  const ids = recent.length ? (await db.select({ id: orders.id }).from(orders).where(eq(orders.userId, u.id))).map((r) => r.id) : [];
  const [pending] = ids.length ? await db.select({ n: sql<number>`count(*)::int` }).from(proofs).innerJoin(orderItems, eq(orderItems.id, proofs.orderItemId)).where(and(inArray(orderItems.orderId, ids), eq(proofs.status, "pending"))) : [{ n: 0 }];
  const active = recent.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
  return (
    <div className="stack stack--lg">
      {reset && <div className="alert alert--success">Your password was updated.</div>}
      <div><h1 className="h2">Hi, {u.name.split(" ")[0]}</h1><p className="muted">Here&apos;s what&apos;s happening with your orders.</p></div>
      <div className="grid grid--3">
        <div className="stat"><div className="stat__label">Active orders</div><div className="stat__value">{active}</div></div>
        <div className="stat"><div className="stat__label">Proofs awaiting approval</div><div className="stat__value">{pending.n}</div></div>
        <div className="stat"><div className="stat__label">Total orders</div><div className="stat__value">{ids.length}</div></div>
      </div>
      <section>
        <div className="row row--between" style={{ marginBottom: 12 }}><h2 className="h3">Recent orders</h2><Link className="arrow-link" href="/account/orders">All orders</Link></div>
        {recent.length === 0 ? (
          <div className="card card--pad"><p className="muted">No orders yet.</p><Link className="btn btn--primary btn--sm" style={{ marginTop: 12 }} href="/products">Start shopping</Link></div>
        ) : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th></tr></thead>
            <tbody>{recent.map((o) => <tr key={o.id}><td><Link className="link" href={`/order/${o.orderNumber}`}>{o.orderNumber}</Link></td><td>{dateFmt(o.createdAt)}</td><td>{statusLabel(o.status)}{o.paymentStatus !== "paid" && <span className="tag tag--warn" style={{ marginLeft: 6 }}>Unpaid</span>}</td><td>{inr(o.total, { decimals: true })}</td></tr>)}</tbody>
          </table></div>
        )}
      </section>
      <div className="grid grid--2">
        <Link className="card card--pad" href="/bulk-orders"><h3 className="h4">Need a bulk quote?</h3><p className="small muted">Share quantities and deadlines and we&apos;ll send a quotation.</p></Link>
        <Link className="card card--pad" href="/design-services"><h3 className="h4">Need design help?</h3><p className="small muted">Our designers can create or fix print-ready artwork.</p></Link>
      </div>
    </div>
  );
}
