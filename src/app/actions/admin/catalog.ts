"use server";
import { validateQuantity } from "@/lib/pricing";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { categories, productCategories, products, reviews, type ProductOption } from "@/lib/db/schema";
import { b, logActivity, n, s, staff } from "@/lib/admin";
import { slugify } from "@/lib/format";
import type { FormState } from "@/components/FormBits";

const choiceSchema = z.object({ value: z.string().min(1), label: z.string().min(1), unitDelta: z.number().optional(), multiplier: z.number().positive().optional(), flat: z.number().min(0).optional(), hint: z.string().optional(), swatch: z.string().optional() });
const optionSchema = z.object({ key: z.string().regex(/^[a-z0-9_-]+$/i), label: z.string().min(1), type: z.enum(["select", "radio", "swatch"]), required: z.boolean().optional(), help: z.string().optional(), choices: z.array(choiceSchema).min(1) });
const list = (v: string) => v.split(",").map((x) => x.trim()).filter(Boolean);
const lines = (v: string) => v.split("\n").map((x) => x.trim()).filter(Boolean);

export async function saveProduct(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("products");
  const name = s(fd, "name");
  if (name.length < 2) return { error: "Enter a product name.", fieldErrors: { name: "Required." } };
  const slug = slugify(s(fd, "slug") || name);
  const [dupe] = await db.select({ id: products.id }).from(products).where(and(eq(products.slug, slug), id ? ne(products.id, id) : undefined));
  if (dupe) return { error: "Another product already uses this URL slug.", fieldErrors: { slug: "Already in use." } };
  const categoryId = Number(s(fd, "categoryId"));
  if (!categoryId) return { error: "Choose a category." };

  let options: ProductOption[] = [];
  try { options = z.array(optionSchema).parse(JSON.parse(s(fd, "options") || "[]")); } catch (e) { return { error: `Options JSON is invalid: ${e instanceof Error ? e.message.slice(0, 200) : ""}`, fieldErrors: { options: "Check the JSON format." } }; }

  const priceMode = s(fd, "priceMode") === "configured" ? "configured" : "quote";
  const tiers: { min: number; unitPrice: number }[] = [];
  for (const l of lines(s(fd, "tiers"))) {
    const m = l.match(/^(\d+)\s*[=:]\s*([\d.]+)$/);
    if (!m) return { error: `Price tier "${l}" should look like "100 = 2.50".`, fieldErrors: { tiers: "Format: quantity = unit price" } };
    tiers.push({ min: Number(m[1]), unitPrice: Number(m[2]) });
  }
  if (priceMode === "configured" && !tiers.length) return { error: "Add at least one price tier, or switch the product to quotation mode.", fieldErrors: { tiers: "Required for online pricing." } };
  const min = n(fd, "qtyMin") ?? 1;
  if (min < 1) return { error: "Minimum quantity must be at least 1." };
  const qtyBase = { min, max: n(fd, "qtyMax") ?? undefined, step: n(fd, "qtyStep") ?? undefined, unitLabel: s(fd, "unitLabel") || undefined };
  // Keep only quick-pick quantities that pass the product's own min/max/step rule.
  const quantity = { ...qtyBase, presets: list(s(fd, "qtyPresets")).map(Number).filter((x) => validateQuantity(qtyBase, x) === null) };
  const specs = lines(s(fd, "specs")).map((l) => { const i = l.indexOf(":"); return i > 0 ? { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() } : null; }).filter(Boolean) as { label: string; value: string }[];
  const images = lines(s(fd, "images")).map((l) => { const [url, ...alt] = l.split("|"); return { url: url.trim(), alt: alt.join("|").trim() || name }; }).filter((i) => i.url.startsWith("/") || i.url.startsWith("https://"));
  if (!images.length) return { error: "Add at least one product image.", fieldErrors: { images: "Required." } };
  const stockRaw = s(fd, "stock");
  const values = {
    name, slug, categoryId, shortDescription: s(fd, "shortDescription"), description: s(fd, "description"), images, specs, options,
    material: s(fd, "material") || null, printingTechnology: s(fd, "printingTechnology") || null, finishes: s(fd, "finishes") || null, productionTime: s(fd, "productionTime") || null,
    quantity, priceMode, pricing: tiers.length ? { tiers: tiers.sort((a, c) => a.min - c.min), setupFee: n(fd, "setupFee") ?? undefined } : null,
    gstRate: String(n(fd, "gstRate") ?? 18),
    filters: { material: list(s(fd, "fMaterial")), size: list(s(fd, "fSize")), printing: list(s(fd, "fPrinting")), finish: list(s(fd, "fFinish")), orientation: list(s(fd, "fOrientation")) },
    tags: list(s(fd, "tags")), requiresArtwork: b(fd, "requiresArtwork"), allowArtworkLater: b(fd, "allowArtworkLater"),
    stock: stockRaw === "" ? null : Math.max(0, Math.floor(Number(stockRaw))), status: ["active", "draft", "archived"].includes(s(fd, "status")) ? s(fd, "status") : "draft",
    isBestseller: b(fd, "isBestseller"), isFeatured: b(fd, "isFeatured"), popularity: n(fd, "popularity") ?? 0, sortOrder: n(fd, "sortOrder") ?? 0,
    seoTitle: s(fd, "seoTitle") || null, seoDescription: s(fd, "seoDescription") || null, updatedAt: new Date(),
  };
  let pid = id;
  if (id) await db.update(products).set(values).where(eq(products.id, id));
  else [{ id: pid }] = await db.insert(products).values(values).returning({ id: products.id });
  const also = fd.getAll("alsoIn").map(Number).filter((x) => x && x !== categoryId);
  await db.delete(productCategories).where(eq(productCategories.productId, pid!));
  if (also.length) await db.insert(productCategories).values(also.map((c) => ({ productId: pid!, categoryId: c })));
  await logActivity(u, id ? "updated product" : "created product", "product", pid!);
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/products/${pid}?created=1`);
  return { ok: true, message: "Product saved." };
}

export async function duplicateProduct(id: number) {
  const u = await staff("products");
  const [p] = await db.select().from(products).where(eq(products.id, id));
  if (!p) return;
  const rest: Partial<typeof p> = { ...p };
  delete rest.id; delete rest.createdAt; delete rest.updatedAt;
  const [np] = await db.insert(products).values({ ...(rest as Omit<typeof p, "id" | "createdAt" | "updatedAt">), slug: `${p.slug}-copy-${Date.now().toString(36)}`, name: `${p.name} (copy)`, status: "draft", salesCount: 0 }).returning({ id: products.id });
  await logActivity(u, "duplicated product", "product", np.id);
  redirect(`/admin/products/${np.id}`);
}

export async function bulkProductAction(fd: FormData) {
  const u = await staff("products");
  const ids = fd.getAll("ids").map(Number).filter(Boolean);
  const action = s(fd, "action");
  if (!ids.length) return;
  const set = action === "activate" ? { status: "active" } : action === "archive" ? { status: "archived" } : action === "bestseller" ? { isBestseller: true } : action === "unbestseller" ? { isBestseller: false } : null;
  if (!set) return;
  await db.update(products).set({ ...set, updatedAt: new Date() }).where(inArray(products.id, ids));
  await logActivity(u, `bulk ${action} (${ids.length})`, "product");
  revalidatePath("/", "layout");
}

export async function saveCategory(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  const u = await staff("products");
  const name = s(fd, "name");
  if (name.length < 2) return { error: "Enter a name." };
  const slug = slugify(s(fd, "slug") || name);
  const [dupe] = await db.select({ id: categories.id }).from(categories).where(and(eq(categories.slug, slug), id ? ne(categories.id, id) : undefined));
  if (dupe) return { error: "Slug already in use." };
  const parentId = n(fd, "parentId");
  if (id && parentId === id) return { error: "A category can't be its own parent." };
  const values = { name, slug, parentId, tagline: s(fd, "tagline") || null, description: s(fd, "description") || null, image: s(fd, "image") || null, bannerImage: s(fd, "bannerImage") || null, seoTitle: s(fd, "seoTitle") || null, seoDescription: s(fd, "seoDescription") || null, sortOrder: n(fd, "sortOrder") ?? 0, isFeatured: b(fd, "isFeatured"), showInNav: b(fd, "showInNav"), isActive: b(fd, "isActive") };
  if (id) await db.update(categories).set(values).where(eq(categories.id, id));
  else await db.insert(categories).values(values);
  await logActivity(u, id ? "updated category" : "created category", "category", id ?? slug);
  revalidatePath("/", "layout");
  return { ok: true, message: "Category saved." };
}

export async function moderateReview(id: number, status: "approved" | "rejected") {
  const u = await staff("content");
  await db.update(reviews).set({ status }).where(eq(reviews.id, id));
  await logActivity(u, `${status} review`, "review", id);
  revalidatePath("/admin/reviews");
  revalidatePath("/", "layout");
}
