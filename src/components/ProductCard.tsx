import Link from "next/link";
import Image from "next/image";
import type { ProductCard as PC } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ p, saved, priority }: { p: PC; saved?: boolean; priority?: boolean }) {
  return (
    <article className="p-card">
      <div className="p-card__img">
        <div className="p-card__tags">
          {p.isBestseller && <span className="tag tag--accent">Bestseller</span>}
          {p.customizable && <span className="tag">Customisable</span>}
        </div>
        <WishlistButton productId={p.id} saved={saved} />
        {p.images[0] && <Image src={p.images[0].url} alt={p.images[0].alt || p.name} fill sizes="(max-width: 860px) 50vw, 25vw" priority={priority} />}
      </div>
      <div className="p-card__body">
        <span className="p-card__cat">{p.categoryName}</span>
        <h3 className="p-card__name"><Link href={`/products/${p.slug}`}>{p.name}</Link></h3>
        <p className="p-card__desc">{p.shortDescription}</p>
        <div className="p-card__foot">
          {p.from ? (
            <span className="price-from">From<strong>{inr(p.from.unit, { decimals: p.from.unit < 10 || !Number.isInteger(p.from.unit) })}<span className="xs muted price-from__unit"> /{p.quantity.unitLabel?.replace(/s$/, "") ?? "pc"}</span></strong></span>
          ) : (
            <span className="price-from">Pricing<strong style={{ fontSize: 15 }}>Get a quote</strong></span>
          )}
          {/* A real link: it sits above the card-wide link, so a plain label here swallowed the click. Hidden from keyboard/screen readers because the product name already links there. */}
          <Link href={`/products/${p.slug}`} className="btn btn--outline btn--sm p-card__cta" tabIndex={-1} aria-hidden="true">View Details</Link>
        </div>
      </div>
    </article>
  );
}
