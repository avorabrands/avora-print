import "server-only";
import { db } from "./db";
import { settings } from "./db/schema";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { settingSeeds } from "@/data/content";

export type ShippingMethod = { id: string; label: string; description: string; fee: number; freeAbove: number | null; enabled: boolean };
export type ContactSettings = { phone: string; whatsapp: string; email: string; hours: string; address: string; secondaryAddress?: string; instagram?: string; linkedin?: string };
export type SiteSettings = {
  contact: ContactSettings;
  announcements: { text: string; href?: string }[];
  shipping: { methods: ShippingMethod[] };
  tax: { pricesIncludeTax: boolean; defaultGstRate: number; gstin: string };
  uploads: { maxSizeMb: number; allowed: string[] };
  pricingReviewed: boolean;
  homepage: { featuredCategorySlugs: string[]; showReviews: boolean };
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const rows = await db.select().from(settings);
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { ...(settingSeeds as unknown as SiteSettings), ...(map as Partial<SiteSettings>) };
});

export async function setSetting(key: keyof SiteSettings, value: unknown) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
}

export async function getSetting<K extends keyof SiteSettings>(key: K): Promise<SiteSettings[K]> {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return (row?.value ?? (settingSeeds as Record<string, unknown>)[key]) as SiteSettings[K];
}

export function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
