import { getDeepSeekRuntimeConfig } from "./credentials";
import type { PartAnalysis } from "./openai";

export interface PriceSuggestion {
  suggested: number;
  min: number;
  max: number;
  count: number;
  basis: string;
  source: "allegro" | "katalog";
}

const PRICE_RE = /(\d{1,3}(?:[\s\u00a0]\d{3})*(?:[.,]\d{1,2})?)\s*(?:zł|PLN)/gi;

function parsePrice(raw: string) {
  const value = Number(raw.replace(/[\s\u00a0]/g, "").replace(",", "."));
  return Number.isFinite(value) ? value : 0;
}

function normalize(value: string) {
  return String(value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

interface SearchItem {
  title?: string;
  url?: string;
  summary?: string;
  content?: string;
}

async function searchDeepSeek(query: string): Promise<SearchItem[]> {
  const config = getDeepSeekRuntimeConfig();
  if (!config.apiKey) return [];
  const base = config.baseUrl.replace(/\/+$/, "").replace(/\/v1$/, "");
  const response = await fetch(`${base}/v1/tools/search`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, count: 10, need_content: true }),
    signal: AbortSignal.timeout(40_000),
  });
  if (!response.ok) return [];
  const data = (await response.json()) as { results?: SearchItem[] };
  return data.results ?? [];
}

function partWords(analysis: PartAnalysis) {
  return analysis.partName
    .toLowerCase()
    .split(/[^a-ząćęłńóśźż0-9]+/i)
    .filter((word) => word.length >= 4);
}

function percentile(sorted: number[], ratio: number) {
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * ratio)));
  return sorted[index];
}

/**
 * Propozycja ceny na podstawie ofert Allegro (DeepSeek Search, ceny wyciągane z treści stron).
 * Preferuje oferty z tym samym numerem OEM; jeśli ich brak — szuka po nazwie części i aucie.
 */
export async function estimateAllegroPrice(analysis: PartAnalysis): Promise<PriceSuggestion | null> {
  const oemNorm = normalize(analysis.oem);
  const brand = analysis.brand.toLowerCase();
  const model = analysis.model.toLowerCase();
  const words = partWords(analysis);

  const queries: { query: string; mode: "oem" | "keywords" }[] = [];
  if (analysis.oem) queries.push({ query: `site:allegro.pl ${analysis.oem}`, mode: "oem" });
  const keywords = [analysis.partName, analysis.brand, analysis.model].filter(Boolean).join(" ").trim();
  if (keywords) queries.push({ query: `site:allegro.pl ${keywords}`, mode: "keywords" });

  const prices: number[] = [];
  let offers = 0;
  let archived = 0;

  for (const { query, mode } of queries) {
    let results: SearchItem[] = [];
    try {
      results = await searchDeepSeek(query);
    } catch {
      results = [];
    }

    for (const item of results) {
      const url = item.url ?? "";
      if (!/allegro\.pl/i.test(url)) continue;
      const title = (item.title ?? "").toLowerCase();
      const text = [item.title, item.summary, item.content].filter(Boolean).join(" ");
      const relevant =
        mode === "oem"
          ? normalize(text).includes(oemNorm)
          : (brand ? title.includes(brand) || title.includes(brand === "volkswagen" ? "vw" : brand) : true) &&
            (model ? title.includes(model.split(" ")[0]) : true) &&
            words.some((word) => title.includes(word));

      if (!relevant) continue;
      const found = [
        ...new Set([...text.matchAll(PRICE_RE)].map((match) => parsePrice(match[1]))),
      ].filter((price) => price >= 5 && price <= 50_000);
      if (found.length === 0) continue;
      offers += 1;
      if (/archiwum\.allegro\.pl/i.test(url)) archived += 1;
      for (const price of found.slice(0, 3)) prices.push(price);
    }

    if (mode === "oem" && prices.length >= 3) break;
  }

  if (prices.length === 0) return null;
  const sorted = [...prices].sort((a, b) => a - b);
  const median = percentile(sorted, 0.5);
  const min = percentile(sorted, 0.25);
  const max = percentile(sorted, 0.75);
  return {
    suggested: Math.max(1, Math.round(median / 5) * 5),
    min,
    max,
    count: offers,
    basis: `Allegro: ${offers} ofert${archived ? ` (w tym ${archived} archiwalnych)` : ""}, mediana ${Math.round(median)} zł`,
    source: "allegro",
  };
}
