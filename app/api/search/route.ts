import { NextResponse } from "next/server";
import { getStoreProducts, availableCount } from "@/lib/db";
import { matchesQuery } from "@/lib/search";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ results: [] });

  const results = getStoreProducts()
    .filter((product) => matchesQuery(product, q))
    .slice(0, 6)
    .map((product) => ({
      id: product.id,
      slug: product.slug,
      title: product.shortTitle,
      sku: product.sku,
      oem: product.oem,
      price: product.price,
      image: product.images[0],
      category: product.category,
      available: availableCount(product),
      donor: product.donor ? `${product.brand} ${product.donor.model}` : product.brand,
    }));

  return NextResponse.json({ results, query: q });
}
