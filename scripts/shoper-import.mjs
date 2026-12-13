#!/usr/bin/env node
/**
 * Import katalogu Shoper -> data/shoper/products.ndjson + meta.json
 *
 * Uzycie:
 *   node scripts/shoper-import.mjs                 # pelny import
 *   node scripts/shoper-import.mjs --pages=20      # tylko 20 stron (1000 produktow)
 *   node scripts/shoper-import.mjs --concurrency=5 # rownolegle zadania (domyslnie 4)
 *
 * Wymaga w .env.local (lub srodowisku):
 *   SHOPER_SHOP_URL=https://czesci-kruszwica.pl
 *   SHOPER_TOKEN=...
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data", "shoper");
const NDJSON = path.join(DATA_DIR, "products.ndjson");
const TMP = path.join(DATA_DIR, "products.tmp.ndjson");
const META = path.join(DATA_DIR, "meta.json");
const PROGRESS = path.join(DATA_DIR, "progress.json");

function loadEnv(file) {
  try {
    const raw = fs.readFileSync(file, "utf8");
    for (const line of raw.split("\n")) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* brak pliku to nie blad */
  }
}
loadEnv(path.join(ROOT, ".env.local"));

const SHOP = (process.env.SHOPER_SHOP_URL || "https://czesci-kruszwica.pl").replace(/\/+$/, "");
const TOKEN = process.env.SHOPER_TOKEN || "";
const BASE = `${SHOP}/webapi/rest`;
const PAGE_LIMIT = 50;
const PAUSE_MS = Number(process.env.SHOPER_PAUSE_MS || 250);
const REQ_PER_SEC = Number(process.env.SHOPER_RATE || 1.8);
let nextSlot = 0;
/** Globalny limiter: Shoper dlawi powyzej ~2 zadan/s (leaky bucket). */
async function throttle() {
  const now = Date.now();
  const slot = Math.max(now, nextSlot);
  nextSlot = slot + 1000 / REQ_PER_SEC;
  if (slot > now) await sleep(slot - now);
}

if (!TOKEN) {
  console.error("Brak SHOPER_TOKEN (ustaw w .env.local albo w srodowisku).");
  process.exit(1);
}

const args = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/, "").split("=");
    return [key, value ?? "true"];
  }),
);
const maxPages = args.has("pages") ? Number(args.get("pages")) : Infinity;
const fromPage = args.has("from") ? Math.max(1, Number(args.get("from"))) : 1;
const concurrency = Math.max(1, Number(args.get("concurrency") || process.env.SHOPER_CONCURRENCY || 4));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(pathname, params = {}) {
  const url = new URL(BASE + pathname);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await throttle();
    let response;
    try {
      response = await fetch(url, {
        headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/json", "User-Agent": "czesci-kruszwica-import/1.0" },
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      await sleep(1500 + attempt * 500);
      continue;
    }
    if (response.status === 429 || response.status >= 500) {
      const wait = Number(response.headers.get("retry-after") || 2) * 1000;
      await sleep(Math.min(Math.max(wait, 1000) + attempt * 250, 15_000));
      continue;
    }
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`${pathname} -> HTTP ${response.status}: ${body.slice(0, 200)}`);
    }
    return response.json();
  }
  throw new Error(`${pathname}: przekroczono liczbe prob`);
}

async function fetchAll(pathname, label) {
  const first = await api(pathname, { limit: PAGE_LIMIT, page: 1 });
  const rows = [...first.list];
  const pages = Number(first.pages) || 1;
  process.stdout.write(`${label}: ${first.count} rekordow, ${pages} stron\n`);
  for (let page = 2; page <= pages; page += 1) {
    await sleep(PAUSE_MS);
    rows.push(...(await api(pathname, { limit: PAGE_LIMIT, page })).list);
    if (page % 10 === 0 || page === pages) process.stdout.write(`  ${label} ${page}/${pages}\n`);
  }
  return rows;
}

const NAMED_ENTITIES = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ndash: "–", mdash: "—", hellip: "…",
  laquo: "«", raquo: "»", copy: "©", reg: "®", deg: "°", euro: "€", bdquo: "„", rdquo: "”", ldquo: "“", bull: "•",
};

function decodeEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Math.min(parseInt(dec, 10), 0x10ffff)))
    .replace(/&([a-z][a-z0-9]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

/** HTML -> tekst z zachowanymi akapitami (bez sklejania linii i bez encji typu &#xa0;). */
function stripHtml(html) {
  let text = String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/(p|div|section|article|li|ul|ol|h[1-6]|tr|table|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  text = decodeEntities(text);
  return text
    .replace(/\r/g, "")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function firstImage(html) {
  const match = String(html || "").match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

function imageUrl(mainImage) {
  if (!mainImage?.gfx_id) return null;
  const extension = mainImage.extension || "jpg";
  return `${SHOP}/userdata/public/gfx/${mainImage.gfx_id}.${extension}`;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replaceAll("ą", "a")
    .replaceAll("ć", "c")
    .replaceAll("ę", "e")
    .replaceAll("ł", "l")
    .replaceAll("ń", "n")
    .replaceAll("ó", "o")
    .replaceAll("ś", "s")
    .replaceAll("ź", "z")
    .replaceAll("ż", "z")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const [categories, attributes, producers, taxes, options] = await Promise.all([
    fetchAll("/categories", "kategorie"),
    fetchAll("/attributes", "atrybuty"),
    fetchAll("/producers", "producenci"),
    api("/taxes", { limit: 50, page: 1 }),
    api("/options", { limit: 50, page: 1 }),
  ]);

  const attributeNames = Object.fromEntries(attributes.map((row) => [String(row.attribute_id), row.name]));
  const producerNames = Object.fromEntries(producers.map((row) => [String(row.producer_id), row.name]));

  fs.writeFileSync(
    META,
    JSON.stringify(
      {
        fetchedAt: new Date().toISOString(),
        shop: SHOP,
        categories: categories.map((row) => {
          const tr = row.translations?.pl_PL ?? {};
          return {
            id: String(row.category_id),
            name: tr.name ?? "",
            active: tr.active === "1",
            items: Number(tr.items ?? 0),
            parent: String(row.root ?? ""),
            order: Number(row.order ?? 0),
            permalink: tr.permalink ?? "",
          };
        }),
        attributes: attributes.map((row) => ({
          id: String(row.attribute_id),
          name: row.name,
          active: row.active === "1",
          options: row.options ?? [],
        })),
        producers: producers.map((row) => ({ id: String(row.producer_id), name: row.name })),
        taxes: (taxes.list ?? []).map((row) => ({ id: String(row.tax_id), name: row.name, value: row.value })),
        options: (options.list ?? []).map((row) => ({
          id: String(row.option_id),
          name: row.translations?.pl_PL?.name ?? "",
        })),
      },
      null,
      1,
    ),
  );
  process.stdout.write(`meta.json zapisany (kategorie: ${categories.length}, atrybuty: ${attributes.length})\n`);

  const filters = JSON.stringify({ "translations.active": "1" });
  const first = await api("/products", { limit: PAGE_LIMIT, page: 1, filters });
  const totalPages = Number(first.pages) || 0;
  const total = Number(first.count) || 0;
  const lastPage = Math.min(totalPages, maxPages === Infinity ? totalPages : maxPages);
  process.stdout.write(`produkty aktywne: ${total}, stron: ${lastPage} (concurrency: ${concurrency})\n`);

  const toRecord = (row) => {
    const tr = row.translations?.pl_PL ?? {};
    const stock = row.stock ?? {};
    const attrs = {};
    // Shoper zwraca atrybuty jako {grupa: {attribute_id: wartosc}} — nie jako tablice.
    for (const group of Object.values(row.attributes ?? {})) {
      if (!group || typeof group !== "object") continue;
      for (const [attributeId, rawValue] of Object.entries(group)) {
        const name = attributeNames[attributeId];
        const value = typeof rawValue === "string" ? rawValue.trim() : rawValue == null ? "" : String(rawValue).trim();
        if (name && value && !value.includes("[object Object]")) attrs[name] = value;
      }
    }
    const description = tr.description ?? "";
    return {
      id: String(row.product_id),
      name: tr.name ?? "",
      slug: slugify(tr.name ?? ""),
      code: row.code ?? "",
      ean: row.ean ?? "",
      price: Number(stock.price ?? 0),
      stock: Number(stock.stock ?? 0),
      active: tr.active === "1",
      category: String(row.category_id ?? ""),
      categories: (row.categories ?? []).map(String),
      producer: row.producer_id ? producerNames[String(row.producer_id)] ?? "" : "",
      tax: String(row.tax_id ?? ""),
      attrs,
      img: imageUrl(row.main_image) ?? firstImage(description),
      url: tr.permalink ?? "",
      added: row.add_date ?? "",
      updated: row.edit_date ?? "",
      desc: stripHtml(description).slice(0, 2500),
    };
  };

  // Kazda strona zapisywana osobno -> import jest wznawialny po przerwaniu.
  const pagesDir = path.join(DATA_DIR, "pages");
  fs.mkdirSync(pagesDir, { recursive: true });
  const pageFile = (page) => path.join(pagesDir, `${String(page).padStart(5, "0")}.ndjson`);
  const isDone = (page) => fs.existsSync(pageFile(page));

  let completed = 0;
  for (let page = fromPage; page <= lastPage; page += 1) if (isDone(page)) completed += 1;
  if (completed > 0) process.stdout.write(`wznawiam: ${completed} stron juz pobranych\n`);

  const queue = [];
  for (let page = fromPage; page <= lastPage; page += 1) if (!isDone(page)) queue.push(page);

  let saved = 0;
  let started = 0;
  const startedAt = Date.now();

  const worker = async () => {
    while (queue.length > 0) {
      const page = queue.shift();
      if (!page) return;
      const batch = await api("/products", { limit: PAGE_LIMIT, page, filters });
      const body = batch.list.map((row) => JSON.stringify(toRecord(row))).join("\n") + "\n";
      const tmp = `${pageFile(page)}.tmp`;
      fs.writeFileSync(tmp, body);
      fs.renameSync(tmp, pageFile(page));
      saved += batch.list.length;
      started += 1;
      if (started % 10 === 0) {
        const elapsed = (Date.now() - startedAt) / 1000;
        process.stdout.write(`  strony ${started}/${queue.length + started} | produkty ${saved} | ${(saved / Math.max(elapsed, 1)).toFixed(0)}/s\n`);
      }
      await sleep(PAUSE_MS);
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  if (args.has("no-merge")) {
    fs.writeFileSync(
      PROGRESS,
      JSON.stringify({ completedAt: new Date().toISOString(), total, totalPages, shop: SHOP, merge: "external" }, null, 1),
    );
    process.stdout.write("GOTOWE (bez scalania): strony w data/shoper/pages, dopisze je shoper-append.mjs\n");
    return;
  }

  // Scalanie stron w jeden plik; przy --from dopisujemy do istniejacego katalogu.
  const out = fs.createWriteStream(NDJSON, { flags: fromPage > 1 ? "a" : "w" });
  let merged = 0;
  for (let page = fromPage; page <= lastPage; page += 1) {
    const file = pageFile(page);
    if (!fs.existsSync(file)) continue;
    const chunk = fs.readFileSync(file);
    merged += chunk.toString().split("\n").filter(Boolean).length;
    await new Promise((resolve) => {
      if (!out.write(chunk)) out.once("drain", resolve);
      else resolve();
    });
  }
  await new Promise((resolve) => out.end(resolve));
  fs.rmSync(pagesDir, { recursive: true, force: true });
  fs.rmSync(TMP, { force: true });

  fs.writeFileSync(
    PROGRESS,
    JSON.stringify({ completedAt: new Date().toISOString(), saved: merged, total, totalPages, shop: SHOP }, null, 1),
  );
  process.stdout.write(`GOTOWE: zapisano ${merged} produktow do ${path.relative(ROOT, NDJSON)}\n`);
}

main().catch((error) => {
  console.error("IMPORT BLAD:", error.message);
  process.exit(1);
});
