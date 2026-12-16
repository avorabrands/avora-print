import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { clientIp, rateLimit, sameOrigin } from "@/lib/security";
import { usesBlob } from "@/lib/storage";
import { BLOB_PATH, UPLOAD_PURPOSES, uploadLimits, uploadOwner } from "@/lib/upload-rules";

export const runtime = "nodejs";

/** Tells the uploader whether to send files straight to Vercel Blob, and the caller's upload folder. */
export async function GET() {
  if (!usesBlob()) return NextResponse.json({ blob: false });
  const owner = await uploadOwner(true);
  return NextResponse.json({ blob: true, prefix: owner?.prefix }, { headers: { "Cache-Control": "private, no-store" } });
}

/**
 * Issues a short-lived, single-file upload token so the browser can send a print file straight to the
 * private Blob store (no 4.5 MB function limit). The file is only attached to anything after
 * /api/upload/blob/finalize has checked its real type.
 */
export async function POST(req: Request) {
  if (!usesBlob()) return NextResponse.json({ error: "Not available." }, { status: 404 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const body = (await req.json().catch(() => null)) as HandleUploadBody | null;
  if (!body || body.type !== "blob.generate-client-token") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!rateLimit(`upload:${clientIp(await headers())}`, 30, 10 * 60_000)) throw new Error("Too many uploads. Please wait a few minutes.");
        const purpose = (() => { try { return String(JSON.parse(clientPayload ?? "{}").purpose ?? "artwork"); } catch { return ""; } })();
        if (!UPLOAD_PURPOSES.has(purpose)) throw new Error("Invalid upload type.");
        const owner = await uploadOwner(true);
        const m = BLOB_PATH.exec(pathname);
        if (!owner || !m || !pathname.startsWith(owner.prefix)) throw new Error("Invalid upload path.");
        const limits = await uploadLimits(purpose);
        if (!limits.allowed.includes(m[1])) throw new Error(`.${m[1]} files aren't supported.`);
        return { maximumSizeInBytes: limits.maxBytes, addRandomSuffix: false, allowOverwrite: false, validUntil: Date.now() + 15 * 60_000 };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload could not start." }, { status: 400 });
  }
}
