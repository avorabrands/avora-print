import Link from "next/link";
import Image from "next/image";
import { asc, eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { banners, faqs } from "@/lib/db/schema";
import { listProducts, getCategoryTree, getSolutions, approvedReviews, type ProductCard } from "@/lib/catalog";
import { getWishlistIds } from "@/lib/user-data";
import { getCurrentUser } from "@/lib/auth";
import { inr } from "@/lib/format";
import { BannerSlider, type Slide } from "@/components/BannerSlider";
import { DealCard } from "@/components/DealCard";
import { Rail } from "@/components/Rail";

export const dynamic = "force-dynamic";

/** Built-in banners. The price line is worked out from the products in `priceOf` (or `category`), never typed in here; quote-only products show none. */
const SLIDES: { category: string; eyebrow: string; title: string; text: string; image: string; tint: string; href?: string; priceOf?: string; dark?: boolean }[] = [
  { category: "business-cards", eyebrow: "Business cards", title: "Cards people keep", text: "Matte, gloss, foil and clear", image: "pc-foil-card", tint: "#102d40", dark: true },
  { category: "packaging-labels", eyebrow: "Packaging", title: "Boxes with your logo", text: "Product, mailer and rigid boxes", image: "disc-packaging", tint: "#dce8f1", priceOf: "custom-packaging-boxes" },
  { category: "apparel-merchandise", eyebrow: "T-shirts & apparel", title: "Dress the whole team", text: "Tees, polos, caps and tote bags", image: "disc-apparel", tint: "#e6eefe", priceOf: "round-neck-t-shirts" },
  { category: "corporate-gifts", eyebrow: "Corporate gifts", title: "Welcome kits and gift sets", text: "Bottles, notebooks, pens and mugs", image: "disc-corporate-gifts", tint: "#102d40", dark: true, href: "/corporate-gifting", priceOf: "welcome-kits" },
  { category: "photo-gifts", eyebrow: "Photo gifts", title: "Put your photos on it", text: "Frames, canvas, mugs and magnets", image: "disc-photo-gifts", tint: "#dff2ec" },
];

/** Christmas banner, shown first until the end of 26 December 2026 (India time), then hidden by itself. */
const CHRISTMAS_ENDS = Date.parse("2026-12-27T00:00:00+05:30");
const christmasSlide = (): Slide[] =>
  Date.now() < CHRISTMAS_ENDS
    ? [{ eyebrow: "Christmas gifts", title: "Merry Christmas", text: "Photo mugs, frames and more", cta: "Shop gifts", image: "/images/christmas-gifts.webp", href: "/categories/photo-gifts", tint: "#8c1c2b", dark: true, theme: "christmas" }]
    : [];

/** Product rows, in order. Each lists the most popular products of one category. */
const ROWS: { category: string; title: string }[] = [
  { category: "business-stationery", title: "Cards and office stationery" },
  { category: "packaging-labels", title: "Packaging and labels" },
  { category: "apparel-merchandise", title: "T-shirts, caps and bags" },
  { category: "corporate-gifts", title: "Corporate gifts" },
  { category: "marketing-promotions", title: "Flyers, posters and banners" },
  { category: "photo-gifts", title: "Photo gifts" },
];

const NEEDS_ORDER = ["startup-branding", "restaurant-cafe-printing", "ecommerce-packaging", "corporate-office-printing", "education-campus-printing", "events-promotions", "retail-fashion-branding", "hospitality-printing", "salon-beauty-printing", "retail-store-printing"];
const NEEDS_LABEL: Record<string, string> = {
  "startup-branding": "Startup Branding",
  "restaurant-cafe-printing": "Cafe & Restaurant Essentials",
  "ecommerce-packaging": "E-commerce Businesses",
  "corporate-office-printing": "Corporate Offices",
  "education-campus-printing": "Educational Institutions",
  "events-promotions": "Events & Promotions",
  "retail-fashion-branding": "Boutique & Fashion",
  "hospitality-printing": "Hotels & Hospitality",
  "salon-beauty-printing": "Beauty, Salon & Spa",
  "retail-store-printing": "Retail Businesses",
};

function Row({ id, title, note, href, items, tinted }: { id: string; title: string; note?: string; href: string; items: ProductCard[]; tinted?: boolean }) {
  if (!items.length) return null;
  return (
    <section className={`shelf${tinted ? " shelf--tinted" : ""}`} aria-labelledby={id}>
      <div className="container">
        <div className="shelf__box">
          <div className="shelf__head">
            <div><h2 id={id}>{title}</h2>{note && <p>{note}</p>}</div>
            <Link href={href} className="arrow-link">View all</Link>
          </div>
          <Rail label={title}>{items.map((p) => <DealCard key={p.id} p={p} />)}</Rail>
        </div>
      </div>
    </section>
  );
}

export default async function Home() {
  const [products, tree, solutions, homeFaqs, reviews, saved, user, heroBanners] = await Promise.all([
    listProducts({ sort: "popularity" }),
    getCategoryTree(),
    getSolutions(),
    db.select().from(faqs).where(and(eq(faqs.isActive, true), eq(faqs.showOnHome, true))).orderBy(asc(faqs.sortOrder)),
    approvedReviews(6),
    getWishlistIds(),
    getCurrentUser(),
    db.select().from(banners).where(and(eq(banners.placement, "hero"), eq(banners.isActive, true))).orderBy(asc(banners.sortOrder)),
  ]);
  const needs = NEEDS_ORDER.map((s) => solutions.find((x) => x.slug === s)).filter(Boolean) as typeof solutions;

  /** Products of a category, including its sub-categories, most popular first. */
  const inCategory = (slug: string) => {
    const top = tree.find((t) => t.slug === slug);
    const slugs = new Set([slug, ...(top?.children.map((c) => c.slug) ?? [])]);
    return products.all.filter((p) => slugs.has(p.categorySlug));
  };
  const startingPrice = (slug: string) => {
    const cheapest = inCategory(slug).filter((p) => p.from).sort((a, b) => a.from!.unit - b.from!.unit)[0];
    if (!cheapest) return null;
    const { unit } = cheapest.from!;
    return `From ${inr(unit, { decimals: unit < 10 || !Number.isInteger(unit) })}/${cheapest.quantity.unitLabel?.replace(/s$/, "") ?? "pc"}`;
  };

  const slides: Slide[] = [
    ...christmasSlide(),
    ...heroBanners.map((b): Slide => ({ eyebrow: b.eyebrow, title: b.title, text: b.subtitle, image: b.image, href: b.ctaHref || "/products", tint: "#dce8f1", cta: b.ctaLabel, fit: "contain" })),
    ...SLIDES.map((s): Slide => ({ eyebrow: s.eyebrow, title: s.title, offer: startingPrice(s.priceOf ?? s.category), text: s.text, image: `/images/${s.image}.webp`, href: s.href ?? `/categories/${s.category}`, tint: s.tint, dark: s.dark })),
  ];

  const wished = products.all.filter((p) => saved.has(p.id));
  const best = products.all.filter((p) => p.isBestseller);
  // One or two saved items leave the row mostly empty, so bestsellers fill the rest of it.
  const fewSaved = wished.length > 0 && wished.length < 6;
  const firstName = user?.name.trim().split(/\s+/)[0];

  return (
    <div className="home">
      <h1 className="sr-only">Avora Print: business cards, packaging, T-shirts and corporate gifts, printed for your business</h1>
      <div className="container"><BannerSlider slides={slides} /></div>

      {wished.length > 0 && (
        <Row
          id="wish-h"
          title={firstName ? `${firstName}, still looking for these?` : "Still looking for these?"}
          note={fewSaved ? "From your wishlist, plus our bestsellers" : "Saved in your wishlist"}
          href="/wishlist"
          items={fewSaved ? [...wished, ...best.filter((p) => !saved.has(p.id))] : wished}
          tinted
        />
      )}
      {!fewSaved && <Row id="best-h" title="Bestsellers" href="/products?sort=bestselling" items={best} tinted={!wished.length} />}

      {ROWS.map((r) => <Row key={r.category} id={`row-${r.category}`} title={r.title} href={`/categories/${r.category}`} items={inCategory(r.category).slice(0, 12)} />)}

      {/* Shop by type of business */}
      <section className="shelf shelf--tinted" aria-labelledby="needs-h">
        <div className="container">
          <div className="shelf__box">
            <div className="shelf__head">
              <div><h2 id="needs-h">Printing by type of business</h2></div>
              <Link href="/business-solutions" className="arrow-link">View all</Link>
            </div>
            <Rail label="Printing by type of business">
              {needs.map((s) => (
                <Link key={s.slug} href={`/business-solutions/${s.slug}`} className="deal">
                  <span className="deal__img"><Image src={s.image} alt="" fill sizes="(max-width: 760px) 42vw, 220px" /></span>
                  <strong className="deal__price">{NEEDS_LABEL[s.slug] ?? s.shortName}</strong>
                </Link>
              ))}
            </Rail>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section" aria-labelledby="how-h">
        <div className="container">
          <div className="section-head"><div><h2 id="how-h" className="h2">How ordering works</h2></div></div>
          <ol className="steps" style={{ listStyle: "none" }}>
            {[
              ["01", "Choose Your Product", "Pick the size, material and quantity."],
              ["02", "Customise Your Design", "Upload your file, or ask us to design it."],
              ["03", "Approve Your Artwork", "We check your file before printing."],
              ["04", "We Print and Deliver", "Shipped to you with tracking."],
            ].map(([n, t, d]) => (
              <li key={n} className="step"><span className="step__num">{n}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {/* Reviews, only genuine, approved reviews from orders */}
      {reviews.length > 0 && (
        <section className="section" aria-labelledby="rev-h">
          <div className="container">
            <div className="section-head"><div><h2 id="rev-h" className="h2">Customer reviews</h2></div></div>
            <div className="grid grid--3">
              {reviews.map((r) => (
                <figure key={r.id} className="card card--pad">
                  <div className="stars" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
                  {r.title && <p className="h4 mt-8">{r.title}</p>}
                  <blockquote className="muted mt-8">{r.body}</blockquote>
                  <figcaption className="small mt-16"><strong>{r.authorName}</strong> · <Link className="link" href={`/products/${r.productSlug}`}>{r.productName}</Link></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQs */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container split" style={{ alignItems: "start" }}>
          <div>
            <h2 id="faq-h" className="h2">Common questions</h2>
            <div className="row mt-24"><Link href="/faq" className="btn btn--outline">All FAQs</Link><Link href="/contact" className="btn btn--ghost">Contact us</Link></div>
          </div>
          <div className="faq">
            {homeFaqs.map((f) => (
              <details key={f.id}><summary>{f.question}</summary><div>{f.answer}</div></details>
            ))}
          </div>
        </div>
      </section>

      <section className="section--tight">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2 className="h2">Have a bigger requirement?</h2>
              <p>Tell us what you need and we&apos;ll send a quote.</p>
            </div>
            <div className="cta-band__actions">
              <Link href="/bulk-orders" className="btn btn--primary btn--lg">Get a Bulk Quote</Link>
              <Link href="/design-services" className="btn btn--outline btn--lg">Get design help</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
