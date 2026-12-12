import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { faqs } from "@/lib/db/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = { title: "Help Center & FAQs", description: "Answers about ordering, artwork, payment, delivery and replacements at Avora Print.", alternates: { canonical: "/faq" } };
export const dynamic = "force-dynamic";

export default async function Faq() {
  const rows = await db.select().from(faqs).where(eq(faqs.isActive, true)).orderBy(asc(faqs.sortOrder));
  const topics = Array.from(new Set(rows.map((r) => r.topic)));
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: rows.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} />
      <Breadcrumbs items={[{ name: "Help Center", href: "/faq" }]} />
      <div className="section-head" style={{ marginTop: 16 }}><h1 className="h1" style={{ fontSize: "clamp(30px,4vw,46px)" }}>Help Center</h1><p className="lead">Quick answers about ordering, artwork, payment and delivery.</p></div>
      <nav className="row" style={{ gap: 8, flexWrap: "wrap", marginBottom: 24 }} aria-label="FAQ topics">{topics.map((t) => <a key={t} className="chip" href={`#${t.toLowerCase()}`}>{t}</a>)}</nav>
      {topics.map((t) => (
        <section key={t} id={t.toLowerCase()} style={{ marginBottom: 32, scrollMarginTop: 140 }}>
          <h2 className="h3" style={{ marginBottom: 8 }}>{t}</h2>
          <div className="faq">{rows.filter((r) => r.topic === t).map((f) => <details key={f.id}><summary>{f.question}</summary><div>{f.answer}</div></details>)}</div>
        </section>
      ))}
      <div className="card card--pad row row--between" style={{ flexWrap: "wrap", gap: 12 }}>
        <div><h2 className="h4">Still need help?</h2><p className="small muted">Our team replies during working hours.</p></div>
        <div className="row" style={{ gap: 8 }}><Link className="btn btn--primary" href="/contact">Contact support</Link><Link className="btn btn--outline" href="/track-order">Track an order</Link></div>
      </div>
    </div>
  );
}
