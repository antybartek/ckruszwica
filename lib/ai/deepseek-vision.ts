import { ANALYSIS_SYSTEM, normalizeAnalysis, type OemWebCheck, type PartAnalysisResult } from "./openai";
import { getDeepSeekRuntimeConfig } from "./credentials";
import type { PartImage } from "./openai";
import { MAKES, MODELS } from "@/lib/catalog";

const JSON_SHAPE =
  "Zwróć WYŁĄCZNIE obiekt JSON z kluczami: partName (string), title (string, 12-75 znaków, min. 3 słowa), oem (string, bez spacji/kropek), oemAlt (string[]), visibleCodes (string[], wszystkie widoczne kody z naklejek/nadruków), brand (string), model (string), yearRange (string), color (string), side (\"lewa\"|\"prawa\"|\"przód\"|\"tył\"|\"\"), sideFront (\"\"|\"przód\"|\"tył\"), sideHand (\"\"|\"lewa\"|\"prawa\"), conditionGrade (\"A\"|\"B\"|\"C\"), conditionNotes (string), damageNotes (string[]), attributes ({\"label\":string,\"value\":string}[]), shortDescription (string), description (string), allegroDescriptionHtml (string, tylko tagi h1 h2 p ul ol li b), seoKeywords (string[]), categoryKey (jedna z: reflektory, lampy-tylne, alternatory, rozruszniki, zderzaki, lusterka, turbo, elektronika, zawieszenie, chlodnice, inne), allegroCategoryPath (string), oemVisible (boolean), confidence (number 0-1).";

export function deepseekConfigured(): boolean {
  return Boolean(getDeepSeekRuntimeConfig().apiKey);
}

function endpoint(baseUrl: string, path: string) {
  const base = baseUrl.replace(/\/+$/, "").replace(/\/v1$/, "");
  return `${base}${path}`;
}

function parseJson<T>(content: string): T {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const text = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
  return JSON.parse(text) as T;
}

interface DeepSeekResponse {
  choices?: { message?: { content?: string } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

/** Analiza wizyjna zdjęć części przez DeepSeek (deepseek-flash, tryb bez „myślenia”). */
export async function analyzePartImages(images: PartImage[], notes = ""): Promise<PartAnalysisResult> {
  const config = getDeepSeekRuntimeConfig();
  if (!config.apiKey) throw new Error("Brak DEEPSEEK_API_KEY.");

  const model = process.env.DEEPSEEK_VISION_MODEL || "deepseek-flash";

  const content: Array<Record<string, unknown>> = [
    {
      type: "text",
      text: `Przeanalizuj zdjęcia części samochodowej (${images.length} szt.).
Uwagi sprzedawcy: ${notes || "brak"}.
Uzupełnij wszystkie pola. Numer OEM podawaj tylko, gdy jest widoczny na zdjęciu lub w uwagach.
${JSON_SHAPE}`,
    },
    ...images.map((image) => ({ type: "image_url", image_url: { url: image.dataUrl } })),
  ];

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch(endpoint(config.baseUrl, "/chat/completions"), {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        thinking: { type: "disabled" },
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: ANALYSIS_SYSTEM },
          { role: "user", content },
        ],
      }),
      signal: AbortSignal.timeout(150_000),
    });

    if (response.ok) {
      const data = (await response.json()) as DeepSeekResponse;
      const parsed = parseJson<Parameters<typeof normalizeAnalysis>[0]>(data.choices?.[0]?.message?.content ?? "{}");
      return {
        analysis: normalizeAnalysis(parsed),
        usage: {
          input: Number(data.usage?.prompt_tokens ?? 0),
          output: Number(data.usage?.completion_tokens ?? 0),
        },
      };
    }

    const body = await response.text();
    if (attempt === 1) throw new Error(`DeepSeek analiza: HTTP ${response.status} ${body.slice(0, 300)}`);
  }
  throw new Error("DeepSeek analiza: nie udało się uzyskać odpowiedzi.");
}

const MAKE_ALIASES: Record<string, string[]> = {
  Volkswagen: ["volkswagen", "vw"],
  "Mercedes-Benz": ["mercedes"],
  Citroën: ["citroen"],
};

function stripDiacritics(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").toLowerCase();
}

function countToken(text: string, token: string) {
  const clean = stripDiacritics(token).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = text.match(new RegExp(`\\b${clean}\\b`, "g"));
  return matches?.length ?? 0;
}

/** Marka/model najczęściej występujące w wynikach wyszukiwania (niezależnie od „pamięci” modelu). */
function vehicleFromResults(results: SearchResult[]): { brand: string; model: string } {
  const text = stripDiacritics(results.map((item) => `${item.title ?? ""} ${item.summary ?? ""} ${(item.content ?? "").slice(0, 400)}`).join(" "));

  // Najpierw model (paruje markę i model spójnie): np. „Fabia” → Skoda, „Tiguan” → Volkswagen.
  let model = "";
  let modelBest = 0;
  let modelBrand = "";
  for (const make of MAKES) {
    for (const candidate of [...(MODELS[make] ?? [])].sort((a, b) => b.length - a.length)) {
      const count = countToken(text, candidate);
      if (count > modelBest) {
        modelBest = count;
        model = candidate;
        modelBrand = make;
      }
    }
  }
  if (model) return { brand: modelBrand, model };

  let brand = "";
  let best = 0;
  for (const make of MAKES) {
    const aliases = MAKE_ALIASES[make] ?? [stripDiacritics(make)];
    const count = aliases.reduce((sum, alias) => sum + countToken(text, alias), 0);
    if (count > best) {
      best = count;
      brand = make;
    }
  }
  return { brand, model: "" };
}

interface SearchResult {
  title?: string;
  url?: string;
  summary?: string;
  content?: string;
}

async function webSearchDeepSeek(config: ReturnType<typeof getDeepSeekRuntimeConfig>, query: string) {
  const response = await fetch(endpoint(config.baseUrl, "/v1/tools/search"), {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, count: 5 }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) return [] as SearchResult[];
  const data = (await response.json()) as { results?: SearchResult[] };
  return data.results ?? [];
}

/**
 * Weryfikacja OEM w internecie: DeepSeek Search + deepseek-flash (bez „myślenia”).
 * Używana tylko wtedy, gdy numeru nie ma w naszym katalogu.
 */
export async function verifyOemOnline(oem: string): Promise<OemWebCheck | null> {
  const config = getDeepSeekRuntimeConfig();
  if (!config.apiKey || !oem) return null;

  try {
    const results = await webSearchDeepSeek(config, `${oem} część samochodowa`);
    if (results.length === 0) {
      return { part: "", side: "", front: "", hand: "", oemMatch: false, brand: "", model: "", summary: "Brak wyników w wyszukiwaniu." };
    }

    const snippets = results
      .slice(0, 5)
      .map((item, index) => `[${index + 1}] ${item.title ?? ""}\nURL: ${item.url ?? ""}\n${(item.summary ?? item.content ?? "").slice(0, 600)}`)
      .join("\n\n");

    const response = await fetch(endpoint(config.baseUrl, "/chat/completions"), {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_VISION_MODEL || "deepseek-flash",
        thinking: { type: "disabled" },
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Jesteś asystentem części samochodowych. Ustalasz dane WYŁĄCZNIE z podanych wyników wyszukiwania — nie korzystaj z pamięci o numerze OEM. Markę i model auta przepisuj z wyników (np. 'VW Tiguan' → brand 'Volkswagen', model 'Tiguan'; 'Skoda Fabia' → 'Skoda', 'Fabia'). Jeśli wyniki nie podają marki/modelu, zostaw puste. Jeżeli wyniki nie dotyczą tego numeru OEM, ustaw oemMatch=false. Uwaga na tłumaczenia: 'AHM', 'Anhängermodul', 'Trailer Towing Control Module', 'module d'attelage', 'modul přívěsu' to MODUŁ HAKA (przyczepy) — nie nazywaj go modułem deski rozdzielczej. side = przód/tył/lewa/prawa (albo pusty), front = przód/tył, hand = lewa/prawa. Odpowiedz JSON: {\"part\":string,\"side\":string,\"front\":string,\"hand\":string,\"oemMatch\":boolean,\"brand\":string,\"model\":string,\"summary\":string}",
          },
          { role: "user", content: `Numer OEM: ${oem}\n\nWyniki wyszukiwania:\n${snippets}` },
        ],
      }),
      signal: AbortSignal.timeout(90_000),
    });

    if (!response.ok) return { part: "", side: "", front: "", hand: "", oemMatch: false, brand: "", model: "", summary: "Weryfikacja internetowa nie powiodła się." };

    const data = (await response.json()) as DeepSeekResponse;
    const parsed = parseJson<{ part?: string; side?: string; front?: string; hand?: string; oemMatch?: boolean; brand?: string; model?: string; summary?: string }>(
      data.choices?.[0]?.message?.content ?? "{}",
    );
    const front = parsed.front === "przód" || parsed.front === "tył" ? parsed.front : "";
    const hand = parsed.hand === "lewa" || parsed.hand === "prawa" ? parsed.hand : "";
    const vehicle = vehicleFromResults(results);
    return {
      part: String(parsed.part ?? ""),
      side: String(parsed.side ?? ""),
      front,
      hand,
      oemMatch: Boolean(parsed.oemMatch),
      brand: vehicle.brand || String(parsed.brand ?? ""),
      model: vehicle.model || String(parsed.model ?? ""),
      summary: String(parsed.summary ?? ""),
    };
  } catch {
    return null;
  }
}
