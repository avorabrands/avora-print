import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { del as blobDel, get as blobGet, put as blobPut } from "@vercel/blob";

/**
 * Private file storage for artwork, references and proofs.
 * STORAGE_DRIVER=blob (default when a Vercel Blob store is connected) keeps files in a private Vercel Blob store;
 *   customers upload straight from the browser (see /api/upload/blob), so large print files skip the 4.5 MB function limit.
 * STORAGE_DRIVER=local (default otherwise) stores files under UPLOAD_DIR (default ./uploads), outside /public.
 * STORAGE_DRIVER=cloudinary uploads as authenticated raw assets (CLOUDINARY_* env vars).
 * Files are only ever served through /api/files/[id], which checks ownership.
 */

const blobConfigured = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
export const storageDriver = () => process.env.STORAGE_DRIVER ?? (blobConfigured() ? "blob" : "local");
export const usesBlob = () => storageDriver() === "blob";
const uploadDir = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "uploads");

export const ALLOWED_EXT: Record<string, string[]> = {
  pdf: ["application/pdf"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  svg: ["image/svg+xml"],
  ai: ["application/postscript", "application/illustrator", "application/pdf", "application/octet-stream"],
  eps: ["application/postscript", "application/eps", "image/x-eps", "application/octet-stream"],
  webp: ["image/webp"],
};

/** Checks the real file signature so a renamed executable can't pass as a PDF. */
export function sniffMatches(ext: string, buf: Buffer): boolean {
  const head = buf.subarray(0, 16);
  const ascii = head.toString("latin1");
  switch (ext) {
    case "pdf":
      return ascii.startsWith("%PDF");
    case "png":
      return head[0] === 0x89 && ascii.slice(1, 4) === "PNG";
    case "jpg":
    case "jpeg":
      return head[0] === 0xff && head[1] === 0xd8;
    case "webp":
      return ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP";
    case "svg": {
      const text = buf.subarray(0, 2048).toString("utf8").toLowerCase();
      return text.includes("<svg") && !text.includes("<script");
    }
    case "ai":
      return ascii.startsWith("%PDF") || ascii.startsWith("%!PS");
    case "eps":
      return ascii.startsWith("%!PS") || (head[0] === 0xc5 && head[1] === 0xd0);
    default:
      return false;
  }
}

export async function putFile(buf: Buffer, ext: string): Promise<string> {
  const key = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  if (storageDriver() === "blob") {
    const pathname = `uploads/staff/${key}`;
    await blobPut(pathname, buf, { access: "private", addRandomSuffix: false, contentType: ALLOWED_EXT[ext]?.[0] });
    return `blob:${pathname}`;
  }
  if (storageDriver() === "cloudinary") return cloudinaryUpload(buf, key);
  const full = path.join(/*turbopackIgnore: true*/ uploadDir, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, buf);
  return `local:${key}`;
}

export async function readFile(storageKey: string): Promise<Buffer | null> {
  if (storageKey.startsWith("blob:")) {
    const r = await blobGet(storageKey.slice(5), { access: "private" }).catch(() => null);
    return r?.statusCode === 200 ? Buffer.from(await new Response(r.stream).arrayBuffer()) : null;
  }
  if (storageKey.startsWith("local:")) {
    const full = path.join(/*turbopackIgnore: true*/ uploadDir, storageKey.slice(6));
    if (!full.startsWith(uploadDir)) return null;
    return fs.readFile(full).catch(() => null);
  }
  if (storageKey.startsWith("cloudinary:")) {
    const url = cloudinarySignedUrl(storageKey.slice(11));
    const res = await fetch(url);
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  }
  return null;
}

/** Streams a stored file (large print files stay under the function response limit). */
export async function openFile(storageKey: string): Promise<{ stream: ReadableStream<Uint8Array>; size: number } | null> {
  if (storageKey.startsWith("blob:")) {
    const r = await blobGet(storageKey.slice(5), { access: "private" }).catch(() => null);
    return r?.statusCode === 200 ? { stream: r.stream, size: r.blob.size } : null;
  }
  const buf = await readFile(storageKey);
  return buf ? { stream: new Response(new Uint8Array(buf)).body!, size: buf.length } : null;
}

/** First bytes of a Blob upload, to check its real file type. */
export async function blobHead(pathname: string, bytes = 2048): Promise<{ head: Buffer; size: number } | null> {
  const r = await blobGet(pathname, { access: "private", useCache: false, headers: { Range: `bytes=0-${bytes - 1}` } }).catch(() => null);
  if (!r || r.statusCode !== 200) return null;
  const head = Buffer.from(await new Response(r.stream).arrayBuffer()).subarray(0, bytes);
  const total = Number(r.headers.get("content-range")?.split("/")[1] ?? r.blob.size);
  return { head, size: total };
}

export async function deleteFile(storageKey: string) {
  if (storageKey.startsWith("blob:")) return void (await blobDel(storageKey.slice(5)).catch(() => {}));
  if (storageKey.startsWith("local:")) await fs.rm(path.join(/*turbopackIgnore: true*/ uploadDir, storageKey.slice(6)), { force: true });
}

/* ---------------- Cloudinary (REST, signed) ---------------- */

function cloudinaryEnv() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, key = process.env.CLOUDINARY_API_KEY, secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) throw new Error("Cloudinary is not configured.");
  return { cloud, key, secret };
}

async function cloudinaryUpload(buf: Buffer, key: string): Promise<string> {
  const { cloud, key: apiKey, secret } = cloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `avora-print/${key.replace(/\.[^.]+$/, "")}`;
  const toSign = `public_id=${publicId}&timestamp=${timestamp}&type=authenticated`;
  const signature = crypto.createHash("sha1").update(toSign + secret).digest("hex");
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buf)]));
  form.append("public_id", publicId);
  form.append("timestamp", String(timestamp));
  form.append("type", "authenticated");
  form.append("api_key", apiKey);
  form.append("signature", signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/raw/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Cloudinary upload failed (${res.status})`);
  const json = (await res.json()) as { public_id: string; format?: string };
  return `cloudinary:${json.public_id}${json.format ? "." + json.format : ""}`;
}

function cloudinarySignedUrl(publicId: string) {
  const { cloud, secret } = cloudinaryEnv();
  const sig = crypto.createHash("sha1").update(publicId + secret).digest("base64url").slice(0, 8);
  return `https://res.cloudinary.com/${cloud}/raw/authenticated/s--${sig}--/${publicId}`;
}
