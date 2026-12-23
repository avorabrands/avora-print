import Link from "next/link";
import Image from "next/image";
import type { ProductCard } from "@/lib/catalog";
import { inr } from "@/lib/format";

/** Compact product tile for the home page rows. Prices are the real configured starting prices. */
export function DealCard({ p }: { p: ProductCard }) {
  return (
    <Link href={`/products/${p.slug}`} className="deal">
      <span className="deal__img">
        {p.isBestseller && <span className="deal__tag">Bestseller</span>}
        {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="(max-width: 760px) 42vw, 220px" />}
      </span>
      <span className="deal__name">{p.name}</span>
      <strong className="deal__price">
        {p.from ? <>From {inr(p.from.unit, { decimals: p.from.unit < 10 || !Number.isInteger(p.from.unit) })}<small>/{p.quantity.unitLabel?.replace(/s$/, "") ?? "pc"}</small></> : "Get a quote"}
      </strong>
    </Link>
  );
}
