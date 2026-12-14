import { NextResponse } from "next/server";
import { getAllAllegroCategories, searchAllegroCategories } from "@/lib/allegro/categories";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const all = getAllAllegroCategories();
  if (!query) {
    return NextResponse.json({ count: all.length, categories: all });
  }
  const limit = Math.min(300, Math.max(1, Number(url.searchParams.get("limit") ?? 80) || 80));
  return NextResponse.json({ count: all.length, categories: searchAllegroCategories(query, limit) });
}
