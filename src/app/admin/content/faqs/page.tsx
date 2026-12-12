import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { faqs, type Faq } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminBits";
import { saveFaq } from "@/app/actions/admin/settings";

export const metadata = { title: "FAQs" };

function F({ f }: { f?: Faq }) {
  return (
    <>
      <div className="field"><label>Question</label><input name="question" className="input" defaultValue={f?.question} /></div>
      <div className="field"><label>Answer</label><textarea name="answer" className="textarea" style={{ minHeight: 80 }} defaultValue={f?.answer} /></div>
      <div className="form-row form-row--3"><div className="field"><label>Topic</label><input name="topic" className="input" defaultValue={f?.topic ?? "General"} /></div><div className="field"><label>Sort</label><input name="sortOrder" type="number" className="input" defaultValue={f?.sortOrder ?? 0} /></div>
        <div className="stack small" style={{ gap: 4, paddingTop: 22 }}><label className="checkbox"><input type="checkbox" name="isActive" defaultChecked={f?.isActive ?? true} /> Active</label><label className="checkbox"><input type="checkbox" name="showOnHome" defaultChecked={f?.showOnHome} /> Show on homepage</label>{f && <label className="checkbox" style={{ color: "var(--danger)" }}><input type="checkbox" name="delete" /> Delete</label>}</div>
      </div>
    </>
  );
}

export default async function Faqs() {
  await requireStaff("content");
  const rows = await db.select().from(faqs).orderBy(asc(faqs.topic), asc(faqs.sortOrder));
  return (
    <div className="stack">
      <div className="admin__head"><div><Link className="link small" href="/admin/content">← Content</Link><h1>FAQs</h1></div></div>
      <details className="card card--pad"><summary style={{ cursor: "pointer", fontWeight: 700 }}>Add FAQ</summary><div style={{ marginTop: 12 }}><AdminForm action={saveFaq.bind(null, null)} resetOnSuccess><F /></AdminForm></div></details>
      {rows.map((f) => <details key={f.id} className="card card--pad"><summary style={{ cursor: "pointer" }}><span className="tag tag--muted">{f.topic}</span> {f.question}{f.showOnHome && <span className="tag tag--soft" style={{ marginLeft: 6 }}>home</span>}</summary><div style={{ marginTop: 12 }}><AdminForm action={saveFaq.bind(null, f.id)}><F f={f} /></AdminForm></div></details>)}
    </div>
  );
}
