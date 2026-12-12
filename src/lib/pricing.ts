import type { ProductOption, PricingConfig, QuantityConfig } from "./db/schema";

/** Pure pricing engine shared by the product page (preview) and the server (authoritative). */

export type PriceInput = {
  options: ProductOption[];
  pricing: PricingConfig | null;
  quantity: QuantityConfig;
  gstRate: number;
  selected: Record<string, string>;
  qty: number;
};

export type PriceBreakdown = {
  ok: boolean;
  error?: string;
  unitPrice: number;
  baseUnit: number;
  flat: number;
  subtotal: number;
  tax: number;
  gstRate: number;
  total: number;
  selectedLabels: { label: string; value: string }[];
};

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function validateQuantity(q: QuantityConfig, qty: number): string | null {
  if (!Number.isInteger(qty) || qty <= 0) return "Enter a valid quantity.";
  if (qty < q.min) return `Minimum quantity is ${q.min}.`;
  if (q.max && qty > q.max) return `Maximum quantity is ${q.max}. For larger runs, request a bulk quote.`;
  if (q.step && q.step > 1 && (qty - q.min) % q.step !== 0) return `Quantity must be in steps of ${q.step} from ${q.min}.`;
  return null;
}

export function resolveSelections(options: ProductOption[], selected: Record<string, string>) {
  const labels: { label: string; value: string }[] = [];
  const clean: Record<string, string> = {};
  for (const opt of options) {
    const val = selected[opt.key];
    const choice = opt.choices.find((c) => c.value === val);
    if (!choice) {
      if (opt.required) return { error: `Please choose ${opt.label.toLowerCase()}.`, labels, clean };
      continue;
    }
    clean[opt.key] = choice.value;
    labels.push({ label: opt.label, value: choice.label });
  }
  return { error: null as string | null, labels, clean };
}

export function defaultSelections(options: ProductOption[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const o of options) if (o.choices[0]) out[o.key] = o.choices[0].value;
  return out;
}

export function tierUnitPrice(pricing: PricingConfig, qty: number): number {
  const tiers = [...pricing.tiers].sort((a, b) => a.min - b.min);
  let price = tiers[0]?.unitPrice ?? 0;
  for (const t of tiers) if (qty >= t.min) price = t.unitPrice;
  return price;
}

export function calculatePrice(input: PriceInput): PriceBreakdown {
  const empty: PriceBreakdown = { ok: false, unitPrice: 0, baseUnit: 0, flat: 0, subtotal: 0, tax: 0, gstRate: input.gstRate, total: 0, selectedLabels: [] };
  const sel = resolveSelections(input.options, input.selected);
  if (sel.error) return { ...empty, error: sel.error, selectedLabels: sel.labels };
  const qErr = validateQuantity(input.quantity, input.qty);
  if (qErr) return { ...empty, error: qErr, selectedLabels: sel.labels };
  if (!input.pricing || input.pricing.tiers.length === 0) return { ...empty, error: "This product is priced on quotation.", selectedLabels: sel.labels };

  const baseUnit = tierUnitPrice(input.pricing, input.qty);
  let multiplier = 1;
  let delta = 0;
  let flat = input.pricing.setupFee ?? 0;
  for (const opt of input.options) {
    const c = opt.choices.find((x) => x.value === sel.clean[opt.key]);
    if (!c) continue;
    if (c.multiplier) multiplier *= c.multiplier;
    if (c.unitDelta) delta += c.unitDelta;
    if (c.flat) flat += c.flat;
  }
  const unitPrice = Math.max(0, round2(baseUnit * multiplier + delta));
  const subtotal = round2(unitPrice * input.qty + flat);
  const tax = round2((subtotal * input.gstRate) / 100);
  return { ok: true, unitPrice, baseUnit, flat, subtotal, tax, gstRate: input.gstRate, total: round2(subtotal + tax), selectedLabels: sel.labels };
}

/** Lowest possible starting price (min qty, cheapest choices) for "From ₹x" labels. */
export function startingPrice(options: ProductOption[], pricing: PricingConfig | null, quantity: QuantityConfig): { unit: number; total: number; qty: number } | null {
  if (!pricing || pricing.tiers.length === 0) return null;
  const sel: Record<string, string> = {};
  for (const o of options) {
    let best = o.choices[0];
    let bestScore = Infinity;
    for (const c of o.choices) {
      const score = (c.multiplier ?? 1) * 1000 + (c.unitDelta ?? 0) + (c.flat ?? 0) / Math.max(quantity.min, 1);
      if (score < bestScore) { bestScore = score; best = c; }
    }
    if (best) sel[o.key] = best.value;
  }
  const r = calculatePrice({ options, pricing, quantity, gstRate: 0, selected: sel, qty: quantity.min });
  return r.ok ? { unit: r.unitPrice, total: r.subtotal, qty: quantity.min } : null;
}
