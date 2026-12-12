import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getCategoryTree } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Listing, type SP } from "@/components/Listing";

export const metadata: Metadata = {
  title: "All Products — Custom Printing Services Online",
  description: "Browse business cards, stationery, marketing print, packaging, labels, apparel, corporate gifts, photo gifts and signage — customise and order online across India.",
  alternates: { canonical: "/products" },
};

export default async function AllProducts({ searchParams }: { searchParams: Promise<SP> }) {
  const [sp, tree] = await Promise.all([searchParams, getCategoryTree()]);
  return (
    <div className="container">
      <Breadcrumbs items={[{ name: "All Products", href: "/products" }]} />
      <h1 className="h2">All Products</h1>
      <p className="lead mt-8">Customise online with instant pricing, or request a quotation for made-to-order items.</p>
      <nav className="subnav" aria-label="Categories">
        {tree.map((t) => (
          <Link key={t.id} href={`/categories/${t.slug}`} className="chip">{t.image && <Image src={t.image} alt="" width={28} height={28} />}{t.name}</Link>
        ))}
      </nav>
      <Listing base="/products" sp={sp} searchPlaceholder="Search all products" />
    </div>
  );
}
