import { NextResponse } from "next/server";
import { analyzeProduct, type AnalyzeProductInput } from "@/lib/ai/product";
import type { CategoryKey, ConditionGrade } from "@/lib/types";

export const maxDuration = 40;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeProductInput & { imageCount?: number };
    const input: AnalyzeProductInput = {
      oem: typeof body.oem === "string" ? body.oem : "",
      notes: typeof body.notes === "string" ? body.notes : "",
      category: (body.category as CategoryKey) || undefined,
      side: body.side === "lewa" || body.side === "prawa" ? body.side : null,
      color: typeof body.color === "string" ? body.color : undefined,
      partBrand: typeof body.partBrand === "string" ? body.partBrand : undefined,
      grade: (body.grade as ConditionGrade) || undefined,
      vehicle: body.vehicle && typeof body.vehicle === "object" ? body.vehicle : undefined,
      images: Array.from({ length: Math.max(0, Math.min(10, Number(body.imageCount) || 0)) }, (_, index) => `photo-${index + 1}`),
    };
    if (!input.oem && !input.vehicle?.model && !input.notes && !input.category) {
      return NextResponse.json({ error: "Podaj numer OEM, pojazd lub kategorię, aby rozpocząć analizę." }, { status: 400 });
    }
    const analysis = await analyzeProduct(input);
    return NextResponse.json({ analysis });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się wykonać analizy." },
      { status: 500 },
    );
  }
}
