import fs from "node:fs";
import path from "node:path";

const SHOP = (process.env.SHOPER_SHOP_URL || "https://czesci-kruszwica.pl").replace(/\/+$/, "");
const TOKEN = process.env.SHOPER_TOKEN || "";
const CACHE_DIR = path.join(process.cwd(), "data", "shoper", "descriptions");

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  oacute: "ó",
  aacute: "á",
  eacute: "é",
  laquo: "«",
  raquo: "»",
  copy: "©",
  reg: "®",
  deg: "°",
  euro: "€",
  zloty: "zł",
  bdquo: "„",
  rdquo: "”",
  ldquo: "“",
  bull: "•",
};

export function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => safeFromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => safeFromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z][a-z0-9]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

function safeFromCodePoint(code: number): string {
  try {
    return String.fromCodePoint(code);
  } catch {
    return " ";
  }
}

/** HTML -> czytelny tekst: akapity, listy i entitiy (np. &#xa0;) bez sklejania linii. */
export function htmlToText(html: string): string {
  let text = String(html ?? "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/(p|div|section|article|li|ul|ol|h[1-6]|tr|table|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  text = decodeEntities(text);
  text = text
    .replace(/\r/g, "")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return text;
}

export interface DescriptionBlock {
  type: "paragraph" | "spec";
  label?: string;
  value: string;
}

/** Etykieta pola: krótka (do 3 słów), bez znaków interpunkcyjnych zdania. */
function looksLikeLabel(label: string) {
  if (label.length < 2 || label.length > 32) return false;
  if (!/^[\p{L}0-9][\p{L}0-9 .\-/()%]*$/u.test(label)) return false;
  return label.trim().split(/\s+/).length <= 3;
}

/**
 * Rozbija opis na akapity i pary „etykieta: wartość”.
 * Radzi sobie z typowym opisem części: „- MARKA : CITROEN”, „ :- ROCZNIK : 2013”.
 */
export function parseDescription(text: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];

  for (const rawLine of text.split("\n")) {
    const line = rawLine.replace(/^[\s:•\-–—]+/, "").trim();
    if (!line) continue;

    const colon = line.indexOf(":");
    if (colon > 0) {
      const label = line.slice(0, colon).trim().replace(/\s+$/, "");
      const value = line.slice(colon + 1).trim().replace(/\s*:\s*$/, "").trim();
      if (label && looksLikeLabel(label) && value) {
        blocks.push({ type: "spec", label: label.toUpperCase(), value });
        continue;
      }
      if (label && looksLikeLabel(label) && !value) {
        blocks.push({ type: "paragraph", value: label });
        continue;
      }
    }
    blocks.push({ type: "paragraph", value: line });
  }

  return blocks;
}

function cacheFile(id: string) {
  return path.join(CACHE_DIR, `${id.replace(/[^0-9]/g, "")}.txt`);
}

interface DescriptionResult {
  text: string;
  source: "api" | "cache" | "catalog";
}

/**
 * Opis produktu: najpierw cache z dysku, potem API Shopera, na końcu to, co jest w katalogu.
 * Dzięki temu formatowanie jest zawsze takie jak w sklepie, bez ponownego importu 78k rekordów.
 */
export async function getProductDescription(id: string, fallback = ""): Promise<DescriptionResult> {
  const file = cacheFile(id);
  try {
    const cached = fs.readFileSync(file, "utf8");
    if (cached.trim()) return { text: cached, source: "cache" };
  } catch {
    /* brak cache */
  }

  if (!TOKEN || !/^\d+$/.test(id)) return { text: fallback, source: "catalog" };

  try {
    const response = await fetch(`${SHOP}/webapi/rest/products/${id}`, {
      headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/json", "User-Agent": "czesci-kruszwica/1.0" },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!response.ok) return { text: fallback, source: "catalog" };
    const data = (await response.json()) as { translations?: Record<string, { description?: string }> };
    const html = data.translations?.pl_PL?.description ?? "";
    const text = htmlToText(html);
    if (!text) return { text: fallback, source: "catalog" };

    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(file, text, "utf8");
    return { text, source: "api" };
  } catch {
    return { text: fallback, source: "catalog" };
  }
}
