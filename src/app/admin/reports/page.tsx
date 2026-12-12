import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { enquiries, orderItems, orders } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { daysAgo, inr, statusLabel, ENQUIRY_TYPES } from "@/lib/format";

export const metadata = { title: "Reports" };

export default async function Reports({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireStaff("reports");
  const days = [7, 30, 90, 365].includes(Number((await searchParams).days)) ? Number((await searchParams).days) : 30;
  const since = daysAgo(days);
  const paid = and(eq(orders.paymentStatus, "paid"), gte(orders.paidAt, since));
  const [[sum], byDay, top, byStatus, enq, [conv]] = await Promise.all([
    db.select({ revenue: sql<string>`coalesce(sum(${orders.total}),0)`, tax: sql<string>`coalesce(sum(${orders.tax}),0)`, n: sql<number>`count(*)::int`, aov: sql<string>`coalesce(avg(${orders.total}),0)` }).from(orders).where(paid),
    db.select({ day: sql<string>`to_char(${orders.paidAt} at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`, revenue: sql<string>`sum(${orders.total})`, n: sql<number>`count(*)::int` }).from(orders).where(paid).groupBy(sql`1`).orderBy(sql`1`),
    db.select({ name: orderItems.productName, qty: sql<number>`sum(${orderItems.quantity})::int`, revenue: sql<string>`sum(${orderItems.lineTotal})`, orders: sql<number>`count(distinct ${orderItems.orderId})::int` }).from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId)).where(paid).groupBy(orderItems.productName).orderBy(desc(sql`sum(${orderItems.lineTotal})`)).limit(15),
    db.select({ status: orders.status, n: sql<number>`count(*)::int` }).from(orders).where(gte(orders.createdAt, since)).groupBy(orders.status),
    db.select({ type: enquiries.type, status: enquiries.status, n: sql<number>`count(*)::int` }).from(enquiries).where(gte(enquiries.createdAt, since)).groupBy(enquiries.type, enquiries.status),
    db.select({ placed: sql<number>`count(*)::int`, paid: sql<number>`count(*) filter (where ${orders.paymentStatus}='paid')::int` }).from(orders).where(gte(orders.createdAt, since)),
  ]);
  const max = Math.max(1, ...byDay.map((d) => Number(d.revenue)));
  const enqTypes = Array.from(new Set(enq.map((e) => e.type)));
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><h1>Reports</h1>
        <form className="row" style={{ gap: 8 }}><select name="days" className="select" defaultValue={days}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months</option></select><button className="btn btn--dark btn--sm">Apply</button><a download className="btn btn--outline btn--sm" href="/api/admin/export?type=orders">Export orders</a></form>
      </div>
      <div className="grid grid--4">
        <div className="stat"><div className="stat__label">Revenue (paid)</div><div className="stat__value">{inr(sum.revenue)}</div></div>
        <div className="stat"><div className="stat__label">Paid orders</div><div className="stat__value">{sum.n}</div></div>
        <div className="stat"><div className="stat__label">Average order value</div><div className="stat__value">{inr(Math.round(Number(sum.aov)))}</div></div>
        <div className="stat"><div className="stat__label">Checkout → paid</div><div className="stat__value">{conv.placed ? Math.round((conv.paid / conv.placed) * 100) : 0}%</div><div className="xs muted">{conv.paid} of {conv.placed} orders · GST collected {inr(sum.tax)}</div></div>
      </div>
      <section className="card card--pad">
        <h2 className="h4" style={{ marginBottom: 12 }}>Daily revenue</h2>
        {byDay.length === 0 ? <p className="muted small">No paid orders in this period.</p> : (
          <div role="img" aria-label="Daily revenue bar chart" style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 180, borderBottom: "1px solid var(--line)" }}>
            {byDay.map((d) => <div key={d.day} title={`${d.day}: ${inr(d.revenue)} (${d.n} orders)`} style={{ flex: 1, minWidth: 4, maxWidth: 32, height: `${(Number(d.revenue) / max) * 100}%`, background: "var(--accent)", borderRadius: "4px 4px 0 0" }} />)}
          </div>
        )}
        {byDay.length > 0 && <div className="row row--between xs muted" style={{ marginTop: 6 }}><span>{byDay[0].day}</span><span>{byDay[byDay.length - 1].day}</span></div>}
      </section>
      <div className="grid grid--2" style={{ alignItems: "start" }}>
        <section className="card card--pad"><h2 className="h4" style={{ marginBottom: 12 }}>Top products</h2>
          {top.length === 0 ? <p className="muted small">No sales yet.</p> : <table className="table"><thead><tr><th>Product</th><th>Qty</th><th>Orders</th><th>Revenue</th></tr></thead><tbody>{top.map((t) => <tr key={t.name}><td>{t.name}</td><td>{t.qty.toLocaleString("en-IN")}</td><td>{t.orders}</td><td>{inr(t.revenue)}</td></tr>)}</tbody></table>}
        </section>
        <div className="stack">
          <section className="card card--pad"><h2 className="h4" style={{ marginBottom: 12 }}>Orders by status (placed in period)</h2>
            {byStatus.length === 0 ? <p className="muted small">No orders.</p> : <table className="table"><tbody>{byStatus.map((s) => <tr key={s.status}><td>{statusLabel(s.status)}</td><td>{s.n}</td></tr>)}</tbody></table>}
          </section>
          <section className="card card--pad"><h2 className="h4" style={{ marginBottom: 12 }}>Enquiries</h2>
            {enqTypes.length === 0 ? <p className="muted small">No enquiries.</p> : <table className="table"><thead><tr><th>Type</th><th>Total</th><th>Won</th><th>Open</th></tr></thead><tbody>{enqTypes.map((t) => { const r = enq.filter((e) => e.type === t); const tot = r.reduce((a, b) => a + b.n, 0); return <tr key={t}><td>{ENQUIRY_TYPES[t] ?? t}</td><td>{tot}</td><td>{r.filter((x) => x.status === "won").reduce((a, b) => a + b.n, 0)}</td><td>{r.filter((x) => ["new", "contacted", "quoted"].includes(x.status)).reduce((a, b) => a + b.n, 0)}</td></tr>; })}</tbody></table>}
          </section>
        </div>
      </div>
    </div>
  );
}
