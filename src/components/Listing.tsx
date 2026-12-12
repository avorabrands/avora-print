import Link from "next/link";
import { listProducts, facetsFor, type ListingQuery } from "@/lib/catalog";
import { getWishlistIds } from "@/lib/user-data";
import { ProductCard } from "./ProductCard";
import { FilterPanel, FilterToggle, SortSelect } from "./FilterPanel";
import { SearchIcon } from "./icons";

export type SP = Record<string, string | string[] | undefined>;
const FILTER_KEYS = ["material", "size", "printing", "finish", "orientation"] as const;
const arr = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

export function parseListing(sp: SP): ListingQuery {
  const num = (v: unknown) => (v === undefined || v === "" || isNaN(Number(v)) ? undefined : Number(v));
  return {
    q: typeof sp.q === "string" ? sp.q.slice(0, 80) : undefined,
    sort: typeof sp.sort === "string" ? sp.sort : "popularity",
    filters: Object.fromEntries(FILTER_KEYS.map((k) => [k, arr(sp[k])])),
    minPrice: num(sp.min),
    maxPrice: num(sp.max),
    availability: typeof sp.avail === "string" ? sp.avail : undefined,
    page: num(sp.page) ?? 1,
  };
}

export async function Listing({ base, sp, categoryIds, searchPlaceholder, emptyHint }: { base: string; sp: SP; categoryIds?: number[]; searchPlaceholder?: string; emptyHint?: React.ReactNode }) {
  const query = parseListing(sp);
  const [res, facetSrc, saved] = await Promise.all([
    listProducts({ ...query, categoryIds }),
    listProducts({ categoryIds, q: query.q, perPage: 1000 }),
    getWishlistIds(),
  ]);
  const facets = facetsFor(facetSrc.all);
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) for (const x of arr(v)) if (k !== "page") params.append(k, x);
  const nextHref = `${base}?${new URLSearchParams([...params, ["page", String(res.page + 1)]]).toString()}`;
  const active = [
    ...FILTER_KEYS.flatMap((k) => (query.filters?.[k] ?? []).map((v) => ({ k, v }))),
    ...(query.minPrice != null ? [{ k: "min", v: String(query.minPrice) }] : []),
    ...(query.maxPrice != null ? [{ k: "max", v: String(query.maxPrice) }] : []),
    ...(query.availability ? [{ k: "avail", v: query.availability }] : []),
  ];
  const removeHref = (k: string, v: string) => {
    const p = new URLSearchParams();
    for (const [kk, vv] of params) if (!(kk === k && vv === v)) p.append(kk, vv);
    return `${base}${p.size ? `?${p}` : ""}`;
  };

  return (
    <div className="listing">
      <FilterPanel base={base} facets={facets} query={{ ...query, q: query.q ?? "" }} />
      <div>
        <div className="toolbar">
          <form action={base} className="toolbar__search" role="search">
            {Object.entries(sp).filter(([k]) => !["q", "page"].includes(k)).flatMap(([k, v]) => arr(v).map((x, i) => <input key={k + i} type="hidden" name={k} value={x} />))}
            <label htmlFor="in-cat-search" className="sr-only">Search in this list</label>
            <input id="in-cat-search" name="q" defaultValue={query.q} placeholder={searchPlaceholder ?? "Search within this category"} />
            <button className="search-btn" style={{ top: 3, right: 3 }} aria-label="Search"><SearchIcon size={16} /></button>
          </form>
          <div className="row">
            <span className="small muted" aria-live="polite">{res.total} product{res.total === 1 ? "" : "s"}</span>
            <SortSelect base={base} sort={query.sort ?? "popularity"} />
            <FilterToggle />
          </div>
        </div>
        {active.length > 0 && (
          <div className="active-filters">
            {active.map((a) => (
              <Link key={a.k + a.v} href={removeHref(a.k, a.v)} className="tag tag--soft" aria-label={`Remove filter ${a.v}`}>
                {a.k === "min" ? `Min ₹${a.v}` : a.k === "max" ? `Max ₹${a.v}` : a.k === "avail" ? { price: "Instant price", quote: "Quote only", "in-stock": "Available" }[a.v] ?? a.v : a.v} ✕
              </Link>
            ))}
            <Link href={`${base}${query.q ? `?q=${encodeURIComponent(query.q)}` : ""}`} className="link small">Clear all</Link>
          </div>
        )}
        {res.items.length === 0 ? (
          <div className="empty">
            <SearchIcon size={40} />
            <h2>No products match.</h2>
            <p>{emptyHint ?? "Try removing a filter or searching for something broader. Need something specific? Our team can source and print custom requirements."}</p>
            <div className="row" style={{ justifyContent: "center" }}>
              <Link href={base} className="btn btn--outline">Clear filters</Link>
              <Link href="/bulk-orders" className="btn btn--primary">Request custom quote</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid--3">{res.items.map((p, i) => <ProductCard key={p.id} p={p} saved={saved.has(p.id)} priority={i < 3} />)}</div>
            {res.hasMore && (
              <div className="center mt-32">
                <p className="small muted mb-16">Showing {res.items.length} of {res.total}</p>
                <Link href={nextHref} scroll={false} className="btn btn--outline">Load more products</Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
