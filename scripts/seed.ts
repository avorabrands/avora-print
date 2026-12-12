/**
 * Seeds the catalogue, content and settings. Safe to re-run: existing rows are
 * updated by slug/key, so admin edits to other fields are only overwritten for
 * the seeded fields when SEED_OVERWRITE=true.
 *
 * Admin account: set ADMIN_EMAIL, ADMIN_PASSWORD (and optional ADMIN_NAME) in the
 * environment. If the account exists it is left unchanged.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { eq, sql } from "drizzle-orm";
import { createDb } from "../src/lib/db/create";
import * as s from "../src/lib/db/schema";
import { categoryTree, productSeeds } from "../src/data/catalog";
import { solutionSeeds, faqSeeds, pageSeeds, settingSeeds } from "../src/data/content";
import { hashPassword } from "../src/lib/password";

const overwrite = process.env.SEED_OVERWRITE === "true";

async function main() {
  const db = createDb();

  // 1. Gallery detail crops for product images
  const mains = [...new Set(productSeeds.map((p) => p.images[0]))];
  execFileSync("node", ["scripts/make-gallery.mjs", ...mains], { stdio: "inherit" });

  // 2. Categories
  const catIds = new Map<string, number>();
  let order = 0;
  for (const top of categoryTree) {
    const parentId = await upsertCategory(db, {
      slug: top.slug,
      name: top.name,
      parentId: null,
      tagline: top.tagline,
      description: top.description,
      seoTitle: `${top.name} Printing Online in India`,
      seoDescription: top.description.slice(0, 155),
      image: top.image,
      bannerImage: top.banner ?? top.image,
      sortOrder: order++,
      isFeatured: !!top.featured,
    });
    catIds.set(top.slug, parentId);
    let childOrder = 0;
    for (const c of top.children) {
      const id = await upsertCategory(db, {
        slug: c.slug,
        name: c.name,
        parentId,
        tagline: null,
        description: c.description,
        seoTitle: `${c.name} Printing Online`,
        seoDescription: c.description,
        image: c.image,
        bannerImage: top.banner ?? top.image,
        sortOrder: childOrder++,
        isFeatured: false,
      });
      catIds.set(c.slug, id);
    }
  }
  console.log(`categories: ${catIds.size}`);

  // 3. Products
  let n = 0;
  for (const p of productSeeds) {
    const categoryId = catIds.get(p.cat);
    if (!categoryId) throw new Error(`Unknown category ${p.cat} for ${p.slug}`);
    const main = p.images[0];
    const gallery: s.ImageRef[] = [
      { url: `/images/${main}.webp`, alt: `${p.name} — product mockup` },
      { url: `/images/detail/${main}-1.webp`, alt: `${p.name} — close-up detail` },
      { url: `/images/detail/${main}-2.webp`, alt: `${p.name} — finish detail` },
      ...p.images.slice(1).map((i) => ({ url: `/images/${i}.webp`, alt: `${p.name} — in use` })),
    ];
    const t = p.tpl;
    const values = {
      slug: p.slug,
      name: p.name,
      categoryId,
      shortDescription: p.short,
      description: p.desc,
      images: gallery,
      specs: t.specs,
      material: t.material ?? null,
      printingTechnology: t.printingTechnology ?? null,
      finishes: t.finishes ?? null,
      options: t.options,
      quantity: t.quantity,
      priceMode: t.priceMode,
      pricing: t.pricing,
      gstRate: String(t.gstRate ?? 18),
      filters: t.filters,
      tags: p.tags ?? [],
      requiresArtwork: p.requiresArtwork ?? true,
      isBestseller: !!p.bestseller,
      isFeatured: !!p.featured,
      popularity: p.pop ?? 10,
      sortOrder: n,
      seoTitle: `${p.name} | Custom Printing Online`,
      seoDescription: p.short,
    };
    const existing = await db.select({ id: s.products.id }).from(s.products).where(eq(s.products.slug, p.slug));
    let productId: number;
    if (existing[0]) {
      productId = existing[0].id;
      if (overwrite) await db.update(s.products).set({ ...values, updatedAt: new Date() }).where(eq(s.products.id, productId));
    } else {
      const [row] = await db.insert(s.products).values(values).returning({ id: s.products.id });
      productId = row.id;
    }
    for (const extra of p.also ?? []) {
      const cid = catIds.get(extra);
      if (cid) await db.insert(s.productCategories).values({ productId, categoryId: cid }).onConflictDoNothing();
    }
    n++;
  }
  console.log(`products: ${n}`);

  // 4. Solutions
  for (const [i, sol] of solutionSeeds.entries()) {
    const values = { slug: sol.slug, name: sol.name, shortName: sol.shortName, summary: sol.summary, image: sol.image, content: sol.content, productSlugs: sol.products, sortOrder: i };
    const ex = await db.select({ id: s.solutions.id }).from(s.solutions).where(eq(s.solutions.slug, sol.slug));
    if (!ex[0]) await db.insert(s.solutions).values(values);
    else if (overwrite) await db.update(s.solutions).set(values).where(eq(s.solutions.id, ex[0].id));
  }

  // 5. FAQs (only when table is empty, so admin edits are never duplicated)
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(s.faqs);
  if (count === 0) {
    await db.insert(s.faqs).values(faqSeeds.map((f, i) => ({ ...f, showOnHome: !!f.showOnHome, sortOrder: i })));
  }

  // 6. Pages
  for (const pg of pageSeeds) {
    await db.insert(s.pages).values(pg).onConflictDoNothing();
  }

  // 7. Settings
  for (const [key, value] of Object.entries(settingSeeds)) {
    await db.insert(s.settings).values({ key, value }).onConflictDoNothing();
  }

  // 8. Admin user
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const ex = await db.select({ id: s.users.id }).from(s.users).where(eq(s.users.email, email));
    if (!ex[0]) {
      await db.insert(s.users).values({ email, name: process.env.ADMIN_NAME ?? "Avora Admin", passwordHash: await hashPassword(password), role: "admin" });
      console.log(`admin user created: ${email}`);
    } else console.log("admin user already exists");
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set — no admin user created.");
  }

  if (!fs.existsSync("public/images/detail")) console.warn("detail images missing");
  console.log("Seed complete.");
  process.exit(0);
}

async function upsertCategory(db: ReturnType<typeof createDb>, v: Omit<typeof s.categories.$inferInsert, "id">): Promise<number> {
  const ex = await db.select({ id: s.categories.id }).from(s.categories).where(eq(s.categories.slug, v.slug));
  if (ex[0]) {
    if (overwrite) await db.update(s.categories).set(v).where(eq(s.categories.id, ex[0].id));
    return ex[0].id;
  }
  const [row] = await db.insert(s.categories).values(v).returning({ id: s.categories.id });
  return row.id;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
