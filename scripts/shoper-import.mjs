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
const concurrency = Math.max(1, Number(args.get("concurrency") || process.env.SHOPER_CONCURRENCY || 4));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(pathname, params = {}) {
  const url = new URL(BASE + pathname);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/json", "User-Agent": "czesci-kruszwica-import/1.0" },
    });
    if (response.status === 429 || response.status >= 500) {
      const wait = Number(response.headers.get("retry-after") || 2) * 1000;
      await sleep(Math.max(wait, 1000) + attempt * 250);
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

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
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

  const stream = fs.createWriteStream(TMP, { flags: "w" });
  let chain = Promise.resolve();
  let saved = 0;
  let started = 0;
  const startedAt = Date.now();

  const writeLine = (line) => {
    chain = chain.then(
      () =>
        new Promise((resolve) => {
          if (!stream.write(line)) stream.once("drain", resolve);
          else resolve();
        }),
    );
    return chain;
  };

  const toRecord = (row) => {
    const tr = row.translations?.pl_PL ?? {};
    const stock = row.stock ?? {};
    const attrs = {};
    for (const [attributeId, values] of Object.entries(row.attributes ?? {})) {
      const name = attributeNames[attributeId];
      const value = Array.isArray(values) ? values.filter(Boolean).join(", ") : values ? String(values) : "";
      if (name && value) attrs[name] = value;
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
      desc: stripHtml(description).slice(0, 700),
    };
  };

  const queue = [];
  for (let page = 2; page <= lastPage; page += 1) queue.push(page);

  const worker = async () => {
    while (queue.length > 0) {
      const page = queue.shift();
      if (!page) return;
      const batch = await api("/products", { limit: PAGE_LIMIT, page, filters });
      for (const row of batch.list) {
        await writeLine(JSON.stringify(toRecord(row)) + "\n");
        saved += 1;
      }
      started += 1;
      if (started % 25 === 0) {
        const elapsed = (Date.now() - startedAt) / 1000;
        const rate = saved / Math.max(elapsed, 1);
        process.stdout.write(`  strony ${started}/${lastPage - 1} | produkty ${saved} | ${rate.toFixed(0)}/s\n`);
      }
      await sleep(PAUSE_MS);
    }
  };

  for (const row of first.list) {
    await writeLine(JSON.stringify(toRecord(row)) + "\n");
    saved += 1;
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  await chain;
  await new Promise((resolve) => stream.end(resolve));

  fs.renameSync(TMP, NDJSON);
  fs.writeFileSync(
    PROGRESS,
    JSON.stringify({ completedAt: new Date().toISOString(), saved, total, totalPages, shop: SHOP }, null, 1),
  );
  process.stdout.write(`GOTOWE: zapisano ${saved} produktow do ${path.relative(ROOT, NDJSON)}\n`);
}

main().catch((error) => {
  console.error("IMPORT BLAD:", error.message);
  process.exit(1);
});
