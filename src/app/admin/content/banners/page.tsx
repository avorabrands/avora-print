import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { banners, type Banner } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminBits";
import { saveBanner } from "@/app/actions/admin/settings";

export const metadata = { title: "Banners" };

function F({ b }: { b?: Banner }) {
  return (
    <>
      <div className="form-row form-row--3"><div className="field"><label>Placement</label><select name="placement" defaultValue={b?.placement ?? "hero"}><option value="hero">Homepage hero</option><option value="promo">Promo</option></select></div><div className="field"><label>Eyebrow</label><input name="eyebrow" className="input" defaultValue={b?.eyebrow ?? ""} /></div><div className="field"><label>Sort</label><input name="sortOrder" type="number" className="input" defaultValue={b?.sortOrder ?? 0} /></div></div>
      <div className="field"><label>Title</label><input name="title" className="input" defaultValue={b?.title} /></div>
      <div className="field"><label>Subtitle</label><input name="subtitle" className="input" defaultValue={b?.subtitle ?? ""} /></div>
      <div className="field"><label>Image URL (e.g. /images/img-hero.webp or an uploaded /api/media/… URL)</label><input name="image" className="input" defaultValue={b?.image} /></div>
      <div className="form-row"><div className="field"><label>Button label</label><input name="ctaLabel" className="input" defaultValue={b?.ctaLabel ?? ""} /></div><div className="field"><label>Button link</label><input name="ctaHref" className="input" defaultValue={b?.ctaHref ?? ""} /></div></div>
      <div className="row small" style={{ gap: 16 }}><label className="checkbox"><input type="checkbox" name="isActive" defaultChecked={b?.isActive ?? true} /> Active</label>{b && <label className="checkbox" style={{ color: "var(--danger)" }}><input type="checkbox" name="delete" /> Delete</label>}</div>
    </>
  );
}

export default async function Banners() {
  await requireStaff("content");
  const rows = await db.select().from(banners).orderBy(asc(banners.placement), asc(banners.sortOrder));
  return (
    <div className="stack">
      <div className="admin__head"><div><Link className="link small" href="/admin/content">← Content</Link><h1>Banners</h1></div></div>
      <p className="small muted">The first active hero banner replaces the default homepage hero text and image. With none, the built-in &ldquo;Make Your Brand Tangible.&rdquo; hero is shown.</p>
      <details className="card card--pad" open={rows.length === 0}><summary style={{ cursor: "pointer", fontWeight: 700 }}>Add banner</summary><div style={{ marginTop: 12 }}><AdminForm action={saveBanner.bind(null, null)} resetOnSuccess><F /></AdminForm></div></details>
      {rows.map((b) => <details key={b.id} className="card card--pad"><summary style={{ cursor: "pointer" }}><span className="tag tag--muted">{b.placement}</span> {b.title} {!b.isActive && <span className="muted small">(inactive)</span>}</summary><div style={{ marginTop: 12 }}><AdminForm action={saveBanner.bind(null, b.id)}><F b={b} /></AdminForm></div></details>)}
    </div>
  );
}
