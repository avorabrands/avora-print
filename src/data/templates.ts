import type {
  ProductOption,
  QuantityConfig,
  PricingConfig,
  ProductFilters,
  Spec,
} from "@/lib/db/schema";

/**
 * Product templates. Each template decides which customisation fields a product
 * shows, so a T-shirt never asks for paper GSM and a box never asks for a size chart.
 *
 * PRICES BELOW ARE SAMPLE STARTING VALUES so the calculator can be exercised in
 * development. Every number is editable per product in Admin → Products → Pricing.
 * Review them all before launch (Admin shows a reminder until you confirm).
 */

export type Template = {
  options: ProductOption[];
  quantity: QuantityConfig;
  pricing: PricingConfig | null;
  priceMode: "configured" | "quote";
  specs: Spec[];
  material?: string;
  printingTechnology?: string;
  finishes?: string;
  filters: ProductFilters;
  requiresArtwork?: boolean;
  gstRate?: number;
};

const sides: ProductOption = {
  key: "sides",
  label: "Printing sides",
  type: "radio",
  required: true,
  choices: [
    { value: "single", label: "Single-sided" },
    { value: "double", label: "Double-sided", multiplier: 1.35 },
  ],
};

const lamination: ProductOption = {
  key: "finish",
  label: "Finish",
  type: "radio",
  required: true,
  choices: [
    { value: "matte", label: "Matte lamination" },
    { value: "gloss", label: "Gloss lamination" },
    { value: "soft-touch", label: "Soft-touch (velvet)", unitDelta: 0.6 },
    { value: "none", label: "No lamination", multiplier: 0.9 },
  ],
};

/**
 * Quick-pick quantities must satisfy the product's own min/step rule, otherwise the product
 * page opens on a quantity the cart rejects and "Add to Cart" starts disabled.
 * Drops invalid picks and always offers the minimum.
 */
export function quantityRule(min: number, step: number, presets: number[] | undefined, unitLabel: string): QuantityConfig {
  const ok = (n: number) => Number.isInteger(n) && n >= min && (step <= 1 || (n - min) % step === 0);
  const picks = [...new Set([min, ...(presets ?? []).filter(ok)])].sort((a, b) => a - b);
  return { min, step, presets: picks, unitLabel };
}

export const templates = {
  businessCard: (opts?: { roundedOnly?: boolean }): Template => ({
    options: [
      {
        key: "paper",
        label: "Paper",
        type: "select",
        required: true,
        help: "Heavier GSM feels thicker and more premium in hand.",
        choices: [
          { value: "300-art", label: "Standard — 300 GSM art card" },
          { value: "350-art", label: "Premium — 350 GSM art card", unitDelta: 0.4 },
          { value: "400-matte", label: "Luxe — 400 GSM matte board", unitDelta: 1.1 },
          { value: "textured", label: "Textured — 300 GSM linen", unitDelta: 1.4 },
        ],
      },
      lamination,
      sides,
      {
        key: "corners",
        label: "Corners",
        type: "radio",
        required: true,
        // The rounded-corner product only makes sense with rounded corners.
        choices: [
          ...(opts?.roundedOnly ? [] : [{ value: "square", label: "Square" }]),
          { value: "rounded", label: "Rounded", unitDelta: 0.3 },
        ],
      },
    ],
    quantity: { min: 100, step: 50, presets: [100, 200, 500, 1000, 2000], unitLabel: "cards" },
    pricing: {
      tiers: [
        { min: 100, unitPrice: 2.8 },
        { min: 200, unitPrice: 2.2 },
        { min: 500, unitPrice: 1.6 },
        { min: 1000, unitPrice: 1.2 },
        { min: 2000, unitPrice: 1.0 },
      ],
    },
    priceMode: "configured",
    specs: [
      { label: "Size", value: "3.5 × 2 in (89 × 51 mm)" },
      { label: "Bleed", value: "3 mm on all sides" },
      { label: "Colour", value: "CMYK full colour" },
    ],
    material: "Art card / matte board",
    printingTechnology: "Digital & offset CMYK",
    finishes: "Matte, gloss, soft-touch lamination",
    filters: {
      material: ["Art card"],
      size: ["Standard 3.5×2 in"],
      printing: ["Digital", "Offset"],
      finish: ["Matte", "Gloss", "Soft-touch"],
      orientation: ["Landscape", "Portrait"],
    },
  }),

  specialtyCard: (base: number, label: string): Template => ({
    options: [sides, { key: "orientation", label: "Orientation", type: "radio", required: true, choices: [{ value: "landscape", label: "Landscape" }, { value: "portrait", label: "Portrait" }] }],
    quantity: { min: 50, step: 50, presets: [50, 100, 250, 500], unitLabel: "cards" },
    pricing: {
      tiers: [
        { min: 50, unitPrice: base },
        { min: 100, unitPrice: +(base * 0.85).toFixed(2) },
        { min: 250, unitPrice: +(base * 0.72).toFixed(2) },
        { min: 500, unitPrice: +(base * 0.62).toFixed(2) },
      ],
      setupFee: 0,
    },
    priceMode: "configured",
    specs: [{ label: "Card type", value: label }, { label: "Colour", value: "CMYK + special finish" }],
    printingTechnology: "Digital print with specialty finishing",
    filters: { printing: ["Digital"], finish: ["Specialty"], orientation: ["Landscape", "Portrait"], size: ["Standard 3.5×2 in"] },
  }),

  paperSheet: (opts: { sizes: [string, string, number?][]; base: number; minQty?: number; label?: string }): Template => ({
    options: [
      {
        key: "size",
        label: "Size",
        type: "select",
        required: true,
        choices: opts.sizes.map(([value, label, mult]) => ({ value, label, multiplier: mult })),
      },
      {
        key: "paper",
        label: "Paper",
        type: "select",
        required: true,
        choices: [
          { value: "100-maplitho", label: "100 GSM maplitho (uncoated)" },
          { value: "130-art", label: "130 GSM art paper", unitDelta: +(opts.base * 0.15).toFixed(2) },
          { value: "170-art", label: "170 GSM art paper", unitDelta: +(opts.base * 0.35).toFixed(2) },
          { value: "250-art", label: "250 GSM art card", unitDelta: +(opts.base * 0.7).toFixed(2) },
        ],
      },
      sides,
    ],
    // Priced from 50, sold in steps of 50: a smaller minimum would make 100/250/500… invalid steps.
    quantity: quantityRule(Math.max(50, Math.ceil((opts.minQty ?? 100) / 50) * 50), 50, [100, 250, 500, 1000, 2500], opts.label ?? "sheets"),
    pricing: {
      tiers: [
        { min: 50, unitPrice: opts.base },
        { min: 250, unitPrice: +(opts.base * 0.75).toFixed(2) },
        { min: 500, unitPrice: +(opts.base * 0.6).toFixed(2) },
        { min: 1000, unitPrice: +(opts.base * 0.48).toFixed(2) },
        { min: 2500, unitPrice: +(opts.base * 0.4).toFixed(2) },
      ],
    },
    priceMode: "configured",
    specs: [{ label: "Colour", value: "CMYK full colour" }, { label: "Bleed", value: "3 mm on all sides" }],
    material: "Maplitho / art paper",
    printingTechnology: "Digital & offset",
    finishes: "Uncoated, gloss, matte",
    filters: { material: ["Paper"], printing: ["Digital", "Offset"], finish: ["Matte", "Gloss"], orientation: ["Portrait", "Landscape"], size: opts.sizes.map((s) => s[1].split(" ")[0]) },
  }),

  booklet: (base: number, label = "copies"): Template => ({
    options: [
      { key: "size", label: "Size", type: "select", required: true, choices: [{ value: "a4", label: "A4 (210 × 297 mm)" }, { value: "a5", label: "A5 (148 × 210 mm)", multiplier: 0.7 }] },
      { key: "pages", label: "Pages", type: "select", required: true, choices: [
        { value: "8", label: "8 pages" },
        { value: "16", label: "16 pages", multiplier: 1.7 },
        { value: "24", label: "24 pages", multiplier: 2.4 },
        { value: "32", label: "32 pages", multiplier: 3.0 },
      ] },
      { key: "binding", label: "Binding", type: "radio", required: true, choices: [
        { value: "staple", label: "Centre staple" },
        { value: "perfect", label: "Perfect binding", unitDelta: 18 },
        { value: "wiro", label: "Wiro binding", unitDelta: 25 },
      ] },
      { key: "cover", label: "Cover", type: "radio", required: true, choices: [
        { value: "self", label: "Self cover" },
        { value: "300-laminated", label: "300 GSM laminated cover", unitDelta: 9 },
      ] },
    ],
    quantity: { min: 25, step: 25, presets: [25, 50, 100, 250, 500], unitLabel: label },
    pricing: { tiers: [{ min: 25, unitPrice: base }, { min: 100, unitPrice: +(base * 0.8).toFixed(2) }, { min: 250, unitPrice: +(base * 0.66).toFixed(2) }, { min: 500, unitPrice: +(base * 0.55).toFixed(2) }] },
    priceMode: "configured",
    specs: [{ label: "Inner paper", value: "100–130 GSM" }, { label: "Colour", value: "CMYK full colour" }],
    material: "Art paper / maplitho",
    printingTechnology: "Digital & offset",
    filters: { material: ["Paper"], printing: ["Digital", "Offset"], size: ["A4", "A5"], orientation: ["Portrait"] },
  }),

  documentPrint: (base: number, binding: string): Template => ({
    options: [
      { key: "colour", label: "Print colour", type: "radio", required: true, choices: [
        { value: "bw", label: "Black & white" },
        { value: "colour", label: "Full colour", multiplier: 3.5 },
      ] },
      { key: "pages", label: "Approx. pages per copy", type: "select", required: true, choices: [
        { value: "50", label: "Up to 50 pages" },
        { value: "100", label: "51–100 pages", multiplier: 1.8 },
        { value: "200", label: "101–200 pages", multiplier: 3.2 },
        { value: "300", label: "201–300 pages", multiplier: 4.6 },
      ] },
      { key: "paper", label: "Paper", type: "radio", required: true, choices: [
        { value: "75", label: "75 GSM bond" },
        { value: "100", label: "100 GSM premium", multiplier: 1.25 },
      ] },
    ],
    quantity: { min: 1, step: 1, presets: [1, 2, 3, 5, 10], unitLabel: "copies" },
    pricing: { tiers: [{ min: 1, unitPrice: base }, { min: 5, unitPrice: +(base * 0.92).toFixed(2) }, { min: 10, unitPrice: +(base * 0.85).toFixed(2) }] },
    priceMode: "configured",
    specs: [{ label: "Binding", value: binding }, { label: "Size", value: "A4" }],
    printingTechnology: "Laser / digital",
    filters: { size: ["A4"], printing: ["Digital"], material: ["Paper"], orientation: ["Portrait"] },
  }),

  largeFormat: (opts: { sizes: [string, string, number?][]; base: number; material: string; label?: string }): Template => ({
    options: [
      { key: "size", label: "Size", type: "select", required: true, choices: opts.sizes.map(([value, label, mult]) => ({ value, label, multiplier: mult })) },
      { key: "material", label: "Material", type: "select", required: true, choices: [
        { value: "standard", label: opts.material },
        { value: "premium", label: `Premium ${opts.material.toLowerCase()}`, multiplier: 1.3 },
      ] },
    ],
    quantity: { min: 1, step: 1, presets: [1, 2, 5, 10, 25], unitLabel: opts.label ?? "pieces" },
    pricing: { tiers: [{ min: 1, unitPrice: opts.base }, { min: 5, unitPrice: +(opts.base * 0.9).toFixed(2) }, { min: 10, unitPrice: +(opts.base * 0.82).toFixed(2) }, { min: 25, unitPrice: +(opts.base * 0.75).toFixed(2) }] },
    priceMode: "configured",
    specs: [{ label: "Material", value: opts.material }, { label: "Colour", value: "CMYK, eco-solvent / UV inks" }],
    material: opts.material,
    printingTechnology: "Large-format eco-solvent / UV",
    filters: { material: [opts.material], printing: ["Large format"], size: opts.sizes.map((s) => s[1].split(" (")[0]), orientation: ["Portrait", "Landscape"] },
  }),

  sticker: (base: number): Template => ({
    options: [
      { key: "shape", label: "Shape", type: "radio", required: true, choices: [
        { value: "circle", label: "Circle" },
        { value: "square", label: "Square / rectangle" },
        { value: "die-cut", label: "Custom die-cut", unitDelta: 0.8 },
      ] },
      { key: "size", label: "Size", type: "select", required: true, choices: [
        { value: "38mm", label: "38 mm (1.5 in)" },
        { value: "50mm", label: "50 mm (2 in)", multiplier: 1.4 },
        { value: "75mm", label: "75 mm (3 in)", multiplier: 2.1 },
        { value: "100mm", label: "100 mm (4 in)", multiplier: 3 },
      ] },
      { key: "material", label: "Material", type: "select", required: true, choices: [
        { value: "paper-gloss", label: "Gloss paper" },
        { value: "vinyl", label: "Waterproof vinyl", unitDelta: 0.9 },
        { value: "transparent", label: "Transparent vinyl", unitDelta: 1.2 },
        { value: "kraft", label: "Kraft paper", unitDelta: 0.5 },
      ] },
    ],
    quantity: { min: 100, step: 50, presets: [100, 250, 500, 1000, 2500], unitLabel: "stickers" },
    pricing: { tiers: [{ min: 100, unitPrice: base }, { min: 250, unitPrice: +(base * 0.75).toFixed(2) }, { min: 500, unitPrice: +(base * 0.58).toFixed(2) }, { min: 1000, unitPrice: +(base * 0.45).toFixed(2) }, { min: 2500, unitPrice: +(base * 0.36).toFixed(2) }] },
    priceMode: "configured",
    specs: [{ label: "Adhesive", value: "Permanent" }, { label: "Supplied as", value: "Sheets or rolls (ask us)" }],
    material: "Paper / vinyl",
    printingTechnology: "Digital print + kiss-cut",
    finishes: "Gloss, matte",
    filters: { material: ["Paper", "Vinyl"], printing: ["Digital"], finish: ["Gloss", "Matte"], size: ["38 mm", "50 mm", "75 mm", "100 mm"] },
  }),

  apparel: (base: number, opts?: { colours?: [string, string][]; fabric?: string[] }): Template => ({
    options: [
      { key: "colour", label: "Garment colour", type: "swatch", required: true, choices: (opts?.colours ?? [["white", "#FFFFFF"], ["black", "#171717"], ["navy", "#0A2344"], ["grey-melange", "#B8BCC2"], ["royal-blue", "#0B68AB"], ["maroon", "#6B1E2C"]]).map(([value, hex]) => ({ value, label: value.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), swatch: hex, unitDelta: value === "white" ? 0 : 15 })) },
      { key: "fabric", label: "Fabric", type: "select", required: true, choices: (opts?.fabric ?? ["180 GSM bio-washed cotton", "220 GSM premium cotton", "Dry-fit polyester"]).map((f, i) => ({ value: f.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: f, unitDelta: i * 45 })) },
      { key: "print", label: "Printing method", type: "radio", required: true, help: "Screen printing suits large runs with few colours; DTF suits full-colour artwork.", choices: [
        { value: "dtf", label: "DTF full-colour print" },
        { value: "screen", label: "Screen print (up to 3 colours)", unitDelta: -20, flat: 1200, hint: "Setup charge applies" },
        { value: "embroidery", label: "Embroidery (logo)", unitDelta: 60 },
      ] },
      { key: "placement", label: "Print placement", type: "radio", required: true, choices: [
        { value: "front", label: "Front only" },
        { value: "front-back", label: "Front + back", unitDelta: 80 },
        { value: "chest-back", label: "Left chest + back", unitDelta: 70 },
      ] },
      { key: "sizes", label: "Size mix", type: "select", required: true, help: "Share the exact size split (S/M/L/XL/XXL) in order notes or after checkout.", choices: [
        { value: "mixed", label: "Mixed sizes (I'll share the split)" },
        { value: "S", label: "All S" }, { value: "M", label: "All M" }, { value: "L", label: "All L" }, { value: "XL", label: "All XL" }, { value: "XXL", label: "All XXL", unitDelta: 20 },
      ] },
    ],
    quantity: { min: 10, step: 1, presets: [10, 25, 50, 100, 250], unitLabel: "pieces" },
    pricing: { tiers: [{ min: 1, unitPrice: base }, { min: 25, unitPrice: +(base * 0.9).toFixed(0) }, { min: 50, unitPrice: +(base * 0.84).toFixed(0) }, { min: 100, unitPrice: +(base * 0.78).toFixed(0) }, { min: 250, unitPrice: +(base * 0.72).toFixed(0) }] },
    priceMode: "configured",
    specs: [{ label: "Size range", value: "S to XXL (other sizes on request)" }, { label: "Wash care", value: "Cold wash inside out; do not iron on print" }],
    material: "Cotton / polyester blends",
    printingTechnology: "DTF, screen print, embroidery",
    gstRate: 5,
    filters: { material: ["Cotton", "Polyester"], printing: ["DTF", "Screen print", "Embroidery"], size: ["S", "M", "L", "XL", "XXL"] },
  }),

  accessory: (opts: { base: number; colours?: [string, string][]; print?: [string, string, number?][]; min?: number; presets?: number[]; label?: string; material?: string; gst?: number }): Template => ({
    options: [
      ...(opts.colours
        ? [{ key: "colour", label: "Colour", type: "swatch" as const, required: true, choices: opts.colours.map(([value, hex]) => ({ value, label: value.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), swatch: hex })) }]
        : []),
      { key: "branding", label: "Branding method", type: "radio" as const, required: true, choices: (opts.print ?? [["print", "Full-colour print"], ["engrave", "Laser engraving", 20]]).map(([value, label, unitDelta]) => ({ value, label, unitDelta })) },
    ],
    quantity: quantityRule(opts.min ?? 10, 1, opts.presets ?? [10, 25, 50, 100, 250], opts.label ?? "pieces"),
    pricing: { tiers: [{ min: 1, unitPrice: opts.base }, { min: 25, unitPrice: +(opts.base * 0.9).toFixed(0) }, { min: 50, unitPrice: +(opts.base * 0.84).toFixed(0) }, { min: 100, unitPrice: +(opts.base * 0.78).toFixed(0) }] },
    priceMode: "configured",
    specs: opts.material ? [{ label: "Material", value: opts.material }] : [],
    material: opts.material,
    printingTechnology: "UV print, screen print, laser engraving",
    gstRate: opts.gst,
    filters: { material: opts.material ? [opts.material.split(" ")[0]] : [], printing: (opts.print ?? [["print", "Print"], ["engrave", "Engraving"]]).map((p) => p[1].split(" ")[0]) },
  }),

  photo: (opts: { sizes: [string, string, number?][]; base: number; material: string; label?: string; min?: number }): Template => ({
    options: [
      { key: "size", label: "Size", type: "select", required: true, choices: opts.sizes.map(([value, label, mult]) => ({ value, label, multiplier: mult })) },
      { key: "finish", label: "Finish", type: "radio", required: true, choices: [
        { value: "matte", label: "Matte" },
        { value: "gloss", label: "Gloss" },
      ] },
    ],
    quantity: quantityRule(opts.min ?? 1, 1, [1, 2, 5, 10, 25], opts.label ?? "pieces"),
    pricing: { tiers: [{ min: 1, unitPrice: opts.base }, { min: 5, unitPrice: +(opts.base * 0.92).toFixed(0) }, { min: 10, unitPrice: +(opts.base * 0.85).toFixed(0) }, { min: 25, unitPrice: +(opts.base * 0.78).toFixed(0) }] },
    priceMode: "configured",
    specs: [{ label: "Material", value: opts.material }, { label: "Image needed", value: "High-resolution photo (min. 2000 px on the long side)" }],
    material: opts.material,
    printingTechnology: "Photo-grade digital / sublimation",
    finishes: "Matte, gloss",
    gstRate: 12,
    filters: { material: [opts.material.split(" ")[0]], printing: ["Digital"], finish: ["Matte", "Gloss"], size: opts.sizes.map((s) => s[1].split(" (")[0]) },
  }),

  /** Custom-built items: we capture specs and send a quotation. */
  quote: (opts: { fields: ProductOption[]; min: number; presets?: number[]; label?: string; specs?: Spec[]; material?: string; printing?: string; finishes?: string; filters?: ProductFilters }): Template => ({
    options: opts.fields,
    quantity: quantityRule(opts.min, 1, opts.presets, opts.label ?? "pieces"),
    pricing: null,
    priceMode: "quote",
    specs: opts.specs ?? [],
    material: opts.material,
    printingTechnology: opts.printing,
    finishes: opts.finishes,
    filters: opts.filters ?? {},
  }),
};

export const boxFields: ProductOption[] = [
  { key: "dimensions", label: "Dimensions (L × W × H)", type: "select", required: true, help: "Pick the closest size; exact dimensions can be confirmed with our team.", choices: [
    { value: "small", label: "Small — up to 15 × 10 × 5 cm" },
    { value: "medium", label: "Medium — up to 25 × 20 × 10 cm" },
    { value: "large", label: "Large — up to 40 × 30 × 15 cm" },
    { value: "custom", label: "Custom size (share in notes)" },
  ] },
  { key: "material", label: "Material", type: "select", required: true, choices: [
    { value: "duplex-350", label: "350 GSM duplex board" },
    { value: "kraft", label: "Kraft board" },
    { value: "e-flute", label: "E-flute corrugated" },
    { value: "rigid-greyboard", label: "Rigid greyboard (wrapped)" },
  ] },
  { key: "print-sides", label: "Printing", type: "radio", required: true, choices: [
    { value: "outside", label: "Outside only" },
    { value: "inside-outside", label: "Inside + outside" },
    { value: "plain-logo", label: "Logo only (1 colour)" },
  ] },
  { key: "finish", label: "Finish", type: "select", required: true, choices: [
    { value: "matte", label: "Matte lamination" },
    { value: "gloss", label: "Gloss lamination" },
    { value: "foil", label: "Foil stamping" },
    { value: "spot-uv", label: "Spot UV" },
    { value: "none", label: "No finish" },
  ] },
];

export const packagingFilters: ProductFilters = {
  material: ["Duplex board", "Kraft", "Corrugated", "Rigid board"],
  printing: ["Offset", "Digital"],
  finish: ["Matte", "Gloss", "Foil", "Spot UV"],
};
