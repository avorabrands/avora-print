import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "New product" };
export default async function NewProduct() {
  await requireStaff("products");
  const cats = await db.select({ id: categories.id, name: categories.name, parentId: categories.parentId }).from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
  return (<><div className="admin__head"><div><Link className="link small" href="/admin/products">← Products</Link><h1>New product</h1></div></div><ProductForm p={null} cats={cats} also={[]} /></>);
}
