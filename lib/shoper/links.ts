import type { CategoryKey } from "@/lib/types";

/**
 * Mapowanie naszych kategorii sklepowych na kategorie Shopera (id z API).
 * Wartości sprawdzone w drzewie kategorii sklepu czesci-kruszwica.pl.
 */
export const SHOPER_CATEGORY_BY_KEY: Partial<Record<CategoryKey, { id: string; label: string }>> = {
  reflektory: { id: "260", label: "Lampy przednie" },
  "lampy-tylne": { id: "380", label: "Lampy tylne" },
  alternatory: { id: "571", label: "Alternatory kompletne" },
  rozruszniki: { id: "573", label: "Rozruszniki kompletne" },
  zderzaki: { id: "338", label: "Zderzaki" },
  lusterka: { id: "513", label: "Lusterka" },
  turbo: { id: "327", label: "Kompletne turbosprężarki" },
  elektronika: { id: "733", label: "Sterowniki i elementy elektryczne" },
  chlodnice: { id: "371", label: "Chłodnice wody" },
};

/** Frazy awaryjne, gdy kategoria nie ma odpowiednika w Shoperze. */
const FALLBACK_QUERY: Partial<Record<CategoryKey, string>> = {
  zawieszenie: "zawieszenie",
  inne: "",
};

export function categoryHref(key: CategoryKey): string {
  const mapped = SHOPER_CATEGORY_BY_KEY[key];
  if (mapped) return `/sklep?kategoria=${mapped.id}`;
  const query = FALLBACK_QUERY[key];
  return query ? `/sklep?q=${encodeURIComponent(query)}` : "/sklep";
}
