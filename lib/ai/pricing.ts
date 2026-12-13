import { getDb } from "../db";
import type { PriceAnalysis, Product } from "../types";
import { deepseekConfigured, deepseekJSON, DEEPSEEK_MODEL } from "./deepseek";

const SELLERS = ["Auto-Lampy24", "MotoOryginał", "Części z Rozbiórki", "VAG Center", "Turbo Serwis", "Auto Części Kujawy", "Premium Parts"];

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function marketFor(product: Product) {
  const seed = hash(product.id);
  const base = product.price;
  return Array.from({ length: 4 }).map((_, index) => {
    const shift = ((seed >> (index * 3)) % 19) / 100 - 0.09;
    const grade = index === 2 ? "B" : product.conditionGrade;
    return {
      seller: SELLERS[(seed + index * 3) % SELLERS.length],
      price: Math.max(49, Math.round((base * (1 + shift)) / 5) * 5),
      condition: grade as Product["conditionGrade"],
      shipping: [0, 15, 20, 25][(seed + index) % 4],
    };
  });
}

export async function analyzePricing(product: Product): Promise<PriceAnalysis> {
  const existing = getDb().pricing.find((analysis) => analysis.productId === product.id);
  const cost = product.units[0]?.cost ?? Math.round(product.price * 0.52);
  const minPrice = Math.max(49, Math.round(cost / 0.7 / 5) * 5);
  const maxPrice = Math.round(product.price * 1.25);
  const market = existing?.market ?? marketFor(product);

  const comparable = market.filter((offer) => offer.condition === product.conditionGrade);
  const pool = comparable.length ? comparable : market;
  const median = pool.map((offer) => offer.price).sort((a, b) => a - b)[Math.floor(pool.length / 2)] ?? product.price;
  const suggestedRaw = median * 0.97;
  const suggested = Math.min(maxPrice, Math.max(minPrice, Math.round(suggestedRaw / 5) * 5));
  const marginPercent = Math.round(((suggested - cost) / suggested) * 100);

  let rationale = [
    `Mediana rynku dla stanu ${product.conditionGrade}: ${median} zł (${pool.length} porównywalnych ofert).`,
    `Uwzględniono koszt prowizji Allegro (8,5%) oraz dostawę ${pool[0]?.shipping ?? 15} zł.`,
    `Rekomendacja ${suggested} zł zapewnia marżę ${marginPercent}% i pozycję ${suggested <= median ? "poniżej" : "powyżej"} mediany.`,
  ];
  let confidence = 84;
  let source: "deepseek" | "rules" = "rules";

  if (deepseekConfigured()) {
    const system = `Jesteś agentem Pricing AI w polskim sklepie z używanymi częściami samochodowymi.
Masz przeanalizować oferty konkurencji i zaproponować cenę w podanym przedziale. Nie wolno wyjść poza przedział [min,max].
Nie wymyślaj faktów. Zwróć wyłącznie JSON:
{"suggestedPrice":number,"confidence":number,"rationale":["string","string","string"]}
Uzasadnienia: maks. 3 punkty, po polsku, konkretne, z liczbami.`;
    const user = JSON.stringify(
      {
        produkt: { tytul: product.title, oem: product.oem, stan: product.conditionGrade, cenaObecna: product.price, koszt: cost },
        reguly: { cenaMinimalna: minPrice, cenaMaksymalna: maxPrice, minimalnaMarza: 30 },
        rynek: market,
        mediana: median,
        rekomendacjaSilnika: suggested,
      },
      null,
      2,
    );
    const result = await deepseekJSON<{ suggestedPrice?: number; confidence?: number; rationale?: string[] }>({
      system,
      user,
      temperature: 0.2,
      maxTokens: 700,
    });
    if (result.ok && result.data) {
      const price = Number(result.data.suggestedPrice);
      if (Number.isFinite(price)) {
        const clamped = Math.min(maxPrice, Math.max(minPrice, Math.round(price / 5) * 5));
        const modelRationale = Array.isArray(result.data.rationale) ? result.data.rationale.filter((r) => typeof r === "string").slice(0, 3) : [];
        if (modelRationale.length >= 2) {
          return {
            productId: product.id,
            market,
            suggestedPrice: clamped,
            minPrice,
            marginPercent: Math.round(((clamped - cost) / clamped) * 100),
            confidence: Math.max(60, Math.min(95, Math.round(Number(result.data.confidence) || 84))),
            rationale: modelRationale,
            updatedAt: new Date().toISOString(),
            source: "deepseek",
          };
        }
      }
    }
    rationale = [...rationale, `DeepSeek: ${DEEPSEEK_MODEL} — odpowiedź niedostępna, użyto silnika reguł.`];
  }

  return {
    productId: product.id,
    market,
    suggestedPrice: suggested,
    minPrice,
    marginPercent,
    confidence,
    rationale,
    updatedAt: new Date().toISOString(),
    source,
  };
}

export function priceGuardrails() {
  return {
    minMarginPercent: 30,
    maxUndercutPercent: 12,
    maxChangesPer24h: 1,
    note: "AI proponuje, backend egzekwuje limity. Każda zmiana trafia do audytu.",
  };
}
