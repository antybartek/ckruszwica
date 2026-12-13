import { NextResponse } from "next/server";
import { displayCode, queryShoperCatalog, shoperCatalogReady } from "@/lib/shoper/catalog";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || !shoperCatalogReady()) return NextResponse.json({ results: [] });

  const { items } = queryShoperCatalog({ q, page: 1, pageSize: 6 });
  const results = items.map((product) => ({
    id: product.id,
    title: product.name,
    code: displayCode(product.code),
    price: product.price,
    image: product.img,
    stock: product.stock,
    producer: product.producer,
  }));

  return NextResponse.json({ results, query: q });
}
