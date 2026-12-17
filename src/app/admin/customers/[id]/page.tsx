import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { addresses, enquiries, orders, users } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { toggleUserActive } from "@/app/actions/admin/settings";
import { dateFmt, inr, statusLabel, ENQUIRY_TYPES } from "@/lib/format";

export const metadata = { title: "Customer" };

export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireStaff("customers");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [u] = await db.select().from(users).where(eq(users.id, id));
  if (!u) notFound();
  const [ords, addrs, enqs] = await Promise.all([
    db.select().from(orders).where(or(eq(orders.userId, u.id), eq(orders.email, u.email))).orderBy(desc(orders.createdAt)),
    db.select().from(addresses).where(eq(addresses.userId, u.id)),
    db.select().from(enquiries).where(or(eq(enquiries.userId, u.id), eq(enquiries.email, u.email))).orderBy(desc(enquiries.createdAt)),
  ]);
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><div><Link className="link small" href="/admin/customers">← Customers</Link><h1>{u.name}</h1></div>
        {me.role === "admin" && <form action={toggleUserActive.bind(null, u.id)}><button className="btn btn--outline btn--sm">{u.isActive ? "Disable account" : "Enable account"}</button></form>}
      </div>
      <div className="grid grid--3">
        <div className="card card--pad small"><strong>Contact</strong><br />{u.email}<br />{u.phone}<br />{u.company}{u.gstin && <> · GSTIN {u.gstin}</>}<br /><span className="muted">Joined {dateFmt(u.createdAt)} · last login {u.lastLoginAt ? dateFmt(u.lastLoginAt, true) : "-"}</span></div>
        <div className="card card--pad small"><strong>Addresses</strong>{addrs.length === 0 ? <p className="muted">None saved.</p> : addrs.map((a) => <p key={a.id}>{a.label}: {a.data.line1}, {a.data.city} {a.data.pincode}</p>)}</div>
        <div className="card card--pad small"><strong>Enquiries</strong>{enqs.length === 0 ? <p className="muted">None.</p> : enqs.map((e) => <p key={e.id}><Link className="link" href={`/admin/enquiries/${e.id}`}>{e.reference}</Link> · {ENQUIRY_TYPES[e.type]} · {e.status}</p>)}</div>
      </div>
      <div className="table-wrap"><table className="table"><thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
        <tbody>{ords.length === 0 ? <tr><td colSpan={5} className="muted">No orders.</td></tr> : ords.map((o) => <tr key={o.id}><td><Link className="link" href={`/admin/orders/${o.id}`}>{o.orderNumber}</Link></td><td>{dateFmt(o.createdAt)}</td><td>{statusLabel(o.status)}</td><td>{o.paymentStatus}</td><td>{inr(o.total, { decimals: true })}</td></tr>)}</tbody></table></div>
    </div>
  );
}
