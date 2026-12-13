/**
 * Renderuje grafiki promocyjne z /print/grafika/[slug] do public/marketing.
 *
 * Użycie:
 *   npm run dev            # albo next dev -p 4320
 *   PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright" node scripts/render-marketing.mjs
 *
 * Można nadpisać bazowy URL: MARKETING_BASE_URL=http://localhost:4310 npm run marketing
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.MARKETING_BASE_URL ?? "http://localhost:4320";

const POSTERS = [
  { id: "hero", width: 1080, height: 1080, file: "poster-hero.png" },
  { id: "porownanie", width: 1080, height: 1350, file: "poster-koszty.png" },
  { id: "story", width: 1080, height: 1920, file: "poster-story.png" },
  { id: "ai", width: 1080, height: 1080, file: "poster-ai.png" },
  { id: "szablony", width: 1080, height: 1080, file: "poster-szablony.png" },
  { id: "rafal", width: 1080, height: 1080, file: "poster-rafal.png" },
  { id: "og", width: 1200, height: 628, file: "og-platforma.png" },
];

await mkdir("public/marketing", { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

for (const poster of POSTERS) {
  await page.setViewportSize({ width: poster.width, height: poster.height });
  const response = await page.goto(`${BASE}/print/grafika/${poster.id}`, { waitUntil: "networkidle" });
  if (!response || !response.ok()) {
    throw new Error(`Nie udało się otworzyć ${poster.id}: HTTP ${response?.status()}`);
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await page.locator("#poster").screenshot({ path: `public/marketing/${poster.file}` });
  console.log(`✓ public/marketing/${poster.file} (${poster.width}×${poster.height})`);
}

await browser.close();
