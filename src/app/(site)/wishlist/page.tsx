import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { wishlistCards } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { HeartIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Wishlist() {
  const u = await requireUser("/wishlist");
  const cards = await wishlistCards(u.id);
  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 72 }}>
      <h1 className="h2" style={{ marginBottom: 20 }}>Your wishlist</h1>
      {cards.length === 0 ? (
        <div className="empty"><HeartIcon size={44} /><h2>Nothing saved yet</h2><p>Tap the heart on any product to save it for later.</p><Link className="btn btn--primary" href="/products">Browse products</Link></div>
      ) : <div className="grid grid--4">{cards.map((c) => <ProductCard key={c.id} p={c} saved />)}</div>}
    </div>
  );
}
