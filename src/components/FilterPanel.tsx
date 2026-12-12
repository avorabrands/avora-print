"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CloseIcon, FilterIcon } from "./icons";

type Q = { q: string; sort?: string; filters?: Record<string, string[]>; minPrice?: number; maxPrice?: number; availability?: string };
const LABELS: Record<string, string> = { material: "Material", size: "Size", printing: "Printing type", finish: "Finish", orientation: "Orientation" };

/** GET form: works without JavaScript; with JS it auto-applies on change. */
export function FilterPanel({ base, facets, query }: { base: string; facets: Record<string, { value: string; count: number }[]>; query: Q }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const apply = () => {
    if (!form.current) return;
    const fd = new FormData(form.current);
    const p = new URLSearchParams();
    for (const [k, v] of fd) if (String(v) !== "") p.append(k, String(v));
    router.push(`${base}${p.size ? `?${p}` : ""}`, { scroll: false });
  };
  return (
    <form ref={form} action={base} className="filters" id="filters" data-open="false" onChange={(e) => { if ((e.target as unknown as HTMLInputElement).type !== "number") apply(); }} onSubmit={(e) => { e.preventDefault(); apply(); close(); }}>
      <div className="filters__mobile-head">
        <strong>Filters</strong>
        <button type="button" className="icon-btn" aria-label="Close filters" onClick={close}><CloseIcon /></button>
      </div>
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {query.sort && <input type="hidden" name="sort" value={query.sort} />}
      <fieldset>
        <legend>Price per unit (₹)</legend>
        <div className="price-inputs">
          <label className="sr-only" htmlFor="f-min">Minimum price</label>
          <input id="f-min" type="number" name="min" min={0} placeholder="Min" defaultValue={query.minPrice} />
          <label className="sr-only" htmlFor="f-max">Maximum price</label>
          <input id="f-max" type="number" name="max" min={0} placeholder="Max" defaultValue={query.maxPrice} />
        </div>
        <button className="btn btn--outline btn--sm mt-8" type="submit">Apply price</button>
      </fieldset>
      <fieldset>
        <legend>Availability</legend>
        {[["", "All products"], ["price", "Instant price & checkout"], ["quote", "Quotation products"], ["in-stock", "Available now"]].map(([v, l]) => (
          <label key={v}><input type="radio" name="avail" value={v} defaultChecked={(query.availability ?? "") === v} /> {l}</label>
        ))}
      </fieldset>
      {Object.entries(facets).map(([k, vals]) => (
        <fieldset key={k}>
          <legend>{LABELS[k] ?? k}</legend>
          {vals.map((v) => (
            <label key={v.value}>
              <input type="checkbox" name={k} value={v.value} defaultChecked={query.filters?.[k]?.includes(v.value)} /> {v.value}
              <span className="count">{v.count}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <noscript><button className="btn btn--primary btn--block mt-16">Apply filters</button></noscript>
      <button type="submit" className="btn btn--primary btn--block mt-16 filter-toggle">Show results</button>
    </form>
  );
}

function close() {
  document.getElementById("filters")?.setAttribute("data-open", "false");
  document.body.style.overflow = "";
}

export function FilterToggle() {
  return (
    <button type="button" className="btn btn--outline btn--sm filter-toggle" onClick={() => { document.getElementById("filters")?.setAttribute("data-open", "true"); document.body.style.overflow = "hidden"; }}>
      <FilterIcon size={16} /> Filters
    </button>
  );
}

export function SortSelect({ base, sort }: { base: string; sort: string }) {
  const router = useRouter();
  const [v, setV] = useState(sort);
  return (
    <>
      <label htmlFor="sort" className="sr-only">Sort by</label>
      <select id="sort" className="select" value={v} onChange={(e) => {
        setV(e.target.value);
        const p = new URLSearchParams(window.location.search);
        p.set("sort", e.target.value); p.delete("page");
        router.push(`${base}?${p}`, { scroll: false });
      }}>
        <option value="popularity">Popularity</option>
        <option value="bestselling">Bestselling</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>
    </>
  );
}
