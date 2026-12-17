import Link from "next/link";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, users } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { dateFmt, inr } from "@/lib/format";

export const metadata = { title: "Customers" };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireStaff("customers");
  const { q } = await searchParams;
  const rows = await db.select({ u: users, orders: sql<number>`count(${orders.id})::int`, spent: sql<string>`coalesce(sum(case when ${orders.paymentStatus}='paid' then ${orders.total} else 0 end),0)` })
    .from(users).leftJoin(orders, eq(orders.userId, users.id))
    .where(and(eq(users.role, "customer"), q ? or(ilike(users.name, `%${q}%`), ilike(users.email, `%${q}%`), ilike(users.phone, `%${q}%`), ilike(users.company, `%${q}%`)) : undefined))
    .groupBy(users.id).orderBy(desc(users.createdAt)).limit(300);
  return (
    <>
      <div className="admin__head"><h1>Customers</h1><a download className="btn btn--outline btn--sm" href="/api/admin/export?type=customers">Export CSV</a></div>
      <form className="row" style={{ gap: 8, marginBottom: 16 }}><input name="q" className="input" style={{ maxWidth: 300, height: 40 }} placeholder="Name, email, phone, company" defaultValue={q} /><button className="btn btn--dark btn--sm">Search</button></form>
      <p className="small muted" style={{ marginBottom: 8 }}>Registered accounts. Guest checkouts appear under Orders.</p>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Name</th><th>Contact</th><th>Company</th><th>Orders</th><th>Paid total</th><th>Joined</th></tr></thead>
        <tbody>{rows.length === 0 ? <tr><td colSpan={6} className="muted">No customers yet.</td></tr> : rows.map(({ u, orders: n, spent }) => (
          <tr key={u.id}><td><Link className="link" href={`/admin/customers/${u.id}`}>{u.name}</Link>{!u.isActive && <span className="tag tag--danger" style={{ marginLeft: 6 }}>disabled</span>}</td><td className="small">{u.email}<div className="xs muted">{u.phone}</div></td><td className="small">{u.company ?? "-"}</td><td>{n}</td><td>{inr(spent)}</td><td className="small">{dateFmt(u.createdAt)}</td></tr>
        ))}</tbody>
      </table></div>
    </>
  );
}
