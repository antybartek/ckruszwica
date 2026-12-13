import type { Product } from "./types";
import { availableCount } from "./db";

export interface CatalogFilters {
  q?: string;
  category?: string;
  make?: string;
  model?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  side?: string;
  inStock?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "popular";
}

export function normalize(value: string) {
  return value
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
    .replace(/[\s-]+/g, "");
}

export function matchesQuery(product: Product, q: string) {
  const needle = normalize(q);
  if (!needle) return true;
  const haystack = [
    product.title,
    product.shortTitle,
    product.sku,
    product.oem,
    ...product.oemAlt,
    product.brand,
    product.partBrand,
    product.donor?.model ?? "",
    product.donor?.generation ?? "",
    product.category,
    ...product.fitment.map((f) => `${f.make} ${f.model}`),
  ]
    .map(normalize)
    .join(" ");
  return needle.split(/\s+/).every((part) => haystack.includes(part));
}

export function filterProducts(products: Product[], filters: CatalogFilters) {
  let result = products.filter((product) => product.status === "active" && product.channels.store);

  if (filters.q) result = result.filter((product) => matchesQuery(product, filters.q!));
  if (filters.category) result = result.filter((product) => product.category === filters.category);
  if (filters.make) result = result.filter((product) => product.brand === filters.make);
  if (filters.model) result = result.filter((product) => product.donor?.model === filters.model);
  if (filters.condition) result = result.filter((product) => product.condition === filters.condition);
  if (filters.side) result = result.filter((product) => product.side === filters.side);
  if (filters.minPrice !== undefined) result = result.filter((product) => product.price >= filters.minPrice!);
  if (filters.maxPrice !== undefined) result = result.filter((product) => product.price <= filters.maxPrice!);
  if (filters.inStock) result = result.filter((product) => availableCount(product) > 0);

  switch (filters.sort) {
    case "price-asc":
      result.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result.sort((a, b) => b.price - a.price);
      break;
    case "popular":
      result.sort((a, b) => b.stats.views - a.stats.views);
      break;
    default:
      result.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
  return result;
}

export function catalogHref(filters: CatalogFilters, base = "/czesci") {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export const SORT_OPTIONS = [
  { id: "newest", label: "Najnowsze" },
  { id: "price-asc", label: "Cena: od najniższej" },
  { id: "price-desc", label: "Cena: od najwyższej" },
  { id: "popular", label: "Najczęściej oglądane" },
] as const;
