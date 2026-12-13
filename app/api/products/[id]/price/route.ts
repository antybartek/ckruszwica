import { NextResponse } from "next/server";
import { applyPrice, getProductById } from "@/lib/db";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { price?: number };
    const product = getProductById(id);
    if (!product) return NextResponse.json({ error: "Produkt nie istnieje" }, { status: 404 });
    if (typeof body.price !== "number" || body.price <= 0) {
      return NextResponse.json({ error: "Nieprawidłowa cena." }, { status: 400 });
    }
    const updated = await applyPrice(id, Math.round(body.price));
    return NextResponse.json({ product: updated });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Nie udało się zmienić ceny." }, { status: 500 });
  }
}
