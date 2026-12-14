import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { analyzePartImages, openaiConfigured, removeBackground, verifyOemOnline, type PartAnalysis } from "@/lib/ai/openai";
import { queryShoperCatalog } from "@/lib/shoper/catalog";
import { SHOPER_CATEGORY_BY_KEY } from "@/lib/shoper/links";
import { MAKES, MODELS } from "@/lib/catalog";
import { applySideCorrection, sideFromText, sideLabel, type SideParts } from "@/lib/ai/side";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_FILES = 6;
const MAX_BYTES = 12 * 1024 * 1024;
// Optymalizacja kosztów: domyślnie wycinamy tło tylko ze zdjęcia głównego (pierwszego).
const MAX_CUTOUTS = Math.max(0, Number(process.env.OPENAI_CUTOUT_MAX ?? 1));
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
  source: string;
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
    const word = rest.split(/[^a-z0-9]+/).find((part) => part.length >= 2 && part.length <= 12 && !/^\d+$/.test(part) && !MODEL_NOISE.has(part));
    return { brand: entry.make, model: word ? word[0].toUpperCase() + word.slice(1) : "" };
  }
  return { brand: "", model: "" };
}

/** Sprawdza numer OEM w naszym katalogu (78k części z Shopera) i wyciąga stronę/bok części. */
function verifyOem(oem: string): OemCheck {
  const result = queryShoperCatalog({ q: oem, pageSize: 30 });
  const matches = result.items.filter(
    (item) =>
      item.code.toUpperCase() === oem ||
      item.name.toUpperCase().includes(oem) ||
      Object.values(item.attrs).some((value) => value.toUpperCase().includes(oem)),
  );
  if (matches.length === 0) {
    return { found: false, count: 0, example: "", front: "", hand: "", brand: "", model: "", source: "katalog Shoper" };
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

  return {
    found: true,
    count: matches.length,
    example: matches[0].name,
    front: parsed[0]?.front ?? "",
    hand: parsed[0]?.hand ?? "",
    brand: vehicle?.brand ?? "",
    model: vehicle?.model ?? "",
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
  if (!openaiConfigured()) {
    return NextResponse.json(
      { error: "Brak klucza OPENAI_API_KEY. Dodaj go w .env.local, aby korzystać z analizy zdjęć." },
      { status: 503 },
    );
  }

  try {
    const form = await request.formData();
    const files = form.getAll("images").filter((entry): entry is File => entry instanceof File && entry.size > 0);
    const notes = String(form.get("notes") ?? "").slice(0, 600);
    const oemHint = String(form.get("oemHint") ?? "").trim().toUpperCase().slice(0, 30);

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

    const analysisPromise = analyzePartImages(visionUrls.map((dataUrl) => ({ dataUrl })), notes);
    const cutoutPromise = Promise.all(
      saved.slice(0, MAX_CUTOUTS).map(async (file, index) => {
        try {
          const b64 = await removeBackground({ buffer: file.buffer, mime: file.mime });
          const name = `cutout-${index + 1}.png`;
          await writeFile(path.join(dir, name), Buffer.from(b64, "base64"));
          return `/api/uploads/ai/${id}/${name}`;
        } catch {
          return null;
        }
      }),
    );

    let analysis: PartAnalysis;
    let usage: { input: number; output: number } | undefined;
    let cutouts: (string | null)[];
    try {
      const [analysisResult, produced] = await Promise.all([analysisPromise, cutoutPromise]);
      analysis = analysisResult.analysis;
      usage = analysisResult.usage;
      cutouts = saved.map((_, index) => produced[index] ?? null);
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

    // OEM z formularza jest nadrzędny wobec odczytu ze zdjęcia.
    let oemFromUser = false;
    if (oemHint) {
      analysis.oem = oemHint;
      oemFromUser = true;
    }

    // Jeśli model nie wskazał OEM, sprawdzamy odczytane kody w naszym katalogu (np. numer z naklejki).
    let oemFromCodes = false;
    if (!analysis.oem && (analysis.visibleCodes?.length ?? 0) > 0) {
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

    const price = estimatePrice(analysis);

    // Weryfikacja OEM: najpierw nasz katalog (darmowe); web_search tylko gdy katalog nie podaje strony.
    const oemCheck = analysis.oem ? verifyOem(analysis.oem) : null;
    if (oemCheck?.brand && !analysis.brand) analysis.brand = oemCheck.brand;
    if (oemCheck?.model && !analysis.model) analysis.model = oemCheck.model;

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
      if (!analysis.brand && oemWeb.brand) analysis.brand = oemWeb.brand;
      if (!analysis.model && oemWeb.model) analysis.model = oemWeb.model;
    }

    const verified: SideParts = {
      front: oemWeb?.front || oemCheck?.front || "",
      hand: oemWeb?.hand || oemCheck?.hand || "",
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

    return NextResponse.json({
      id,
      images: {
        originals: saved.map((file) => file.url),
        cutouts,
      },
      analysis,
      price,
      oemCheck,
      oemWeb,
      sideCorrectedFrom,
      oemFromCodes,
      oemFromUser,
      usage,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Błąd analizy zdjęć." },
      { status: 500 },
    );
  }
}
