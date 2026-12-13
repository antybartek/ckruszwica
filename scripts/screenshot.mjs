import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = process.env.BASE_URL ?? "http://127.0.0.1:4310";
const outDir = path.join(process.cwd(), "qa");
fs.mkdirSync(outDir, { recursive: true });

const routes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["/", "/czesci", "/czesci/reflektor-przedni-lewy-led-5g1941005", "/koszyk", "/panel", "/panel/produkty", "/panel/produkty/nowy", "/panel/magazyn", "/panel/zamowienia", "/panel/ceny", "/panel/marketing", "/panel/agenci", "/panel/ustawienia"];

const browser = await chromium.launch();
const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

for (const route of routes) {
  const name = route === "/" ? "home" : route.replace(/^\//, "").replaceAll("/", "-");
  for (const [suffix, context] of [
    ["desktop", desktop],
    ["mobile", mobile],
  ]) {
    const page = await context.newPage();
    const errors = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(String(error)));
    try {
      const response = await page.goto(`${base}${route}`, { waitUntil: "networkidle", timeout: 45_000 });
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(outDir, `${name}-${suffix}.png`), fullPage: true });
      console.log(`${route} [${suffix}] status=${response?.status()} errors=${errors.length}`);
      if (errors.length) console.log(errors.slice(0, 4).join("\n"));
    } catch (error) {
      console.log(`${route} [${suffix}] FAILED: ${error.message}`);
    }
    await page.close();
  }
}

await browser.close();
console.log(`Screenshots: ${outDir}`);
