import fs from "node:fs";
import path from "node:path";
import { normalize } from "@/lib/search";

/** Normalizuje każde słowo osobno i skleja spacjami — dzięki temu fraza „VW Golf” działa. */
function normalizeWords(value: string): string {
  return value
    .split(/[^\p{L}\p{N}]+/u)
    .map((word) => normalize(word))
    .filter(Boolean)
    .join(" ");
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Nie pokazujemy wewnętrznych identyfikatorów (UUID z importu BaseLinkera) jako kodu produktu. */
export function displayCode(code: string): string {
  return code && !UUID_PATTERN.test(code) ? code : "";
}

export interface ShoperProduct {
  id: string;
  name: string;
  slug: string;
  code: string;
  ean: string;
  price: number;
  stock: number;
  active: boolean;
  category: string;
  categories: string[];
  producer: string;
  tax: string;
  attrs: Record<string, string>;
  img: string | null;
  url: string;
  added: string;
  updated: string;
  desc: string;
  yearFrom?: number;
  yearTo?: number;
  haystack?: string;
}

export interface ShoperCategory {
  id: string;
  name: string;
  active: boolean;
  items: number;
  parent: string;
  order: number;
  permalink: string;
}

export interface ShoperMeta {
  fetchedAt: string;
  shop: string;
  categories: ShoperCategory[];
  attributes: { id: string; name: string; active: boolean; options: unknown[] }[];
  producers: { id: string; name: string }[];
  taxes: { id: string; name: string; value: string }[];
  options: { id: string; name: string }[];
}

const DATA_DIR = path.join(process.cwd(), "data", "shoper");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.ndjson");
const META_FILE = path.join(DATA_DIR, "meta.json");
const RELOAD_THROTTLE_MS = 20_000;

interface ProductCache {
  stamp: string;
  loadedAt: number;
  products: ShoperProduct[];
}
interface MetaCache {
  stamp: string;
  meta: ShoperMeta;
}

const globalCache = globalThis as unknown as {
  __shoperProductCache?: ProductCache;
  __shoperMetaCache?: MetaCache;
};

function stampOf(file: string): string {
  try {
    const stat = fs.statSync(file);
    return `${stat.mtimeMs}:${stat.size}`;
  } catch {
    return "missing";
  }
}

/** Wczytuje katalog z dysku; przeładowuje tylko gdy plik się zmienił (max raz na 20 s). */
export function loadShoperProducts(): ShoperProduct[] {
  const stamp = stampOf(PRODUCTS_FILE);
  const cached = globalCache.__shoperProductCache;
  if (cached && cached.stamp === stamp) return cached.products;
  if (cached && Date.now() - cached.loadedAt < RELOAD_THROTTLE_MS) return cached.products;

  let products: ShoperProduct[] = [];
  try {
    const raw = fs.readFileSync(PRODUCTS_FILE, "utf8");
    products = [];
    for (const line of raw.split("\n")) {
      if (!line.trim()) continue;
      try {
        const record = JSON.parse(line) as ShoperProduct;
        // Ochrona przed starymi rekordami z atrybutami "[object Object]".
        if (record.attrs) {
          record.attrs = Object.fromEntries(
            Object.entries(record.attrs).filter(([, value]) => value && !String(value).includes("[object Object]")),
          );
        }
        products.push(record);
      } catch {
        /* pomijamy uszkodzony wiersz */
      }
    }
  } catch {
    products = [];
  }
  const meta = loadShoperMeta();
  const categoryNames = new Map((meta?.categories ?? []).map((row) => [row.id, row.name]));
  for (const product of products) {
    const categories = product.categories.map((id) => categoryNames.get(id) ?? "").join(" ");
    // Numery OEM bywają tylko w opisie — wyciągamy tokeny alfanumeryczne (np. 5N1941032AB).
    const oemTokens = [...new Set(product.desc.match(/\b[A-Z0-9]{4,20}\b/g) ?? [])]
      .filter((token) => (/\d/.test(token) && /[A-Z]/.test(token)) || /^(19|20)\d{2}$/.test(token))
      .slice(0, 10)
      .join(" ");
    product.haystack = normalizeWords(
      [product.name, product.code, product.ean, product.producer, categories, oemTokens, ...Object.values(product.attrs ?? {})].join(" "),
    );

    const range = product.desc.match(/od\s+(19\d{2}|20\d{2})\s+do\s+(19\d{2}|20\d{2})/i);
    if (range) {
      product.yearFrom = Number(range[1]);
      product.yearTo = Number(range[2]);
    } else {
      const span = product.desc.match(/(19\d{2}|20\d{2})\s*[-–]\s*(19\d{2}|20\d{2})/);
      if (span) {
        product.yearFrom = Number(span[1]);
        product.yearTo = Number(span[2]);
      } else {
        const single = product.desc.match(/rocznik\s*:?\s*(19\d{2}|20\d{2})/i);
        if (single) {
          product.yearFrom = Number(single[1]);
          product.yearTo = Number(single[1]);
        }
      }
    }
  }
  globalCache.__shoperProductCache = { stamp, loadedAt: Date.now(), products };
  return products;
}

export function loadShoperMeta(): ShoperMeta | null {
  const stamp = stampOf(META_FILE);
  const cached = globalCache.__shoperMetaCache;
  if (cached && cached.stamp === stamp) return cached.meta;
  try {
    const meta = JSON.parse(fs.readFileSync(META_FILE, "utf8")) as ShoperMeta;
    globalCache.__shoperMetaCache = { stamp, meta };
    return meta;
  } catch {
    return null;
  }
}

export function shoperCatalogReady(): boolean {
  return fs.existsSync(PRODUCTS_FILE) && fs.existsSync(META_FILE);
}

export function categoryPath(meta: ShoperMeta | null, categoryId: string): string {
  if (!meta) return "";
  const byId = new Map(meta.categories.map((row) => [row.id, row]));
  const category = byId.get(categoryId);
  return category?.name ?? "";
}

export interface CatalogQuery {
  q?: string;
  category?: string;
  producer?: string;
  stockOnly?: boolean;
  year?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "name";
  page?: number;
  pageSize?: number;
}

export interface CatalogResult {
  items: ShoperProduct[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
  stockTotal: number;
}

const SYNONYMS: Record<string, string[]> = {
  reflektor: ["lampa"],
  reflektory: ["lampa"],
  lampa: ["reflektor"],
  lampy: ["reflektor"],
  migacz: ["kierunkowskaz"],
  kierunkowskaz: ["migacz"],
  kierunkowskazy: ["migacz"],
  blotnik: ["nadkole"],
  nadkole: ["blotnik"],
  chlodnica: ["chlodnic"],
  turbo: ["turbosprezarka"],
  turbina: ["turbosprezarka"],
  alternator: ["alternatory"],
  rozrusznik: ["rozruszniki"],
  zderzak: ["zderzaki", "belka"],
  volkswagen: ["vw"],
  vw: ["volkswagen"],
  mercedesbenz: ["mercedes"],
  mercedes: ["mercedesbenz"],
  skoda: ["skoda"],
  chevrolet: ["chevy"],
  skrzynia: ["skrzynia", "biegow"],
  silnik: ["motor"],
};

/** Proste rdzeniowanie polskich koncowek: lampy -> lamp, alternatory -> alternator. */
function stem(word: string) {
  if (word.length <= 4) return word;
  return word.replace(/(ow|ami|ach|ami|ie|ów|y|i|a|e|u)$/u, "");
}

function tokenMatches(haystack: string, token: string) {
  if (haystack.includes(token)) return true;
  const stemmed = stem(token);
  if (stemmed.length >= 3 && haystack.includes(stemmed)) return true;
  for (const synonym of SYNONYMS[token] ?? []) {
    if (haystack.includes(synonym) || haystack.includes(stem(synonym))) return true;
  }
  return false;
}

function matches(product: ShoperProduct, needle: string) {
  const haystack = product.haystack ?? normalizeWords(product.name);
  const words = needle.split(/\s+/).map((word) => normalize(word)).filter(Boolean);
  if (words.length === 0) return true;
  return words.every((word) => tokenMatches(haystack, word));
}

export function queryShoperCatalog(query: CatalogQuery): CatalogResult {
  const pageSize = Math.min(Math.max(query.pageSize ?? 24, 1), 60);
  const all = loadShoperProducts();
  let rows = all.filter((product) => product.active);

  if (query.q?.trim()) {
    rows = rows.filter((product) => matches(product, query.q!.trim()));
  }
  if (query.category) rows = rows.filter((product) => product.categories.includes(query.category!));
  if (query.producer) rows = rows.filter((product) => product.producer === query.producer);
  if (query.stockOnly) rows = rows.filter((product) => product.stock > 0);
  if (query.year) {
    rows = rows.filter(
      (product) =>
        product.yearFrom !== undefined &&
        product.yearTo !== undefined &&
        query.year! >= product.yearFrom &&
        query.year! <= product.yearTo,
    );
  }

  switch (query.sort) {
    case "price-asc":
      rows.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      rows.sort((a, b) => b.price - a.price);
      break;
    case "name":
      rows.sort((a, b) => a.name.localeCompare(b.name, "pl"));
      break;
    default:
      rows.sort((a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0));
  }

  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(query.page ?? 1, 1), pages);
  const items = rows.slice((page - 1) * pageSize, page * pageSize);
  const stockTotal = all.filter((product) => product.active && product.stock > 0).length;
  return { items, total, page, pages, pageSize, stockTotal };
}

export function getShoperProduct(id: string): ShoperProduct | null {
  return loadShoperProducts().find((product) => product.id === id) ?? null;
}

export interface CategoryFacet {
  id: string;
  name: string;
  count: number;
}

/** Kategorie faktycznie używane przez produkty, z licznikami — do filtra w sklepie. */
export function categoryFacets(meta: ShoperMeta | null, limit = 24): CategoryFacet[] {
  const counts = new Map<string, number>();
  for (const product of loadShoperProducts()) {
    if (!product.active) continue;
    for (const id of new Set(product.categories)) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const names = new Map((meta?.categories ?? []).map((row) => [row.id, row.name]));
  return [...counts.entries()]
    .map(([id, count]) => ({ id, name: names.get(id) ?? `Kategoria ${id}`, count }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function catalogStats() {
  const products = loadShoperProducts();
  const active = products.filter((product) => product.active);
  const inStock = active.filter((product) => product.stock > 0);
  const categories = new Set<string>();
  for (const product of active) for (const id of product.categories) categories.add(id);
  return {
    total: products.length,
    active: active.length,
    inStock: inStock.length,
    categories: categories.size,
  };
}
