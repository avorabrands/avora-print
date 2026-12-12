import "server-only";

/** Simple in-memory sliding-window rate limiter (per server instance). */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    buckets.set(key, arr);
    return false;
  }
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  return true;
}

export function clientIp(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}

/** Rejects cross-site POSTs to route handlers (server actions already check origin). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers may omit it
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Spam protection for public forms: a hidden honeypot field must stay empty and
 * the form must not be submitted faster than a human could fill it.
 */
export function looksLikeSpam(form: FormData): boolean {
  if (String(form.get("company_website") ?? "").length > 0) return true;
  const started = Number(form.get("_ts") ?? 0);
  if (started && Date.now() - started < 2500) return true;
  return false;
}
