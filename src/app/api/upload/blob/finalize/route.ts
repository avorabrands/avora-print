import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/security";
import { ALLOWED_EXT, blobHead, deleteFile, sniffMatches, usesBlob } from "@/lib/storage";
import { BLOB_PATH, UPLOAD_PURPOSES, uploadLimits, uploadOwner } from "@/lib/upload-rules";

export const runtime = "nodejs";

/** After a direct-to-Blob upload: checks owner, size and real file type, then records the file. */
export async function POST(req: Request) {
  if (!usesBlob()) return NextResponse.json({ error: "Not available." }, { status: 404 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const b = (await req.json().catch(() => null)) as { pathname?: string; name?: string; purpose?: string } | null;
  const pathname = String(b?.pathname ?? "");
  const purpose = String(b?.purpose ?? "artwork");
  const m = BLOB_PATH.exec(pathname);
  const owner = await uploadOwner();
  if (!m || !owner || !pathname.startsWith(owner.prefix) || !UPLOAD_PURPOSES.has(purpose)) return NextResponse.json({ error: "Upload not found." }, { status: 404 });
  const storageKey = `blob:${pathname}`;
  const [existing] = await db.select({ id: files.id }).from(files).where(eq(files.storageKey, storageKey));
  if (existing) return NextResponse.json({ error: "Upload already recorded." }, { status: 409 });

  const ext = m[1];
  const limits = await uploadLimits(purpose);
  const info = await blobHead(pathname);
  if (!info) return NextResponse.json({ error: "Upload not found. Please try again." }, { status: 404 });
  const reject = async (error: string, status: number) => { await deleteFile(storageKey); return NextResponse.json({ error }, { status }); };
  if (!limits.allowed.includes(ext)) return reject(`.${ext} files aren't supported.`, 415);
  if (info.size === 0) return reject("The file is empty.", 400);
  if (info.size > limits.maxBytes) return reject(`File is larger than ${limits.maxSizeMb} MB.`, 413);
  if (!sniffMatches(ext, info.head)) return reject(`This file doesn't look like a valid ${ext.toUpperCase()} file.`, 415);

  const [row] = await db.insert(files).values({
    userId: owner.userId,
    guestToken: owner.guestToken,
    originalName: String(b?.name ?? `artwork.${ext}`).replace(/[^\w.\- ()]/g, "_").slice(0, 140),
    mimeType: ALLOWED_EXT[ext][0],
    size: info.size,
    storageKey,
    purpose,
  }).returning({ id: files.id, name: files.originalName, size: files.size });
  return NextResponse.json({ file: row });
}
