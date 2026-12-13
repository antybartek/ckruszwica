#!/usr/bin/env node
/**
 * Uzupelnia atrybuty produktow, ktore zostaly pobrane starym importerem
 * (wartosci "[object Object]"). Pracuje na data/shoper/products.ndjson.
 *
 *   node scripts/shoper-backfill-attrs.mjs
 *
 * Tempo ograniczone do SHOPER_RATE (domyslnie 1.8 zapytania/s), zeby nie wpasc w 429.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data", "shoper");
const FILE = path.join(DATA_DIR, "products.ndjson");
const TMP = path.join(DATA_DIR, "products.fix.tmp");

function loadEnv(file) {
  try {
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch {}
}
loadEnv(path.join(ROOT, ".env.local"));

const SHOP = (process.env.SHOPER_SHOP_URL || "https://czesci-kruszwica.pl").replace(/\/+$/, "");
const TOKEN = process.env.SHOPER_TOKEN || "";
const RATE = Number(process.env.SHOPER_RATE || 1.8);
let nextSlot = 0;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function throttle() {
  const now = Date.now();
  const slot = Math.max(now, nextSlot);
  nextSlot = slot + 1000 / RATE;
  if (slot > now) await sleep(slot - now);
}

const meta = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "meta.json"), "utf8"));
const attributeNames = Object.fromEntries(meta.attributes.map((row) => [row.id, row.name]));

function extractAttrs(raw) {
  const attrs = {};
  for (const group of Object.values(raw ?? {})) {
    if (!group || typeof group !== "object") continue;
    for (const [attributeId, value] of Object.entries(group)) {
      const name = attributeNames[attributeId];
      const text = typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();
      if (name && text) attrs[name] = text;
    }
  }
  return attrs;
}

async function fetchAttrs(id) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    await throttle();
    try {
      const response = await fetch(`${SHOP}/webapi/rest/products/${id}`, {
        headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/json", "User-Agent": "czesci-kruszwica-fix/1.0" },
        signal: AbortSignal.timeout(20_000),
      });
      if (response.status === 429 || response.status >= 500) {
        await sleep(Math.min(Number(response.headers.get("retry-after") || 2) * 1000, 15_000));
        continue;
      }
      if (!response.ok) return null;
      return extractAttrs((await response.json()).attributes);
    } catch {
      await sleep(1500);
    }
  }
  return null;
}

const lines = fs.readFileSync(FILE, "utf8").split("\n");
const out = fs.createWriteStream(TMP, { flags: "w" });
let total = 0;
let fixed = 0;
let index = 0;

for (const line of lines) {
  if (!line.trim()) continue;
  const record = JSON.parse(line);
  index += 1;
  const attrs = record.attrs ?? {};
  const broken = Object.values(attrs).some((value) => String(value).includes("[object Object]"));
  if (broken) {
    total += 1;
    const fresh = await fetchAttrs(record.id);
    if (fresh) {
      record.attrs = fresh;
      fixed += 1;
    }
    if (total % 100 === 0) {
      process.stdout.write(`  ${fixed}/${total} naprawionych (rekord ${index})\n`);
      if (total % 1000 === 0) {
        // Publikujemy postep, zeby katalog korzystal z poprawionych danych na biezaco.
        await new Promise((resolve) => out.write("", resolve));
        fs.copyFileSync(TMP, FILE);
      }
    }
  }
  if (!out.write(JSON.stringify(record) + "\n")) await new Promise((resolve) => out.once("drain", resolve));
}

await new Promise((resolve) => out.end(resolve));
fs.renameSync(TMP, FILE);
console.log(`GOTOWE: naprawiono ${fixed} z ${total} produktow`);
