import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { cartItems, files } from "@/lib/db/schema";
import { getProduct, relatedProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth";
import { findCart } from "@/lib/cart";
import { getWishlistIds } from "@/lib/user-data";
import { startingPrice } from "@/lib/pricing";
import { inr, SITE_URL } from "@/lib/format";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Gallery } from "@/components/Gallery";
import { Configurator } from "@/components/Configurator";
import { ProductCard } from "@/components/ProductCard";
import { JsonLd } from "@/components/JsonLd";
import { CheckIcon, PaletteIcon, ShieldIcon, TruckIcon } from "@/components/icons";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ edit?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getProduct(slug);
  if (!d) return { title: "Product not found" };
  const p = d.product;
  return {
    title: p.seoTitle ?? p.name,
    description: p.seoDescription ?? p.shortDescription,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDescription, images: p.images.slice(0, 1).map((i) => i.url) },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { edit } = await searchParams;
  const d = await getProduct(slug);
  if (!d) notFound();
  const { product: p, category, parent, reviews } = d;
  const [settings, user, related, saved] = await Promise.all([getSettings(), getCurrentUser(), relatedProducts(p.id, p.categoryId), getWishlistIds()]);

  // Editing an existing cart line keeps its customisation and artwork.
  let editData: Parameters<typeof Configurator>[0]["edit"];
  if (edit) {
    const cart = await findCart(false);
    if (cart) {
      const [item] = await db.select().from(cartItems).where(and(eq(cartItems.id, Number(edit)), eq(cartItems.cartId, cart.id), eq(cartItems.productId, p.id)));
      if (item) {
        const fr = item.artworkFileIds.length ? await db.select({ id: files.id, name: files.originalName, size: files.size }).from(files).where(inArray(files.id, item.artworkFileIds)) : [];
        editData = { itemId: item.id, options: item.options, quantity: item.quantity, artwork: fr, artworkMode: item.artworkMode, notes: item.notes };
      }
    }
  }

  const from = p.priceMode === "configured" ? startingPrice(p.options, p.pricing, p.quantity) : null;
  const standard = settings.shipping.methods.find((m) => m.enabled && m.id === "standard") ?? settings.shipping.methods.find((m) => m.enabled && m.fee > 0) ?? null;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images.map((i) => `${SITE_URL}${i.url}`),
    sku: `AVP-${p.id}`,
    brand: { "@type": "Brand", name: "Avora Print" },
    category: category.name,
    ...(from && { offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: from.unit, offerCount: 1, availability: p.stock === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", url: `${SITE_URL}/products/${p.slug}` } }),
    ...(reviews.length && { aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: reviews.length } }),
  };

  const specRows = [
    ...p.specs,
    ...(p.material ? [{ label: "Material", value: p.material }] : []),
    ...(p.printingTechnology ? [{ label: "Printing technology", value: p.printingTechnology }] : []),
    ...(p.finishes ? [{ label: "Available finishes", value: p.finishes }] : []),
    ...(p.productionTime ? [{ label: "Estimated production time", value: p.productionTime }] : []),
    { label: "Minimum order", value: `${p.quantity.min} ${p.quantity.min === 1 ? (p.quantity.unitLabel ?? "pieces").replace(/s$/, "") : (p.quantity.unitLabel ?? "pieces")}` },
    { label: "GST", value: `${Number(p.gstRate)}%` },
  ].filter((row, i, all) => all.findIndex((r) => r.label === row.label) === i); // a spec like "Material" can come from both specs and its own field

  return (
    <div className="container">
      <JsonLd data={ld} />
      <Breadcrumbs items={[...(parent ? [{ name: parent.name, href: `/categories/${parent.slug}` }] : []), { name: category.name, href: `/categories/${category.slug}` }, { name: p.name, href: `/products/${p.slug}` }]} />
      <div className="pdp">
        <Gallery images={p.images} name={p.name} />
        <div>
          <div className="row">
            {p.isBestseller && <span className="tag tag--accent">Bestseller</span>}
            {p.options.length > 0 && <span className="tag tag--soft">Customisable</span>}
            {p.priceMode !== "configured" && <span className="tag tag--warn">Quotation product</span>}
          </div>
          <h1 className="pdp__title">{p.name}</h1>
          {reviews.length > 0 && <p className="small"><span className="stars">{"★".repeat(Math.round(avg))}</span> {avg.toFixed(1)} · {reviews.length} review{reviews.length > 1 ? "s" : ""}</p>}
          <p className="muted">{p.shortDescription}</p>
          <div className="pdp__price">
            {from ? (<><span className="muted small">Starting from</span><strong>{inr(from.unit, { decimals: from.unit < 10 })}</strong><span className="muted small">per {p.quantity.unitLabel?.replace(/s$/, "") ?? "piece"} + GST · min. order {from.qty}</span></>) : (<><strong style={{ fontSize: 22 }}>Price on quotation</strong><span className="muted small">Based on your size, material and quantity</span></>)}
          </div>
          {edit && editData && <p className="alert alert--info small">You&apos;re editing an item in your cart. Changes replace the existing item.</p>}
          <Configurator
            product={{ id: p.id, slug: p.slug, name: p.name, categoryName: category.name, options: p.options, quantity: p.quantity, pricing: p.pricing, priceMode: p.priceMode, gstRate: Number(p.gstRate), requiresArtwork: p.requiresArtwork, allowArtworkLater: p.allowArtworkLater, stock: p.stock }}
            shipping={standard ? { fee: standard.fee, freeAbove: standard.freeAbove } : null}
            uploads={settings.uploads}
            whatsapp={settings.contact.whatsapp}
            saved={saved.has(p.id)}
            edit={editData}
            user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
          />
          <ul className="check-list small" style={{ marginTop: 28 }}>
            <li><span><strong>Artwork checked by our team</strong> before printing — proof shared when changes are needed.</span></li>
            <li><span><strong>Secure payments</strong> via Razorpay: UPI, cards, net banking.</span></li>
            <li><span><strong>GST invoice</strong> available — add your GSTIN at checkout.</span></li>
          </ul>
        </div>
      </div>

      <div className="split" style={{ alignItems: "start", paddingBottom: 56, gap: 48 }}>
        <section aria-labelledby="desc-h">
          <h2 id="desc-h" className="h3">About this product</h2>
          <p className="prose mt-16">{p.description}</p>
          <h2 className="h3 mt-32">Specifications</h2>
          <table className="spec-table mt-16"><tbody>{specRows.map((s) => <tr key={s.label}><th scope="row">{s.label}</th><td>{s.value}</td></tr>)}</tbody></table>
          {p.options.length > 0 && (
            <>
              <h2 className="h3 mt-32">Customisation options</h2>
              <table className="spec-table mt-16"><tbody>{p.options.map((o) => <tr key={o.key}><th scope="row">{o.label}</th><td>{o.choices.map((c) => c.label).join(" · ")}</td></tr>)}</tbody></table>
            </>
          )}
        </section>
        <section aria-labelledby="artwork-guide" className="stack stack--lg">
          <div className="card card--pad" id="artwork-guide-box">
            <h2 id="artwork-guide" className="h4 row"><PaletteIcon size={20} /> Artwork requirements</h2>
            <ul className="check-list small">
              <li>Accepted files: {settings.uploads.allowed.map((a) => a.toUpperCase()).join(", ")} — max {settings.uploads.maxSizeMb} MB each.</li>
              <li>Print-ready PDF preferred, in CMYK, with 3 mm bleed on all sides.</li>
              <li>Images at 300 DPI at final size; keep text 3 mm inside the trim.</li>
              <li>Convert fonts to outlines, or embed them in your PDF.</li>
              <li>No artwork? Choose “Design it for me” and our designers will help.</li>
            </ul>
          </div>
          <div className="card card--pad">
            <h2 className="h4 row"><TruckIcon size={20} /> Delivery</h2>
            <p className="small muted mt-8">Made to order and shipped to serviceable pincodes across India. {p.productionTime ? `Estimated production: ${p.productionTime}.` : "Production begins after payment and artwork approval."} Delivery options and charges are shown at checkout{standard?.freeAbove ? `; standard delivery is free above ${inr(standard.freeAbove)}` : ""}.</p>
            <Link href="/shipping-policy" className="arrow-link mt-8">Shipping policy</Link>
          </div>
          <div className="card card--pad">
            <h2 className="h4 row"><ShieldIcon size={20} /> Replacements</h2>
            <p className="small muted mt-8">Damaged in transit or different from your approved proof? Tell us within 48 hours of delivery with photos and we&apos;ll make it right.</p>
            <Link href="/return-policy" className="arrow-link mt-8">Return & replacement policy</Link>
          </div>
        </section>
      </div>

      {reviews.length > 0 && (
        <section className="section--tight" aria-labelledby="rev-h">
          <h2 id="rev-h" className="h3 mb-24">Customer reviews</h2>
          <div className="grid grid--3">
            {reviews.map((r) => (
              <figure key={r.id} className="card card--pad">
                <div className="stars">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
                {r.title && <p className="h4 mt-8">{r.title}</p>}
                <blockquote className="muted mt-8">{r.body}</blockquote>
                <figcaption className="small mt-16"><strong>{r.authorName}</strong> <span className="tag tag--success"><CheckIcon size={12} /> Verified order</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section--tight" aria-labelledby="rel-h" style={{ paddingBottom: 88 }}>
          <div className="section-head"><h2 id="rel-h" className="h3">You may also need</h2><Link href={`/categories/${parent?.slug ?? category.slug}`} className="arrow-link">More in {parent?.name ?? category.name}</Link></div>
          <div className="grid grid--4">{related.map((r) => <ProductCard key={r.id} p={r} saved={saved.has(r.id)} />)}</div>
        </section>
      )}
    </div>
  );
}
