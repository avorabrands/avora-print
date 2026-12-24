import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DesignForm } from "@/components/EnquiryForms";

export const metadata: Metadata = {
  title: "Custom Design Services for Print",
  description: "Get print-ready artwork designed by the Avora Brands creative team: business cards, packaging, labels, apparel and marketing material, with proof approval before printing.",
  alternates: { canonical: "/design-services" },
};

const STEPS = [
  ["Upload or brief", "Send your file or tell us your idea."],
  ["Artwork check", "We check size, resolution and colours."],
  ["Proof for approval", "See the proof on your order page. Approve it or ask for changes."],
  ["Print & dispatch", "We print after you approve."],
];

export default async function DesignServices({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams;
  return (
    <>
      <div className="container"><Breadcrumbs items={[{ name: "Design Services", href: "/design-services" }]} /></div>
      <section className="section section--tight">
        <div className="container split" style={{ alignItems: "start" }}>
          <div className="stack">
            <h1 className="h1" style={{ fontSize: "clamp(32px,4.4vw,52px)" }}>Don&apos;t have print-ready artwork? We&apos;ll design it.</h1>
            <p className="lead">Send us your logo and idea. We&apos;ll prepare the print file.</p>
            <ul className="check-list">
              <li>New designs for any product we print</li>
              <li>Your existing brand on new products</li>
              <li>Fixing files that aren&apos;t print-ready</li>
            </ul>
            <p className="small muted">Design work is quoted separately.</p>
            <div className="media" style={{ aspectRatio: "16/10", position: "relative", borderRadius: 16, overflow: "hidden" }}><Image src="/images/img-letterhead.webp" alt="Branded stationery designed by Avora" fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectFit: "cover" }} /></div>
          </div>
          <div className="card card--pad" style={{ padding: 28 }}>
            <h2 className="h3" style={{ marginBottom: 4 }}>Request custom design</h2>
            <p className="small muted" style={{ marginBottom: 20 }}>We&apos;ll confirm the design fee before starting.</p>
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
