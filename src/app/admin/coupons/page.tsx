import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { coupons, type Coupon } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminBits";
import { saveCoupon } from "@/app/actions/admin/settings";
import { dateFmt, inr } from "@/lib/format";

export const metadata = { title: "Coupons" };
const d = (x: Date | null) => (x ? new Date(x.getTime() + 5.5 * 3600e3).toISOString().slice(0, 16) : "");

function Fields({ c }: { c?: Coupon }) {
  return (
    <>
      <div className="form-row form-row--3">
        <div className="field"><label>Code</label><input name="code" className="input" defaultValue={c?.code} required /></div>
        <div className="field"><label>Type</label><select name="type" defaultValue={c?.type ?? "percent"}><option value="percent">% off</option><option value="fixed">₹ off</option></select></div>
        <div className="field"><label>Value</label><input name="value" type="number" step="0.01" className="input" defaultValue={c ? Number(c.value) : ""} required /></div>
      </div>
      <div className="field"><label>Description (shown to customers)</label><input name="description" className="input" defaultValue={c?.description ?? ""} /></div>
      <div className="form-row form-row--3">
        <div className="field"><label>Min order ₹</label><input name="minOrder" type="number" className="input" defaultValue={c ? Number(c.minOrder) : 0} /></div>
        <div className="field"><label>Max discount ₹</label><input name="maxDiscount" type="number" className="input" defaultValue={c?.maxDiscount ?? ""} /></div>
        <div className="field"><label>Total uses</label><input name="usageLimit" type="number" className="input" defaultValue={c?.usageLimit ?? ""} /></div>
      </div>
      <div className="form-row form-row--3">
        <div className="field"><label>Starts (IST)</label><input name="startsAt" type="datetime-local" className="input" defaultValue={d(c?.startsAt ?? null)} /></div>
        <div className="field"><label>Expires (IST)</label><input name="expiresAt" type="datetime-local" className="input" defaultValue={d(c?.expiresAt ?? null)} /></div>
        <div className="field"><label>Uses per customer</label><input name="perUserLimit" type="number" className="input" defaultValue={c?.perUserLimit ?? ""} /></div>
      </div>
      <div className="row small" style={{ gap: 16 }}><label className="checkbox"><input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} /> Active</label><label className="checkbox"><input type="checkbox" name="isPublic" defaultChecked={c?.isPublic} /> List on /offers page</label></div>
    </>
  );
}

export default async function Coupons() {
  await requireStaff("promotions");
  const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><h1>Coupons &amp; promotions</h1></div>
      <p className="small muted">Only coupons marked public appear on the Offers page. Announcement bar messages are managed in Website content — only mention offers that exist here.</p>
      <details className="card card--pad" open={rows.length === 0}><summary style={{ cursor: "pointer", fontWeight: 700 }}>Create coupon</summary><div style={{ marginTop: 16 }}><AdminForm action={saveCoupon.bind(null, null)} submit="Create coupon" resetOnSuccess><Fields /></AdminForm></div></details>
      {rows.map((c) => (
        <details key={c.id} className="card card--pad">
          <summary style={{ cursor: "pointer" }}><strong>{c.code}</strong> <span className="small muted">{c.type === "percent" ? `${Number(c.value)}%` : inr(c.value)} off · used {c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ""}{c.expiresAt ? ` · expires ${dateFmt(c.expiresAt)}` : ""}</span> <span className={`tag ${c.isActive ? "tag--success" : "tag--muted"}`}>{c.isActive ? "active" : "inactive"}</span>{c.isPublic && <span className="tag tag--soft" style={{ marginLeft: 4 }}>public</span>}</summary>
          <div style={{ marginTop: 16 }}><AdminForm action={saveCoupon.bind(null, c.id)}><Fields c={c} /></AdminForm></div>
        </details>
      ))}
    </div>
  );
}
