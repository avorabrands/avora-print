import Link from "next/link";
import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { enquiries } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { dateFmt, ENQUIRY_STATUSES, ENQUIRY_TYPES } from "@/lib/format";

export const metadata = { title: "Enquiries" };

export default async function AdminEnquiries({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; type?: string }> }) {
  await requireStaff("enquiries");
  const sp = await searchParams;
  const w: SQL[] = [];
  if (sp.status) w.push(eq(enquiries.status, sp.status));
  if (sp.type) w.push(eq(enquiries.type, sp.type));
  if (sp.q) w.push(or(ilike(enquiries.reference, `%${sp.q}%`), ilike(enquiries.name, `%${sp.q}%`), ilike(enquiries.email, `%${sp.q}%`), ilike(enquiries.business, `%${sp.q}%`))!);
  const rows = await db.select().from(enquiries).where(w.length ? and(...w) : undefined).orderBy(desc(enquiries.createdAt)).limit(200);
  return (
    <>
      <div className="admin__head"><h1>Enquiries &amp; quotations</h1><a download className="btn btn--outline btn--sm" href="/api/admin/export?type=enquiries">Export CSV</a></div>
      <form className="row" style={{ gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <input name="q" className="input" style={{ maxWidth: 260, height: 40 }} placeholder="Reference, name, email, business" defaultValue={sp.q} />
        <select name="type" className="select" defaultValue={sp.type ?? ""}><option value="">All types</option>{Object.entries(ENQUIRY_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="status" className="select" defaultValue={sp.status ?? ""}><option value="">All statuses</option>{ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn btn--dark btn--sm">Filter</button>
      </form>
      <div className="table-wrap"><table className="table">
        <thead><tr><th>Reference</th><th>Type</th><th>From</th><th>Interest</th><th>Qty</th><th>Status</th><th>Received</th></tr></thead>
        <tbody>{rows.length === 0 ? <tr><td colSpan={7} className="muted">No enquiries.</td></tr> : rows.map((e) => (
          <tr key={e.id}><td><Link className="link" href={`/admin/enquiries/${e.id}`}>{e.reference}</Link></td><td className="small">{ENQUIRY_TYPES[e.type] ?? e.type}</td><td>{e.name}<div className="xs muted">{e.business ?? e.email}</div></td><td className="small">{e.productInterest ?? e.category ?? "-"}</td><td className="small">{e.quantity ?? "-"}</td><td><span className={`tag ${e.status === "new" ? "tag--warn" : e.status === "won" ? "tag--success" : "tag--soft"}`}>{e.status}</span></td><td className="small nowrap">{dateFmt(e.createdAt, true)}</td></tr>
        ))}</tbody>
      </table></div>
    </>
  );
}
