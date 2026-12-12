"use client";
import { useActionState, useState } from "react";
import Image from "next/image";
import { saveProduct } from "@/app/actions/admin/catalog";
import { FieldError, FormAlert, SubmitButton, type FormState } from "../FormBits";
import { Uploader, type Uploaded } from "../Uploader";
import type { Product } from "@/lib/db/schema";

type Cat = { id: number; name: string; parentId: number | null };

export function ProductForm({ p, cats, also }: { p: Product | null; cats: Cat[]; also: number[] }) {
  const [s, act] = useActionState(saveProduct.bind(null, p?.id ?? null), null as FormState);
  const [images, setImages] = useState((p?.images ?? []).map((i) => `${i.url} | ${i.alt}`).join("\n"));
  const [up, setUp] = useState<Uploaded[]>([]);
  const [mode, setMode] = useState(p?.priceMode ?? "configured");
  const tops = cats.filter((c) => !c.parentId);
  const catOptions = tops.flatMap((t) => [t, ...cats.filter((c) => c.parentId === t.id)]);
  const preview = images.split("\n").map((l) => l.split("|")[0].trim()).filter((u) => u.startsWith("/") || u.startsWith("https://"));
  return (
    <form action={act} className="stack stack--lg">
      <FormAlert state={s} />
      <div className="grid grid--2" style={{ alignItems: "start" }}>
        <section className="card card--pad form">
          <h2 className="h4">Basics</h2>
          <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" className="input" defaultValue={p?.name} required /><FieldError state={s} name="name" /></div>
          <div className="field"><label htmlFor="slug">URL slug</label><input id="slug" name="slug" className="input" defaultValue={p?.slug} placeholder="auto from name" /><FieldError state={s} name="slug" /></div>
          <div className="form-row">
            <div className="field"><label htmlFor="categoryId">Primary category</label><select id="categoryId" name="categoryId" defaultValue={p?.categoryId ?? ""} required><option value="" disabled>Choose</option>{catOptions.map((c) => <option key={c.id} value={c.id}>{c.parentId ? "— " : ""}{c.name}</option>)}</select></div>
            <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={p?.status ?? "draft"}><option value="active">Active (visible)</option><option value="draft">Draft (hidden)</option><option value="archived">Archived</option></select></div>
          </div>
          <details><summary className="small" style={{ cursor: "pointer", fontWeight: 600 }}>Also show in other categories</summary>
            <div className="grid grid--2 small" style={{ marginTop: 8, maxHeight: 220, overflow: "auto" }}>{catOptions.map((c) => <label key={c.id} className="checkbox"><input type="checkbox" name="alsoIn" value={c.id} defaultChecked={also.includes(c.id)} /> {c.name}</label>)}</div>
          </details>
          <div className="field"><label htmlFor="shortDescription">Short description</label><textarea id="shortDescription" name="shortDescription" className="textarea" style={{ minHeight: 70 }} defaultValue={p?.shortDescription} /></div>
          <div className="field"><label htmlFor="description">Full description</label><textarea id="description" name="description" className="textarea" defaultValue={p?.description} /></div>
          <div className="form-row">
            <label className="checkbox"><input type="checkbox" name="isBestseller" defaultChecked={p?.isBestseller} /> Bestseller</label>
            <label className="checkbox"><input type="checkbox" name="isFeatured" defaultChecked={p?.isFeatured} /> Featured in menus</label>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="popularity">Popularity score</label><input id="popularity" name="popularity" type="number" className="input" defaultValue={p?.popularity ?? 0} /></div>
            <div className="field"><label htmlFor="sortOrder">Sort order</label><input id="sortOrder" name="sortOrder" type="number" className="input" defaultValue={p?.sortOrder ?? 0} /></div>
          </div>
        </section>
        <section className="card card--pad form">
          <h2 className="h4">Images</h2>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>{preview.map((u) => <Image key={u} src={u} alt="" width={72} height={72} style={{ borderRadius: 8, objectFit: "cover", border: "1px solid var(--line)" }} />)}</div>
          <div className="field"><label htmlFor="images">One per line: <code>url | alt text</code>. First image is the main image.</label><textarea id="images" name="images" className="textarea" value={images} onChange={(e) => setImages(e.target.value)} /><FieldError state={s} name="images" /></div>
          <Uploader value={up} endpoint="/api/admin/upload" purpose="product-image" allowed={["jpg", "jpeg", "png", "webp"]} maxFiles={10} label="Upload product images (JPG, PNG, WebP)"
            onChange={(v) => { const added = v.filter((f) => !up.some((x) => x.id === f.id)); setUp(v); if (added.length) setImages((cur) => [cur, ...added.map((f) => `/api/media/${f.id} | ${p?.name ?? ""}`)].filter(Boolean).join("\n")); }} />
          <h2 className="h4" style={{ marginTop: 12 }}>Specifications</h2>
          <div className="field"><label htmlFor="specs">One per line: <code>Label: Value</code></label><textarea id="specs" name="specs" className="textarea" defaultValue={(p?.specs ?? []).map((x) => `${x.label}: ${x.value}`).join("\n")} /></div>
          <div className="form-row">
            <div className="field"><label htmlFor="material">Material</label><input id="material" name="material" className="input" defaultValue={p?.material ?? ""} /></div>
            <div className="field"><label htmlFor="printingTechnology">Printing technology</label><input id="printingTechnology" name="printingTechnology" className="input" defaultValue={p?.printingTechnology ?? ""} /></div>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="finishes">Finishes</label><input id="finishes" name="finishes" className="input" defaultValue={p?.finishes ?? ""} /></div>
            <div className="field"><label htmlFor="productionTime">Production time (shown only if filled)</label><input id="productionTime" name="productionTime" className="input" defaultValue={p?.productionTime ?? ""} placeholder="e.g. 3–5 working days after approval" /></div>
          </div>
        </section>
      </div>
      <section className="card card--pad form">
        <h2 className="h4">Pricing &amp; quantity</h2>
        <div className="segmented" role="radiogroup" aria-label="Pricing mode">
          <label><input type="radio" name="priceMode" value="configured" checked={mode === "configured"} onChange={() => setMode("configured")} /> Online price calculator</label>
          <label><input type="radio" name="priceMode" value="quote" checked={mode === "quote"} onChange={() => setMode("quote")} /> Quotation only</label>
        </div>
        <div className="grid grid--3">
          <div className="field"><label htmlFor="tiers">Price tiers — one per line: <code>min qty = unit price (₹, before GST)</code></label><textarea id="tiers" name="tiers" className="textarea" defaultValue={(p?.pricing?.tiers ?? []).map((t) => `${t.min} = ${t.unitPrice}`).join("\n")} placeholder={"100 = 2.50\n500 = 1.90\n1000 = 1.50"} /><FieldError state={s} name="tiers" /></div>
          <div className="stack">
            <div className="field"><label htmlFor="setupFee">One-time setup fee (₹)</label><input id="setupFee" name="setupFee" type="number" step="0.01" className="input" defaultValue={p?.pricing?.setupFee ?? ""} /></div>
            <div className="field"><label htmlFor="gstRate">GST %</label><input id="gstRate" name="gstRate" type="number" step="0.01" className="input" defaultValue={p ? Number(p.gstRate) : 18} /></div>
            <div className="field"><label htmlFor="stock">Stock (blank = made to order)</label><input id="stock" name="stock" type="number" className="input" defaultValue={p?.stock ?? ""} /></div>
          </div>
          <div className="stack">
            <div className="form-row"><div className="field"><label htmlFor="qtyMin">Min qty</label><input id="qtyMin" name="qtyMin" type="number" className="input" defaultValue={p?.quantity.min ?? 1} /></div><div className="field"><label htmlFor="qtyMax">Max qty</label><input id="qtyMax" name="qtyMax" type="number" className="input" defaultValue={p?.quantity.max ?? ""} /></div></div>
            <div className="form-row"><div className="field"><label htmlFor="qtyStep">Step</label><input id="qtyStep" name="qtyStep" type="number" className="input" defaultValue={p?.quantity.step ?? ""} /></div><div className="field"><label htmlFor="unitLabel">Unit label</label><input id="unitLabel" name="unitLabel" className="input" defaultValue={p?.quantity.unitLabel ?? ""} placeholder="cards" /></div></div>
            <div className="field"><label htmlFor="qtyPresets">Quick quantity buttons (comma-separated)</label><input id="qtyPresets" name="qtyPresets" className="input" defaultValue={(p?.quantity.presets ?? []).join(", ")} /></div>
          </div>
        </div>
        <div className="field">
          <label htmlFor="options">Customisation options (JSON)</label>
          <textarea id="options" name="options" className="textarea" style={{ minHeight: 260, fontFamily: "ui-monospace, monospace", fontSize: 13 }} defaultValue={JSON.stringify(p?.options ?? [], null, 2)} />
          <p className="hint">Each option: <code>{`{ "key", "label", "type": "select|radio|swatch", "required", "choices": [{ "value", "label", "multiplier"?, "unitDelta"?, "flat"? }] }`}</code>. <code>multiplier</code> scales the unit price, <code>unitDelta</code> adds ₹ per unit, <code>flat</code> adds a one-time ₹ charge.</p>
          <FieldError state={s} name="options" />
        </div>
        <div className="form-row">
          <label className="checkbox"><input type="checkbox" name="requiresArtwork" defaultChecked={p?.requiresArtwork ?? true} /> Requires customer artwork</label>
          <label className="checkbox"><input type="checkbox" name="allowArtworkLater" defaultChecked={p?.allowArtworkLater ?? true} /> Allow &ldquo;upload artwork later&rdquo;</label>
        </div>
      </section>
      <section className="card card--pad form">
        <h2 className="h4">Filters, tags &amp; SEO</h2>
        <div className="form-row form-row--3">
          <div className="field"><label htmlFor="fMaterial">Material filter values</label><input id="fMaterial" name="fMaterial" className="input" defaultValue={(p?.filters.material ?? []).join(", ")} /></div>
          <div className="field"><label htmlFor="fSize">Size</label><input id="fSize" name="fSize" className="input" defaultValue={(p?.filters.size ?? []).join(", ")} /></div>
          <div className="field"><label htmlFor="fPrinting">Printing type</label><input id="fPrinting" name="fPrinting" className="input" defaultValue={(p?.filters.printing ?? []).join(", ")} /></div>
          <div className="field"><label htmlFor="fFinish">Finish</label><input id="fFinish" name="fFinish" className="input" defaultValue={(p?.filters.finish ?? []).join(", ")} /></div>
          <div className="field"><label htmlFor="fOrientation">Orientation</label><input id="fOrientation" name="fOrientation" className="input" defaultValue={(p?.filters.orientation ?? []).join(", ")} /></div>
          <div className="field"><label htmlFor="tags">Search tags</label><input id="tags" name="tags" className="input" defaultValue={(p?.tags ?? []).join(", ")} /></div>
        </div>
        <div className="form-row">
          <div className="field"><label htmlFor="seoTitle">SEO title</label><input id="seoTitle" name="seoTitle" className="input" defaultValue={p?.seoTitle ?? ""} /></div>
          <div className="field"><label htmlFor="seoDescription">SEO description</label><input id="seoDescription" name="seoDescription" className="input" defaultValue={p?.seoDescription ?? ""} maxLength={170} /></div>
        </div>
      </section>
      <div className="row" style={{ gap: 8 }}><SubmitButton className="btn btn--primary btn--lg" pendingText="Saving…">Save product</SubmitButton></div>
    </form>
  );
}
