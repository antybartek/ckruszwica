import { CATEGORY_MAP } from "@/lib/catalog";
import type { ProductAnalysis } from "@/lib/ai/product";
import type { CategoryKey, Channels, ConditionGrade, ProductSpec, VehicleFitment } from "@/lib/types";

export type SideValue = "" | "lewa" | "prawa" | "przód" | "tył";

export interface WizardData {
  oem: string;
  vin: string;
  make: string;
  model: string;
  year: string;
  engine: string;
  category: CategoryKey | "";
  side: SideValue;
  color: string;
  partBrand: string;
  grade: ConditionGrade;
  notes: string;
}

export const EMPTY_WIZARD_DATA: WizardData = {
  oem: "",
  vin: "",
  make: "",
  model: "",
  year: "",
  engine: "",
  category: "",
  side: "",
  color: "",
  partBrand: "",
  grade: "B",
  notes: "",
};

export interface UploadPreview {
  id: string;
  name: string;
  url: string;
}

export interface PublishDraft {
  title: string;
  shortTitle: string;
  shortDescription: string;
  description: string;
  price: string;
  compareAtPrice: string;
  category: CategoryKey;
  oem: string;
  brand: string;
  partBrand: string;
  conditionGrade: ConditionGrade;
  side: SideValue;
  color: string;
  location: string;
  specs: ProductSpec[];
  fitment: VehicleFitment[];
  damageNotes: string[];
  channels: Channels;
}

export const SAMPLE_VISUALS: { src: string; label: string; category: CategoryKey }[] = [
  { src: "/products/reflektor.svg", label: "Reflektor", category: "reflektory" },
  { src: "/products/lampa-tylna.svg", label: "Lampa tylna", category: "lampy-tylne" },
  { src: "/products/alternator.svg", label: "Alternator", category: "alternatory" },
  { src: "/products/rozrusznik.svg", label: "Rozrusznik", category: "rozruszniki" },
  { src: "/products/zderzak.svg", label: "Zderzak", category: "zderzaki" },
  { src: "/products/lusterko.svg", label: "Lusterko", category: "lusterka" },
  { src: "/products/turbo.svg", label: "Turbo", category: "turbo" },
  { src: "/products/elektronika.svg", label: "Elektronika", category: "elektronika" },
  { src: "/products/zawieszenie.svg", label: "Zawieszenie", category: "zawieszenie" },
  { src: "/products/chlodnica.svg", label: "Chłodnica", category: "chlodnice" },
];

export const SIDE_OPTIONS: { value: SideValue; label: string }[] = [
  { value: "", label: "Nie określono" },
  { value: "lewa", label: "Lewa" },
  { value: "prawa", label: "Prawa" },
  { value: "przód", label: "Przód" },
  { value: "tył", label: "Tył" },
];

export const GRADE_OPTIONS: { value: ConditionGrade; label: string }[] = [
  { value: "A", label: "A — bardzo dobry" },
  { value: "B", label: "B — dobry" },
  { value: "C", label: "C — widoczne ślady" },
];

export function resolveImage(sample: string | null, category: CategoryKey | "") {
  if (sample) return sample;
  if (category) return CATEGORY_MAP[category].art;
  return "/products/inne.svg";
}

export function buildDraftFromAnalysis(analysis: ProductAnalysis, data: WizardData): PublishDraft {
  return {
    title: analysis.title || `Część OEM ${analysis.oem || data.oem}`,
    shortTitle: analysis.shortTitle || analysis.title,
    shortDescription: analysis.shortDescription,
    description: analysis.description,
    price: String(analysis.estimatedPrice.suggested),
    compareAtPrice: "",
    category: analysis.category,
    oem: analysis.oem || data.oem,
    brand: analysis.brand && analysis.brand !== "Do uzupełnienia" ? analysis.brand : data.make,
    partBrand: analysis.partBrand || data.partBrand,
    conditionGrade: analysis.conditionGrade,
    side: analysis.side ?? data.side,
    color: analysis.color ?? data.color,
    location: "Nowe przyjęcie",
    specs: analysis.specs.map((spec) => ({ ...spec })),
    fitment: analysis.fitment.map((fit) => ({ ...fit })),
    damageNotes: [...analysis.damageNotes],
    channels: { store: true, allegro: true, social: false },
  };
}
