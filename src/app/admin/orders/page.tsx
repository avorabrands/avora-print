import Link from "next/link";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { dateFmt, inr, ORDER_STATUSES, PAYMENT_LABELS, statusLabel } from "@/lib/format";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; payment?: string; page?: string }> }) {
  await requireStaff("orders");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: SQL[] = [];
  if (sp.status) where.push(eq(orders.status, sp.status));
  if (sp.payment) where.push(eq(orders.paymentStatus, sp.payment));
  if (sp.q) where.push(or(ilike(orders.orderNumber, `%${sp.q}%`), ilike(orders.email, `%${sp.q}%`), ilike(orders.customerName, `%${sp.q}%`), ilike(orders.phone, `%${sp.q}%`))!);
  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(orders).where(cond).orderBy(desc(orders.createdAt)).limit(30).offset((page - 1) * 30),
    db.select({ n: sql<number>`count(*)::int` }).from(orders).where(cond),
  ]);
  const qs = (p: number) => `?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.status ? { status: sp.status } : {}), ...(sp.payment ? { payment: sp.payment } : {}), page: String(p) })}`;
  return (
    <>
      <div className="admin__head"><h1>Orders <span className="muted" style={{ fontSize: 16 }}>({n})</span></h1><a download className="btn btn--outline btn--sm" href={`/api/admin/export?type=orders${sp.status ? `&status=${sp.status}` : ""}`}>Export CSV</a></div>
      <form className="toolbar row" style={{ gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <input name="q" className="input" style={{ maxWidth: 280, height: 40 }} placeholder="Order no, name, email, phone" defaultValue={sp.q} />
        <select name="status" className="select" defaultValue={sp.status ?? ""}><option value="">All statuses</option>{ORDER_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
        <select name="payment" className="select" defaultValue={sp.payment ?? ""}><option value="">All payments</option>{Object.entries(PAYMENT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn btn--dark btn--sm">Filter</button>
      </form>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
        <tbody>{rows.length === 0 ? <tr><td colSpan={6} className="muted">No orders found.</td></tr> : rows.map((o) => (
          <tr key={o.id}><td><Link className="link" href={`/admin/orders/${o.id}`}>{o.orderNumber}</Link></td><td>{o.customerName}<div className="xs muted">{o.email}</div></td><td className="nowrap">{dateFmt(o.createdAt, true)}</td><td>{statusLabel(o.status)}</td><td><span className={`tag ${o.paymentStatus === "paid" ? "tag--success" : "tag--warn"}`}>{PAYMENT_LABELS[o.paymentStatus] ?? o.paymentStatus}</span></td><td className="nowrap">{inr(o.total, { decimals: true })}</td></tr>
        ))}</tbody>
      </table></div>
      <div className="row" style={{ gap: 8, marginTop: 16 }}>{page > 1 && <Link className="btn btn--outline btn--sm" href={qs(page - 1)}>Previous</Link>}{page * 30 < n && <Link className="btn btn--outline btn--sm" href={qs(page + 1)}>Next</Link>}</div>
    </>
  );
}
