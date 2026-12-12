import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSolution, getSolutions, productsBySlugs } from "@/lib/catalog";
import { getCategoryTree } from "@/lib/catalog";
import { getWishlistIds } from "@/lib/user-data";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductCard } from "@/components/ProductCard";
import { BulkForm } from "@/components/EnquiryForms";
import { JsonLd } from "@/components/JsonLd";

type P = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = await getSolution((await params).slug);
  if (!s) return { title: "Not found" };
  return { title: `${s.name} — Printing Solutions`, description: s.summary, alternates: { canonical: `/business-solutions/${s.slug}` }, openGraph: { images: [s.image] } };
}

export default async function Solution({ params }: P) {
  const s = await getSolution((await params).slug);
  if (!s) notFound();
  const [cards, saved, tree, all] = await Promise.all([productsBySlugs(s.productSlugs), getWishlistIds(), getCategoryTree(), getSolutions()]);
  const c = s.content;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <div className="container"><Breadcrumbs items={[{ name: "Business Solutions", href: "/business-solutions" }, { name: s.name, href: `/business-solutions/${s.slug}` }]} /></div>
      <section className="cat-banner container" style={{ marginTop: 12 }}>
        <div className="cat-banner__text">
          <span className="eyebrow">{s.name}</span>
          <h1 className="h1" style={{ fontSize: "clamp(28px,3.8vw,44px)" }}>{c.heroTitle}</h1>
          <p className="lead">{c.heroText}</p>
          <div className="row" style={{ gap: 10, flexWrap: "wrap", marginTop: 16 }}><a className="btn btn--primary" href="#quote">Get a business quote</a><a className="btn btn--outline" href="#products">See products</a></div>
        </div>
        <div className="cat-banner__img"><Image src={s.image} alt={s.name} fill priority sizes="(max-width: 900px) 100vw, 45vw" /></div>
      </section>
      <section className="section">
        <div className="container"><p className="lead" style={{ maxWidth: 820 }}>{c.intro}</p>
          <div className="grid grid--3" style={{ marginTop: 32 }}>
            {c.useCases.map((u) => (
              <article key={u.title} className="card" style={{ overflow: "hidden" }}>
                {u.image && <div style={{ position: "relative", aspectRatio: "4/3" }}><Image src={u.image} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" style={{ objectFit: "cover" }} /></div>}
                <div className="card--pad"><h2 className="h4">{u.title}</h2><p className="small muted">{u.text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>
      {cards.length > 0 && (
        <section className="section section--alt" id="products">
          <div className="container"><div className="section-head"><h2 className="h2">Popular with {s.shortName.toLowerCase()}</h2></div>
            <div className="grid grid--4">{cards.map((p) => <ProductCard key={p.id} p={p} saved={saved.has(p.id)} />)}</div>
          </div>
        </section>
      )}
      <section className="section">
        <div className="container"><div className="section-head"><h2 className="h2">Why work with Avora Print</h2></div>
          <div className="grid grid--4">{c.benefits.map((b) => <div key={b.title} className="feature"><h3 className="h4">{b.title}</h3><p className="small muted">{b.text}</p></div>)}</div>
        </div>
      </section>
      <section className="section section--alt" id="quote">
        <div className="container split" style={{ alignItems: "start" }}>
          <div>
            <h2 className="h2">Questions businesses ask</h2>
            <div className="faq" style={{ marginTop: 16 }}>{c.faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><div>{f.a}</div></details>)}</div>
            <h3 className="h4" style={{ marginTop: 32 }}>Other industries</h3>
            <div className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 8 }}>{all.filter((x) => x.slug !== s.slug).map((x) => <Link key={x.slug} className="chip" href={`/business-solutions/${x.slug}`}>{x.shortName}</Link>)}</div>
          </div>
          <div className="card card--pad" style={{ padding: 28 }}>
            <h2 className="h3">Get a business quote</h2>
            <p className="small muted" style={{ marginBottom: 16 }}>Tell us what you need for your {s.shortName.toLowerCase()} business.</p>
            <BulkForm categories={tree.map((t) => t.name)} source={`solution:${s.slug}`} />
          </div>
        </div>
      </section>
    </>
  );
}
