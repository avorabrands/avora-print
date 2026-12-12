import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DesignForm } from "@/components/EnquiryForms";

export const metadata: Metadata = {
  title: "Custom Design Services for Print",
  description: "Get print-ready artwork designed by the Avora Brands creative team — business cards, packaging, labels, apparel and marketing material, with proof approval before printing.",
  alternates: { canonical: "/design-services" },
};

const STEPS = [
  ["Upload or brief", "Upload your print-ready file on the product page, or choose “Ask Avora to design it” and share a brief."],
  ["Artwork check", "Our team checks size, bleed, resolution and colour mode. If something needs fixing, we tell you before printing."],
  ["Proof for approval", "You receive a digital proof in your order page and by email. Approve it, or request changes with comments."],
  ["Print & dispatch", "Production starts only after you approve the final proof."],
];

export default async function DesignServices({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams;
  return (
    <>
      <div className="container"><Breadcrumbs items={[{ name: "Design Services", href: "/design-services" }]} /></div>
      <section className="section section--tight">
        <div className="container split" style={{ alignItems: "start" }}>
          <div className="stack">
            <span className="eyebrow">Design support</span>
            <h1 className="h1" style={{ fontSize: "clamp(32px,4.4vw,52px)" }}>Don&apos;t have print-ready artwork? We&apos;ll design it.</h1>
            <p className="lead">Avora Print is backed by Avora Brands&apos; in-house creative team. Send us your logo and an idea — we&apos;ll prepare artwork that&apos;s sized, bled and colour-set correctly for the product you&apos;re ordering.</p>
            <ul className="check-list">
              <li>New designs for cards, stationery, packaging, labels, apparel and signage</li>
              <li>Adapting your existing brand to new products</li>
              <li>Fixing files: resolution, bleed, safe margins and CMYK conversion</li>
            </ul>
            <p className="small muted">Design work is quoted separately based on scope. We don&apos;t offer an online design editor — every design is prepared by a person on our team and shared with you as a proof.</p>
            <div className="media" style={{ aspectRatio: "16/10", position: "relative", borderRadius: 16, overflow: "hidden" }}><Image src="/images/img-letterhead.webp" alt="Branded stationery designed by Avora" fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectFit: "cover" }} /></div>
          </div>
          <div className="card card--pad" style={{ padding: 28 }}>
            <h2 className="h3" style={{ marginBottom: 4 }}>Request custom design</h2>
            <p className="small muted" style={{ marginBottom: 20 }}>We&apos;ll confirm the brief, timeline and design fee before starting.</p>
            <DesignForm product={product} />
          </div>
        </div>
      </section>
      <section className="section section--alt" id="approval">
        <div className="container">
          <div className="section-head"><h2 className="h2">How artwork approval works</h2><p className="muted">Nothing is printed until you approve it.</p></div>
          <div className="steps">
            {STEPS.map(([t, d], i) => <div key={t} className="step"><span className="step__num">{String(i + 1).padStart(2, "0")}</span><h3 className="h4">{t}</h3><p className="small muted">{d}</p></div>)}
          </div>
          <p style={{ marginTop: 24 }}><Link className="arrow-link" href="/products/standard-business-cards#artwork-guide">Read our artwork file guidelines</Link></p>
        </div>
      </section>
    </>
  );
}
