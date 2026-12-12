import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Markdown } from "@/components/Markdown";
import { dateFmt } from "@/lib/format";

const ALLOWED = ["shipping-policy", "return-policy", "privacy-policy", "terms"];
type P = { params: Promise<{ policy: string }> };
export const dynamic = "force-dynamic";

async function load(slug: string) {
  if (!ALLOWED.includes(slug)) return null;
  const [p] = await db.select().from(pages).where(eq(pages.slug, slug));
  return p ?? null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await load((await params).policy);
  if (!p) return { title: "Not found" };
  return { title: p.title, description: p.body.replace(/[#*\-\n]+/g, " ").slice(0, 155).trim(), alternates: { canonical: `/${p.slug}` } };
}

export default async function PolicyPage({ params }: P) {
  const p = await load((await params).policy);
  if (!p) notFound();
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <Breadcrumbs items={[{ name: p.title, href: `/${p.slug}` }]} />
      <article style={{ marginTop: 16 }}>
        <h1 className="h1" style={{ fontSize: "clamp(30px,4vw,44px)" }}>{p.title}</h1>
        <p className="small muted" style={{ margin: "8px 0 16px" }}>Updated {dateFmt(p.updatedAt)}</p>
        <Markdown source={p.body} />
      </article>
    </div>
  );
}
