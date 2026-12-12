import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Markdown } from "@/components/Markdown";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "About Avora Print", description: "Avora Print is the printing and customisation arm of Avora Brands, a Bengaluru creative studio.", alternates: { canonical: "/about" } };
export const dynamic = "force-dynamic";

export default async function About() {
  const [[p], { contact }] = await Promise.all([db.select().from(pages).where(eq(pages.slug, "about")), getSettings()]);
  return (
    <>
      <div className="container"><Breadcrumbs items={[{ name: "About", href: "/about" }]} /></div>
      <section className="section section--tight">
        <div className="container split">
          <div className="stack">
            <span className="eyebrow">About us</span>
            <h1 className="h1" style={{ fontSize: "clamp(32px,4.4vw,52px)" }}>Everything Your Brand Needs, Printed with Precision.</h1>
            {p ? <Markdown source={p.body} /> : null}
            <p className="lead">We bring design and production together, so the brand you build on screen looks just as considered in people&apos;s hands — on a business card, a product box, a T-shirt or a welcome kit.</p>
            <div className="row" style={{ gap: 10, flexWrap: "wrap" }}><Link className="btn btn--primary" href="/products">Explore products</Link><a className="btn btn--outline" href="https://avorabrands.in" target="_blank" rel="noopener">Visit Avora Brands</a></div>
          </div>
          <div style={{ position: "relative", aspectRatio: "4/5", borderRadius: 20, overflow: "hidden" }}><Image src="/images/img-hero.webp" alt="Avora branded print collateral" fill priority sizes="(max-width: 900px) 100vw, 45vw" style={{ objectFit: "cover" }} /></div>
        </div>
      </section>
      <section className="section section--alt">
        <div className="container grid grid--3">
          <div className="feature"><h2 className="h4">Design-led</h2><p className="small muted">Our creative team can design, adapt or fix artwork so it prints the way it should.</p></div>
          <div className="feature"><h2 className="h4">Proof before print</h2><p className="small muted">Where artwork needs review or design, you approve a proof before production starts.</p></div>
          <div className="feature"><h2 className="h4">One partner</h2><p className="small muted">Stationery, marketing material, packaging, apparel and gifts — coordinated by one team.</p></div>
        </div>
      </section>
      <section className="section">
        <div className="container"><h2 className="h3">Where we are</h2><p className="muted" style={{ marginTop: 8 }}>{contact.address}{contact.secondaryAddress ? ` · ${contact.secondaryAddress}` : ""} · {contact.hours}</p></div>
      </section>
    </>
  );
}
