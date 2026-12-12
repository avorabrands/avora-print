import type { Metadata } from "next";
import Image from "next/image";
import { getCategoryTree } from "@/lib/catalog";
import { getSettings, whatsappLink } from "@/lib/settings";
import { BulkForm } from "@/components/EnquiryForms";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BoxIcon, ChatIcon, LayersIcon, PaletteIcon, TruckIcon, WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Bulk Printing Orders & Quotations",
  description: "Request a bulk printing quotation for business cards, packaging, apparel, corporate gifts and marketing material. Custom specs, artwork support and pan-India delivery.",
  alternates: { canonical: "/bulk-orders" },
};

export default async function BulkOrders({ searchParams }: { searchParams: Promise<{ product?: string; category?: string }> }) {
  const { product, category } = await searchParams;
  const [tree, { contact }] = await Promise.all([getCategoryTree(), getSettings()]);
  const cats = tree.map((c) => c.name);
  return (
    <>
      <div className="container"><Breadcrumbs items={[{ name: "Bulk Orders", href: "/bulk-orders" }]} /></div>
      <section className="section section--tight">
        <div className="container split" style={{ alignItems: "start" }}>
          <div className="stack">
            <span className="eyebrow">Bulk & business orders</span>
            <h1 className="h1" style={{ fontSize: "clamp(32px,4.4vw,52px)" }}>Big Ideas. Bigger Orders. Better Printing Solutions.</h1>
            <p className="lead">Planning a large print run, a company-wide merchandise order or packaging for a product launch? Tell us what you need and we&apos;ll come back with a quotation built around your quantities, specifications and timeline.</p>
            <ul className="check-list">
              <li>Custom sizes, materials and finishes beyond the standard options</li>
              <li>Volume pricing prepared for your exact quantity</li>
              <li>Artwork checks and design support from the Avora Brands team</li>
              <li>Split deliveries to multiple locations on request</li>
            </ul>
            <div className="media" style={{ aspectRatio: "16/10", position: "relative", borderRadius: 16, overflow: "hidden" }}><Image src="/images/img-packaging.webp" alt="Bulk custom packaging and printed material" fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectFit: "cover" }} /></div>
            <a className="btn btn--wa" href={whatsappLink(contact.whatsapp, `Hi Avora, I'd like a bulk quotation${product ? ` for ${product}` : ""}.`)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} /> Discuss on WhatsApp</a>
          </div>
          <div className="card card--pad" style={{ padding: 28 }}>
            <h2 className="h3" style={{ marginBottom: 4 }}>Request a quotation</h2>
            <p className="small muted" style={{ marginBottom: 20 }}>Takes about two minutes. Fields marked * are required.</p>
            <BulkForm categories={cats} product={product} category={category && cats.includes(category) ? category : undefined} />
          </div>
        </div>
      </section>
      <section className="section section--alt">
        <div className="container">
          <div className="section-head"><h2 className="h2">How bulk orders work</h2></div>
          <div className="grid grid--4">
            {[
              [ChatIcon, "Share your requirement", "Quantities, specs, deadlines and any reference files."],
              [LayersIcon, "Receive a quotation", "We confirm specs, pricing and timeline with you."],
              [PaletteIcon, "Approve the proof", "A digital proof (and physical sample where agreed) before production."],
              [TruckIcon, "Production & delivery", "Printed, checked, packed and dispatched to your locations."],
            ].map(([I, t, d], i) => {
              const Icon = I as typeof BoxIcon;
              return <div key={i} className="feature"><div className="feature__icon"><Icon /></div><h3 className="h4">{t as string}</h3><p className="small muted">{d as string}</p></div>;
            })}
          </div>
        </div>
      </section>
    </>
  );
}
