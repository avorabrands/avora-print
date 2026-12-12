import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { saveCategory } from "@/app/actions/admin/catalog";
import { AdminForm } from "@/components/admin/AdminBits";
import type { Category } from "@/lib/db/schema";

export const metadata = { title: "Categories" };

function CatFields({ c, tops }: { c?: Category; tops: Category[] }) {
  return (
    <>
      <div className="form-row"><div className="field"><label>Name</label><input name="name" className="input" defaultValue={c?.name} required /></div><div className="field"><label>Slug</label><input name="slug" className="input" defaultValue={c?.slug} /></div></div>
      <div className="form-row">
        <div className="field"><label>Parent</label><select name="parentId" defaultValue={c?.parentId ?? ""}><option value="">— Top level —</option>{tops.filter((t) => t.id !== c?.id).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
        <div className="field"><label>Sort order</label><input name="sortOrder" type="number" className="input" defaultValue={c?.sortOrder ?? 0} /></div>
      </div>
      <div className="field"><label>Tagline</label><input name="tagline" className="input" defaultValue={c?.tagline ?? ""} /></div>
      <div className="field"><label>Description</label><textarea name="description" className="textarea" style={{ minHeight: 70 }} defaultValue={c?.description ?? ""} /></div>
      <div className="form-row"><div className="field"><label>Card image URL</label><input name="image" className="input" defaultValue={c?.image ?? ""} /></div><div className="field"><label>Banner image URL</label><input name="bannerImage" className="input" defaultValue={c?.bannerImage ?? ""} /></div></div>
      <div className="form-row"><div className="field"><label>SEO title</label><input name="seoTitle" className="input" defaultValue={c?.seoTitle ?? ""} /></div><div className="field"><label>SEO description</label><input name="seoDescription" className="input" defaultValue={c?.seoDescription ?? ""} /></div></div>
      <div className="row small" style={{ gap: 16, flexWrap: "wrap" }}>
        <label className="checkbox"><input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} /> Active</label>
        <label className="checkbox"><input type="checkbox" name="showInNav" defaultChecked={c?.showInNav ?? true} /> Show in menus</label>
        <label className="checkbox"><input type="checkbox" name="isFeatured" defaultChecked={c?.isFeatured} /> Featured</label>
      </div>
    </>
  );
}

export default async function AdminCategories() {
  await requireStaff("products");
  const all = await db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
  const counts = await db.select({ id: products.categoryId, n: sql<number>`count(*)::int` }).from(products).where(eq(products.status, "active")).groupBy(products.categoryId);
  const tops = all.filter((c) => !c.parentId);
  const cnt = (id: number) => counts.find((x) => x.id === id)?.n ?? 0;
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><h1>Categories</h1></div>
      <details className="card card--pad"><summary style={{ cursor: "pointer", fontWeight: 700 }}>Add category</summary><div style={{ marginTop: 16 }}><AdminForm action={saveCategory.bind(null, null)} submit="Create category" resetOnSuccess><CatFields tops={tops} /></AdminForm></div></details>
      {tops.map((t) => (
        <section key={t.id} className="card card--pad stack">
          <details><summary style={{ cursor: "pointer" }}><strong>{t.name}</strong> <span className="muted small">/{t.slug} · {cnt(t.id)} products{!t.isActive && " · inactive"}</span></summary><div style={{ marginTop: 16 }}><AdminForm action={saveCategory.bind(null, t.id)}><CatFields c={t} tops={tops} /></AdminForm></div></details>
          <ul style={{ listStyle: "none", paddingLeft: 16, display: "grid", gap: 6 }}>
            {all.filter((c) => c.parentId === t.id).map((c) => (
              <li key={c.id}><details><summary style={{ cursor: "pointer" }} className="small">{c.name} <span className="muted">/{c.slug} · {cnt(c.id)} products{!c.isActive && " · inactive"}</span></summary><div style={{ margin: "12px 0" }}><AdminForm action={saveCategory.bind(null, c.id)}><CatFields c={c} tops={tops} /></AdminForm></div></details></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
