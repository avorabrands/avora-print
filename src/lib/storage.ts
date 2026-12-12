import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

/**
 * Private file storage for artwork, references and proofs.
 * STORAGE_DRIVER=local (default) stores files under UPLOAD_DIR (default ./uploads), outside /public.
 * STORAGE_DRIVER=cloudinary uploads as authenticated raw assets (CLOUDINARY_* env vars).
 * Files are only ever served through /api/files/[id], which checks ownership.
 */

const driver = process.env.STORAGE_DRIVER ?? "local";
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
  if (driver === "cloudinary") return cloudinaryUpload(buf, key);
  const full = path.join(/*turbopackIgnore: true*/ uploadDir, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, buf);
  return `local:${key}`;
}

export async function readFile(storageKey: string): Promise<Buffer | null> {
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

export async function deleteFile(storageKey: string) {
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
