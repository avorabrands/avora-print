import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, products, solutions } from "@/lib/db/schema";
import { SITE_URL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, prods, sols] = await Promise.all([
    db.select({ slug: categories.slug }).from(categories).where(eq(categories.isActive, true)),
    db.select({ slug: products.slug, updatedAt: products.updatedAt }).from(products).where(eq(products.status, "active")),
    db.select({ slug: solutions.slug }).from(solutions).where(eq(solutions.isActive, true)),
  ]);
  const stat = ["", "/products", "/categories", "/bulk-orders", "/design-services", "/business-solutions", "/corporate-gifting", "/about", "/contact", "/faq", "/offers", "/track-order", "/shipping-policy", "/return-policy", "/privacy-policy", "/terms"];
  return [
    ...stat.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...cats.map((c) => ({ url: `${SITE_URL}/categories/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...prods.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...sols.map((s) => ({ url: `${SITE_URL}/business-solutions/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
