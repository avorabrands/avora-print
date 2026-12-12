import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getGuestToken } from "@/lib/cart";
import { putFile, sniffMatches, ALLOWED_EXT } from "@/lib/storage";
import { getSettings } from "@/lib/settings";
import { clientIp, rateLimit, sameOrigin } from "@/lib/security";

export const runtime = "nodejs";

const PURPOSES = new Set(["artwork", "reference", "enquiry"]);

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const ip = clientIp(await headers());
  if (!rateLimit(`upload:${ip}`, 30, 10 * 60_000)) return NextResponse.json({ error: "Too many uploads. Please wait a few minutes." }, { status: 429 });

  const settings = await getSettings();
  const maxBytes = settings.uploads.maxSizeMb * 1024 * 1024;
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > maxBytes + 1024 * 64) return NextResponse.json({ error: `File is larger than ${settings.uploads.maxSizeMb} MB.` }, { status: 413 });

  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "Upload could not be read." }, { status: 400 }); }
  const file = form.get("file");
  const purpose = String(form.get("purpose") ?? "artwork");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
  if (!PURPOSES.has(purpose)) return NextResponse.json({ error: "Invalid upload type." }, { status: 400 });
  if (file.size === 0) return NextResponse.json({ error: "The file is empty." }, { status: 400 });
  if (file.size > maxBytes) return NextResponse.json({ error: `File is larger than ${settings.uploads.maxSizeMb} MB.` }, { status: 413 });

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowed = purpose === "reference" ? [...settings.uploads.allowed, "webp"] : settings.uploads.allowed;
  if (!allowed.includes(ext) || !ALLOWED_EXT[ext]) return NextResponse.json({ error: `.${ext || "?"} files aren't supported. Use ${allowed.map((a) => a.toUpperCase()).join(", ")}.` }, { status: 415 });

  const buf = Buffer.from(await file.arrayBuffer());
  if (!sniffMatches(ext, buf)) return NextResponse.json({ error: "This file doesn't look like a valid " + ext.toUpperCase() + " file." }, { status: 415 });

  const user = await getCurrentUser();
  const guestToken = user ? null : await getGuestToken(true);
  const storageKey = await putFile(buf, ext);
  const [row] = await db.insert(files).values({
    userId: user?.id ?? null,
    guestToken,
    originalName: file.name.replace(/[^\w.\- ()]/g, "_").slice(0, 140),
    mimeType: ALLOWED_EXT[ext][0],
    size: file.size,
    storageKey,
    purpose,
  }).returning({ id: files.id, name: files.originalName, size: files.size });
  return NextResponse.json({ file: row });
}
