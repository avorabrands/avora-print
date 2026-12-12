import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getSolutions } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Printing Solutions by Business Type",
  description: "Printing and branding solutions for startups, restaurants, e-commerce brands, offices, schools, events, retail, hospitality and salons.",
  alternates: { canonical: "/business-solutions" },
};
export const dynamic = "force-dynamic";

export default async function Solutions() {
  const list = await getSolutions();
  return (
    <div className="container">
      <Breadcrumbs items={[{ name: "Business Solutions", href: "/business-solutions" }]} />
      <div className="section-head" style={{ marginTop: 16 }}>
        <span className="eyebrow">Business solutions</span>
        <h1 className="h1" style={{ fontSize: "clamp(30px,4vw,46px)" }}>Everything Your Business Needs, Under One Roof.</h1>
        <p className="lead">Pick your industry to see the products businesses like yours order most — and how we help.</p>
      </div>
      <div className="grid grid--3" style={{ paddingBottom: 72 }}>
        {list.map((s) => (
          <Link key={s.slug} href={`/business-solutions/${s.slug}`} className="cat-card">
            <div className="cat-card__img"><Image src={s.image} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" /></div>
            <div className="cat-card__body"><h2 className="h4">{s.name}</h2><p className="small muted">{s.summary}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
