#!/usr/bin/env node
/**
 * Dopisuje do katalogu kolejne gotowe strony (bez nadpisywania).
 * Bezpieczny dla importu wznawianego od --from=N.
 *
 *   node scripts/shoper-append.mjs [--start=1066]
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data", "shoper");
const PAGES_DIR = path.join(DATA_DIR, "pages");
const NDJSON = path.join(DATA_DIR, "products.ndjson");
const CURSOR = path.join(DATA_DIR, "cursor.json");

const arg = process.argv.find((value) => value.startsWith("--start="));
const startAt = arg ? Number(arg.split("=")[1]) : 1066;

let cursor = startAt;
try {
  cursor = Number(JSON.parse(fs.readFileSync(CURSOR, "utf8")).page ?? startAt);
} catch {}

if (!fs.existsSync(PAGES_DIR)) {
  console.log("Brak stron do dopisania.");
  process.exit(0);
}

const pageFile = (page) => path.join(PAGES_DIR, `${String(page).padStart(5, "0")}.ndjson`);
let appended = 0;

for (;;) {
  const next = cursor + 1;
  const file = pageFile(next);
  if (!fs.existsSync(file)) break;
  const chunk = fs.readFileSync(file);
  fs.appendFileSync(NDJSON, chunk);
  appended += chunk.toString().split("\n").filter(Boolean).length;
  cursor = next;
}

fs.writeFileSync(CURSOR, JSON.stringify({ page: cursor, updatedAt: new Date().toISOString() }, null, 1));
console.log(appended > 0 ? `Dopisano ${appended} produktow (do strony ${cursor})` : `Brak nowych stron (kursor ${cursor})`);
