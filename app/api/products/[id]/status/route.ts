import { NextResponse } from "next/server";
import { getProductById, setProductStatus } from "@/lib/db";
import type { Channels, ProductStatus } from "@/lib/types";

const STATUSES: ProductStatus[] = ["draft", "review", "active", "sold", "archived"];

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const product = getProductById(id);
    if (!product) return NextResponse.json({ error: "Produkt nie istnieje" }, { status: 404 });
    const body = (await request.json()) as { status?: ProductStatus; channels?: Channels };
    if (!body.status || !STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Nieprawidłowy status." }, { status: 400 });
    }
    const updated = await setProductStatus(id, body.status, body.channels);
    return NextResponse.json({ product: updated });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Nie udało się zmienić statusu." }, { status: 500 });
  }
}
