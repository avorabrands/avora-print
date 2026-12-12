import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { readFile } from "@/lib/storage";

export const runtime = "nodejs";

/** Public media (product & banner images uploaded in the admin). Customer uploads are never served here. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const [f] = await db.select().from(files).where(and(eq(files.id, id), eq(files.purpose, "product-image")));
  if (!f) return new NextResponse("Not found", { status: 404 });
  const buf = await readFile(f.storageKey);
  if (!buf) return new NextResponse("Gone", { status: 410 });
  return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": f.mimeType, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
