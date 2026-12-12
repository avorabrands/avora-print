import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, productCategories, products } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { ProductForm } from "@/components/admin/ProductForm";
import { duplicateProduct } from "@/app/actions/admin/catalog";

export const metadata = { title: "Edit product" };
export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireStaff("products");
  const id = Number((await params).id);
  const { created } = await searchParams;
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (!p) notFound();
  const [cats, also] = await Promise.all([
    db.select({ id: categories.id, name: categories.name, parentId: categories.parentId }).from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
    db.select({ c: productCategories.categoryId }).from(productCategories).where(eq(productCategories.productId, id)),
  ]);
  return (
    <>
      {created && <div className="alert alert--success" style={{ marginBottom: 16 }}>Product created.</div>}
      <div className="admin__head">
        <div><Link className="link small" href="/admin/products">← Products</Link><h1>{p.name}</h1></div>
        <div className="row" style={{ gap: 8 }}>
          <Link className="btn btn--outline btn--sm" href={`/products/${p.slug}`} target="_blank">View on site</Link>
          <form action={duplicateProduct.bind(null, p.id)}><button className="btn btn--ghost btn--sm">Duplicate</button></form>
        </div>
      </div>
      <ProductForm p={p} cats={cats} also={also.map((a) => a.c)} />
    </>
  );
}
