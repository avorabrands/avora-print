import Link from "next/link";
import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { activityLog, enquiries, orderItems, orders, products, proofs } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { dateFmt, daysAgo, inr, startOfToday, statusLabel, ENQUIRY_TYPES } from "@/lib/format";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  await requireStaff("dashboard");
  const { denied } = await searchParams;
  const since30 = daysAgo(30);
  const today = startOfToday();
  const [[rev30], [revToday], [openOrders], [newEnq], [artwork], [pendingProofs], recentOrders, recentEnq, activity, lowStock] = await Promise.all([
    db.select({ v: sql<string>`coalesce(sum(${orders.total}),0)`, n: sql<number>`count(*)::int` }).from(orders).where(and(eq(orders.paymentStatus, "paid"), gte(orders.paidAt, since30))),
    db.select({ v: sql<string>`coalesce(sum(${orders.total}),0)`, n: sql<number>`count(*)::int` }).from(orders).where(and(eq(orders.paymentStatus, "paid"), gte(orders.paidAt, today))),
    db.select({ n: sql<number>`count(*)::int` }).from(orders).where(sql`${orders.status} not in ('delivered','cancelled')`),
    db.select({ n: sql<number>`count(*)::int` }).from(enquiries).where(eq(enquiries.status, "new")),
    db.select({ n: sql<number>`count(*)::int` }).from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId)).where(and(inArray(orderItems.artworkStatus, ["awaiting", "in-review", "changes-requested"]), eq(orders.paymentStatus, "paid"))),
    db.select({ n: sql<number>`count(*)::int` }).from(proofs).where(eq(proofs.status, "pending")),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(8),
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(6),
    db.select().from(activityLog).orderBy(desc(activityLog.createdAt)).limit(8),
    db.select({ id: products.id, name: products.name, stock: products.stock }).from(products).where(and(sql`${products.stock} is not null`, sql`${products.stock} < 20`, eq(products.status, "active"))).limit(6),
  ]);
  return (
    <div className="stack stack--lg">
      {denied && <div className="alert alert--error">You don&apos;t have permission to open that section.</div>}
      <div className="admin__head"><h1>Dashboard</h1><div className="row" style={{ gap: 8 }}><Link className="btn btn--outline btn--sm" href="/admin/products/new">New product</Link><Link className="btn btn--primary btn--sm" href="/admin/orders">View orders</Link></div></div>
      <div className="grid grid--4">
        <div className="stat"><div className="stat__label">Revenue · last 30 days</div><div className="stat__value">{inr(rev30.v)}</div><div className="xs muted">{rev30.n} paid {rev30.n === 1 ? "order" : "orders"}</div></div>
        <div className="stat"><div className="stat__label">Revenue · today</div><div className="stat__value">{inr(revToday.v)}</div><div className="xs muted">{revToday.n} paid {revToday.n === 1 ? "order" : "orders"}</div></div>
        <div className="stat"><div className="stat__label">Open orders</div><div className="stat__value">{openOrders.n}</div><div className="xs muted">{artwork.n} {artwork.n === 1 ? "item needs" : "items need"} artwork action · {pendingProofs.n} {pendingProofs.n === 1 ? "proof" : "proofs"} awaiting customer</div></div>
        <div className="stat"><div className="stat__label">New enquiries</div><div className="stat__value">{newEnq.n}</div><div className="xs muted"><Link className="link" href="/admin/enquiries?status=new">Review now</Link></div></div>
      </div>
      <div className="grid grid--2" style={{ alignItems: "start" }}>
        <section className="card card--pad">
          <div className="row row--between" style={{ marginBottom: 12 }}><h2 className="h4">Recent orders</h2><Link className="link small" href="/admin/orders">All</Link></div>
          {recentOrders.length === 0 ? <p className="muted small">No orders yet.</p> : <table className="table"><tbody>{recentOrders.map((o) => <tr key={o.id}><td><Link className="link" href={`/admin/orders/${o.id}`}>{o.orderNumber}</Link><div className="xs muted">{o.customerName}</div></td><td className="small">{statusLabel(o.status)}<div className="xs muted">{o.paymentStatus}</div></td><td className="small nowrap">{inr(o.total)}</td></tr>)}</tbody></table>}
        </section>
        <section className="card card--pad">
          <div className="row row--between" style={{ marginBottom: 12 }}><h2 className="h4">Latest enquiries</h2><Link className="link small" href="/admin/enquiries">All</Link></div>
          {recentEnq.length === 0 ? <p className="muted small">No enquiries yet.</p> : <table className="table"><tbody>{recentEnq.map((e) => <tr key={e.id}><td><Link className="link" href={`/admin/enquiries/${e.id}`}>{e.reference}</Link><div className="xs muted">{e.name}{e.business ? ` · ${e.business}` : ""}</div></td><td className="small">{ENQUIRY_TYPES[e.type] ?? e.type}</td><td><span className="tag tag--soft">{e.status}</span></td></tr>)}</tbody></table>}
        </section>
        <section className="card card--pad">
          <h2 className="h4" style={{ marginBottom: 12 }}>Recent activity</h2>
          {activity.length === 0 ? <p className="muted small">No staff activity yet.</p> : <ul className="small stack" style={{ listStyle: "none", gap: 6 }}>{activity.map((a) => <li key={a.id}><strong>{a.actorName}</strong> {a.action} <span className="muted">{a.entity}{a.entityId ? ` #${a.entityId}` : ""} · {dateFmt(a.createdAt, true)}</span></li>)}</ul>}
        </section>
        {lowStock.length > 0 && (
          <section className="card card--pad"><h2 className="h4" style={{ marginBottom: 12 }}>Low stock</h2><ul className="small" style={{ listStyle: "none" }}>{lowStock.map((p) => <li key={p.id}><Link className="link" href={`/admin/products/${p.id}`}>{p.name}</Link> — {p.stock} left</li>)}</ul></section>
        )}
      </div>
    </div>
  );
}
