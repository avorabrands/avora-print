import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, gt, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { coupons } from "@/lib/db/schema";
import { inr, dateFmt } from "@/lib/format";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = { title: "Offers", description: "Current offers and coupon codes at Avora Print.", alternates: { canonical: "/offers" } };
export const dynamic = "force-dynamic";

export default async function Offers() {
  const now = new Date();
  const rows = await db.select().from(coupons).where(and(eq(coupons.isActive, true), eq(coupons.isPublic, true), or(isNull(coupons.expiresAt), gt(coupons.expiresAt, now))));
  const live = rows.filter((c) => (!c.startsAt || c.startsAt <= now) && (c.usageLimit === null || c.usedCount < c.usageLimit));
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <Breadcrumbs items={[{ name: "Offers", href: "/offers" }]} />
      <h1 className="h1" style={{ fontSize: "clamp(30px,4vw,46px)", margin: "16px 0 24px" }}>Offers</h1>
      {live.length === 0 ? (
        <div className="empty"><h2>No public offers right now</h2><p>We&apos;ll list active coupon codes here when they&apos;re available. For large orders, request a bulk quotation for volume pricing.</p><Link className="btn btn--primary" href="/bulk-orders">Get a bulk quote</Link></div>
      ) : (
        <div className="grid grid--3">{live.map((c) => (
          <div key={c.id} className="card card--pad stack" style={{ gap: 6 }}>
            <span className="tag tag--soft" style={{ alignSelf: "flex-start" }}>{c.type === "percent" ? `${Number(c.value)}% off` : `${inr(c.value)} off`}</span>
            <h2 className="h3" style={{ letterSpacing: "0.04em" }}>{c.code}</h2>
            {c.description && <p className="small">{c.description}</p>}
            <p className="xs muted">{c.minOrder && Number(c.minOrder) > 0 ? `Min. order ${inr(c.minOrder)}. ` : ""}{c.expiresAt ? `Valid till ${dateFmt(c.expiresAt)}.` : ""} Apply at cart.</p>
          </div>
        ))}</div>
      )}
    </div>
  );
}
