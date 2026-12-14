import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { analyzePartImages, openaiConfigured, removeBackground, verifyOemOnline, type PartAnalysis } from "@/lib/ai/openai";
import { queryShoperCatalog } from "@/lib/shoper/catalog";
import { SHOPER_CATEGORY_BY_KEY } from "@/lib/shoper/links";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_FILES = 6;
const MAX_BYTES = 12 * 1024 * 1024;
const MAX_CUTOUTS = 4;
const MAX_VISION = 4;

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

type Side = PartAnalysis["side"];

function sideFromText(text: string): Side {
  const value = text.toLowerCase();
  const rear = /(^|\W)ty[lł](?=\W|$)|tyln/.test(value);
  const front = /(^|\W)prz[oó]d(?=\W|$)|przedni/.test(value);
  const left = /lew/.test(value);
  const right = /praw/.test(value);
  if (rear && !front) return "tył";
  if (front && !rear) return "przód";
  if (left && !right) return "lewa";
  if (right && !left) return "prawa";
  return "";
}

interface OemCheck {
  found: boolean;
  count: number;
  example: string;
  side: Side;
  source: string;
}

/** Sprawdza numer OEM w naszym katalogu (78k części z Shopera) i próbuje potwierdzić stronę części. */
function verifyOem(oem: string): OemCheck {
  const result = queryShoperCatalog({ q: oem, pageSize: 30 });
  const matches = result.items.filter(
    (item) => item.code.toUpperCase() === oem || item.name.toUpperCase().includes(oem) || Object.values(item.attrs).some((value) => value.toUpperCase().includes(oem)),
  );
  if (matches.length === 0) return { found: false, count: 0, example: "", side: "", source: "katalog Shoper" };

  const sides = matches
    .map((item) => sideFromText(item.attrs["Strona zabudowy"] ?? "") || sideFromText(item.name))
    .filter(Boolean);
  const side = sides[0] ?? "";
  return { found: true, count: matches.length, example: matches[0].name, side, source: "katalog Shoper" };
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
    let cutouts: (string | null)[];
    try {
      [analysis, cutouts] = await Promise.all([analysisPromise, cutoutPromise]);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Nie udało się przeanalizować zdjęć." },
        { status: 502 },
      );
    }

    const price = estimatePrice(analysis);

    // Weryfikacja OEM: nasz katalog (78k części) + wyszukiwanie w internecie (OpenAI web_search).
    const [oemCheck, oemWeb] = await Promise.all([
      Promise.resolve(analysis.oem ? verifyOem(analysis.oem) : null),
      analysis.oem && process.env.OPENAI_WEB_VERIFY !== "false" ? verifyOemOnline(analysis.oem) : Promise.resolve(null),
    ]);

    if (oemWeb) {
      if (!analysis.brand && oemWeb.brand) analysis.brand = oemWeb.brand;
      if (!analysis.model && oemWeb.model) analysis.model = oemWeb.model;
    }

    const webSide = ["lewa", "prawa", "przód", "tył"].includes(oemWeb?.side ?? "") ? (oemWeb!.side as Side) : "";
    const verifiedSide = webSide || oemCheck?.side || "";

    let sideCorrectedFrom: Side | null = null;
    if (verifiedSide && verifiedSide !== analysis.side) {
      sideCorrectedFrom = analysis.side;
      const from = analysis.side;
      const to = verifiedSide;
      analysis.side = to;
      if (from && to) {
        analysis.title = analysis.title.replace(new RegExp(from, "gi"), to);
        analysis.allegroDescriptionHtml = analysis.allegroDescriptionHtml.replace(new RegExp(from, "gi"), to);
        analysis.description = analysis.description.replace(new RegExp(from, "gi"), to);
        analysis.attributes = analysis.attributes.map((attribute) =>
          attribute.label.toLowerCase().includes("strona") ? { ...attribute, value: to } : attribute,
        );
      }
    }

    return NextResponse.json({
      id,
      images: {
        originals: saved.map((file) => file.url),
        cutouts: cutouts.filter((url): url is string => Boolean(url)),
      },
      analysis,
      price,
      oemCheck,
      oemWeb,
      sideCorrectedFrom,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Błąd analizy zdjęć." },
      { status: 500 },
    );
  }
}
