export const inr = (n: number | string, opts: { decimals?: boolean } = {}) => {
  const v = typeof n === "string" ? Number(n) : n;
  const decimals = opts.decimals ?? !Number.isInteger(v);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: 2 }).format(v || 0);
};

export const dateFmt = (d: Date | string, withTime = false) =>
  new Intl.DateTimeFormat("en-IN", withTime ? { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" } : { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(d));

/** Helpers kept outside components so render stays pure. */
export const daysAgo = (d: number) => new Date(Date.now() - d * 864e5);
export const startOfToday = () => new Date(new Date().toDateString());
export const minutesSince = (d: Date | string | null) => (d ? (Date.now() - new Date(d).getTime()) / 60_000 : Infinity);

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://print.avorabrands.in").replace(/\/$/, "");

export const ORDER_STATUSES = [
  { key: "placed", label: "Order Placed" },
  { key: "payment-confirmed", label: "Payment Confirmed" },
  { key: "artwork-review", label: "Artwork Review" },
  { key: "artwork-approved", label: "Artwork Approved" },
  { key: "printing", label: "Printing in Progress" },
  { key: "quality-check", label: "Quality Check" },
  { key: "ready-for-dispatch", label: "Ready for Dispatch" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
] as const;

export const statusLabel = (k: string) => ORDER_STATUSES.find((s) => s.key === k)?.label ?? k;

export const PAYMENT_LABELS: Record<string, string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
};

export const ENQUIRY_STATUSES = ["new", "contacted", "quoted", "won", "lost", "closed"] as const;
export const ENQUIRY_TYPES: Record<string, string> = {
  bulk: "Bulk order",
  design: "Design request",
  contact: "Contact",
  support: "Support",
  solution: "Business solution",
  corporate: "Corporate gifting",
  quote: "Product quote",
};

export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
