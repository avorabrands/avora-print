import { NextResponse } from "next/server";
import { listProducts, getCategoryTree } from "@/lib/catalog";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 60) ?? "";
  if (q.length < 2) return NextResponse.json({ hits: [] });
  const tree = await getCategoryTree();
  const cats = tree.flatMap((t) => [t, ...t.children]).filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 3);
  const { items } = await listProducts({ q, perPage: 6 });
  return NextResponse.json({
    hits: [
      ...cats.map((c) => ({ type: "category", slug: c.slug, name: c.name, image: c.image ?? "", category: "" })),
      ...items.map((p) => ({ type: "product", slug: p.slug, name: p.name, image: p.images[0]?.url ?? "", category: p.categoryName })),
    ],
  });
}
