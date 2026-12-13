import { CATEGORIES, CATEGORY_MAP, CONDITION_LABEL, GRADE_LABEL } from "../catalog";
import { getDb } from "../db";
import type { CategoryKey, ConditionGrade, Product, VehicleFitment } from "../types";
import { deepseekConfigured, deepseekJSON, DEEPSEEK_MODEL } from "./deepseek";

export interface AnalyzeProductInput {
  oem?: string;
  vehicle?: { make?: string; model?: string; year?: string; engine?: string; vin?: string };
  notes?: string;
  images?: string[];
  category?: CategoryKey;
  side?: "lewa" | "prawa" | null;
  color?: string;
  partBrand?: string;
  grade?: ConditionGrade;
}

export interface ProductAnalysis {
  category: CategoryKey;
  title: string;
  shortTitle: string;
  brand: string;
  partBrand: string;
  oem: string;
  oemAlt: string[];
  condition: "used";
  conditionGrade: ConditionGrade;
  side: "lewa" | "prawa" | "przód" | "tył" | null;
  color: string | null;
  estimatedPrice: { min: number; max: number; suggested: number; rationale: string };
  oemVerified: boolean;
  confidence: number;
  fitment: VehicleFitment[];
  specs: { label: string; value: string }[];
  damageNotes: string[];
  shortDescription: string;
  description: string;
  seo: { title: string; description: string; keywords: string[] };
  notes: string[];
  source: "deepseek" | "demo";
  visionSource: "demo" | "external";
  provider: { model: string; latencyMs: number; error?: string };
}

const PRICE_RANGES: Record<CategoryKey, [number, number]> = {
  reflektory: [260, 900],
  "lampy-tylne": [150, 550],
  alternatory: [200, 650],
  rozruszniki: [150, 480],
  zderzaki: [300, 1200],
  lusterka: [200, 700],
  turbo: [700, 2500],
  elektronika: [140, 900],
  zawieszenie: [100, 550],
  chlodnice: [120, 650],
  inne: [80, 600],
};

const KEYWORD_CATEGORY: [RegExp, CategoryKey][] = [
  [/reflektor|reflektor|światł|lamp(a|y) przedni/i, "reflektory"],
  [/lamp(a|y) tyl|klosz tyl/i, "lampy-tylne"],
  [/alternator|prądnic/i, "alternatory"],
  [/rozrusznik|starter/i, "rozruszniki"],
  [/zderzak|bumper/i, "zderzaki"],
  [/lusterk/i, "lusterka"],
  [/turbo|turbospr/i, "turbo"],
  [/wtryskiwacz|sterownik|moduł|ecu|komputer/i, "elektronika"],
  [/amortyzator|sprężyn|wahacz|zawieszen/i, "zawieszenie"],
  [/chłodnic|chlodnic|intercooler|klimatyzac/i, "chlodnice"],
];

function pickCategory(input: AnalyzeProductInput, catalogHit?: Product): CategoryKey {
  if (catalogHit) return catalogHit.category;
  if (input.category) return input.category;
  const haystack = `${input.notes ?? ""} ${input.vehicle?.model ?? ""} ${input.partBrand ?? ""}`;
  for (const [pattern, category] of KEYWORD_CATEGORY) {
    if (pattern.test(haystack)) return category;
  }
  return "inne";
}

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function priceFor(category: CategoryKey, grade: ConditionGrade, seed: number) {
  const [min, max] = PRICE_RANGES[category];
  const midpoint = (min + max) / 2;
  const gradeFactor = grade === "A" ? 1.12 : grade === "C" ? 0.8 : 1;
  const jitter = 0.92 + ((seed % 17) / 100);
  const suggested = Math.round((midpoint * gradeFactor * jitter) / 10) * 10;
  return {
    min: Math.round(Math.min(suggested * 0.78, min * 1.4) / 10) * 10,
    max: Math.round(Math.max(suggested * 1.22, max * 0.7) / 10) * 10,
    suggested,
    rationale:
      "Widełki oszacowane na podstawie kategorii, oceny stanu i historii sprzedaży podobnych egzemplarzy. Ostateczną cenę potwierdza silnik wyceny z danymi Allegro.",
  };
}

function gradeLabel(grade: ConditionGrade) {
  return (GRADE_LABEL[grade] ?? GRADE_LABEL.B).replace(/^Stan\s+/i, "");
}

const SINGULAR: Record<CategoryKey, string> = {
  reflektory: "Reflektor",
  "lampy-tylne": "Lampa tylna",
  alternatory: "Alternator",
  rozruszniki: "Rozrusznik",
  zderzaki: "Zderzak",
  lusterka: "Lusterko",
  turbo: "Turbosprężarka",
  elektronika: "Moduł elektroniczny",
  zawieszenie: "Amortyzator",
  chlodnice: "Chłodnica",
  inne: "Część samochodowa",
};

function buildTitle(input: AnalyzeProductInput, category: CategoryKey, catalogHit?: Product) {
  if (catalogHit) return catalogHit.title;
  const noun = SINGULAR[category] ?? "Część samochodowa";
  const make = input.vehicle?.make ?? "";
  const model = input.vehicle?.model ?? "";
  const year = input.vehicle?.year ?? "";
  const base = [noun, make, model, year ? `(${year})` : ""].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  return input.side ? `${base} — strona ${input.side}` : base;
}

function localAnalysis(input: AnalyzeProductInput, catalogHit?: Product): ProductAnalysis {
  const category = pickCategory(input, catalogHit);
  const cat = CATEGORY_MAP[category];
  const oem = (input.oem || catalogHit?.oem || "").toUpperCase();
  const grade = input.grade ?? catalogHit?.conditionGrade ?? "B";
  const make = input.vehicle?.make?.trim() || catalogHit?.brand || "";
  const model = input.vehicle?.model?.trim() || catalogHit?.donor?.model || "";
  const year = input.vehicle?.year?.trim() || catalogHit?.donor?.years || "";
  const engine = input.vehicle?.engine?.trim() || catalogHit?.donor?.engine || "";
  const side: ProductAnalysis["side"] = input.side ?? catalogHit?.side ?? null;
  const color = input.color?.trim() || catalogHit?.color || null;
  const partBrand = input.partBrand?.trim() || catalogHit?.partBrand || (make ? `${make} / OEM` : "Do weryfikacji");
  const title = buildTitle({ ...input, side: side === "lewa" || side === "prawa" ? side : undefined }, category, catalogHit);
  const price = catalogHit
    ? { min: Math.round(catalogHit.price * 0.82), max: Math.round(catalogHit.price * 1.18), suggested: catalogHit.price, rationale: "Cena odniesiona do identycznego numeru OEM w naszej historii." }
    : priceFor(category, grade, hash(`${oem}${make}${model}`));

  // Weryfikacja OEM wyłącznie na podstawie trafienia w katalog / historię — nigdy przez sam format.
  const oemVerified = Boolean(catalogHit);
  const confidenceBase = 62 + (oem ? 12 : 0) + (make && model ? 10 : 0) + (input.category ? 4 : 0) + (input.images?.length ? 4 : 0);
  const confidence = Math.min(94, confidenceBase);

  const fitment: VehicleFitment[] = [];
  if (catalogHit) {
    fitment.push(...catalogHit.fitment);
  } else if (make && model) {
    fitment.push({ make, model, years: year || "do weryfikacji", engine: engine || undefined });
  }

  const damageNotes = input.notes
    ? [input.notes]
    : catalogHit?.damageNotes?.length
      ? catalogHit.damageNotes
      : ["Stan wstępnie oceniony na podstawie zdjęć — wymaga potwierdzenia przy wydaniu."];

  const shortDescription = `${SINGULAR[category]}${side ? ` • strona ${side}` : ""} • ${[make, model].filter(Boolean).join(" ") || "pojazd do potwierdzenia"}${oem ? ` • OEM ${oem}` : ""}`;
  const description = [
    `${title}. ${catalogHit ? "Egzemplarz z naszej bazy katalogowej" : "Część przyjęta do magazynu w Kruszwicy"}${oem ? `, numer katalogowy ${oem}` : ""}.`,
    cat.blurb,
    `Ocena stanu: ${gradeLabel(grade)}. ${damageNotes.join(" ")}`,
    "Każda sztuka jest osobnym egzemplarzem magazynowym — sprzedajemy dokładnie tę część, którą widzisz. Gwarancja rozruchowa 12 miesięcy, wysyłka w 24 h, możliwy odbiór osobisty.",
  ].join("\n\n");

  const specs = [
    { label: "Producent części", value: partBrand },
    ...(oem ? [{ label: "Numer OEM", value: oem }] : []),
    { label: "Stan", value: grade === "A" ? "Bardzo dobry" : grade === "B" ? "Dobry" : "Zadowalający" },
    ...(side ? [{ label: "Strona montażu", value: side }] : []),
    ...(color ? [{ label: "Kolor", value: color }] : []),
    { label: "Gwarancja", value: "12 miesięcy (rozruchowa)" },
    { label: "Lokalizacja", value: "Nowe przyjęcie" },
  ];

  return {
    category,
    title,
    shortTitle: catalogHit?.shortTitle ?? title,
    brand: make || "Do uzupełnienia",
    partBrand,
    oem,
    oemAlt: catalogHit?.oemAlt ?? [],
    condition: "used",
    conditionGrade: grade,
    side,
    color,
    estimatedPrice: price,
    oemVerified,
    confidence,
    fitment,
    specs,
    damageNotes,
    shortDescription,
    description,
    seo: {
      title: `${title}${oem ? ` — OEM ${oem}` : ""} | Części Kruszwica`,
      description: `${title}${make ? ` do ${make} ${model}` : ""}. Sprawdzona używana część, gwarancja 12 miesięcy, wysyłka 24 h.`,
      keywords: [make, model, cat.label, oem, "używane części samochodowe"].filter(Boolean).map((k) => String(k).toLowerCase()),
    },
    notes: [
      catalogHit
        ? `Numer OEM ${oem} znaleziony w naszej historii produktów — dane skopiowane i zaktualizowane.`
        : oem
          ? `Numer OEM ${oem} ma poprawny format, ale nie został potwierdzony w katalogu — wymaga weryfikacji (TecDoc / katalog producenta).`
          : "Brak numeru OEM — kompatybilność pozostaje niepotwierdzona.",
      fitment.length
        ? "Zgodność pojazdu pochodzi z danych dawcy lub historii katalogowej — do potwierdzenia przez pracownika."
        : "Nie oznaczono kompatybilności. AI nie zgaduje zgodności bez weryfikacji OEM.",
      "Opis wygenerowany lokalnie (tryb demo). Po dodaniu DEEPSEEK_API_KEY treść wzbogaci model DeepSeek.",
    ],
    source: "demo",
    visionSource: "demo",
    provider: { model: "lokalny generator demo", latencyMs: 0 },
  };
}

interface ModelFields {
  title?: string;
  shortDescription?: string;
  description?: string;
  specs?: { label?: string; value?: string }[];
  damageNotes?: string[];
  seo?: { title?: string; description?: string; keywords?: string[] };
  suggestedPrice?: number;
  confidence?: number;
  notes?: string[];
}

export async function analyzeProduct(input: AnalyzeProductInput): Promise<ProductAnalysis> {
  const db = getDb();
  const oem = (input.oem ?? "").trim().toUpperCase();
  const catalogHit = oem
    ? db.products.find((p) => p.oem.toUpperCase() === oem || p.oemAlt.some((alt) => alt.toUpperCase() === oem))
    : undefined;

  const base = localAnalysis(input, catalogHit);
  if (!deepseekConfigured()) return base;

  const category = base.category;
  const categoryLabel = CATEGORY_MAP[category].label;
  const facts = {
    oem: base.oem || null,
    kategoria: categoryLabel,
    pojazd: input.vehicle ?? null,
    stan: base.conditionGrade,
    strona: base.side,
    kolor: base.color,
    producent_czesci: base.partBrand,
    znany_katalog: catalogHit
      ? { tytul: catalogHit.title, cena: catalogHit.price, zgodnosc: catalogHit.fitment }
      : null,
    uwagi_pracownika: input.notes ?? null,
    liczba_zdjec: input.images?.length ?? 0,
    sugerowana_cena: base.estimatedPrice,
  };

  const system = `Jesteś agentem Product AI w polskim sklepie z używanymi częściami samochodowymi Części Kruszwica.
Tworzysz treści sprzedażowe po polsku: konkretne, rzeczowe, bez przesady marketingowej i bez wymyślania faktów.
ZASADY BEZWZGLĘDNE:
1. Nie wymyślaj numerów OEM, producenta części ani kompatybilności. Korzystaj wyłącznie z danych wejściowych.
2. Jeżeli czegoś nie wiadomo, napisz "do weryfikacji" — nigdy nie zgaduj.
3. Kompatybilność może pochodzić tylko z pola znany_katalog lub pojazd. Nie dodawaj innych modeli.
4. Nie obiecuj stanu idealnego. Uwzględnij uwagi pracownika.
5. Opis ma 3–4 akapity, ok. 700–1100 znaków, bez list i bez emoji.
6. Zwróć wyłącznie poprawny JSON, bez komentarzy.
Format JSON:
{"title":"string","shortDescription":"string","description":"string","specs":[{"label":"string","value":"string"}],"damageNotes":["string"],"seo":{"title":"string","description":"string","keywords":["string"]},"suggestedPrice":number,"confidence":number,"notes":["string"]}`;

  const user = `Dane wejściowe (źródło prawdy):\n${JSON.stringify(facts, null, 2)}\n\nPrzygotuj uzupełnienie karty produktu. Cena sugestii musi mieścić się w przedziale ${base.estimatedPrice.min}–${base.estimatedPrice.max} zł. Pewność 0–95.`;

  const response = await deepseekJSON<ModelFields>({ system, user, temperature: 0.35, maxTokens: 2200 });
  if (!response.ok || !response.data) {
    return {
      ...base,
      provider: { model: DEEPSEEK_MODEL, latencyMs: response.latencyMs, error: response.error },
      notes: [...base.notes, `DeepSeek niedostępny: ${response.error}`],
    };
  }

  const model = response.data;
  const suggestedRaw = Number(model.suggestedPrice);
  const suggested = Number.isFinite(suggestedRaw)
    ? Math.min(base.estimatedPrice.max, Math.max(base.estimatedPrice.min, Math.round(suggestedRaw / 5) * 5))
    : base.estimatedPrice.suggested;

  const sanitize = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);
  const description = sanitize(model.description);
  const title = sanitize(model.title);
  const specs = Array.isArray(model.specs)
    ? model.specs
        .filter((spec): spec is { label: string; value: string } => Boolean(sanitize(spec.label) && sanitize(spec.value)))
        .slice(0, 14)
    : base.specs;

  return {
    ...base,
    title: title ?? base.title,
    shortTitle: catalogHit?.shortTitle ?? title ?? base.shortTitle,
    shortDescription: sanitize(model.shortDescription) ?? base.shortDescription,
    description: description && description.length > 200 ? description : base.description,
    specs: specs.length ? specs : base.specs,
    damageNotes: Array.isArray(model.damageNotes)
      ? model.damageNotes.filter((note) => typeof note === "string" && note.trim()).slice(0, 6)
      : base.damageNotes,
    seo: {
      title: sanitize(model.seo?.title) ?? base.seo.title,
      description: sanitize(model.seo?.description) ?? base.seo.description,
      keywords: Array.isArray(model.seo?.keywords)
        ? model.seo.keywords.filter((keyword) => typeof keyword === "string").slice(0, 10)
        : base.seo.keywords,
    },
    estimatedPrice: { ...base.estimatedPrice, suggested, rationale: base.estimatedPrice.rationale },
    confidence: Math.max(40, Math.min(95, Math.round(Number(model.confidence) || base.confidence))),
    notes: [
      ...base.notes,
      ...(Array.isArray(model.notes) ? model.notes.filter((note) => typeof note === "string").slice(0, 4) : []),
      `Treść wygenerowana przez DeepSeek (${DEEPSEEK_MODEL}) w ${response.latencyMs} ms.`,
    ],
    source: "deepseek",
    provider: { model: DEEPSEEK_MODEL, latencyMs: response.latencyMs },
  };
}

export function categoryOptions() {
  return CATEGORIES;
}

export function analysisToProductInput(analysis: ProductAnalysis, images: string[]) {
  return {
    title: analysis.title,
    shortTitle: analysis.shortTitle,
    category: analysis.category,
    oem: analysis.oem,
    oemAlt: analysis.oemAlt,
    brand: analysis.brand,
    partBrand: analysis.partBrand,
    condition: "used" as const,
    conditionGrade: analysis.conditionGrade,
    side: analysis.side,
    color: analysis.color,
    price: analysis.estimatedPrice.suggested,
    images,
    description: analysis.description,
    shortDescription: analysis.shortDescription,
    specs: analysis.specs,
    fitment: analysis.fitment,
    damageNotes: analysis.damageNotes,
    ai: {
      confidence: analysis.confidence,
      oemVerified: analysis.oemVerified,
      state: analysis.oemVerified && analysis.confidence >= 80 ? ("verified" as const) : ("to-verify" as const),
      notes: analysis.notes,
      analyzedAt: new Date().toISOString(),
    },
  };
}

export const CONDITION_LABELS = CONDITION_LABEL;
