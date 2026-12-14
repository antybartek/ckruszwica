import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { analyzePartImages, deepseekConfigured, verifyOemOnline } from "@/lib/ai/deepseek-vision";
import type { PartAnalysis } from "@/lib/ai/openai";
import { queryShoperCatalog } from "@/lib/shoper/catalog";
import { SHOPER_CATEGORY_BY_KEY } from "@/lib/shoper/links";
import { MAKES, MODELS } from "@/lib/catalog";
import { applySideCorrection, sideFromText, sideLabel, type SideParts } from "@/lib/ai/side";
import { buildOfferTitle, buildVerifiedCopy, cleanPartType, partTypeFromCatalogName, titleCase, type VerifiedFacts } from "@/lib/ai/verified";
import { estimateAllegroPrice } from "@/lib/ai/allegro-price";
import { isValidAllegroCategory, suggestAllegroCategory } from "@/lib/allegro/categories";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_FILES = 6;
const MAX_BYTES = 12 * 1024 * 1024;
// Analiza wizyjna i weryfikacja OEM: DeepSeek (deepseek-flash + DeepSeek Search).
const MAX_VISION = Math.max(1, Number(process.env.OPENAI_VISION_MAX ?? 6));

const EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function priceStats(prices: number[]) {
  const sorted = [...prices].sort((a, b) => a - b);
  const pick = (ratio: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * ratio)))];
  return {
    count: sorted.length,
    median: Math.round(pick(0.5)),
    min: Math.round(pick(0.25)),
    max: Math.round(pick(0.75)),
  };
}

interface OemCheck {
  found: boolean;
  count: number;
  example: string;
  front: SideParts["front"];
  hand: SideParts["hand"];
  brand: string;
  model: string;
  yearRange: string;
  color: string;
  producer: string;
  ean: string;
  partType: string;
  categoryKey: string;
  source: string;
}

function yearRangeFromText(text: string): string {
  const range = text.match(/od\s+((?:19|20)\d{2})\s+do\s+((?:19|20)\d{2})/i) ?? text.match(/((?:19|20)\d{2})\s*[-–]\s*((?:19|20)\d{2})/);
  if (range) return `${range[1]}-${range[2]}`;
  const single = text.match(/rocznik\s*:?\s*((?:19|20)\d{2})/i);
  return single ? single[1] : "";
}

function cleanYearRange(value: string) {
  return String(value ?? "")
    .replace(/\(?\s*do weryfikacji\s*\)?/gi, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function canonOem(value: string) {
  return String(value ?? "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
}

function editDistance(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/** Numer z etykiety typu „6135 9221 180-01” (baza + rewizja) → bazowy OEM z oemAlt. */
function preferBaseOemFromAlternatives(oem: string, alternatives: string[] | undefined): string {
  const target = canonOem(oem);
  const alts = (alternatives ?? []).map(canonOem);
  const base = alts.find((alt) => {
    if (!alt || alt.length < 8 || alt.length >= target.length) return false;
    if (!target.startsWith(alt)) return false;
    const suffix = target.slice(alt.length);
    return /^\d{1,3}$/.test(suffix);
  });
  return base ?? oem;
}

/** Jeden znak różnicy (np. 8W→8X) poprawiamy na kod widoczny na etykiecie. */
function correctOemFromVisibleCodes(oem: string, codes: string[] | undefined): string {
  const target = canonOem(oem);
  const candidates = (codes ?? [])
    .map(canonOem)
    .filter((code) => code.length >= 8 && /\d/.test(code));
  if (candidates.length === 0) return oem;
  if (candidates.includes(target)) return oem;
  let best = "";
  let bestDistance = 3;
  for (const candidate of candidates) {
    if (candidate.length !== target.length) continue;
    const distance = editDistance(target, candidate);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return bestDistance <= 1 ? best : oem;
}

const PART_NOISE = new Set([
  "przedni","przednia","przednie","tylny","tylna","tylne","lewy","lewa","lewe","prawy","prawa","prawe",
  "samochodowy","samochodowa","samochodowe","część","części","czesci","używany","używana","używane","delphi",
  "moduł","modul","sterownik","sterujący","sterujacy","elektroniczny","elektryczny","element","urządzenie","urzadzenie","komputer",
]);

function partKeywords(value: string) {
  return String(value ?? "")
    .toLowerCase()
    .split(/[^a-ząćęłńóśźż0-9]+/i)
    .map((word) => word.trim())
    .filter((word) => word.length >= 4 && !PART_NOISE.has(word));
}

function partsConflict(analysisPart: string, webPart: string) {
  const left = new Set(partKeywords(analysisPart));
  const right = partKeywords(webPart);
  if (left.size === 0 || right.length === 0) return false;
  return !right.some((word) => left.has(word));
}

function webPartName(part: string) {
  const lower = part.toLowerCase();
  if (/ahm|anhängermodul|anhangermodul|trailer|module d'attelage|modu[łl].*haka|modu[łl].*holow|modu[łl].*przyczep/.test(lower)) {
    return "Moduł haka (przyczepy)";
  }
  if (/nawigacj/.test(lower)) return "Nawigacja samochodowa";
  if (/radio|odtwarzacz|multimedia/.test(lower)) {
    return /cd/.test(lower) ? "Radio samochodowe CD/MP3" : "Radio samochodowe";
  }
  const rules: [RegExp, string][] = [
    [/reflektor|faro|fara|farol|phare|headlight|scheinwerfer|koplamp|lampa przednia|światło przednie/, "Reflektor"],
    [/lampa tylna|światło tylne|tail light|rückleuchte|kofferraumleuchte/, "Lampa tylna"],
    [/grill|atrapa|kühlergrill|calandre/, "Grill"],
    [/zderzak|bumper|stoßstange|bamper/, "Zderzak"],
    [/lusterk|mirror|spiegel/, "Lusterko"],
    [/alternator|lichtmaschine/, "Alternator"],
    [/rozrusznik|starter|anlasser/, "Rozrusznik"],
    [/turbo|turbosprężark/, "Turbo"],
    [/chłodnic|chlodnic|radiator|kühler/, "Chłodnica"],
    [/wahacz|amortyzator|zawieszeni|przegub/, "Element zawieszenia"],
  ];
  for (const [pattern, name] of rules) {
    if (pattern.test(lower)) return name;
  }
  const first = part.split(/[/(]/)[0].replace(/\s+/g, " ").trim();
  return titleCase(first);
}

function categoryFromPartText(text: string) {
  const lower = text.toLowerCase();
  if (/radio|nawigacj|multimedia|odtwarzacz|zmieniarka|wzmacniacz|\bcd\b|\bmp3\b/.test(lower)) return "elektronika";
  if (/ahm|anhängermodul|anhangermodul|trailer|module d'attelage|modu[łl].*haka|modu[łl].*holow|modu[łl].*przyczep/.test(lower)) return "elektronika";
  if (/reflektor|lampa przednia|światło przednie/.test(lower)) return "reflektory";
  if (/lampa tylna|światło tylne|reflektor tyl/.test(lower)) return "lampy-tylne";
  if (/alternator/.test(lower)) return "alternatory";
  if (/rozrusznik|starter/.test(lower)) return "rozruszniki";
  if (/zderzak/.test(lower)) return "zderzaki";
  if (/lusterk/.test(lower)) return "lusterka";
  if (/turbo|turbosprężark/.test(lower)) return "turbo";
  if (/chłodnic|chlodnic/.test(lower)) return "chlodnice";
  if (/zawieszeni|wahacz|amortyzator|sprężyn|przegub|końcówk/.test(lower)) return "zawieszenie";
  return null;
}

const MAKE_PATTERNS: { make: string; pattern: RegExp }[] = MAKES.map((make) => {
  const plain = make.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (make === "Volkswagen") return { make, pattern: /\bvolkswagen\b|\bvw\b/i };
  if (make === "Mercedes-Benz") return { make, pattern: /mercedes(?:\s*-?\s*benz)?/i };
  return { make, pattern: new RegExp(`\\b${plain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i") };
});

const MODEL_NOISE = new Set([
  "zderzak", "lampa", "reflektor", "drzwi", "blotnik", "silnik", "skrzynia", "tyl", "przod",
  "lewy", "prawy", "lewa", "prawa", "komplet", "belka", "kpl", "lusterko", "klapa", "maska",
  "szyba", "pompa", "alternator", "rozrusznik", "chłodnica", "chlodnica", "wahacz", "amortyzator",
]);

/** Marka i model auta z nazwy produktu w katalogu (np. „BELKA ZDERZAKA TYŁ VW TIGUAN I 5N0807311”). */
function parseVehicle(text: string): { brand: string; model: string } {
  const name = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ł/g, "l");
  for (const entry of MAKE_PATTERNS) {
    const match = entry.pattern.exec(name);
    if (!match) continue;
    const rest = name.slice(match.index + match[0].length);
    const models = MODELS[entry.make] ?? [];
    const known = models.find((model) => rest.toLowerCase().includes(model.toLowerCase()));
    if (known) return { brand: entry.make, model: known };
    const brandWords = new Set([entry.make.toLowerCase().replace(/[^a-z]/g, ""), ...(entry.make === "Volkswagen" ? ["vw"] : []), ...(entry.make === "Mercedes-Benz" ? ["mercedes", "benz"] : [])]);
    const word = rest.split(/[^a-z0-9]+/).find(
      (part) =>
        part.length >= 2 &&
        part.length <= 12 &&
        !/^\d+$/.test(part) &&
        !brandWords.has(part) &&
        !MODEL_NOISE.has(part) &&
        !(/^[a-z0-9]*\d[a-z0-9]*$/.test(part) && part.length >= 5),
    );
    return { brand: entry.make, model: word ? word[0].toUpperCase() + word.slice(1) : "" };
  }
  return { brand: "", model: "" };
}

/** Sprawdza numer OEM w naszym katalogu (78k części z Shopera) i wyciąga stronę/bok części. */
function verifyOem(oem: string): OemCheck {
  const canon = (value: string) => value.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const target = canon(oem);
  const result = queryShoperCatalog({ q: oem, pageSize: 30 });
  const matches = result.items.filter(
    (item) =>
      canon(item.code) === target ||
      canon(item.name).includes(target) ||
      Object.values(item.attrs).some((value) => canon(value).includes(target)),
  );
  if (matches.length === 0) {
    return {
      found: false,
      count: 0,
      example: "",
      front: "",
      hand: "",
      brand: "",
      model: "",
      yearRange: "",
      color: "",
      producer: "",
      ean: "",
      partType: "",
      categoryKey: "",
      source: "katalog Shoper",
    };
  }

  const parsed = matches
    .map((item) => {
      const fromAttr = sideFromText(item.attrs["Strona zabudowy"] ?? "");
      const fromName = sideFromText(item.name);
      return { front: fromAttr.front || fromName.front, hand: fromAttr.hand || fromName.hand };
    })
    .filter((parts) => parts.front || parts.hand);

  const sampledVehicle = parseVehicle(matches[0].name);
  const vehicle = matches
    .map((item) => {
      const parsedVehicle = parseVehicle(item.name);
      return {
        brand: item.attrs["Marka"] || parsedVehicle.brand || sampledVehicle.brand,
        model: item.attrs["Model"] || parsedVehicle.model || sampledVehicle.model,
      };
    })
    .find((entry) => entry.brand);

  const first = matches[0];
  const brand = vehicle?.brand ?? "";
  const categoryEntry = Object.entries(SHOPER_CATEGORY_BY_KEY).find(([, mapping]) =>
    mapping ? first.categories.includes(mapping.id) : false,
  );
  return {
    found: true,
    count: matches.length,
    example: first.name,
    front: parsed[0]?.front ?? "",
    hand: parsed[0]?.hand ?? "",
    brand,
    model: vehicle?.model ?? "",
    yearRange: yearRangeFromText(first.attrs["Rok produkcji"] ?? "") || yearRangeFromText(first.attrs["Rocznik"] ?? "") || yearRangeFromText(first.desc ?? ""),
    color: first.attrs["Kolor"] ?? "",
    producer: first.producer || first.attrs["Producent części"] || "",
    ean: first.ean || "",
    partType: partTypeFromCatalogName(first.name, brand),
    categoryKey: categoryEntry?.[0] ?? "",
    source: "katalog Shoper",
  };
}

function estimatePrice(analysis: PartAnalysis) {
  const attempts: { query?: string; category?: string; basis: string }[] = [];
  if (analysis.oem) attempts.push({ query: analysis.oem, basis: `numer OEM ${analysis.oem}` });
  const keywords = [analysis.partName, analysis.brand, analysis.model].filter(Boolean).join(" ").trim();
  if (keywords) attempts.push({ query: keywords, basis: `podobne części (${keywords})` });
  const mapping = SHOPER_CATEGORY_BY_KEY[analysis.categoryKey];
  if (mapping) attempts.push({ category: mapping.id, basis: `kategoria „${mapping.label}”` });

  for (const attempt of attempts) {
    try {
      const result = queryShoperCatalog({ q: attempt.query, category: attempt.category, pageSize: 60 });
      const prices = result.items.map((item) => item.price).filter((price) => price > 0);
      if (prices.length < 2) continue;
      const stats = priceStats(prices);
      return {
        suggested: Math.max(1, Math.round(stats.median / 5) * 5),
        min: stats.min,
        max: stats.max,
        count: stats.count,
        basis: `mediana ${stats.count} ofert: ${attempt.basis}`,
      };
    } catch {
      /* próbujemy kolejne źródło */
    }
  }
  return null;
}

export async function POST(request: Request) {
  if (!deepseekConfigured()) {
    return NextResponse.json(
      { error: "Brak klucza DEEPSEEK_API_KEY. Dodaj go w .env.local, aby korzystać z analizy zdjęć." },
      { status: 503 },
    );
  }

  try {
    const form = await request.formData();
    const files = form.getAll("images").filter((entry): entry is File => entry instanceof File && entry.size > 0);
    const notes = String(form.get("notes") ?? "").slice(0, 600);
    const oemHint = String(form.get("oemHint") ?? "").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 30);
    const catalogLookupEnabled = process.env.AI_CATALOG_LOOKUP !== "false";

    if (files.length === 0) return NextResponse.json({ error: "Dodaj przynajmniej jedno zdjęcie." }, { status: 400 });
    if (files.length > MAX_FILES) return NextResponse.json({ error: `Maksymalnie ${MAX_FILES} zdjęć na raz.` }, { status: 400 });

    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const dir = path.join(process.cwd(), "data", "uploads", "ai", id);
    await mkdir(dir, { recursive: true });

    const saved: { buffer: Buffer; mime: string; url: string }[] = [];
    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      const mime = file.type || "image/jpeg";
      const extension = EXTENSION[mime];
      if (!extension) return NextResponse.json({ error: `Nieobsługiwany format: ${mime}` }, { status: 400 });
      if (file.size > MAX_BYTES) return NextResponse.json({ error: "Zdjęcie jest za duże (max 12 MB)." }, { status: 400 });
      const buffer = Buffer.from(await file.arrayBuffer());
      const name = `original-${index + 1}.${extension}`;
      await writeFile(path.join(dir, name), buffer);
      saved.push({ buffer, mime, url: `/api/uploads/ai/${id}/${name}` });
    }

    const visionUrls = saved.slice(0, MAX_VISION).map((file) => `data:${file.mime};base64,${file.buffer.toString("base64")}`);

    let analysis: PartAnalysis;
    let usage: { input: number; output: number } | undefined;
    try {
      const analysisResult = await analyzePartImages(visionUrls.map((dataUrl) => ({ dataUrl })), notes);
      analysis = analysisResult.analysis;
      usage = analysisResult.usage;
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Nie udało się przeanalizować zdjęć." },
        { status: 502 },
      );
    }

    // spójność: sideFront / sideHand na podstawie "side" (gdy model nie wypełnił nowych pól)
    if (analysis.side === "przód" || analysis.side === "tył") analysis.sideFront = analysis.side;
    if (analysis.side === "lewa" || analysis.side === "prawa") analysis.sideHand = analysis.side;
    analysis.side = analysis.sideHand || analysis.sideFront || "";
    if (!analysis.side) analysis.side = "";
    analysis.yearRange = cleanYearRange(analysis.yearRange);

    // OEM z formularza jest nadrzędny wobec odczytu ze zdjęcia.
    let oemFromUser = false;
    let oemCorrectedFrom: string | null = null;
    if (oemHint) {
      analysis.oem = oemHint;
      oemFromUser = true;
    } else if (analysis.oem) {
      let candidate = preferBaseOemFromAlternatives(analysis.oem, analysis.oemAlt);
      if (candidate !== analysis.oem) {
        oemCorrectedFrom = analysis.oem;
      }
      const corrected = correctOemFromVisibleCodes(candidate, analysis.visibleCodes);
      if (corrected !== candidate) {
        if (!oemCorrectedFrom) oemCorrectedFrom = candidate;
        candidate = corrected;
      }
      analysis.oem = candidate;
    }

    // Etykieta „AHM 4R” = moduł haka — rozpoznajemy po napisie z etykiety.
    if (/AHM/i.test((analysis.visibleCodes ?? []).join(" "))) {
      analysis.partName = "Moduł haka (przyczepy)";
      analysis.categoryKey = "elektronika";
    }

    // Jeśli model nie wskazał OEM, sprawdzamy odczytane kody w naszym katalogu (np. numer z naklejki).
    let oemFromCodes = false;
    if (catalogLookupEnabled && !analysis.oem && (analysis.visibleCodes?.length ?? 0) > 0) {
      for (const code of analysis.visibleCodes) {
        const candidate = verifyOem(code);
        if (candidate.found) {
          analysis.oem = code.toUpperCase();
          oemFromCodes = true;
          break;
        }
      }
    }
    if (analysis.oem && !analysis.title.toUpperCase().includes(analysis.oem)) {
      const candidateTitle = `${analysis.title} ${analysis.oem}`.trim();
      if (candidateTitle.length <= 75) analysis.title = candidateTitle;
    }

    let price: {
      suggested: number;
      min: number;
      max: number;
      count: number;
      basis: string;
      source?: string;
    } | null = null;
    if (catalogLookupEnabled) {
      const catalogPrice = estimatePrice(analysis);
      if (catalogPrice) price = { ...catalogPrice, source: "katalog" };
    }

    let priceDebug: string | null = null;
    try {
      const allegroPrice = await estimateAllegroPrice(analysis);
      if (allegroPrice) price = allegroPrice;
      else priceDebug = "estimateAllegroPrice: brak wyników";
    } catch (error) {
      priceDebug = error instanceof Error ? error.message : String(error);
    }

    // Weryfikacja OEM: najpierw nasz katalog (darmowe); web_search tylko gdy katalog nie podaje strony.
    const oemCheck = catalogLookupEnabled && analysis.oem ? verifyOem(analysis.oem) : null;
    // OEM jest źródłem prawdy: dane z katalogu nadpisują ustalenia modelu.
    let dataFromCatalog = false;
    if (oemCheck?.found) {
      const facts: VerifiedFacts = {
        brand: oemCheck.brand || analysis.brand,
        model: oemCheck.model || analysis.model,
        yearRange: oemCheck.yearRange || analysis.yearRange,
        color: oemCheck.color || analysis.color,
        producer: oemCheck.producer,
        ean: oemCheck.ean,
        partType: oemCheck.partType || analysis.partName,
        front: oemCheck.front || analysis.sideFront,
        hand: oemCheck.hand || analysis.sideHand,
        categoryLabel: "",
      };

      analysis.brand = facts.brand;
      analysis.model = facts.model;
      analysis.yearRange = facts.yearRange;
      if (facts.partType) analysis.partName = facts.partType;
      if (oemCheck.color) analysis.color = oemCheck.color;
      analysis.sideFront = facts.front;
      analysis.sideHand = facts.hand;
      analysis.side = facts.hand || facts.front;
      if (oemCheck.categoryKey) analysis.categoryKey = oemCheck.categoryKey as typeof analysis.categoryKey;

      const copy = buildVerifiedCopy(analysis, facts);
      analysis.title = copy.title;
      analysis.shortDescription = copy.shortDescription;
      analysis.description = copy.description;
      analysis.allegroDescriptionHtml = copy.allegroDescriptionHtml;
      analysis.attributes = copy.attributes;
      dataFromCatalog = true;
    }

    const webMode = (process.env.OPENAI_WEB_VERIFY ?? "auto").toLowerCase();
    const catalogConfirmsSide = Boolean(oemCheck?.found && (oemCheck.front || oemCheck.hand));
    const catalogHasVehicle = Boolean(oemCheck?.brand && oemCheck?.model);
    const shouldUseWeb =
      Boolean(analysis.oem) &&
      webMode !== "off" &&
      webMode !== "false" &&
      (webMode === "always" || !catalogConfirmsSide || !catalogHasVehicle);
    const oemWeb = shouldUseWeb ? await verifyOemOnline(analysis.oem) : null;

    if (oemWeb) {
      // Weryfikacja OEM jest mocniejsza niż wizja (ale katalog jest jeszcze mocniejszy).
      if (!dataFromCatalog) {
        if (oemWeb.oemMatch && oemWeb.brand) analysis.brand = oemWeb.brand;
        if (oemWeb.oemMatch && oemWeb.model) analysis.model = oemWeb.model;
      }
      if (!analysis.brand && oemWeb.brand) analysis.brand = oemWeb.brand;
      if (!analysis.model && oemWeb.model) analysis.model = oemWeb.model;

      // Weryfikacja OEM jest mocniejsza niż wizja: gdy model się pomylił (np. radio → reflektor),
      // nadpisz typ części i kategorię danymi z sieci.
      if (oemWeb.oemMatch && oemWeb.part && /ahm|anhängermodul|anhangermodul|trailer|module d'attelage|modu[łl].*haka|modu[łl].*holow|modu[łl].*przyczep/i.test(oemWeb.part)) {
        analysis.partName = "Moduł haka (przyczepy)";
        analysis.categoryKey = "elektronika";
      }

      if (oemWeb.oemMatch && oemWeb.part) {
        const generic = /do weryfikacji|^element /i.test(analysis.partName);
        const conflict = partsConflict(analysis.partName, oemWeb.part);
        if (generic || conflict) {
          analysis.partName = webPartName(oemWeb.part);
          const category = categoryFromPartText(oemWeb.part);
          if (category) analysis.categoryKey = category as typeof analysis.categoryKey;
          const sideSpecific = Boolean(oemWeb.front || oemWeb.hand);
          if (!sideSpecific && ["elektronika", "alternatory", "rozruszniki", "turbo", "chlodnice"].includes(analysis.categoryKey)) {
            analysis.sideFront = "";
            analysis.sideHand = "";
            analysis.side = "";
          }
        }
      }
      if (/do weryfikacji/i.test(analysis.title)) {
        let rebuilt = [analysis.partName, analysis.sideHand, analysis.sideFront, analysis.brand, analysis.model, analysis.oem].filter(Boolean).join(" ").trim();
        if (rebuilt.length > 75) {
          rebuilt = [analysis.partName, analysis.brand, analysis.model, analysis.oem].filter(Boolean).join(" ").trim();
        }
        if (rebuilt.length > 75) rebuilt = rebuilt.slice(0, 75).trim();
        if (rebuilt) analysis.title = rebuilt.charAt(0).toUpperCase() + rebuilt.slice(1);
      }
    }

    // Katalog (OEM) ma pierwszeństwo przed wyszukiwaniem w sieci.
    const verified: SideParts = {
      front: oemCheck?.front || oemWeb?.front || "",
      hand: oemCheck?.hand || oemWeb?.hand || "",
    };

    // Co model podał jako "side" mapujemy na brakujący wymiar.
    const current: SideParts = {
      front: analysis.sideFront || (analysis.side === "przód" || analysis.side === "tył" ? analysis.side : ""),
      hand: analysis.sideHand || (analysis.side === "lewa" || analysis.side === "prawa" ? analysis.side : ""),
    };

    const corrected: SideParts = {
      front: verified.front || current.front,
      hand: verified.hand || current.hand,
    };
    const sideCorrectedFrom: SideParts | null =
      corrected.front !== current.front || corrected.hand !== current.hand ? current : null;

    if (sideCorrectedFrom) {
      analysis.title = applySideCorrection(analysis.title, current, corrected);
      analysis.description = applySideCorrection(analysis.description, current, corrected);
      analysis.allegroDescriptionHtml = applySideCorrection(analysis.allegroDescriptionHtml, current, corrected);
      analysis.shortDescription = applySideCorrection(analysis.shortDescription, current, corrected);
      analysis.sideFront = corrected.front;
      analysis.sideHand = corrected.hand;
      analysis.side = corrected.hand || corrected.front;
      const label = sideLabel(corrected);
      if (label) {
        analysis.attributes = analysis.attributes.map((attribute) =>
          attribute.label.toLowerCase().includes("strona")
            ? { ...attribute, value: label }
            : attribute,
        );
      }
    }

    // W trybie bez katalogu wizja mogła opisać inne auto (np. A6 zamiast A1) —
    // po potwierdzeniu OEM odbudowujemy cały tekst z poprawionych danych.
    if (!dataFromCatalog && oemWeb?.oemMatch) {
      const webFacts: VerifiedFacts = {
        brand: analysis.brand,
        model: analysis.model,
        yearRange: analysis.yearRange,
        color: analysis.color,
        producer: "",
        ean: "",
        partType: analysis.partName,
        front: analysis.sideFront,
        hand: analysis.sideHand,
        categoryLabel: "",
      };
      const copy = buildVerifiedCopy(analysis, webFacts);
      analysis.title = copy.title;
      analysis.shortDescription = copy.shortDescription;
      analysis.description = copy.description;
      analysis.allegroDescriptionHtml = copy.allegroDescriptionHtml;
      analysis.attributes = copy.attributes;
    }

    // Kategoria Allegro: wybieramy z pełnej listy Allegro na podstawie typu części.
    const categorySuggestion = suggestAllegroCategory({ partName: analysis.partName, title: analysis.title });
    if (categorySuggestion) {
      analysis.allegroCategoryPath = categorySuggestion.path;
      if (categorySuggestion.storeCategory) analysis.categoryKey = categorySuggestion.storeCategory;
    } else if (analysis.allegroCategoryPath && !isValidAllegroCategory(analysis.allegroCategoryPath)) {
      analysis.allegroCategoryPath = "";
    }

    if (analysis.brand || analysis.model) {
      analysis.title = buildOfferTitle({
        partType: cleanPartType(analysis.partName),
        brand: analysis.brand,
        model: analysis.model,
        front: analysis.sideFront,
        hand: analysis.sideHand,
        oem: analysis.oem,
        yearRange: analysis.yearRange,
      });
    }

    return NextResponse.json({
      id,
      images: { originals: saved.map((file) => file.url) },
      analysis,
      price,
      oemCheck,
      oemWeb,
      sideCorrectedFrom,
      oemFromCodes,
      oemFromUser,
      oemCorrectedFrom,
      dataFromCatalog,
      catalogLookup: catalogLookupEnabled,
      priceDebug,
      usage,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Błąd analizy zdjęć." },
      { status: 500 },
    );
  }
}
