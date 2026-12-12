import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { can, getCurrentUser, isStaff } from "@/lib/auth";
import { putFile, sniffMatches, ALLOWED_EXT } from "@/lib/storage";
import { sameOrigin } from "@/lib/security";

export const runtime = "nodejs";

/** Staff uploads: proofs (private) and product/banner images (public via /api/media). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user || !isStaff(user.role)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const form = await req.formData();
  const file = form.get("file");
  const purpose = String(form.get("purpose") ?? "");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file." }, { status: 400 });
  if (purpose === "product-image" && !(can(user.role, "products") || can(user.role, "content"))) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (purpose === "proof" && !can(user.role, "artwork")) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (!["proof", "product-image"].includes(purpose)) return NextResponse.json({ error: "Invalid purpose." }, { status: 400 });
  if (file.size > 50 * 1048576) return NextResponse.json({ error: "Max 50 MB." }, { status: 413 });
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowed = purpose === "product-image" ? ["jpg", "jpeg", "png", "webp"] : ["pdf", "png", "jpg", "jpeg"];
  if (!allowed.includes(ext) || !ALLOWED_EXT[ext]) return NextResponse.json({ error: `Use ${allowed.join(", ").toUpperCase()}.` }, { status: 415 });
  const buf = Buffer.from(await file.arrayBuffer());
  if (!sniffMatches(ext, buf)) return NextResponse.json({ error: "File content doesn't match its extension." }, { status: 415 });
  const storageKey = await putFile(buf, ext);
  const [row] = await db.insert(files).values({ userId: user.id, originalName: file.name.replace(/[^\w.\- ()]/g, "_").slice(0, 140), mimeType: ALLOWED_EXT[ext][0], size: file.size, storageKey, purpose }).returning({ id: files.id, name: files.originalName, size: files.size });
  return NextResponse.json({ file: row, url: purpose === "product-image" ? `/api/media/${row.id}` : `/api/files/${row.id}` });
}
