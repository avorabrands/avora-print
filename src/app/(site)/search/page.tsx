import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Listing, type SP } from "@/components/Listing";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  return (
    <div className="container">
      <Breadcrumbs items={[{ name: "Search", href: "/search" }]} />
      <h1 className="h2">{q ? <>Results for “{q}”</> : "Search products"}</h1>
      <Listing
        base="/search"
        sp={sp}
        searchPlaceholder="Search products"
        emptyHint={<>We couldn&apos;t find “{q}”. Try a shorter word like “cards”, “box” or “t-shirt”, browse <Link className="link" href="/categories">all categories</Link>, or ask our team to print it for you.</>}
      />
    </div>
  );
}
