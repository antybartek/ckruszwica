/*
 * Model kosztu „zbieranego” stacku. Ceny są orientacyjne, netto, w PLN,
 * i służą jednej tezie: ten sam efekt z pięciu narzędzi kosztuje 3 000+ zł/mies.
 * Nie udajemy, że to wycena konkretnego dostawcy — dlatego każde źródło
 * i zastrzeżenie jest widoczne w UI.
 */

export interface CostItem {
  id: string;
  name: string;
  role: string;
  price: number;
  note: string;
  kind: "software" | "service";
  source?: { label: string; href: string };
}

export const COST_ITEMS: CostItem[] = [
  {
    id: "baselinker",
    name: "BaseLinker Business",
    role: "sprzedaż wielokanałowa, stany, zamówienia",
    price: 399,
    note: "plan dla ok. 5 000 zamówień/mies.",
    kind: "software",
    source: { label: "cennik Base.com", href: "https://base.com/pl-PL/cennik/" },
  },
  {
    id: "shoper",
    name: "Shoper Premium",
    role: "sklep internetowy, checkout, szablony",
    price: 299,
    note: "abonament sklepu i hostingu",
    kind: "software",
    source: { label: "cennik Shoper", href: "https://www.shoper.pl/cennik-sklepu-shoper" },
  },
  {
    id: "ai-copy",
    name: "Generator opisów AI",
    role: "opisy, tytuły, SEO, wersje kanałowe",
    price: 299,
    note: "pakiet e-commerce na 500–1 000 opisów",
    kind: "software",
  },
  {
    id: "ai-photo",
    name: "Foto AI",
    role: "usuwanie tła, cień, upscale, formaty",
    price: 149,
    note: "pakiet miesięczny dla zdjęć produktowych",
    kind: "software",
  },
  {
    id: "social",
    name: "Social scheduler",
    role: "planowanie i publikacja postów",
    price: 199,
    note: "2 profile, kolejka i statystyki",
    kind: "software",
  },
  {
    id: "feed",
    name: "Feed + analityka",
    role: "Google Merchant, raporty, feed",
    price: 199,
    note: "dodatek do stacku marketplace",
    kind: "software",
  },
  {
    id: "invoices",
    name: "Faktury / KSeF",
    role: "faktury, księgowość, KSeF",
    price: 99,
    note: "program do faktur i integracja",
    kind: "software",
  },
  {
    id: "implementation",
    name: "Wdrożenie i opieka",
    role: "integrator: połączenia, poprawki, dyżur",
    price: 1400,
    note: "8 h/mies. po 175 zł/h",
    kind: "service",
  },
];

export const SOFTWARE_TOTAL = COST_ITEMS.filter((item) => item.kind === "software").reduce(
  (sum, item) => sum + item.price,
  0,
);

export const FULL_TOTAL = COST_ITEMS.reduce((sum, item) => sum + item.price, 0);

export const PLATFORM_MONTHLY = 500;
export const PLATFORM_ANNUAL = 3000;
export const PLATFORM_LIFETIME = 9000;

export const SAVING_MONTHLY = FULL_TOTAL - PLATFORM_MONTHLY;
export const SAVING_YEARLY = FULL_TOTAL * 12 - PLATFORM_ANNUAL;
export const SOFTWARE_YEARLY = SOFTWARE_TOTAL * 12;

export const COST_SOURCES = [
  { label: "Base.com — cennik", href: "https://base.com/pl-PL/cennik/" },
  { label: "Shoper — cennik", href: "https://www.shoper.pl/cennik-sklepu-shoper" },
  { label: "AI do opisów — przegląd rynku", href: "https://justidea.agency/pl/artykul/ai-do-opisow-produktow/" },
] as const;

export const COST_NOTE =
  "Ceny orientacyjne netto, grudzień 2026. Widełki dla AI, zdjęć, social i wdrożenia pochodzą z rynku i zależą od wolumenu. Nie jest to oferta konkretnego dostawcy.";
