import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { CategoryKey } from "@/lib/types";

interface CategoriesFile {
  source?: string;
  generatedAt?: string;
  categories: string[];
}

let cached: { mtimeMs: number; categories: string[] } | null = null;

/** Pełna lista nazw/ścieżek kategorii Allegro (stan z data/allegro/categories.json). */
export function getAllAllegroCategories(): string[] {
  const file = path.join(process.cwd(), "data", "allegro", "categories.json");
  try {
    const mtimeMs = statSync(file).mtimeMs;
    if (cached && cached.mtimeMs === mtimeMs) return cached.categories;
    const parsed = JSON.parse(readFileSync(file, "utf8")) as CategoriesFile;
    const categories = (parsed.categories ?? []).filter((item) => typeof item === "string");
    cached = { mtimeMs, categories };
    return categories;
  } catch {
    return [];
  }
}

export function isValidAllegroCategory(categoryPath: string): boolean {
  if (!categoryPath) return false;
  return getAllAllegroCategories().includes(categoryPath);
}

export function searchAllegroCategories(query: string, limit = 80): string[] {
  const categories = getAllAllegroCategories();
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return [];
  return categories
    .filter((item) => {
      const lower = item.toLowerCase();
      return tokens.every((token) => lower.includes(token));
    })
    .slice(0, limit);
}

const LEAF = {
  headlights: "Motoryzacja > Części samochodowe > Oświetlenie > Lampy przednie i elementy > Lampy przednie",
  taillights: "Motoryzacja > Części samochodowe > Oświetlenie > Lampy tylne i elementy > Lampy tylne",
  headlightFog: "Motoryzacja > Części samochodowe > Oświetlenie > Lampy przednie i elementy > Lampy przeciwmgielne",
  grille: "Motoryzacja > Części samochodowe > Części karoserii > Atrapy chłodnicy",
  bumper: "Motoryzacja > Części samochodowe > Części karoserii > Zderzaki > Zderzaki",
  bumperBeam: "Motoryzacja > Części samochodowe > Części karoserii > Zderzaki > Wzmocnienia zderzaków (belki)",
  bumperParts: "Motoryzacja > Części samochodowe > Części karoserii > Zderzaki > Atrapy, zaślepki",
  mirrorComplete: "Motoryzacja > Części samochodowe > Części karoserii > Lusterka zewnętrzne > Kompletne",
  mirrorGlass: "Motoryzacja > Części samochodowe > Części karoserii > Lusterka zewnętrzne > Wkłady",
  mirrorHousing: "Motoryzacja > Części samochodowe > Części karoserii > Lusterka zewnętrzne > Obudowy",
  radio: "Motoryzacja > Części samochodowe > Wyposażenie wnętrza > Sprzęt audio fabryczny > Radioodtwarzacze",
  speakers: "Motoryzacja > Części samochodowe > Wyposażenie wnętrza > Sprzęt audio fabryczny > Głośniki",
  amplifier: "Motoryzacja > Części samochodowe > Wyposażenie wnętrza > Sprzęt audio fabryczny > Wzmacniacze",
  alternator:
    "Motoryzacja > Części samochodowe > Układ elektryczny, zapłon > Układ elektryczny silnika > Alternatory > Alternatory kompletne",
  starter:
    "Motoryzacja > Części samochodowe > Układ elektryczny, zapłon > Układ elektryczny silnika > Rozruszniki > Rozruszniki kompletne",
  turbo: "Motoryzacja > Części samochodowe > Silniki i osprzęt > Turbosprężarki > Kompletne turbosprężarki",
  radiator: "Motoryzacja > Części samochodowe > Układ chłodzenia silnika > Chłodnice > Chłodnice wody",
  intercooler:
    "Motoryzacja > Części samochodowe > Układ chłodzenia silnika > Chłodnice > Chłodnice powietrza (intercoolery)",
  controlArm: "Motoryzacja > Części samochodowe > Układ zawieszenia > Wahacze i elementy > Wahacze",
  shockAbsorber: "Motoryzacja > Części samochodowe > Układ zawieszenia > Amortyzatory i elementy > Amortyzatory",
  spring: "Motoryzacja > Części samochodowe > Układ zawieszenia > Sprężyny zawieszenia",
  brakePads: "Motoryzacja > Części samochodowe > Układ hamulcowy > Hamulce tarczowe > Klocki hamulcowe",
  brakeDiscs: "Motoryzacja > Części samochodowe > Układ hamulcowy > Hamulce tarczowe > Tarcze hamulcowe",
  caliper: "Motoryzacja > Części samochodowe > Układ hamulcowy > Hamulce tarczowe > Zaciski",
  clutch: "Motoryzacja > Części samochodowe > Układ napędowy > Sprzęgła > Komplety sprzęgieł",
  gearbox: "Motoryzacja > Części samochodowe > Układ napędowy > Skrzynie biegów > Kompletne skrzynie",
  trailerModule: "Motoryzacja > Wyposażenie i akcesoria samochodowe > Holowanie > Wiązki, gniazda",
} as const;

const RULES: [RegExp, keyof typeof LEAF][] = [
  [/ahm|anhängermodul|anhangermodul|trailer|module d'attelage|modu[łl].*haka|modu[łl].*holow|modu[łl].*przyczep/i, "trailerModule"],
  [/radio|radioodtwarzacz|odtwarzacz|car audio|\bmp3\b|\bcd\b/i, "radio"],
  [/głośnik|glosnik|speaker/i, "speakers"],
  [/wzmacniacz/i, "amplifier"],
  [/przeciwmgieln|halogen/i, "headlightFog"],
  [/lamp[ai] przedni|reflektor|faro|headlight|świat[łl]o przednie/i, "headlights"],
  [/lamp[ai] tyln|świat[łl]o tylne|tail ?light|kierunkowskaz/i, "taillights"],
  [/atrapa|grill|kratk[ai] chłodnic/i, "grille"],
  [/belk[ai] zderzak/i, "bumperBeam"],
  [/zaślepk[ai] zderzak|listw[ai] zderzak/i, "bumperParts"],
  [/zderzak|bumper/i, "bumper"],
  [/wkład.*lusterk|lusterk.*wkład/i, "mirrorGlass"],
  [/obudow.*lusterk|lusterk.*obudow/i, "mirrorHousing"],
  [/lusterk|mirror/i, "mirrorComplete"],
  [/alternator/i, "alternator"],
  [/rozrusznik|starter/i, "starter"],
  [/turbo|turbosprężark/i, "turbo"],
  [/intercooler|chłodnic[ai] powietrza/i, "intercooler"],
  [/chłodnic|chlodnic|radiator/i, "radiator"],
  [/wahacz|control arm/i, "controlArm"],
  [/amortyzator|shock absorber/i, "shockAbsorber"],
  [/sprężyn[ai] zawieszeni/i, "spring"],
  [/klocki hamulcow/i, "brakePads"],
  [/tarcz[ai] hamulcow/i, "brakeDiscs"],
  [/zacisk.*hamulc|hamulc.*zacisk/i, "caliper"],
  [/sprzęg[łl]o|clutch/i, "clutch"],
  [/skrzyni[ai] biegów|gearbox/i, "gearbox"],
];

export interface AllegroCategorySuggestion {
  path: string;
  storeCategory?: CategoryKey;
}

function storeCategoryFromPath(categoryPath: string): CategoryKey | undefined {
  if (categoryPath.includes("Lampy przednie") || categoryPath.includes("Lampy przeciwmgielne")) return "reflektory";
  if (categoryPath.includes("Lampy tylne")) return "lampy-tylne";
  if (categoryPath.includes("Alternatory")) return "alternatory";
  if (categoryPath.includes("Rozruszniki")) return "rozruszniki";
  if (
    categoryPath.includes("Zderzaki") ||
    categoryPath.includes("Atrapy chłodnicy") ||
    categoryPath.includes("Części karoserii")
  ) {
    return "zderzaki";
  }
  if (categoryPath.includes("Lusterka")) return "lusterka";
  if (categoryPath.includes("Turbosprężarki")) return "turbo";
  if (
    categoryPath.includes("Sprzęt audio") ||
    categoryPath.includes("Car audio") ||
    categoryPath.includes("Elektronika samochodowa")
  ) {
    return "elektronika";
  }
  if (
    categoryPath.includes("Układ zawieszenia") ||
    categoryPath.includes("Amortyzatory") ||
    categoryPath.includes("Wahacze") ||
    categoryPath.includes("Sprężyny zawieszenia")
  ) {
    return "zawieszenie";
  }
  if (categoryPath.includes("Chłodnice")) return "chlodnice";
  if (categoryPath.includes("Holowanie")) return "elektronika";
  return undefined;
}

/** Sugestia kategorii Allegro na podstawie rozpoznanego typu części. */
export function suggestAllegroCategory(input: { partName?: string; title?: string }): AllegroCategorySuggestion | null {
  const text = `${input.partName ?? ""} ${input.title ?? ""}`.trim();
  if (!text) return null;
  const all = getAllAllegroCategories();
  if (all.length === 0) return null;
  for (const [pattern, leaf] of RULES) {
    if (!pattern.test(text)) continue;
    const categoryPath = LEAF[leaf];
    if (!all.includes(categoryPath)) continue;
    return { path: categoryPath, storeCategory: storeCategoryFromPath(categoryPath) };
  }
  return null;
}
