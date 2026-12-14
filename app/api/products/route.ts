import { NextResponse } from "next/server";
import { createProduct, getDb, type NewProductInput } from "@/lib/db";
import type { AIInsight, CategoryKey, Channels, ConditionGrade, ProductSpec, VehicleFitment } from "@/lib/types";

const CATEGORIES: CategoryKey[] = [
  "reflektory",
  "lampy-tylne",
  "alternatory",
  "rozruszniki",
  "zderzaki",
  "lusterka",
  "turbo",
  "elektronika",
  "zawieszenie",
  "chlodnice",
  "inne",
];

export async function GET() {
  const db = getDb();
  return NextResponse.json({ products: db.products, count: db.products.length });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<NewProductInput> & {
      publish?: boolean;
      channels?: Channels;
      image?: string;
      images?: string[];
    };

    if (!body.title || !body.oem || !body.category || typeof body.price !== "number" || body.price <= 0) {
      return NextResponse.json({ error: "Brakuje wymaganych danych: tytuł, OEM, kategoria, cena." }, { status: 400 });
    }
    if (!CATEGORIES.includes(body.category)) {
      return NextResponse.json({ error: "Nieprawidłowa kategoria." }, { status: 400 });
    }

    const publish = Boolean(body.publish);
    const channels: Channels = publish
      ? {
          store: body.channels?.store ?? true,
          allegro: body.channels?.allegro ?? true,
          social: body.channels?.social ?? false,
        }
      : { store: false, allegro: false, social: false };

    const safeImages = Array.isArray(body.images)
      ? body.images.filter((image) => typeof image === "string" && image.startsWith("/"))
      : [];
    const image = typeof body.image === "string" && body.image.startsWith("/") ? body.image : undefined;

    const product = await createProduct({
      title: body.title.trim(),
      allegroCategoryPath:
        typeof (body as { allegroCategoryPath?: unknown }).allegroCategoryPath === "string"
          ? String((body as { allegroCategoryPath?: unknown }).allegroCategoryPath).trim()
          : undefined,
      shortTitle: (body.shortTitle ?? body.title).trim(),
      category: body.category,
      oem: body.oem.trim().toUpperCase(),
      oemAlt: Array.isArray(body.oemAlt) ? body.oemAlt.filter((value) => typeof value === "string") : [],
      brand: body.brand?.trim() || "Do uzupełnienia",
      partBrand: body.partBrand?.trim() || undefined,
      donor: body.donor ?? null,
      conditionGrade: (body.conditionGrade as ConditionGrade) ?? "B",
      side: body.side ?? null,
      color: body.color ?? null,
      price: Math.round(body.price),
      compareAtPrice: body.compareAtPrice ?? null,
      description: body.description,
      shortDescription: body.shortDescription,
      specs: (body.specs as ProductSpec[]) ?? [],
      fitment: (body.fitment as VehicleFitment[]) ?? [],
      damageNotes: body.damageNotes ?? [],
      images: safeImages.length ? safeImages : image ? [image] : undefined,
      status: publish ? "active" : "review",
      channels,
      ai: body.ai as AIInsight | undefined,
      location: body.location,
      weightKg: body.weightKg,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Nie udało się utworzyć produktu." }, { status: 500 });
  }
}
