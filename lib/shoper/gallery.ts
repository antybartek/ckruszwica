import fs from "node:fs";
import path from "node:path";

const SHOP = (process.env.SHOPER_SHOP_URL || "https://czesci-kruszwica.pl").replace(/\/+$/, "");
const TOKEN = process.env.SHOPER_TOKEN || "";
const CACHE_DIR = path.join(process.cwd(), "data", "shoper", "galleries");

function cacheFile(id: string) {
  return path.join(CACHE_DIR, `${id.replace(/[^0-9]/g, "")}.json`);
}

function imageUrl(row: Record<string, unknown>) {
  const gfx = String(row.gfx_id ?? "");
  const extension = String(row.extension ?? "jpg");
  if (!/^\d+$/.test(gfx)) return null;
  return `${SHOP}/userdata/public/gfx/${gfx}.${extension}`;
}

/**
 * Galeria produktu z API Shopera (produkt ma zwykle kilka zdjęć).
 * Cache na dysku, żeby nie wołać API przy każdym wejściu.
 */
export async function getProductImages(id: string, fallback?: string | null): Promise<string[]> {
  const file = cacheFile(id);
  try {
    const cached = JSON.parse(fs.readFileSync(file, "utf8")) as string[];
    if (Array.isArray(cached) && cached.length > 0) return cached;
  } catch {
    /* brak cache */
  }

  if (!TOKEN || !/^\d+$/.test(id)) return fallback ? [fallback] : [];

  try {
    const url = new URL(`${SHOP}/webapi/rest/product-images`);
    url.searchParams.set("limit", "50");
    url.searchParams.set("page", "1");
    url.searchParams.set("filters", JSON.stringify({ product_id: id }));

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/json", "User-Agent": "czesci-kruszwica/1.0" },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!response.ok) return fallback ? [fallback] : [];

    const data = (await response.json()) as { list?: Record<string, unknown>[] };
    const images = (data.list ?? [])
      .filter((row) => row.hidden !== "1" && row.hidden !== 1)
      .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
      .map(imageUrl)
      .filter((src): src is string => Boolean(src));

    const unique = [...new Set(images)];
    if (unique.length === 0) return fallback ? [fallback] : [];

    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(unique));
    return unique;
  } catch {
    return fallback ? [fallback] : [];
  }
}
