import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCategory, descendantIds } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Listing, type SP } from "@/components/Listing";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getCategory(slug);
  if (!d) return { title: "Category not found" };
  return {
    title: d.category.seoTitle ?? d.category.name,
    description: d.category.seoDescription ?? d.category.description ?? undefined,
    alternates: { canonical: `/categories/${slug}` },
    openGraph: { images: d.category.image ? [d.category.image] : undefined },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const d = await getCategory(slug);
  if (!d) notFound();
  const { category, parent, children, siblings } = d;
  const ids = await descendantIds(category.id);
  const nav = parent ? siblings : children;
  const crumbs = [{ name: "All Categories", href: "/categories" }, ...(parent ? [{ name: parent.name, href: `/categories/${parent.slug}` }] : []), { name: category.name, href: `/categories/${category.slug}` }];

  return (
    <div className="container">
      <Breadcrumbs items={crumbs} />
      <section className="cat-banner">
        <div className="cat-banner__text">
          {parent && <span className="eyebrow">{parent.name}</span>}
          <h1 className="h2">{category.name}</h1>
          <p className="muted">{category.tagline || category.description}</p>
        </div>
        <div className="cat-banner__img">{(category.image || category.bannerImage) && <Image src={(parent ? category.image : category.bannerImage) ?? category.image!} alt={`${category.name} printed by Avora Print`} fill priority sizes="(max-width: 860px) 100vw, 50vw" />}</div>
      </section>
      {nav.length > 0 && (
        <nav className="subnav" aria-label={`${parent?.name ?? category.name} subcategories`}>
          {parent && <Link href={`/categories/${parent.slug}`} className="chip chip--plain">All {parent.name}</Link>}
          {nav.map((c) => (
            <Link key={c.id} href={`/categories/${c.slug}`} className="chip" aria-current={c.id === category.id ? "page" : undefined}>
              {c.image && <Image src={c.image} alt="" width={28} height={28} />}
              {c.name}
            </Link>
          ))}
        </nav>
      )}
      <Listing base={`/categories/${category.slug}`} sp={sp} categoryIds={ids} searchPlaceholder={`Search in ${category.name}`} />
      <section className="cta-band cta-band--end" aria-labelledby="quote-h">
        <div>
          <h2 id="quote-h" className="h3">Need a bulk order or a design?</h2>
        </div>
        <div className="cta-band__actions">
          <Link href={`/bulk-orders?category=${encodeURIComponent(parent?.name ?? category.name)}`} className="btn btn--primary">Request a quote</Link>
          <Link href="/design-services" className="btn btn--outline">Get design help</Link>
        </div>
      </section>
    </div>
  );
}
