#!/usr/bin/env node
/**
 * Scala pobrane strony (data/shoper/pages/*.ndjson) w jeden plik katalogu.
 * Mozna uruchamiac w trakcie importu — katalog rosnie stopniowo.
 */
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data", "shoper");
const PAGES_DIR = path.join(DATA_DIR, "pages");
const OUT = path.join(DATA_DIR, "products.ndjson");
const TMP = path.join(DATA_DIR, "products.merge.tmp");

const files = fs.existsSync(PAGES_DIR)
  ? fs.readdirSync(PAGES_DIR).filter((name) => name.endsWith(".ndjson")).sort()
  : [];

if (files.length === 0) {
  console.log("Brak stron do scalenia.");
  process.exit(0);
}

const out = fs.createWriteStream(TMP, { flags: "w" });
let rows = 0;

for (const name of files) {
  const chunk = fs.readFileSync(path.join(PAGES_DIR, name));
  rows += chunk.toString().split("\n").filter(Boolean).length;
  await new Promise((resolve) => {
    if (!out.write(chunk)) out.once("drain", resolve);
    else resolve();
  });
}
await new Promise((resolve) => out.end(resolve));
fs.renameSync(TMP, OUT);

fs.writeFileSync(
  path.join(DATA_DIR, "progress.json"),
  JSON.stringify({ mergedAt: new Date().toISOString(), pages: files.length, saved: rows }, null, 1),
);
console.log(`Scalono ${files.length} stron -> ${rows} produktow`);
