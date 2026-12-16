import "server-only";
import { createHash } from "node:crypto";
import { getCurrentUser } from "./auth";
import { getGuestToken } from "./cart";
import { getSettings } from "./settings";
import { ALLOWED_EXT } from "./storage";

export const UPLOAD_PURPOSES = new Set(["artwork", "reference", "enquiry"]);

/** Who is uploading: a logged-in customer or a guest cart. Blob paths are scoped to this, so nobody can claim another person's upload. */
export async function uploadOwner(createGuest = false) {
  const user = await getCurrentUser();
  const guestToken = user ? null : await getGuestToken(createGuest);
  if (!user && !guestToken) return null;
  const key = createHash("sha256").update(user ? `u:${user.id}` : `g:${guestToken}`).digest("hex").slice(0, 24);
  return { userId: user?.id ?? null, guestToken, prefix: `uploads/c/${key}/` };
}

export async function uploadLimits(purpose: string) {
  const settings = await getSettings();
  const allowed = purpose === "reference" ? [...settings.uploads.allowed, "webp"] : settings.uploads.allowed;
  return { maxBytes: settings.uploads.maxSizeMb * 1024 * 1024, maxSizeMb: settings.uploads.maxSizeMb, allowed: allowed.filter((e) => ALLOWED_EXT[e]) };
}

/** Customer upload paths look like uploads/c/<owner>/<uuid>.<ext>. */
export const BLOB_PATH = /^uploads\/c\/[0-9a-f]{24}\/[0-9a-f-]{36}\.([a-z0-9]{2,4})$/;
