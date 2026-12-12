import "server-only";
import { cache } from "react";
import { and, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { products } from "./db/schema";
import { getCategoryTree, type CategoryNode } from "./catalog";

export type NavGroup = {
  label: string;
  href: string;
  category?: CategoryNode;
  featured: { slug: string; name: string; image: string }[];
};

export const NAV_MAP: { label: string; slug?: string; href?: string }[] = [
  { label: "All Products", href: "/products" },
  { label: "Business Essentials", slug: "business-stationery" },
  { label: "Marketing & Promotions", slug: "marketing-promotions" },
  { label: "Packaging", slug: "packaging-labels" },
  { label: "Corporate Gifts", slug: "corporate-gifts" },
  { label: "Apparel", slug: "apparel-merchandise" },
  { label: "Photo Gifts", slug: "photo-gifts" },
  { label: "Bulk Orders", href: "/bulk-orders" },
];

export const getNav = cache(async () => {
  const tree = await getCategoryTree();
  const prods = await db
    .select({ slug: products.slug, name: products.name, images: products.images, categoryId: products.categoryId, isFeatured: products.isFeatured, popularity: products.popularity })
    .from(products)
    .where(and(eq(products.status, "active")))
    .orderBy(desc(products.isFeatured), desc(products.popularity));
  const featuredFor = (node: CategoryNode) => {
    const ids = new Set([node.id, ...node.children.map((c) => c.id)]);
    return prods.filter((p) => ids.has(p.categoryId)).slice(0, 2).map((p) => ({ slug: p.slug, name: p.name, image: p.images[0]?.url ?? "" }));
  };
  const groups: NavGroup[] = NAV_MAP.map((n) => {
    if (n.slug) {
      const node = tree.find((t) => t.slug === n.slug);
      return { label: n.label, href: `/categories/${n.slug}`, category: node, featured: node ? featuredFor(node) : [] };
    }
    return { label: n.label, href: n.href!, featured: [] };
  });
  return { tree, groups };
});
