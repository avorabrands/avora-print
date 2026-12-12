import Link from "next/link";
import Image from "next/image";
import { asc, eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { banners, faqs } from "@/lib/db/schema";
import { listProducts, getSolutions, approvedReviews } from "@/lib/catalog";
import { getWishlistIds } from "@/lib/user-data";
import { ProductCard } from "@/components/ProductCard";
import { BoxIcon, ChatIcon, PaletteIcon, ShieldIcon, TruckIcon, LayersIcon, SparkIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const CATS = [
  { title: "Business Cards", href: "/categories/business-cards", img: "img-business-cards", text: "Standard, premium, foil and specialty cards." },
  { title: "Letterheads & Stationery", href: "/categories/business-stationery", img: "img-letterhead", text: "Letterheads, envelopes, folders and more." },
  { title: "Brochures & Flyers", href: "/categories/marketing-promotions", img: "img-brochure", text: "Print that explains, promotes and sells." },
  { title: "Stickers & Labels", href: "/categories/product-labels", img: "pc-circle-labels", text: "Product labels, logo stickers and barcodes." },
  { title: "Packaging Boxes", href: "/categories/custom-packaging-boxes", img: "disc-packaging", text: "Product, mailer and rigid boxes." },
  { title: "T-Shirts & Apparel", href: "/categories/apparel-merchandise", img: "disc-apparel", text: "Tees, polos, hoodies, caps and totes." },
  { title: "Corporate Gifts", href: "/categories/corporate-gifts", img: "disc-corporate-gifts", text: "Welcome kits, drinkware and gift sets." },
  { title: "Photo Gifts", href: "/categories/photo-gifts", img: "disc-photo-gifts", text: "Frames, canvas, mugs and keepsakes." },
  { title: "Posters & Banners", href: "/categories/posters", img: "pc-posters", text: "Posters, flex banners and standees." },
  { title: "ID Cards & Lanyards", href: "/categories/id-cards", img: "pc-id-cards", text: "PVC ID cards, lanyards and holders." },
  { title: "Notebooks & Diaries", href: "/categories/notebooks", img: "pc-notepads", text: "Branded notebooks, diaries and notepads." },
  { title: "Signage & Displays", href: "/categories/signage-displays", img: "cat-signage", text: "Acrylic signs, name plates and boards." },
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

export default async function Home() {
  const [best, solutions, homeFaqs, reviews, saved, heroBanner] = await Promise.all([
    listProducts({ bestsellers: true, sort: "popularity", perPage: 8 }),
    getSolutions(),
    db.select().from(faqs).where(and(eq(faqs.isActive, true), eq(faqs.showOnHome, true))).orderBy(asc(faqs.sortOrder)),
    approvedReviews(6),
    getWishlistIds(),
    db.select().from(banners).where(and(eq(banners.placement, "hero"), eq(banners.isActive, true))).orderBy(asc(banners.sortOrder)).limit(1),
  ]);
  const hero = heroBanner[0];
  const needs = NEEDS_ORDER.map((s) => solutions.find((x) => x.slug === s)).filter(Boolean) as typeof solutions;

  return (
    <>
      {/* 1. Hero */}
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <span className="eyebrow">{hero?.eyebrow ?? "Avora Print · by Avora Brands"}</span>
            <h1 className="h1">{hero?.title ?? "Make Your Brand Tangible."}</h1>
            <p className="lead">{hero?.subtitle ?? "From business cards to custom packaging, discover premium printing solutions that bring your ideas to life."}</p>
            <div className="hero__ctas">
              <Link href={hero?.ctaHref ?? "/products"} className="btn btn--primary btn--lg">{hero?.ctaLabel ?? "Explore Products"}</Link>
              <Link href="/bulk-orders" className="btn btn--outline btn--lg">Get a Bulk Quote</Link>
            </div>
            <ul className="hero__points">
              <li>In-house design support</li>
              <li>Proof before print</li>
              <li>Secure Razorpay checkout</li>
            </ul>
          </div>
          <div className="hero__visual">
            <figure><Image src={hero?.image ?? "/images/img-hero.webp"} alt="Avora branded stationery, packaging and merchandise" fill priority sizes="(max-width: 900px) 60vw, 30vw" /><figcaption>Brand stationery & merch</figcaption></figure>
            <figure><Image src="/images/cat-packaging.webp" alt="Custom printed packaging boxes, bags and labels" fill priority sizes="(max-width: 900px) 40vw, 20vw" /><figcaption>Custom packaging</figcaption></figure>
            <figure><Image src="/images/disc-corporate-gifts.webp" alt="Branded corporate gift set" fill sizes="(max-width: 900px) 40vw, 20vw" /><figcaption>Corporate gifts</figcaption></figure>
          </div>
        </div>
      </section>

      {/* 2. Shop by category */}
      <section className="section" aria-labelledby="cats-h">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Shop by category</span>
              <h2 id="cats-h" className="h2 mt-8">Everything you print, in one place.</h2>
            </div>
            <Link href="/categories" className="arrow-link">All categories</Link>
          </div>
          <div className="grid grid--4">
            {CATS.map((c) => (
              <Link key={c.title} href={c.href} className="cat-card">
                <div className="cat-card__img"><Image src={`/images/${c.img}.webp`} alt={`${c.title} printing`} fill sizes="(max-width: 860px) 50vw, 25vw" /></div>
                <div className="cat-card__body">
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <span className="arrow-link">Explore Products</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Bestsellers */}
      <section className="section section--alt" aria-labelledby="best-h">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Bestsellers</span>
              <h2 id="best-h" className="h2 mt-8">Popular with growing brands.</h2>
            </div>
            <Link href="/products?sort=bestselling" className="arrow-link">View all bestsellers</Link>
          </div>
          <div className="grid grid--4">
            {best.items.map((p) => <ProductCard key={p.id} p={p} saved={saved.has(p.id)} />)}
          </div>
        </div>
      </section>

      {/* 4. Shop by business needs */}
      <section className="section" aria-labelledby="needs-h">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Shop by business needs</span>
              <h2 id="needs-h" className="h2 mt-8">Curated for the way you work.</h2>
              <p className="lead">Hand-picked collections and advice for your industry.</p>
            </div>
            <Link href="/business-solutions" className="arrow-link">All business solutions</Link>
          </div>
          <div className="grid grid--5">
            {needs.map((s) => (
              <Link key={s.slug} href={`/business-solutions/${s.slug}`} className="cat-card">
                <div className="cat-card__img" style={{ aspectRatio: "1/1" }}><Image src={s.image} alt="" fill sizes="(max-width: 860px) 50vw, 20vw" /></div>
                <div className="cat-card__body"><h3 style={{ fontSize: 15.5 }}>{NEEDS_LABEL[s.slug] ?? s.shortName}</h3><p className="xs">{s.summary}</p></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Business printing solutions */}
      <section className="section section--alt" aria-labelledby="biz-h">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow">For business</span>
              <h2 id="biz-h" className="h2 mt-8">Everything Your Business Needs, Under One Roof.</h2>
              <p className="lead mt-16">Stop juggling vendors. Stationery, packaging, marketing print, employee kits, merchandise and signage — designed and produced by one team that knows your brand.</p>
              <ul className="check-list">
                <li>One point of contact for every printed touchpoint</li>
                <li>Design help from Avora Brands&apos; in-house creative team</li>
                <li>Quotations for bulk, recurring and multi-location orders</li>
                <li>GST invoices for business purchases</li>
              </ul>
              <div className="row mt-24">
                <Link href="/bulk-orders" className="btn btn--primary">Get a Business Quote</Link>
                <Link href="/business-solutions" className="btn btn--outline">Explore solutions</Link>
              </div>
            </div>
            <div className="tile-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              {[
                ["Business stationery", "/categories/business-stationery", "disc-business-stationery"],
                ["Packaging", "/categories/packaging-labels", "pop-packaging"],
                ["Marketing materials", "/categories/marketing-promotions", "cat-marketing"],
                ["Employee welcome kits", "/categories/welcome-kits", "disc-corporate-gifts"],
                ["Promotional merchandise", "/categories/apparel-merchandise", "promo-team-apparel"],
                ["Signage", "/categories/signage-displays", "pop-marketing-signs"],
              ].map(([t, h, i]) => (
                <Link key={t} href={h} className="tile"><Image src={`/images/${i}.webp`} alt="" fill sizes="(max-width: 900px) 50vw, 22vw" /><span className="tile__label">{t}<span aria-hidden>→</span></span></Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Packaging showcase */}
      <section className="section" aria-labelledby="pack-h">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Custom packaging</span>
              <h2 id="pack-h" className="h2 mt-8">Packaging that makes the unboxing part of the brand.</h2>
              <p className="lead">Boxes, bags, labels and inserts designed as one family — from first sample to repeat runs.</p>
            </div>
            <Link href="/categories/packaging-labels" className="arrow-link">Explore packaging</Link>
          </div>
          <div className="tile-grid">
            <Link href="/categories/rigid-boxes" className="tile tile--tall"><Image src="/images/about-cta.webp" alt="Navy rigid box with foil logo" fill sizes="(max-width: 860px) 50vw, 33vw" /><span className="tile__label">Rigid boxes<span aria-hidden>→</span></span></Link>
            <Link href="/categories/shipping-boxes" className="tile"><Image src="/images/cat-labels.webp" alt="Branded shipping boxes and labels" fill sizes="(max-width: 860px) 50vw, 33vw" /><span className="tile__label">Shipping boxes<span aria-hidden>→</span></span></Link>
            <Link href="/categories/paper-bags" className="tile"><Image src="/images/pc-kraft-bags.webp" alt="Kraft paper bags with logo" fill sizes="(max-width: 860px) 50vw, 33vw" /><span className="tile__label">Paper bags<span aria-hidden>→</span></span></Link>
            <Link href="/categories/product-labels" className="tile"><Image src="/images/pc-circle-labels.webp" alt="Round product labels on jars" fill sizes="(max-width: 860px) 50vw, 33vw" /><span className="tile__label">Product labels<span aria-hidden>→</span></span></Link>
            <Link href="/categories/thank-you-cards" className="tile"><Image src="/images/cat-packaging.webp" alt="Packaging set with thank-you cards and tags" fill sizes="(max-width: 860px) 50vw, 33vw" /><span className="tile__label">Thank-you cards<span aria-hidden>→</span></span></Link>
            <Link href="/categories/pouches" className="tile"><Image src="/images/labels-packaging.webp" alt="Printed pouches and cartons" fill sizes="(max-width: 860px) 50vw, 33vw" /><span className="tile__label">Pouches<span aria-hidden>→</span></span></Link>
          </div>
        </div>
      </section>

      {/* 7. Corporate gifting */}
      <section className="section section--alt" aria-labelledby="gift-h">
        <div className="container split split--rev">
          <div>
            <span className="eyebrow">Corporate gifting</span>
            <h2 id="gift-h" className="h2 mt-8">Gifts people keep — with your brand on them.</h2>
            <p className="lead mt-16">Welcome kits, branded bottles, notebooks, T-shirts, festive hampers and custom packaging, curated and branded for employees, clients and events.</p>
            <ul className="check-list">
              <li>Curated kits to suit your budget per recipient</li>
              <li>Branded packaging and personalised notes</li>
              <li>Quotations for teams of every size</li>
            </ul>
            <div className="row mt-24">
              <Link href="/corporate-gifting" className="btn btn--primary">Explore Corporate Gifts</Link>
              <Link href="/bulk-orders?category=Corporate%20Gifts" className="btn btn--outline">Request a quote</Link>
            </div>
          </div>
          <div className="tile-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <Link href="/categories/gift-hampers" className="tile"><Image src="/images/hamper-employees.webp" alt="Festive employee gift hampers" fill sizes="(max-width: 900px) 50vw, 22vw" /><span className="tile__label">Gift hampers</span></Link>
            <Link href="/categories/welcome-kits" className="tile"><Image src="/images/disc-corporate-gifts.webp" alt="Employee welcome kit" fill sizes="(max-width: 900px) 50vw, 22vw" /><span className="tile__label">Welcome kits</span></Link>
            <Link href="/categories/water-bottles" className="tile"><Image src="/images/disc-drinkware.webp" alt="Branded bottles and mugs" fill sizes="(max-width: 900px) 50vw, 22vw" /><span className="tile__label">Bottles & mugs</span></Link>
            <Link href="/categories/corporate-notebooks" className="tile"><Image src="/images/cat-corporate-gifts.webp" alt="Branded notebooks and gifts" fill sizes="(max-width: 900px) 50vw, 22vw" /><span className="tile__label">Notebooks & sets</span></Link>
          </div>
        </div>
      </section>

      {/* 8. How it works */}
      <section className="section" aria-labelledby="how-h">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">How it works</span><h2 id="how-h" className="h2 mt-8">From idea to doorstep in four steps.</h2></div></div>
          <ol className="steps" style={{ listStyle: "none" }}>
            {[
              ["01", "Choose Your Product", "Browse categories or search, then pick the options that fit — size, material, finish and quantity."],
              ["02", "Customise Your Design", "Upload print-ready artwork, or ask our in-house designers to create or refine it for you."],
              ["03", "Approve Your Artwork", "Our team reviews every file. When a proof is needed, you approve it before anything is printed."],
              ["04", "We Print and Deliver", "Your order moves through production and quality checks, then ships with tracking."],
            ].map(([n, t, d]) => (
              <li key={n} className="step"><span className="step__num">{n}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {/* 9. Why choose */}
      <section className="section section--alt" aria-labelledby="why-h">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Why Avora Print</span><h2 id="why-h" className="h2 mt-8">A printing partner with a design studio behind it.</h2></div></div>
          <div className="grid grid--4">
            {[
              [<SparkIcon key="i" />, "Premium print quality", "Quality stocks, finishes and checks before dispatch."],
              [<LayersIcon key="i" />, "Customisation support", "Options tailored to each product, and custom specs on request."],
              [<PaletteIcon key="i" />, "Professional design assistance", "Avora Brands' creative team can design or fix your artwork."],
              [<BoxIcon key="i" />, "Flexible quantities", "Low minimums on many products, where available."],
              [<ShieldIcon key="i" />, "Bulk order solutions", "Quotations for bulk, recurring and corporate requirements."],
              [<ChatIcon key="i" />, "Reliable customer support", "Reach a real person by phone, WhatsApp or email in working hours."],
              [<TruckIcon key="i" />, "Delivery across India", "Shipping to serviceable pincodes, with tracking once dispatched."],
              [<ShieldIcon key="i" />, "Secure checkout", "Payments via Razorpay. We never store your card details."],
            ].map(([icon, t, d], i) => (
              <div key={i} className="feature"><div className="feature__icon">{icon}</div><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Reviews — only genuine, approved reviews from orders */}
      {reviews.length > 0 && (
        <section className="section" aria-labelledby="rev-h">
          <div className="container">
            <div className="section-head"><div><span className="eyebrow">Customer reviews</span><h2 id="rev-h" className="h2 mt-8">What our customers say.</h2></div></div>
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

      {/* 11. FAQs */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container split" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">FAQs</span>
            <h2 id="faq-h" className="h2 mt-8">Questions, answered.</h2>
            <p className="lead mt-16">Still unsure? Our printing experts are a message away.</p>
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
              <p>Tell us what you need — products, quantities and timelines — and we&apos;ll send a customised quotation.</p>
            </div>
            <div className="cta-band__actions">
              <Link href="/bulk-orders" className="btn btn--primary btn--lg">Get a Bulk Quote</Link>
              <Link href="/design-services" className="btn btn--outline btn--lg">Get design help</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
