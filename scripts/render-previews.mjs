/**
 * Odświeża zrzuty ekranu warstwy PartsFlow w preview/.
 *
 * Wymaga uruchomionej aplikacji (najlepiej produkcyjnej):
 *   npm run build && npm start
 *   PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright" node scripts/render-previews.mjs
 */
import { chromium } from "playwright";

const BASE = process.env.PREVIEW_BASE_URL ?? "http://localhost:4310";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });

async function go(path, wait = 900) {
  const response = await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  if (!response || !response.ok()) throw new Error(`HTTP ${response?.status()} dla ${path}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(wait);
}

await go("/platforma");
await page.screenshot({ path: "preview/platforma-hero.png" });

await page.addStyleTag({ content: "header{display:none!important}" });

for (const [id, file] of [
  ["flow", "platforma-flow.png"],
  ["pakiet", "platforma-pakiet.png"],
  ["dla-kogo", "platforma-dla-kogo.png"],
  ["sklepy", "platforma-sklepy-sekcja.png"],
  ["moduly", "platforma-moduly.png"],
  ["cennik", "platforma-cennik.png"],
  ["koszt", "platforma-koszt.png"],
  ["rafal", "platforma-rafal.png"],
]) {
  const section = page.locator(`#${id}`);
  await section.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.evaluate(() => window.scrollBy(0, -8));
  await page.waitForTimeout(250);
  await section.screenshot({ path: `preview/${file}` });
}

await go("/platforma/szablony");
await page.screenshot({ path: "preview/platforma-szablony.png" });

await go("/platforma/sklepy");
await page.screenshot({ path: "preview/platforma-sklepy.png" });

await go("/platforma/edytor");
await page.screenshot({ path: "preview/platforma-edytor.png" });

await go("/platforma/materialy");
await page.screenshot({ path: "preview/platforma-materialy.png" });

await go("/platforma/start");
await page.screenshot({ path: "preview/platforma-start.png" });

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await mobile.goto(`${BASE}/platforma`, { waitUntil: "networkidle" });
await mobile.evaluate(() => document.fonts.ready);
await mobile.waitForTimeout(500);
await mobile.screenshot({ path: "preview/platforma-mobile.png" });

await browser.close();
console.log("✓ preview/platforma-*.png");
