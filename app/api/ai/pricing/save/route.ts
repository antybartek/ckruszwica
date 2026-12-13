import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import type { ConditionGrade, PriceAnalysis } from "@/lib/types";

/**
 * Zapis analizy wygenerowanej przez POST /api/ai/pricing.
 * Istniejący endpoint /api/ai/pricing zwraca wynik bez zapisu do bazy — ten routes
 * domyka pętlę, żeby rekomendacja przeżyła odświeżenie strony i trafiła do audytu.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { productId?: string; analysis?: Partial<PriceAnalysis> };
    if (!body.productId || !body.analysis) {
      return NextResponse.json({ error: "Brak productId lub analizy." }, { status: 400 });
    }

    const input = body.analysis;
    const suggestedPrice = Number(input.suggestedPrice);
    const minPrice = Number(input.minPrice);
    const marginPercent = Number(input.marginPercent);
    const confidence = Number(input.confidence);

    if (!Number.isFinite(suggestedPrice) || suggestedPrice <= 0) {
      return NextResponse.json({ error: "Nieprawidłowa cena sugerowana." }, { status: 400 });
    }
    if (!Number.isFinite(minPrice) || minPrice <= 0) {
      return NextResponse.json({ error: "Nieprawidłowa cena minimalna." }, { status: 400 });
    }
    if (!Number.isFinite(marginPercent) || !Number.isFinite(confidence)) {
      return NextResponse.json({ error: "Nieprawidłowe metryki analizy." }, { status: 400 });
    }
    const market = Array.isArray(input.market)
      ? input.market
          .filter(
            (offer) =>
              offer &&
              typeof offer.seller === "string" &&
              Number.isFinite(Number(offer.price)) &&
              Number(offer.price) > 0 &&
              ["A", "B", "C"].includes(String(offer.condition)),
          )
          .slice(0, 12)
          .map((offer) => ({
            seller: String(offer.seller),
            price: Math.round(Number(offer.price)),
            condition: String(offer.condition) as ConditionGrade,
            shipping: Math.max(0, Math.round(Number(offer.shipping) || 0)),
          }))
      : [];
    if (market.length === 0) {
      return NextResponse.json({ error: "Analiza bez ofert konkurencji." }, { status: 400 });
    }

    const rationale = Array.isArray(input.rationale)
      ? input.rationale.filter((item): item is string => typeof item === "string").slice(0, 6)
      : [];

    const saved = await mutate((db) => {
      const product = db.products.find((entry) => entry.id === body.productId);
      if (!product) return null;

      const entry: PriceAnalysis = {
        productId: product.id,
        market,
        suggestedPrice: Math.round(suggestedPrice),
        minPrice: Math.round(minPrice),
        marginPercent: Math.round(marginPercent),
        confidence: Math.max(0, Math.min(100, Math.round(confidence))),
        rationale,
        updatedAt: new Date().toISOString(),
        source: input.source === "deepseek" ? "deepseek" : "rules",
      };

      const index = db.pricing.findIndex((analysis) => analysis.productId === product.id);
      if (index >= 0) db.pricing[index] = entry;
      else db.pricing.unshift(entry);

      db.audit.unshift({
        id: `a_${Date.now()}`,
        at: entry.updatedAt,
        actor: "Pricing AI",
        action: "Analiza cenowa",
        entity: product.sku,
        detail: `Rekomendacja ${entry.suggestedPrice} zł, marża ${entry.marginPercent}%, ${market.length} ofert (${entry.source === "deepseek" ? "DeepSeek" : "reguły"})`,
        channel: "allegro",
      });
      return entry;
    });

    if (!saved) return NextResponse.json({ error: "Produkt nie istnieje." }, { status: 404 });
    return NextResponse.json({ analysis: saved });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się zapisać analizy." },
      { status: 500 },
    );
  }
}
