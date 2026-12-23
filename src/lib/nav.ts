import "server-only";
import { cache } from "react";
import { and, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { products } from "./db/schema";
import { getCategoryTree, type CategoryNode } from "./catalog";
import type { CategoryIconName } from "@/components/CategoryIcon";

export type NavGroup = {
  label: string;
  href: string;
  icon: CategoryIconName;
  category?: CategoryNode;
  /** Other paths that belong to this tab, so it stays highlighted on them. */
  match: string[];
  featured: { slug: string; name: string; image: string }[];
};

/** The icon row under the header, in order. `slug` is a category, `href` any other page. */
export const NAV_MAP: { label: string; icon: CategoryIconName; slug?: string; href?: string }[] = [
  { label: "For You", icon: "home", href: "/" },
  { label: "All Products", icon: "all", href: "/products" },
  { label: "Cards", icon: "cards", slug: "business-cards" },
  { label: "Stationery", icon: "stationery", slug: "business-stationery" },
  { label: "Marketing", icon: "marketing", slug: "marketing-promotions" },
  { label: "Packaging", icon: "packaging", slug: "packaging-labels" },
  { label: "Labels", icon: "labels", slug: "product-labels" },
  { label: "Apparel", icon: "apparel", slug: "apparel-merchandise" },
  { label: "Corporate Gifts", icon: "gifts", slug: "corporate-gifts" },
  { label: "Photo Gifts", icon: "photo", slug: "photo-gifts" },
  { label: "Documents", icon: "documents", slug: "documents-education" },
  { label: "Signage", icon: "signage", slug: "signage-displays" },
  { label: "Bulk Orders", icon: "bulk", href: "/bulk-orders" },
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
  const ownTab = new Set(NAV_MAP.map((n) => n.slug));
  const groups: NavGroup[] = NAV_MAP.map((n) => {
    if (n.slug) {
      const node = tree.find((t) => t.slug === n.slug);
      return { label: n.label, icon: n.icon, href: `/categories/${n.slug}`, category: node, match: node?.children.filter((c) => !ownTab.has(c.slug)).map((c) => `/categories/${c.slug}`) ?? [], featured: node ? featuredFor(node) : [] };
    }
    return { label: n.label, icon: n.icon, href: n.href!, match: [], featured: [] };
  });
  return { tree, groups };
});
