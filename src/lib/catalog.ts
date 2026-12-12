import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "./db";
import { categories, products, productCategories, reviews, solutions, wishlist, type Category, type Product } from "./db/schema";
import { startingPrice } from "./pricing";

export type CategoryNode = Category & { children: Category[] };

export const getCategoryTree = cache(async (): Promise<CategoryNode[]> => {
  const all = await db.select().from(categories).where(eq(categories.isActive, true)).orderBy(asc(categories.sortOrder), asc(categories.name));
  const tops = all.filter((c) => c.parentId === null);
  return tops.map((t) => ({ ...t, children: all.filter((c) => c.parentId === t.id) }));
});

export const getCategory = cache(async (slug: string) => {
  const [c] = await db.select().from(categories).where(and(eq(categories.slug, slug), eq(categories.isActive, true)));
  if (!c) return null;
  const tree = await getCategoryTree();
  const parent = c.parentId ? tree.find((t) => t.id === c.parentId) ?? null : null;
  const node = tree.find((t) => t.id === c.id);
  return { category: c, parent, children: node?.children ?? [], siblings: parent?.children ?? [] };
});

export type ProductCard = Pick<Product, "id" | "slug" | "name" | "shortDescription" | "images" | "priceMode" | "isBestseller" | "options" | "quantity" | "pricing" | "createdAt" | "popularity" | "salesCount" | "stock" | "filters"> & {
  from: { unit: number; total: number; qty: number } | null;
  categoryName: string;
  categorySlug: string;
  customizable: boolean;
};

const cardCols = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  shortDescription: products.shortDescription,
  images: products.images,
  priceMode: products.priceMode,
  isBestseller: products.isBestseller,
  options: products.options,
  quantity: products.quantity,
  pricing: products.pricing,
  createdAt: products.createdAt,
  popularity: products.popularity,
  salesCount: products.salesCount,
  stock: products.stock,
  filters: products.filters,
  categoryName: categories.name,
  categorySlug: categories.slug,
};

function toCard(r: Omit<ProductCard, "from" | "customizable">): ProductCard {
  return {
    ...r,
    from: r.priceMode === "configured" ? startingPrice(r.options, r.pricing, r.quantity) : null,
    customizable: r.options.length > 0,
  };
}

export type ListingQuery = {
  categoryIds?: number[];
  q?: string;
  sort?: string;
  filters?: Record<string, string[]>;
  minPrice?: number;
  maxPrice?: number;
  availability?: string;
  page?: number;
  perPage?: number;
  bestsellers?: boolean;
  slugs?: string[];
};

/** Lists active products. Price filtering & sorting use the computed starting price. */
export async function listProducts(q: ListingQuery) {
  const where: SQL[] = [eq(products.status, "active")];
  if (q.categoryIds?.length) {
    const extra = db.select({ id: productCategories.productId }).from(productCategories).where(inArray(productCategories.categoryId, q.categoryIds));
    where.push(or(inArray(products.categoryId, q.categoryIds), inArray(products.id, extra))!);
  }
  if (q.slugs) where.push(inArray(products.slug, q.slugs.length ? q.slugs : ["__none__"]));
  if (q.bestsellers) where.push(eq(products.isBestseller, true));
  if (q.q) {
    const term = `%${q.q.replace(/[%_]/g, "")}%`;
    where.push(
      or(
        ilike(products.name, term),
        ilike(products.shortDescription, term),
        ilike(categories.name, term),
        sql`${products.tags}::text ilike ${term}`,
      )!,
    );
  }
  const rows = await db.select(cardCols).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).where(and(...where)).orderBy(asc(products.sortOrder));
  let cards = rows.map(toCard);

  // attribute filters (material, size, printing, finish, orientation)
  for (const [key, values] of Object.entries(q.filters ?? {})) {
    if (!values.length) continue;
    cards = cards.filter((c) => {
      const have = (c.filters as Record<string, string[] | undefined>)[key] ?? [];
      return values.some((v) => have.includes(v));
    });
  }
  if (q.availability === "price") cards = cards.filter((c) => c.from);
  if (q.availability === "quote") cards = cards.filter((c) => !c.from);
  if (q.availability === "in-stock") cards = cards.filter((c) => c.stock === null || c.stock > 0);
  if (q.minPrice != null) cards = cards.filter((c) => c.from && c.from.unit >= q.minPrice!);
  if (q.maxPrice != null) cards = cards.filter((c) => c.from && c.from.unit <= q.maxPrice!);

  switch (q.sort) {
    case "price-asc":
      cards.sort((a, b) => (a.from?.unit ?? Infinity) - (b.from?.unit ?? Infinity));
      break;
    case "price-desc":
      cards.sort((a, b) => (b.from?.unit ?? -1) - (a.from?.unit ?? -1));
      break;
    case "newest":
      cards.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt) || b.id - a.id);
      break;
    case "bestselling":
      cards.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || b.salesCount - a.salesCount || b.popularity - a.popularity);
      break;
    default:
      cards.sort((a, b) => b.popularity - a.popularity);
  }

  const total = cards.length;
  const perPage = q.perPage ?? 12;
  const page = Math.max(1, q.page ?? 1);
  return { items: cards.slice(0, page * perPage), total, page, perPage, hasMore: page * perPage < total, all: cards };
}

/** Builds filter facets from a set of product cards. */
export function facetsFor(cards: ProductCard[]) {
  const keys = ["material", "size", "printing", "finish", "orientation"] as const;
  const out: Record<string, { value: string; count: number }[]> = {};
  for (const k of keys) {
    const m = new Map<string, number>();
    for (const c of cards) for (const v of (c.filters as Record<string, string[] | undefined>)[k] ?? []) m.set(v, (m.get(v) ?? 0) + 1);
    const arr = [...m.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
    if (arr.length > 1) out[k] = arr.slice(0, 10);
  }
  return out;
}

export const getProduct = cache(async (slug: string) => {
  const [row] = await db
    .select({ p: products, c: categories })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.slug, slug), eq(products.status, "active")));
  if (!row) return null;
  const [parent] = row.c.parentId ? await db.select().from(categories).where(eq(categories.id, row.c.parentId)) : [null];
  const rv = await db.select().from(reviews).where(and(eq(reviews.productId, row.p.id), eq(reviews.status, "approved"))).orderBy(desc(reviews.createdAt)).limit(20);
  return { product: row.p, category: row.c, parent: parent ?? null, reviews: rv };
});

export async function relatedProducts(productId: number, categoryId: number, limit = 4) {
  const rows = await db
    .select(cardCols)
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.status, "active"), eq(products.categoryId, categoryId), sql`${products.id} <> ${productId}`))
    .orderBy(desc(products.popularity))
    .limit(limit);
  const cards = rows.map(toCard);
  if (cards.length < limit) {
    const [cat] = await db.select().from(categories).where(eq(categories.id, categoryId));
    if (cat?.parentId) {
      const sibs = await db.select({ id: categories.id }).from(categories).where(eq(categories.parentId, cat.parentId));
      const more = await db
        .select(cardCols)
        .from(products)
        .innerJoin(categories, eq(categories.id, products.categoryId))
        .where(and(eq(products.status, "active"), inArray(products.categoryId, sibs.map((s) => s.id)), sql`${products.id} <> ${productId}`))
        .orderBy(desc(products.popularity))
        .limit(limit * 2);
      for (const m of more.map(toCard)) if (cards.length < limit && !cards.some((c) => c.id === m.id)) cards.push(m);
    }
  }
  return cards;
}

export async function productsBySlugs(slugs: string[]) {
  if (!slugs.length) return [];
  const rows = await db.select(cardCols).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).where(and(eq(products.status, "active"), inArray(products.slug, slugs)));
  const cards = rows.map(toCard);
  return slugs.map((s) => cards.find((c) => c.slug === s)).filter(Boolean) as ProductCard[];
}

export async function descendantIds(categoryId: number) {
  const kids = await db.select({ id: categories.id }).from(categories).where(eq(categories.parentId, categoryId));
  return [categoryId, ...kids.map((k) => k.id)];
}

export const getSolutions = cache(async () => db.select().from(solutions).where(eq(solutions.isActive, true)).orderBy(asc(solutions.sortOrder)));

export async function getSolution(slug: string) {
  const [s] = await db.select().from(solutions).where(and(eq(solutions.slug, slug), eq(solutions.isActive, true)));
  return s ?? null;
}

export async function approvedReviews(limit = 6) {
  return db
    .select({ id: reviews.id, authorName: reviews.authorName, rating: reviews.rating, title: reviews.title, body: reviews.body, productName: products.name, productSlug: products.slug })
    .from(reviews)
    .innerJoin(products, eq(products.id, reviews.productId))
    .where(eq(reviews.status, "approved"))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
}

export async function wishlistCards(userId: string) {
  const rows = await db.select({ slug: products.slug }).from(wishlist).innerJoin(products, eq(products.id, wishlist.productId)).where(eq(wishlist.userId, userId)).orderBy(desc(wishlist.createdAt));
  return productsBySlugs(rows.map((r) => r.slug));
}
