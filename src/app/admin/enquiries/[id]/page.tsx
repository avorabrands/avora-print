import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { enquiries, enquiryNotes, files, users } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminBits";
import { addEnquiryNote, sendQuote, updateEnquiry } from "@/app/actions/admin/enquiries";
import { dateFmt, ENQUIRY_STATUSES, ENQUIRY_TYPES, inr } from "@/lib/format";
import { whatsappLink } from "@/lib/settings";

export const metadata = { title: "Enquiry" };

export default async function AdminEnquiry({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff("enquiries");
  const id = Number((await params).id);
  const [e] = await db.select().from(enquiries).where(eq(enquiries.id, id));
  if (!e) notFound();
  const [notes, staffList, fileRows] = await Promise.all([
    db.select({ n: enquiryNotes, author: users.name }).from(enquiryNotes).leftJoin(users, eq(users.id, enquiryNotes.authorId)).where(eq(enquiryNotes.enquiryId, id)).orderBy(desc(enquiryNotes.createdAt)),
    db.select({ id: users.id, name: users.name, role: users.role }).from(users).where(ne(users.role, "customer")).orderBy(asc(users.name)),
    e.fileIds.length ? db.select().from(files).where(inArray(files.id, e.fileIds)) : Promise.resolve([]),
  ]);
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><div><Link className="link small" href="/admin/enquiries">← Enquiries</Link><h1>{e.reference} <span className="tag tag--soft" style={{ verticalAlign: "middle" }}>{ENQUIRY_TYPES[e.type] ?? e.type}</span></h1></div>
        <div className="row" style={{ gap: 8 }}><a className="btn btn--wa btn--sm" href={whatsappLink(e.phone.length === 10 ? `91${e.phone}` : e.phone, `Hi ${e.name.split(" ")[0]}, this is Avora Print regarding your enquiry ${e.reference}.`)} target="_blank" rel="noopener noreferrer">WhatsApp customer</a><a className="btn btn--outline btn--sm" href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry ${e.reference}`)}`}>Email</a></div>
      </div>
      <div className="grid grid--2" style={{ alignItems: "start" }}>
        <section className="card card--pad stack small">
          <h2 className="h4">Request</h2>
          <div><span className="muted">From:</span> {e.name}{e.business ? ` · ${e.business}` : ""}<br />{e.email} · {e.phone}</div>
          {e.category && <div><span className="muted">Category:</span> {e.category}</div>}
          {e.productInterest && <div><span className="muted">Product:</span> {e.productInterest}</div>}
          {e.quantity && <div><span className="muted">Quantity:</span> {e.quantity}</div>}
          {e.deliveryLocation && <div><span className="muted">Delivery:</span> {e.deliveryLocation}</div>}
          {e.requiredBy && <div><span className="muted">Required by:</span> {e.requiredBy}</div>}
          {e.orderNumber && <div><span className="muted">Order:</span> {e.orderNumber}</div>}
          {Object.keys(e.details).length > 0 && <div><span className="muted">Selections:</span> {Object.entries(e.details).map(([k, v]) => `${k}: ${v}`).join(" · ")}</div>}
          {e.message && <div style={{ whiteSpace: "pre-wrap" }}><span className="muted">Message:</span><br />{e.message}</div>}
          {fileRows.length > 0 && <div><span className="muted">Files:</span><ul>{fileRows.map((f) => <li key={f.id}><a className="link" href={`/api/files/${f.id}`} target="_blank" rel="noopener">{f.originalName}</a></li>)}</ul></div>}
          <div className="muted">Received {dateFmt(e.createdAt, true)} · source: {e.source ?? "-"}</div>
        </section>
        <div className="stack">
          <section className="card card--pad">
            <h2 className="h4">Status &amp; owner</h2>
            <AdminForm action={updateEnquiry.bind(null, e.id)}>
              <div className="form-row">
                <div className="field"><label htmlFor="st">Status</label><select id="st" name="status" defaultValue={e.status}>{ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
                <div className="field"><label htmlFor="as">Assigned to</label><select id="as" name="assignedTo" defaultValue={e.assignedTo ?? ""}><option value="">Unassigned</option>{staffList.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}</select></div>
              </div>
            </AdminForm>
          </section>
          <section className="card card--pad">
            <h2 className="h4">Quotation</h2>
            {e.quoteAmount && <p className="small">Current: <strong>{inr(e.quoteAmount, { decimals: true })}</strong>{e.quoteValidUntil ? ` · valid until ${e.quoteValidUntil}` : ""}</p>}
            <AdminForm action={sendQuote.bind(null, e.id)} submit="Save quotation">
              <div className="form-row"><div className="field"><label htmlFor="qa">Amount (₹, incl. GST)</label><input id="qa" name="quoteAmount" type="number" step="0.01" className="input" defaultValue={e.quoteAmount ?? ""} /></div><div className="field"><label htmlFor="qv">Valid until</label><input id="qv" name="quoteValidUntil" type="date" className="input" defaultValue={e.quoteValidUntil ?? ""} /></div></div>
              <div className="field"><label htmlFor="qd">What&apos;s included</label><textarea id="qd" name="quoteDetails" className="textarea" defaultValue={e.quoteDetails ?? ""} placeholder="Specs, quantities, delivery, timeline, payment terms" /></div>
              <label className="checkbox small"><input type="checkbox" name="email" defaultChecked /> Email this quotation to the customer</label>
            </AdminForm>
          </section>
        </div>
      </div>
      <section className="card card--pad">
        <h2 className="h4">Notes &amp; follow-ups</h2>
        <AdminForm action={addEnquiryNote.bind(null, e.id)} submit="Add note" resetOnSuccess>
          <div className="form-row"><textarea name="note" className="textarea" style={{ minHeight: 70 }} aria-label="Note" /><div className="field"><label htmlFor="fu">Follow up on</label><input id="fu" name="followUpAt" type="date" className="input" /></div></div>
        </AdminForm>
        <ul className="stack small" style={{ listStyle: "none", marginTop: 16, gap: 10 }}>{notes.map(({ n, author }) => <li key={n.id}><strong>{author ?? "Staff"}</strong> <span className="muted">{dateFmt(n.createdAt, true)}{n.followUpAt ? ` · follow up ${n.followUpAt}` : ""}</span><br />{n.note}</li>)}</ul>
      </section>
    </div>
  );
}
