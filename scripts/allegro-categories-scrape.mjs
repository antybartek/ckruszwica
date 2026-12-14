#!/usr/bin/env node
/**
 * Zaciąga aktualną listę kategorii Allegro (nazwy + ścieżki) z publicznych stron
 * z prowizjami Allegro (salecare.pl). Zapisuje data/allegro/categories.json.
 * Uruchomienie: node scripts/allegro-categories-scrape.mjs
 * Uwaga: to nazwy kategorii (bez ID Allegro). ID pobierzemy z API, gdy będą klucze.
 */
import { mkdir, writeFile } from "node:fs/promises";

const DEPARTMENTS = [
  ["dom-i-ogrod", "Dom i Ogród"],
  ["dziecko", "Dziecko"],
  ["elektronika", "Elektronika"],
  ["firma-i-uslugi", "Firma i Usługi"],
  ["kolekcje-i-sztuka", "Kolekcje i Sztuka"],
  ["kultura-i-rozrywka", "Kultura i Rozrywka"],
  ["moda", "Moda"],
  ["motoryzacja", "Motoryzacja"],
  ["sport-i-turystyka", "Sport i Turystyka"],
  ["supermarket", "Supermarket"],
  ["uroda", "Uroda"],
  ["zdrowie", "Zdrowie"],
];

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
}

function stripTags(value) {
  return decodeEntities(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; czesci-kruszwica-category-sync/1.0)", "Accept-Language": "pl-PL" },
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

const all = new Set();
const perDepartment = {};
for (const [slug, department] of DEPARTMENTS) {
  const html = await fetchText(`https://salecare.pl/prowizje-allegro/${slug}`);
  const parts = html.split(/<tbody[^>]*data-group="([^"]+)"[^>]*>/);
  let count = 0;
  for (let i = 1; i < parts.length; i += 2) {
    const group = decodeEntities(parts[i]);
    const segment = parts[i + 1].split("</tbody>")[0];
    const items = [...segment.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => stripTags(match[1]));
    for (const item of items) {
      if (!item) continue;
      const sub = item.split(" / ").map((part) => part.trim()).filter(Boolean);
      const path = [department, group, ...sub].join(" > ");
      all.add(path);
      count += 1;
    }
  }
  perDepartment[department] = count;
  console.log(`${department}: ${count}`);
  await new Promise((resolve) => setTimeout(resolve, 300));
}

const categories = [...all].sort((a, b) => a.localeCompare(b, "pl"));
await mkdir("data/allegro", { recursive: true });
await writeFile(
  "data/allegro/categories.json",
  JSON.stringify({ source: "salecare.pl/prowizje-allegro (lista kategorii Allegro, stan 15.11.2026)", generatedAt: new Date().toISOString(), departments: perDepartment, categories }, null, 0) + "\n",
);
console.log(`Zapisano ${categories.length} kategorii (unikalnych) do data/allegro/categories.json`);
