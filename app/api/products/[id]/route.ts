import { NextResponse } from "next/server";
import { getProductById, setProductStatus, updateProduct } from "@/lib/db";
import type { Channels, Product } from "@/lib/types";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const product = getProductById(id);
  if (!product) return NextResponse.json({ error: "Produkt nie istnieje" }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const existing = getProductById(id);
    if (!existing) return NextResponse.json({ error: "Produkt nie istnieje" }, { status: 404 });

    const body = (await request.json()) as Partial<Product> & { publishChannels?: Channels };
    if (body.status && !body.publishChannels) {
      const product = await setProductStatus(id, body.status, body.channels);
      return NextResponse.json({ product });
    }

    const allowed: (keyof Product)[] = [
      "title",
      "shortTitle",
      "description",
      "shortDescription",
      "price",
      "compareAtPrice",
      "conditionGrade",
      "side",
      "color",
      "specs",
      "damageNotes",
      "fitment",
      "location",
      "channels",
      "oem",
      "oemAlt",
      "partBrand",
    ];
    const patch: Partial<Product> = {};
    for (const key of allowed) {
      if (body[key] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (patch as any)[key] = body[key];
      }
    }
    if (patch.price !== undefined) {
      if (typeof patch.price !== "number" || patch.price <= 0) {
        return NextResponse.json({ error: "Cena musi być większa od zera." }, { status: 400 });
      }
      patch.price = Math.round(patch.price);
    }
    if (body.status) patch.status = body.status;
    const product = await updateProduct(id, patch);
    return NextResponse.json({ product });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Nie udało się zaktualizować produktu." }, { status: 500 });
  }
}
