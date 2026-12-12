import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getCategoryTree } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "All Categories — Printing, Packaging & Merchandise",
  description: "Explore every Avora Print category: business stationery, marketing print, packaging and labels, apparel, corporate gifts, photo gifts, documents and signage.",
  alternates: { canonical: "/categories" },
};

export default async function Categories() {
  const tree = await getCategoryTree();
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <Breadcrumbs items={[{ name: "All Categories", href: "/categories" }]} />
      <h1 className="h2">All Categories</h1>
      <p className="lead mt-8">{tree.reduce((n, t) => n + t.children.length, 0)} product categories across {tree.length} collections.</p>
      {tree.map((t) => (
        <section key={t.id} className="mt-32" aria-labelledby={`c-${t.slug}`}>
          <div className="section-head" style={{ marginBottom: 20 }}>
            <div><h2 id={`c-${t.slug}`} className="h3">{t.name}</h2><p className="muted small">{t.tagline}</p></div>
            <Link href={`/categories/${t.slug}`} className="arrow-link">Shop all</Link>
          </div>
          <div className="grid grid--6">
            {t.children.map((c) => (
              <Link key={c.id} href={`/categories/${c.slug}`} className="cat-card">
                <div className="cat-card__img" style={{ aspectRatio: "1/1" }}>{c.image && <Image src={c.image} alt="" fill sizes="(max-width: 860px) 50vw, 16vw" />}</div>
                <div className="cat-card__body" style={{ padding: "12px 14px" }}><h3 style={{ fontSize: 14.5 }}>{c.name}</h3></div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
