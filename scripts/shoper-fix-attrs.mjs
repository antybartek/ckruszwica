#!/usr/bin/env node
/**
 * Naprawia atrybuty pobrane starym importerem (wartosci "[object Object]").
 * Przepisuje pliki stron data/shoper/pages/*.ndjson — po scaleniu trafia to do katalogu.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data", "shoper");
const PAGES_DIR = path.join(DATA_DIR, "pages");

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
      const data = await response.json();
      return extractAttrs(data.attributes);
    } catch {
      await sleep(1500);
    }
  }
  return null;
}

const files = fs.readdirSync(PAGES_DIR).filter((name) => name.endsWith(".ndjson")).sort();
let total = 0;
let fixed = 0;

for (const name of files) {
  const file = path.join(PAGES_DIR, name);
  const records = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
  let changed = false;
  for (const record of records) {
    const attrs = record.attrs ?? {};
    if (!Object.values(attrs).some((value) => String(value).includes("[object Object]"))) continue;
    total += 1;
    const fresh = await fetchAttrs(record.id);
    if (fresh) {
      record.attrs = fresh;
      fixed += 1;
      changed = true;
    }
    if (total % 50 === 0) process.stdout.write(`  ${fixed}/${total} naprawionych\n`);
  }
  if (changed) {
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, records.map((record) => JSON.stringify(record)).join("\n") + "\n");
    fs.renameSync(tmp, file);
  }
}

console.log(`GOTOWE: naprawiono ${fixed} z ${total} produktow z atrybutami`);
