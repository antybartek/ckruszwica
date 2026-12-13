import { NextResponse } from "next/server";
import { analyzePricing } from "@/lib/ai/pricing";
import { getProductById } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { productId } = (await request.json()) as { productId?: string };
    if (!productId) return NextResponse.json({ error: "Brak productId" }, { status: 400 });
    const product = getProductById(productId);
    if (!product) return NextResponse.json({ error: "Produkt nie istnieje" }, { status: 404 });
    const analysis = await analyzePricing(product);
    return NextResponse.json({ analysis });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Błąd wyceny" }, { status: 500 });
  }
}
