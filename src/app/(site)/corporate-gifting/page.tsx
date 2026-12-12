import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategory, getCategoryTree, listProducts } from "@/lib/catalog";
import { getWishlistIds } from "@/lib/user-data";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductCard } from "@/components/ProductCard";
import { BulkForm } from "@/components/EnquiryForms";

export const metadata: Metadata = {
  title: "Corporate Gifting — Branded Gifts & Welcome Kits",
  description: "Branded corporate gifts, employee welcome kits, festive hampers and client gift sets — customised with your logo and delivered across India.",
  alternates: { canonical: "/corporate-gifting" },
};
export const dynamic = "force-dynamic";

export default async function CorporateGifting() {
  const cat = await getCategory("corporate-gifts");
  const [res, saved, tree] = await Promise.all([cat ? listProducts({ categoryIds: [cat.category.id, ...cat.children.map((c) => c.id)], sort: "popularity", perPage: 8 }) : null, getWishlistIds(), getCategoryTree()]);
  return (
    <>
      <div className="container"><Breadcrumbs items={[{ name: "Corporate Gifting", href: "/corporate-gifting" }]} /></div>
      <section className="cat-banner container" style={{ marginTop: 12 }}>
        <div className="cat-banner__text">
          <span className="eyebrow">Corporate gifting</span>
          <h1 className="h1" style={{ fontSize: "clamp(28px,3.8vw,44px)" }}>Gifts that carry your brand into people&apos;s everyday lives.</h1>
          <p className="lead">Employee onboarding kits, client appreciation gifts, festive hampers and event giveaways — curated, branded and packed by the Avora team.</p>
          <div className="row" style={{ gap: 10, flexWrap: "wrap", marginTop: 16 }}><a className="btn btn--primary" href="#quote">Plan a gifting order</a><Link className="btn btn--outline" href="/categories/corporate-gifts">Explore Corporate Gifts</Link></div>
        </div>
        <div className="cat-banner__img"><Image src="/images/disc-corporate-gifts.webp" alt="Branded corporate gift set" fill priority sizes="(max-width: 900px) 100vw, 45vw" /></div>
      </section>
      <section className="section">
        <div className="container grid grid--4">
          {[["Employee welcome kits", "Notebook, bottle, T-shirt, ID lanyard and more in a branded box."], ["Client & partner gifts", "Premium sets for meetings, milestones and thank-yous."], ["Festive hampers", "Curated hampers with branded packaging and personal notes."], ["Event giveaways", "Totes, drinkware and stationery for conferences and launches."]].map(([t, d]) => (
            <div key={t} className="feature"><h2 className="h4">{t}</h2><p className="small muted">{d}</p></div>
          ))}
        </div>
      </section>
      {res && res.items.length > 0 && (
        <section className="section section--alt"><div className="container">
          <div className="section-head row row--between"><h2 className="h2">Popular corporate gifts</h2><Link className="arrow-link" href="/categories/corporate-gifts">View all</Link></div>
          <div className="grid grid--4">{res.items.map((p) => <ProductCard key={p.id} p={p} saved={saved.has(p.id)} />)}</div>
        </div></section>
      )}
      <section className="section" id="quote">
        <div className="container split" style={{ alignItems: "start" }}>
          <div className="stack">
            <h2 className="h2">How we handle gifting orders</h2>
            <ul className="check-list">
              <li>We help shortlist products to fit your budget and audience</li>
              <li>Logo placement mock-ups shared for approval before production</li>
              <li>Custom packaging, inserts and personalised notes on request</li>
              <li>Delivery to one office or multiple addresses — just share the list</li>
            </ul>
            <div style={{ position: "relative", aspectRatio: "4/3", borderRadius: 16, overflow: "hidden" }}><Image src="/images/hamper-clients.webp" alt="Festive corporate hamper" fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectFit: "cover" }} /></div>
          </div>
          <div className="card card--pad" style={{ padding: 28 }}>
            <h2 className="h3">Plan your gifting order</h2>
            <p className="small muted" style={{ marginBottom: 16 }}>Share quantity, budget per gift and timeline.</p>
            <BulkForm kind="corporate" categories={tree.map((t) => t.name)} category="Corporate Gifts" />
          </div>
        </div>
      </section>
    </>
  );
}
