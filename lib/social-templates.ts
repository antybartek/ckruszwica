import { CATEGORY_MAP, CONDITION_LABEL, FREE_SHIPPING_THRESHOLD, GRADE_LABEL } from "./catalog";
import type { CategoryKey, Condition, ConditionGrade, Product, SocialChannel, VehicleFitment } from "./types";

/* -------------------------------------------------------------------------- */
/*  Typy                                                                      */
/* -------------------------------------------------------------------------- */

export type SocialFormat = "square" | "portrait" | "story" | "landscape";

export type SocialScenario =
  | "new-arrival"
  | "price-drop"
  | "last-unit"
  | "compatibility"
  | "story-poll"
  | "service-trust"
  | "tiktok-hook"
  | "pinterest-pin"
  | "local-ad";

export interface SocialTemplate {
  id: string;
  name: string;
  scenario: SocialScenario;
  format: SocialFormat;
  channels: SocialChannel[];
  description: string;
  /** Krótki nagłówek układu graficznego. Obsługuje placeholdery. */
  eyebrow: string;
  /** Główny nagłówek posta. Obsługuje placeholdery. */
  headline: string;
  captionVariants: Record<SocialChannel, string>;
  hashtags: string[];
  cta: string;
  tips: string[];
  poll?: { question: string; options: [string, string] };
}

export interface SocialFitment {
  make: string;
  model: string;
  years: string;
  engine?: string;
}

/** Serializowalny produkt — dokładnie to, co serwer przekazuje do komponentów klienckich. */
export interface SocialProduct {
  id: string;
  sku: string;
  slug: string;
  title: string;
  shortTitle: string;
  brand: string;
  model: string;
  years: string;
  engine: string;
  category: CategoryKey;
  categoryLabel: string;
  oem: string;
  oemAlt: string[];
  oemVerified: boolean;
  condition: Condition;
  conditionLabel: string;
  grade: ConditionGrade;
  gradeLabel: string;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number | null;
  available: number;
  image: string;
  url: string;
  warrantyDays: number;
  warrantyLabel: string | null;
  freeShippingEligible: boolean;
  fitment: SocialFitment[];
  skuLocation: string;
}

export interface SocialCaption {
  caption: string;
  hashtags: string[];
  cta: string;
  full: string;
}

export interface SocialTemplateContent extends SocialCaption {
  eyebrow: string;
  headline: string;
  title: string;
  context: string;
  oem: string;
  oemStatus: string;
  priceLabel: string;
  compareAt: string | null;
  discount: string | null;
  available: string;
  availableLong: string;
  grade: string;
  gradeLong: string;
  condition: string;
  warranty: string | null;
  shippingNote: string | null;
  fitment: string[];
  trust: { label: string; value: string }[];
  poll: { question: string; options: [string, string] } | null;
  domain: string;
  url: string;
  phone: string;
  address: string;
}

export interface SocialTemplateMatch {
  template: SocialTemplate;
  recommended: boolean;
  reason: string;
  warnings: string[];
}

/* -------------------------------------------------------------------------- */
/*  Stałe marki                                                               */
/* -------------------------------------------------------------------------- */

export const SOCIAL_STORE = {
  name: "Części Kruszwica",
  domain: "czesci-kruszwica.pl",
  siteUrl: "https://czesci-kruszwica.pl",
  phone: "+48 510 118 851",
  street: "ul. Kwiatowa 27",
  postalCode: "88-153",
  city: "Kruszwica",
} as const;

export const DEFAULT_SOCIAL_CTA = "Sprawdź dostępność na czesci-kruszwica.pl";

export const SOCIAL_FORMATS: Record<
  SocialFormat,
  { label: string; short: string; ratio: string; width: number; height: number; hint: string }
> = {
  square: { label: "Kwadrat 1:1", short: "1:1", ratio: "1 / 1", width: 1080, height: 1080, hint: "Feed Facebook i Instagram" },
  portrait: { label: "Pion 4:5", short: "4:5", ratio: "4 / 5", width: 1080, height: 1350, hint: "Feed Instagram i Pinterest" },
  story: { label: "Story 9:16", short: "9:16", ratio: "9 / 16", width: 1080, height: 1920, hint: "Relacje i TikTok" },
  landscape: { label: "Poziom 1.91:1", short: "1.91:1", ratio: "1.91 / 1", width: 1200, height: 628, hint: "Meta Ads i Google" },
};

export const SOCIAL_CHANNELS: Record<SocialChannel, { label: string; short: string; hint: string }> = {
  facebook: { label: "Facebook", short: "FB", hint: "2–4 zdania, konkret i link" },
  instagram: { label: "Instagram", short: "IG", hint: "Krótko, mocny pierwszy wers" },
  tiktok: { label: "TikTok", short: "TT", hint: "Hook na start, bez emoji" },
  pinterest: { label: "Pinterest", short: "PIN", hint: "Opis części i cena" },
  google: { label: "Google", short: "G", hint: "Krótki opis oferty" },
};

export const SOCIAL_FORMAT_LIST: SocialFormat[] = ["square", "portrait", "story", "landscape"];
export const SOCIAL_CHANNEL_LIST: SocialChannel[] = ["facebook", "instagram", "tiktok", "pinterest", "google"];

/* -------------------------------------------------------------------------- */
/*  Szablony                                                                  */
/* -------------------------------------------------------------------------- */

export const SOCIAL_TEMPLATES: SocialTemplate[] = [
  {
    id: "nowa-dostawa-hero",
    name: "Nowa dostawa — hero",
    scenario: "new-arrival",
    format: "square",
    channels: ["facebook", "instagram"],
    description:
      "Duże zdjęcie, cena i numer OEM. Szablon na dzień przyjęcia towaru, kiedy wartością jest sama informacja o dostępności.",
    eyebrow: "NOWA DOSTAWA",
    headline: "Nowa dostawa: {{shortTitle}}",
    captionVariants: {
      facebook:
        "Nowa dostawa w Kruszwicy: {{shortTitle}} do {{brand}} {{model}}. Numer OEM {{oem}} — {{oemStatus}}. Cena {{price}}, na magazynie {{available}}.",
      instagram:
        "{{shortTitle}} · {{brand}} {{model}}. OEM {{oem}}, stan {{grade}}, {{available}}. Cena {{price}}.",
      tiktok: "Nowa dostawa: {{shortTitle}}. OEM {{oem}}, stan {{grade}}, cena {{price}}.",
      pinterest: "{{shortTitle}} do {{brand}} {{model}}. OEM {{oem}}, stan {{grade}}, cena {{price}}.",
      google: "{{shortTitle}} {{brand}} {{model}} — OEM {{oem}}, stan {{grade}}, {{price}}. Dostępność {{available}}.",
    },
    hashtags: ["#czescisamochodowe", "#kruszwica", "#oem", "#{{brand}}", "#nowadostawa"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Publikuj w dniu przyjęcia towaru, zanim post trafi do kolejki.",
      "Nie pisz „jak nowy”. Opisz stan A/B/C dokładnie tak, jak w karcie egzemplarza.",
      "Przy cenie od 299 zł możesz wspomnieć o progu darmowej dostawy — poniżej progu tego nie rób.",
    ],
  },
  {
    id: "spadek-ceny",
    name: "Spadek ceny",
    scenario: "price-drop",
    format: "square",
    channels: ["facebook", "instagram"],
    description:
      "Mocny akcent na nową cenę i przekreśloną cenę porównawczą. Tylko dla produktów, które realnie mają compareAtPrice.",
    eyebrow: "SPADEK CENY",
    headline: "Nowa cena: {{shortTitle}}",
    captionVariants: {
      facebook:
        "Cena w dół: {{shortTitle}} do {{brand}} {{model}}. Teraz {{price}} zamiast {{compareAt}} — o {{discount}} mniej. OEM {{oem}} ({{oemStatus}}), dostępność {{available}}.",
      instagram:
        "{{shortTitle}} w cenie {{price}}, wcześniej {{compareAt}}. Stan {{grade}}, OEM {{oem}}. Na magazynie {{available}}.",
      tiktok: "{{shortTitle}} — {{price}} zamiast {{compareAt}}. OEM {{oem}}, stan {{grade}}.",
      pinterest: "{{shortTitle}} · {{brand}} {{model}} · {{price}} (wcześniej {{compareAt}}).",
      google: "{{shortTitle}} {{brand}} {{model}} w cenie {{price}} zamiast {{compareAt}}. OEM {{oem}}, stan {{grade}}.",
    },
    hashtags: ["#spadekceny", "#czescisamochodowe", "#kruszwica", "#{{brand}}", "#oem"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Używaj wyłącznie wtedy, gdy compareAtPrice jest realną ceną referencyjną, a nie zabiegiem marketingowym.",
      "Nie powtarzaj tego samego spadku ceny w kolejnych tygodniach — klient rozpozna zabieg.",
      "Jeśli cena spadła poniżej progu darmowej dostawy, nie obiecuj jej w poście.",
    ],
  },
  {
    id: "ostatnia-sztuka",
    name: "Ostatnia sztuka",
    scenario: "last-unit",
    format: "portrait",
    channels: ["instagram", "facebook"],
    description:
      "Pion z sygnałowym akcentem i liczbą 1 szt. Uczciwa pilność bez sztucznych countdownów. Tylko gdy available === 1.",
    eyebrow: "OSTATNIA SZTUKA",
    headline: "Ostatnia sztuka: {{shortTitle}}",
    captionVariants: {
      facebook:
        "Została jedna sztuka: {{shortTitle}} do {{brand}} {{model}}. OEM {{oem}} ({{oemStatus}}), stan {{grade}}, cena {{price}}. Gdy ta sztuka zniknie, oferta wygaśnie.",
      instagram: "Ostatnia sztuka: {{shortTitle}}. OEM {{oem}}, stan {{grade}}, {{price}}. Jedna sztuka na magazynie.",
      tiktok: "Ostatnia sztuka: {{shortTitle}}. {{price}}, OEM {{oem}}. Jak zejdzie, nie ma kolejnej.",
      pinterest: "{{shortTitle}} · ostatnia sztuka · {{price}} · OEM {{oem}}.",
      google: "{{shortTitle}} {{brand}} {{model}} — ostatnia sztuka, {{price}}. OEM {{oem}}, stan {{grade}}.",
    },
    hashtags: ["#ostatniasztuka", "#czescisamochodowe", "#kruszwica", "#{{brand}}"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Nie używaj, gdy dostępne są 2 lub więcej sztuk — panel ukrywa ten szablon w takiej sytuacji.",
      "Nie dodawaj sztucznego terminu. „Ostatnia sztuka” wystarczy.",
      "Po sprzedaży wycofaj post lub zaktualizuj go o informację o braku dostępności.",
    ],
  },
  {
    id: "kompatybilnosc-oem",
    name: "Kompatybilność / OEM",
    scenario: "compatibility",
    format: "portrait",
    channels: ["facebook", "instagram", "pinterest"],
    description:
      "Numer OEM, status weryfikacji i wyłącznie te dopasowania, które są w karcie produktu. Szablon dla klientów szukających po numerze.",
    eyebrow: "KOMPATYBILNOŚĆ",
    headline: "Sprawdź OEM, zanim zamówisz",
    captionVariants: {
      facebook:
        "{{shortTitle}} — OEM {{oem}}, {{oemStatus}}. Dopasowanie z danych egzemplarza: {{fitment}}. Zgodność potwierdź po numerze OEM lub VIN.",
      instagram:
        "OEM {{oem}} · {{shortTitle}}. Dopasowanie z karty: {{fitment}}. Sprawdź numer przed zakupem.",
      tiktok: "Zanim zamówisz {{shortTitle}}, sprawdź OEM {{oem}}. W karcie mamy dopasowanie: {{fitment}}.",
      pinterest: "{{shortTitle}} · OEM {{oem}} · dopasowanie: {{fitment}}.",
      google: "{{shortTitle}} {{brand}} {{model}}, OEM {{oem}} ({{oemStatus}}). Sprawdź dopasowanie po numerze OEM.",
    },
    hashtags: ["#oem", "#kompatybilnosc", "#czescisamochodowe", "#kruszwica", "#{{brand}}"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Lista dopasowań pochodzi wyłącznie z pól fitment produktu — nie dopisuj modeli „na wyczucie”.",
      "Gdy ai.oemVerified jest false, używaj „OEM do weryfikacji” i poproś klienta o potwierdzenie numeru.",
      "VIN podawaj tylko wtedy, gdy jest w danych dawcy i nie identyfikuje prywatnie poprzedniego właściciela.",
    ],
  },
  {
    id: "story-ankieta",
    name: "Story z ankietą",
    scenario: "story-poll",
    format: "story",
    channels: ["instagram", "facebook"],
    description:
      "Pion 9:16 z miejscem na naklejkę ankiety. Najpierw pytanie, potem konkret egzemplarza — bez presji sprzedażowej.",
    eyebrow: "ANKIETA",
    headline: "Kupujesz po OEM czy po modelu?",
    captionVariants: {
      facebook:
        "Kupując używaną część, sprawdzasz najpierw numer OEM czy stan egzemplarza? {{shortTitle}} ma jedno i drugie: OEM {{oem}}, stan {{grade}}, {{price}}.",
      instagram:
        "Ankieta: OEM czy stan? {{shortTitle}} ma jedno i drugie — OEM {{oem}}, stan {{grade}}, {{price}}. Zagłosuj w relacji.",
      tiktok: "OEM czy stan? A Ty co sprawdzasz najpierw? {{shortTitle}}, OEM {{oem}}.",
      pinterest: "{{shortTitle}} · OEM {{oem}} · stan {{grade}}. Sprawdź numer i opis egzemplarza.",
      google: "{{shortTitle}} {{brand}} {{model}}, OEM {{oem}}, stan {{grade}}, {{price}}.",
    },
    hashtags: ["#ankieta", "#czescisamochodowe", "#kruszwica", "#oem"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Ankieta ma zbierać sygnał, nie obiecywać zgodności. Nie pisz, że część pasuje, jeśli nie masz fitmentu.",
      "Dwie odpowiedzi to maksimum. Trzecia opcja rozmywa wynik.",
      "Wynik ankiety wykorzystaj do kolejnego posta — np. wyjaśnij, jak sprawdzić OEM.",
    ],
    poll: { question: "Co sprawdzasz najpierw?", options: ["Numer OEM", "Stan egzemplarza"] },
  },
  {
    id: "zaufanie-serwis",
    name: "Zaufanie / serwis",
    scenario: "service-trust",
    format: "portrait",
    channels: ["facebook", "instagram"],
    description:
      "Spokojny pion o indywidualnym opisie egzemplarza, odbiorze w Kruszwicy i statusie OEM. Bez obietnic, których nie ma w danych.",
    eyebrow: "ZAUFANIE I SERWIS",
    headline: "{{shortTitle}} — sprawdź opis egzemplarza",
    captionVariants: {
      facebook:
        "Każdy egzemplarz opisujemy osobno: OEM {{oem}} ({{oemStatus}}), stan {{grade}}, dostępność {{available}}. Część obejrzysz na miejscu w Kruszwicy albo zamówisz z dostawą.",
      instagram:
        "{{shortTitle}}: OEM {{oem}}, stan {{grade}}, {{available}}. Opis dotyczy dokładnie tej sztuki. Odbiór w Kruszwicy lub wysyłka.",
      tiktok: "Nie kupuj części „w ciemno”. {{shortTitle}} ma OEM {{oem}}, stan {{grade}} i własny opis egzemplarza.",
      pinterest: "{{shortTitle}} · OEM {{oem}} · stan {{grade}} · {{price}}. Opis egzemplarza i odbiór w Kruszwicy.",
      google: "{{shortTitle}} {{brand}} {{model}}, OEM {{oem}}, stan {{grade}}. Odbiór osobisty w Kruszwicy lub wysyłka.",
    },
    hashtags: ["#czescisamochodowe", "#kruszwica", "#serwis", "#oem", "#{{brand}}"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Nie dopisuj gwarancji, jeśli produkt jej nie ma. Panel pokazuje ją tylko wtedy, gdy warrantyDays > 0.",
      "„Opis egzemplarza” to nie to samo co „stan idealny”. Nie używaj drugiego sformułowania.",
      "Zdjęcie w poście ma przedstawiać dokładnie tę sztukę, którą klient dostanie.",
    ],
  },
  {
    id: "tiktok-hook",
    name: "TikTok hook",
    scenario: "tiktok-hook",
    format: "story",
    channels: ["tiktok", "instagram"],
    description:
      "Pion 9:16 z jednym mocnym zdaniem i konkretem. Hook w pierwszej sekundzie, potem OEM, stan i cena.",
    eyebrow: "TIKTOK",
    headline: "Zanim kupisz używkę, sprawdź OEM",
    captionVariants: {
      facebook:
        "Krótko: zanim kupisz używaną część, sprawdź numer OEM. {{shortTitle}} — {{oem}}, stan {{grade}}, {{price}}.",
      instagram: "OEM przede wszystkim. {{shortTitle}}: {{oem}}, stan {{grade}}, {{price}}.",
      tiktok:
        "Zanim kupisz {{shortTitle}}, sprawdź numer OEM. Ten egzemplarz: {{oem}} ({{oemStatus}}), stan {{grade}}, {{price}}. Link w bio.",
      pinterest: "{{shortTitle}} · OEM {{oem}} · stan {{grade}} · {{price}}.",
      google: "{{shortTitle}} {{brand}} {{model}} — OEM {{oem}}, stan {{grade}}, {{price}}.",
    },
    hashtags: ["#poradnik", "#czescisamochodowe", "#oem", "#kruszwica"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Hook w pierwszej sekundzie. Bez emoji i bez „szokujących” obietnic.",
      "Nie mów, że część pasuje, zanim nie sprawdzisz numeru OEM i fitmentu.",
      "Napisy wypal w kadrze — większość osób ogląda bez dźwięku.",
    ],
  },
  {
    id: "pinterest-pin",
    name: "Pinterest pin",
    scenario: "pinterest-pin",
    format: "portrait",
    channels: ["pinterest"],
    description:
      "Pion 4:5 z dużą ceną i numerem OEM. Pin ma zapowiadać konkretny egzemplarz i prowadzić do karty produktu.",
    eyebrow: "PINTEREST",
    headline: "{{shortTitle}}",
    captionVariants: {
      facebook: "{{shortTitle}} do {{brand}} {{model}} — OEM {{oem}}, stan {{grade}}, {{price}}.",
      instagram: "{{shortTitle}} · {{price}} · OEM {{oem}} · stan {{grade}}.",
      tiktok: "{{shortTitle}} za {{price}}. OEM {{oem}}, stan {{grade}}.",
      pinterest:
        "{{shortTitle}} do {{brand}} {{model}}. OEM {{oem}}, stan {{grade}}, dostępność {{available}}. Cena {{price}} — zapisz pin na później.",
      google: "{{shortTitle}} {{brand}} {{model}} — {{price}}, OEM {{oem}}, stan {{grade}}.",
    },
    hashtags: ["#pinterest", "#czescisamochodowe", "#kruszwica", "#{{brand}}", "#oem"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Pin ma prowadzić do karty produktu, nie do strony głównej.",
      "Nie powtarzaj tego samego pinu z innym tytułem — Pinterest traktuje to jako duplikat.",
      "Cena w grafice musi być aktualna w dniu publikacji.",
    ],
  },
  {
    id: "google-meta-ad",
    name: "Google / Meta ad",
    scenario: "local-ad",
    format: "landscape",
    channels: ["google", "facebook"],
    description:
      "Poziom 1.91:1 pod płatne kampanie. Po lewej oferta i cena, po prawej produkt. Bez ozdób, które rozpraszają w feedzie.",
    eyebrow: "OFERTA",
    headline: "{{shortTitle}} z OEM {{oem}}",
    captionVariants: {
      facebook:
        "{{shortTitle}} do {{brand}} {{model}} w cenie {{price}}. OEM {{oem}}, stan {{grade}}, {{available}}. Zobacz opis egzemplarza.",
      instagram: "{{shortTitle}} · {{price}} · OEM {{oem}} · stan {{grade}}. Na magazynie {{available}}.",
      tiktok: "{{shortTitle}} — {{price}}, OEM {{oem}}, stan {{grade}}.",
      pinterest: "{{shortTitle}} · {{price}} · OEM {{oem}} · {{brand}} {{model}}.",
      google: "{{shortTitle}} {{brand}} {{model}}. OEM {{oem}} ({{oemStatus}}), stan {{grade}}, cena {{price}}. Dostępność {{available}}.",
    },
    hashtags: ["#czescisamochodowe", "#kruszwica", "#oem", "#{{brand}}"],
    cta: DEFAULT_SOCIAL_CTA,
    tips: [
      "Format 1.91:1 pod Google/Meta. Nie dodawaj „darmowej dostawy”, jeśli cena nie osiąga progu 299 zł.",
      "W płatnej kampanii sprawdź landing page — cena i dostępność muszą zgadzać się z postem.",
      "Nie używaj tego samego nagłówka w kilku kampaniach jednocześnie — utrudnia to pomiar.",
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Produkt                                                                   */
/* -------------------------------------------------------------------------- */

function countAvailable(product: Product) {
  return product.units.filter((unit) => {
    if (unit.status === "available") return true;
    if (unit.status === "reserved" && unit.reservedUntil) {
      return new Date(unit.reservedUntil).getTime() < Date.now();
    }
    return false;
  }).length;
}

function warrantyLabel(days: number): string | null {
  if (!Number.isFinite(days) || days <= 0) return null;
  if (days % 30 === 0) {
    const months = days / 30;
    return `${months} ${months === 1 ? "miesiąc" : months >= 2 && months <= 4 ? "miesiące" : "miesięcy"} gwarancji`;
  }
  if (days >= 60) {
    const months = Math.round(days / 30);
    return `${months} ${months >= 2 && months <= 4 ? "miesiące" : "miesięcy"} gwarancji`;
  }
  return `${days} dni gwarancji`;
}

function fitmentLabel(fitment: SocialFitment) {
  return [fitment.make, fitment.model, fitment.years ? `(${fitment.years})` : ""].filter(Boolean).join(" ");
}

export function createSocialProduct(product: Product): SocialProduct {
  const available = countAvailable(product);
  const compareAtPrice =
    product.compareAtPrice && product.compareAtPrice > product.price ? product.compareAtPrice : null;
  const fitment: SocialFitment[] = product.fitment.map((entry: VehicleFitment) => ({
    make: entry.make,
    model: entry.model,
    years: entry.years,
    engine: entry.engine,
  }));
  const model = product.donor?.model || fitment[0]?.model || product.partBrand || product.brand;
  const years = product.donor?.years || fitment[0]?.years || "";
  const engine = product.donor?.engine || fitment[0]?.engine || "";
  const category = CATEGORY_MAP[product.category];

  return {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    shortTitle: product.shortTitle,
    brand: product.brand,
    model,
    years,
    engine,
    category: product.category,
    categoryLabel: category?.label ?? product.category,
    oem: product.oem,
    oemAlt: product.oemAlt ?? [],
    // Zgodnie z regułą marki: tylko ai.oemVerified pozwala napisać „OEM zweryfikowany”.
    oemVerified: Boolean(product.ai?.oemVerified),
    condition: product.condition,
    conditionLabel: CONDITION_LABEL[product.condition] ?? "Używana",
    grade: product.conditionGrade,
    gradeLabel: GRADE_LABEL[product.conditionGrade] ?? `Stan ${product.conditionGrade}`,
    price: product.price,
    compareAtPrice,
    discountPercent: compareAtPrice ? Math.round((1 - product.price / compareAtPrice) * 100) : null,
    available,
    image: product.images[0] ?? category?.art ?? "/products/inne.svg",
    url: `${SOCIAL_STORE.siteUrl}/sklep?q=${encodeURIComponent(product.sku)}`,
    warrantyDays: product.warrantyDays ?? 0,
    warrantyLabel: warrantyLabel(product.warrantyDays ?? 0),
    freeShippingEligible: product.price >= FREE_SHIPPING_THRESHOLD,
    fitment,
    skuLocation: product.location,
  };
}

/* -------------------------------------------------------------------------- */
/*  Formatowanie i interpolacja                                               */
/* -------------------------------------------------------------------------- */

/**
 * Ceny formatujemy ręcznie, żeby SSR i klient dały identyczny string.
 * Intl w różnych środowiskach potrafi użyć innego separatora tysięcy.
 */
export function socialPrice(value: number) {
  const fixed = (Math.round(value * 100) / 100).toFixed(2);
  const [integer, fraction] = fixed.split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return fraction === "00" ? `${grouped} zł` : `${grouped},${fraction} zł`;
}

export function socialPieces(count: number) {
  if (count <= 0) return "0 szt.";
  return `${count} szt.`;
}

export function socialAvailabilityLong(count: number) {
  if (count <= 0) return "Brak dostępnych sztuk";
  if (count === 1) return "Ostatnia sztuka na magazynie";
  return `${count} szt. na magazynie`;
}

export function socialOemStatus(product: SocialProduct) {
  return product.oemVerified ? "OEM zweryfikowany" : "OEM do weryfikacji";
}

export function socialFitmentLabels(product: SocialProduct, limit = 3) {
  return product.fitment.slice(0, limit).map(fitmentLabel);
}

function placeholderValues(product: SocialProduct): Record<string, string> {
  const fitment = socialFitmentLabels(product, 2);
  const effectiveFitment = fitment.length
    ? fitment.join(" · ")
    : "brak danych dopasowania — potwierdź po numerze OEM";
  return {
    title: product.title,
    shortTitle: product.shortTitle,
    brand: product.brand,
    model: product.model,
    oem: product.oem,
    price: socialPrice(product.price),
    compareAt: product.compareAtPrice ? socialPrice(product.compareAtPrice) : "",
    available: socialPieces(product.available),
    grade: product.grade,
    url: product.url,
    oemStatus: socialOemStatus(product),
    condition: product.conditionLabel,
    warranty: product.warrantyLabel ?? "",
    fitment: effectiveFitment,
    discount: product.discountPercent ? `${product.discountPercent}%` : "",
    phone: SOCIAL_STORE.phone,
    city: SOCIAL_STORE.city,
    shipping: product.freeShippingEligible ? `Darmowa dostawa od ${FREE_SHIPPING_THRESHOLD} zł` : "",
    sku: product.sku,
    category: product.categoryLabel,
  };
}

function tidyText(input: string) {
  return input
    .replace(/[ \t]+/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function interpolateSocialText(input: string, product: SocialProduct) {
  const values = placeholderValues(product);
  return tidyText(
    input.replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, key: string) => values[key] ?? ""),
  );
}

function normalizeHashtag(value: string) {
  // Platformy nie lubią myślników i polskich znaków w hashtagach — sprowadzamy do ASCII.
  const base = value
    .replace(/^#/, "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/Ł/g, "L")
    .replace(/[^A-Za-z0-9_]/g, "");
  return base ? `#${base}` : "";
}

export function buildSocialHashtags(template: SocialTemplate, product: SocialProduct) {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of template.hashtags) {
    const tag = normalizeHashtag(interpolateSocialText(raw, product));
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}

export function buildSocialCaption(
  template: SocialTemplate,
  product: SocialProduct,
  channel: SocialChannel = template.channels[0] ?? "facebook",
): SocialCaption {
  const caption = interpolateSocialText(template.captionVariants[channel] ?? template.captionVariants.facebook, product);
  const hashtags = buildSocialHashtags(template, product);
  const cta = interpolateSocialText(template.cta || DEFAULT_SOCIAL_CTA, product);
  const full = [caption, cta, hashtags.join(" ")].filter(Boolean).join("\n\n");
  return { caption, hashtags, cta, full };
}

export function buildTemplateContent(
  template: SocialTemplate,
  product: SocialProduct,
  channel: SocialChannel = template.channels[0] ?? "facebook",
): SocialTemplateContent {
  const caption = buildSocialCaption(template, product, channel);
  const fitment = socialFitmentLabels(product, 3);
  const trust: { label: string; value: string }[] = [
    { label: "OEM", value: socialOemStatus(product) },
    ...(product.warrantyLabel ? [{ label: "Gwarancja", value: product.warrantyLabel }] : []),
    { label: "Odbiór", value: SOCIAL_STORE.city },
  ];

  return {
    ...caption,
    eyebrow: template.eyebrow,
    headline: interpolateSocialText(template.headline, product) || product.shortTitle,
    title: product.shortTitle,
    context: [product.brand, product.model !== product.brand ? product.model : "", product.years]
      .filter(Boolean)
      .join(" · "),
    oem: product.oem,
    oemStatus: socialOemStatus(product),
    priceLabel: socialPrice(product.price),
    compareAt: product.compareAtPrice ? socialPrice(product.compareAtPrice) : null,
    discount: product.discountPercent ? `${product.discountPercent}%` : null,
    available: socialPieces(product.available),
    availableLong: socialAvailabilityLong(product.available),
    grade: `Stan ${product.grade}`,
    gradeLong: product.gradeLabel,
    condition: product.conditionLabel,
    warranty: product.warrantyLabel,
    shippingNote: product.freeShippingEligible
      ? `Darmowa dostawa od ${FREE_SHIPPING_THRESHOLD} zł`
      : null,
    fitment,
    trust,
    poll: template.poll
      ? {
          question: interpolateSocialText(template.poll.question, product),
          options: [
            interpolateSocialText(template.poll.options[0], product),
            interpolateSocialText(template.poll.options[1], product),
          ],
        }
      : null,
    domain: SOCIAL_STORE.domain,
    url: product.url,
    phone: SOCIAL_STORE.phone,
    address: `${SOCIAL_STORE.street}, ${SOCIAL_STORE.postalCode} ${SOCIAL_STORE.city}`,
  };
}

/* -------------------------------------------------------------------------- */
/*  Dobór szablonów                                                           */
/* -------------------------------------------------------------------------- */

function recommendationReason(template: SocialTemplate, product: SocialProduct) {
  switch (template.scenario) {
    case "new-arrival":
      return "Gotowy hero na nowe przyjęcie towaru.";
    case "price-drop":
      return `Cena niższa o ${product.discountPercent ?? 0}% względem ceny porównawczej.`;
    case "last-unit":
      return "Na magazynie została dokładnie 1 sztuka.";
    case "compatibility":
      return `Dane dopasowania: ${product.fitment.length} ${product.fitment.length === 1 ? "pozycja" : product.fitment.length >= 2 && product.fitment.length <= 4 ? "pozycje" : "pozycji"}.`;
    case "story-poll":
      return "Krótkie story z ankietą i miejscem na naklejkę.";
    case "service-trust":
      return "Spokojny przekaz o opisie egzemplarza i odbiorze w Kruszwicy.";
    case "tiktok-hook":
      return "Pion z hookiem na pierwsze 1,5 sekundy.";
    case "pinterest-pin":
      return "Pin z ceną i numerem OEM do zapisania na później.";
    case "local-ad":
      return "Poziom 1.91:1 pod Meta Ads i Google.";
    default:
      return "Szablon uniwersalny.";
  }
}

export function matchTemplatesForProduct(product: SocialProduct): SocialTemplateMatch[] {
  return SOCIAL_TEMPLATES.map((template) => {
    const warnings: string[] = [];
    if (template.scenario === "last-unit" && product.available !== 1) {
      warnings.push("Szablon dotyczy dokładnie jednej dostępnej sztuki.");
    }
    if (template.scenario === "price-drop" && !product.compareAtPrice) {
      warnings.push("Produkt nie ma ceny porównawczej w danych.");
    }
    if (template.scenario === "compatibility" && product.fitment.length === 0) {
      warnings.push("Brak danych dopasowania w karcie produktu.");
    }
    if (template.scenario === "story-poll" && !template.poll) {
      warnings.push("Brak zdefiniowanej ankiety dla tego szablonu.");
    }
    const recommended = warnings.length === 0;
    return {
      template,
      recommended,
      reason: recommended ? recommendationReason(template, product) : warnings[0],
      warnings,
    };
  });
}

export function recommendedTemplatesForProduct(product: SocialProduct, limit?: number) {
  const matches = matchTemplatesForProduct(product).filter((match) => match.recommended);
  return typeof limit === "number" ? matches.slice(0, limit) : matches;
}

export function templateSupportsChannel(template: SocialTemplate, channel: SocialChannel) {
  return template.channels.includes(channel);
}

/* -------------------------------------------------------------------------- */
/*  Generator SVG                                                             */
/* -------------------------------------------------------------------------- */

const INK = "#0B0E12";
const PAPER = "#F5F2EA";
const PAPER_2 = "#ECE7DB";
const STEEL = "#5D6672";
const STEEL_LIGHT = "#8B939D";
const ACCENT = "#FF4D14";
const ACCENT_SOFT = "#FFE4D9";
const SIGNAL = "#C8F05A";

/** Nowy znak marki — te same ścieżki co components/brand/logo.tsx. */
const BRAND_PLATE = "M10 0H30L40 10V30A10 10 0 0 1 30 40H10A10 10 0 0 1 0 30V10A10 10 0 0 1 10 0Z";
const BRAND_GLYPH =
  "M24.49 32.5L16.37 20.82L12.98 20.82L23.08 7.5L30.41 7.5L21.37 19.42L21.37 16.99L32.16 32.5ZM7.84 32.5L7.84 7.5L14.21 7.5L14.21 32.5Z";
const MOSS = "#1F7A53";
const MOSS_SOFT = "#DCEFE4";
const AMBER = "#B9791A";
const AMBER_SOFT = "#F8ECD5";
const LINE = "#DDD6C8";

const FONT_DISPLAY = "Sora Variable, Sora, Manrope, sans-serif";
const FONT_SANS = "Manrope Variable, Manrope, sans-serif";
const FONT_MONO = "JetBrains Mono Variable, JetBrains Mono, monospace";

function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines = 2) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[.,;:]$/, "")}…`;
    return kept;
  }
  return lines;
}

function svgText(
  x: number,
  y: number,
  value: string,
  options: {
    size?: number;
    fill?: string;
    family?: string;
    weight?: number | string;
    anchor?: "start" | "middle" | "end";
    spacing?: number;
    opacity?: number;
    strike?: boolean;
    uppercase?: boolean;
  } = {},
) {
  const {
    size = 24,
    fill = INK,
    family = FONT_SANS,
    weight = 500,
    anchor = "start",
    spacing = 0,
    opacity = 1,
    strike = false,
    uppercase = false,
  } = options;
  const content = uppercase ? value.toUpperCase() : value;
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" opacity="${opacity}"${strike ? ' text-decoration="line-through"' : ""}>${xmlEscape(content)}</text>`;
}

function svgLines(
  x: number,
  y: number,
  lines: string[],
  lineHeight: number,
  options: Parameters<typeof svgText>[3] = {},
) {
  return lines.map((line, index) => svgText(x, y + index * lineHeight, line, options)).join("");
}

function svgBadge(
  x: number,
  y: number,
  label: string,
  options: { fill?: string; color?: string; size?: number; anchor?: "start" | "end"; height?: number } = {},
) {
  const { fill = INK, color = PAPER, size = 17, anchor = "start", height = 40 } = options;
  const width = Math.max(96, label.length * size * 0.62 + 34);
  const left = anchor === "end" ? x - width : x;
  return `<g>
    <rect x="${left}" y="${y}" width="${width}" height="${height}" rx="${height / 2}" fill="${fill}"/>
    ${svgText(left + width / 2, y + height / 2 + size * 0.36, label, {
      size,
      fill: color,
      family: FONT_MONO,
      weight: 600,
      anchor: "middle",
      spacing: 1.1,
      uppercase: true,
    })}
  </g>`;
}

function svgBrand(x: number, y: number, size: number, light = false) {
  const textColor = light ? PAPER : INK;
  const subColor = light ? PAPER : STEEL;
  const plateFill = light ? PAPER : INK;
  const glyphFill = light ? INK : PAPER;
  return `<g>
    <g transform="translate(${x} ${y}) scale(${size / 40})">
      <path d="${BRAND_PLATE}" fill="${plateFill}"/>
      <path d="${BRAND_GLYPH}" fill="${glyphFill}"/>
    </g>
    ${svgText(x + size + 18, y + size * 0.37, "CZĘŚCI", {
      size: size * 0.17,
      fill: subColor,
      family: FONT_MONO,
      weight: 600,
      spacing: size * 0.08,
      opacity: light ? 0.62 : 1,
    })}
    ${svgText(x + size + 18, y + size * 0.78, "KRUSZWICA", {
      size: size * 0.28,
      fill: textColor,
      family: FONT_DISPLAY,
      weight: 600,
      spacing: -0.5,
    })}
  </g>`;
}

function svgCta(x: number, y: number, width: number, height: number, light = false) {
  return `<g>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${height / 2}" fill="${light ? PAPER : INK}"/>
    ${svgText(x + 26, y + height / 2 + 9, "Sprawdź dostępność", {
      size: 24,
      fill: light ? INK : PAPER,
      weight: 600,
    })}
    ${svgText(x + width - 26, y + height / 2 + 7, SOCIAL_STORE.domain, {
      size: 17,
      fill: light ? ACCENT : SIGNAL,
      family: FONT_MONO,
      weight: 600,
      anchor: "end",
      spacing: 0.2,
    })}
  </g>`;
}

function svgPrice(
  x: number,
  baseline: number,
  content: SocialTemplateContent,
  options: { size?: number; label?: string; light?: boolean; anchor?: "start" | "end" } = {},
) {
  const { size = 82, label = "CENA", light = false, anchor = "start" } = options;
  const textAnchor = anchor;
  const mainColor = light ? PAPER : INK;
  const muted = light ? PAPER : STEEL;
  const priceWidth = content.priceLabel.length * size * 0.55;
  const startX = anchor === "end" ? x - priceWidth : x;
  const compareX = startX + priceWidth + 22;
  return `<g>
    ${svgText(x, baseline - size - 18, label, {
      size: 15,
      fill: muted,
      family: FONT_MONO,
      weight: 600,
      spacing: 2.4,
      anchor: textAnchor,
      opacity: light ? 0.55 : 1,
    })}
    ${svgText(x, baseline, content.priceLabel, {
      size,
      fill: mainColor,
      family: FONT_DISPLAY,
      weight: 700,
      spacing: -size * 0.055,
      anchor: textAnchor,
    })}
    ${
      content.compareAt
        ? svgText(anchor === "end" ? x - priceWidth - 24 : compareX, baseline - 4, content.compareAt, {
            size: Math.max(20, size * 0.27),
            fill: muted,
            weight: 500,
            anchor: anchor === "end" ? "end" : "start",
            strike: true,
            opacity: 0.9,
          })
        : ""
    }
    ${
      content.discount
        ? `<g>
            <rect x="${anchor === "end" ? x - priceWidth - 24 - 118 : compareX + content.compareAt!.length * size * 0.17 + 14}" y="${baseline - size * 0.46}" width="106" height="40" rx="20" fill="${light ? SIGNAL : ACCENT_SOFT}"/>
            ${svgText(
              (anchor === "end" ? x - priceWidth - 24 - 118 : compareX + content.compareAt!.length * size * 0.17 + 14) + 53,
              baseline - size * 0.46 + 26,
              `−${content.discount}`,
              {
                size: 18,
                fill: light ? INK : "#E33C06",
                family: FONT_MONO,
                weight: 700,
                anchor: "middle",
              },
            )}
          </g>`
        : ""
    }
  </g>`;
}

function svgImagePanel(
  x: number,
  y: number,
  width: number,
  height: number,
  imageHref: string,
  content: SocialTemplateContent,
  clipId: string,
) {
  const radius = Math.min(34, width * 0.035);
  const badgeHeight = 40;
  return `<g>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${PAPER_2}"/>
    <image href="${xmlEscape(imageHref)}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="none" stroke="${INK}" stroke-opacity="0.1"/>
    ${svgBadge(x + 22, y + 22, content.grade, {
      fill: PAPER,
      color: INK,
      size: 16,
      height: badgeHeight,
    })}
    ${svgBadge(x + width - 22, y + 22, content.available, {
      fill: content.available === "1 szt." ? SIGNAL : INK,
      color: content.available === "1 szt." ? INK : PAPER,
      size: 16,
      anchor: "end",
      height: badgeHeight,
    })}
    ${svgText(x + 24, y + height - 22, `OEM ${content.oem}`, {
      size: 15,
      fill: INK,
      family: FONT_MONO,
      weight: 600,
      spacing: 1,
      opacity: 0.6,
    })}
    <g stroke="${INK}" stroke-opacity="0.22" fill="none">
      <path d="M${x + 14} ${y + 58}h14M${x + 14} ${y + 58}v14"/>
      <path d="M${x + width - 14} ${y + height - 58}h-14M${x + width - 14} ${y + height - 58}v-14"/>
    </g>
  </g>`;
}

function svgFooter(x: number, y: number, width: number, content: SocialTemplateContent, light = false) {
  const color = light ? PAPER : STEEL;
  return `<g>
    ${svgText(x, y, `${SOCIAL_STORE.street} · ${SOCIAL_STORE.postalCode} ${SOCIAL_STORE.city}`, {
      size: 16,
      fill: color,
      opacity: light ? 0.62 : 1,
    })}
    ${svgText(x + width, y, `${content.phone} · ${SOCIAL_STORE.domain}`, {
      size: 16,
      fill: color,
      family: FONT_MONO,
      anchor: "end",
      opacity: light ? 0.62 : 1,
    })}
  </g>`;
}

function svgBackground(width: number, height: number) {
  return `<defs>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7F4EC"/>
      <stop offset="0.55" stop-color="${PAPER}"/>
      <stop offset="1" stop-color="${PAPER_2}"/>
    </linearGradient>
    <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse">
      <path d="M54 0H0V54" fill="none" stroke="${INK}" stroke-opacity="0.045"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#paper)"/>
  <rect width="${width}" height="${height}" fill="url(#grid)"/>
  <circle cx="${width - 20}" cy="10" r="${Math.min(width, height) * 0.23}" fill="${ACCENT}" opacity="0.08"/>
  <path d="M0 ${height * 0.115}L${width} ${height * 0.03}v${height * 0.018}L0 ${height * 0.133}Z" fill="${ACCENT}" opacity="0.07"/>`;
}

function svgExtraBlock(
  content: SocialTemplateContent,
  scenario: SocialScenario,
  x: number,
  y: number,
  width: number,
) {
  if (scenario === "compatibility") {
    const verified = content.oemStatus === "OEM zweryfikowany";
    return `<g>
      <rect x="${x}" y="${y}" width="${width}" height="102" rx="18" fill="#FFFFFF" fill-opacity="0.62" stroke="${LINE}"/>
      ${svgText(x + 22, y + 30, "OEM", { size: 14, fill: STEEL, family: FONT_MONO, weight: 600, spacing: 2 })}
      ${svgText(x + 22, y + 60, content.oem, { size: 25, fill: INK, family: FONT_MONO, weight: 700 })}
      ${svgText(x + 22, y + 86, content.fitment.join(" · ") || "Brak danych dopasowania", {
        size: 16,
        fill: STEEL,
      })}
      ${svgBadge(x + width - 22, y + 20, verified ? "OEM zweryfikowany" : "OEM do weryfikacji", {
        fill: verified ? MOSS_SOFT : AMBER_SOFT,
        color: verified ? MOSS : AMBER,
        size: 13,
        anchor: "end",
        height: 32,
      })}
    </g>`;
  }
  if (scenario === "service-trust") {
    const cellWidth = (width - 24) / content.trust.length;
    return `<g>
      ${content.trust
        .map((item, index) => {
          const cellX = x + index * (cellWidth + 12);
          return `<g>
            <rect x="${cellX}" y="${y}" width="${cellWidth}" height="102" rx="18" fill="#FFFFFF" fill-opacity="0.62" stroke="${LINE}"/>
            ${svgText(cellX + 16, y + 30, item.label.toUpperCase(), {
              size: 12,
              fill: STEEL,
              family: FONT_MONO,
              weight: 600,
              spacing: 1.4,
            })}
            ${svgLines(cellX + 16, y + 60, wrapLines(item.value, Math.floor((cellWidth - 32) / 9.4), 2), 22, {
              size: 18,
              fill: INK,
              weight: 600,
            })}
          </g>`;
        })
        .join("")}
    </g>`;
  }
  return "";
}

function editorialSvg(
  template: SocialTemplate,
  content: SocialTemplateContent,
  imageHref: string,
) {
  const { width: W, height: H } = SOCIAL_FORMATS[template.format];
  const pad = 72;
  const contentWidth = W - pad * 2;
  const isPortrait = H > W;
  const hasExtra = template.scenario === "compatibility" || template.scenario === "service-trust";
  const headerSize = isPortrait ? 66 : 62;
  const imageY = 176;
  const imageH = isPortrait ? (hasExtra ? 500 : 590) : hasExtra ? 310 : 410;
  const textTop = imageY + imageH + (isPortrait ? 60 : 58);
  const headlineSize = isPortrait ? 60 : 52;
  const headlineLine = isPortrait ? 70 : 62;
  const headlineLines = wrapLines(content.headline, Math.floor(contentWidth / (headlineSize * 0.54)), 2);
  const headlineEnd = textTop + 50 + (headlineLines.length - 1) * headlineLine;
  const contextY = headlineEnd + (isPortrait ? 42 : 38);
  const extraY = contextY + 26;
  const priceBaseline = isPortrait ? 1150 : 940;
  const ctaY = isPortrait ? 1218 : 972;
  const ctaH = isPortrait ? 76 : 64;

  return {
    defs: `<clipPath id="editorialImage"><rect x="${pad}" y="${imageY}" width="${contentWidth}" height="${imageH}" rx="30"/></clipPath>`,
    body: `${svgBackground(W, H)}
    <g transform="translate(0, 0)">
      ${svgBrand(pad, 58, headerSize)}
      ${svgBadge(W - pad, 66, content.eyebrow, { fill: INK, color: PAPER, size: 14, anchor: "end", height: 36 })}
      ${svgImagePanel(pad, imageY, contentWidth, imageH, imageHref, content, "editorialImage")}
      ${svgText(pad, textTop, content.eyebrow, {
        size: 16,
        fill: ACCENT,
        family: FONT_MONO,
        weight: 700,
        spacing: 2.2,
      })}
      ${svgLines(pad, textTop + 50, headlineLines, headlineLine, {
        size: headlineSize,
        fill: INK,
        family: FONT_DISPLAY,
        weight: 600,
        spacing: -2.2,
      })}
      ${svgText(pad, contextY, content.context, { size: isPortrait ? 25 : 23, fill: STEEL })}
      ${hasExtra ? svgExtraBlock(content, template.scenario, pad, extraY, contentWidth) : ""}
      ${svgPrice(pad, priceBaseline, content, {
        size: isPortrait ? 94 : 82,
        label: template.scenario === "price-drop" ? "CENA PO OBNIŻCE" : "CENA",
      })}
      <g text-anchor="end">
        ${svgText(W - pad, priceBaseline - (isPortrait ? 108 : 96), "OEM", {
          size: 14,
          fill: STEEL,
          family: FONT_MONO,
          weight: 600,
          spacing: 2,
          anchor: "end",
        })}
        ${svgText(W - pad, priceBaseline - (isPortrait ? 76 : 68), content.oem, {
          size: isPortrait ? 30 : 27,
          fill: INK,
          family: FONT_MONO,
          weight: 700,
          anchor: "end",
        })}
        ${svgText(W - pad, priceBaseline - (isPortrait ? 44 : 40), content.oemStatus, {
          size: 17,
          fill: content.oemStatus === "OEM zweryfikowany" ? MOSS : AMBER,
          weight: 600,
          anchor: "end",
        })}
        ${svgText(W - pad, priceBaseline - 12, content.availableLong, {
          size: 16,
          fill: STEEL,
          anchor: "end",
        })}
      </g>
      ${svgCta(pad, ctaY, contentWidth, ctaH)}
      ${svgFooter(pad, H - 28, contentWidth, content)}
    </g>`,
  };
}

function storySvg(template: SocialTemplate, content: SocialTemplateContent, imageHref: string) {
  const { width: W, height: H } = SOCIAL_FORMATS.story;
  const pad = 72;
  const contentWidth = W - pad * 2;
  const headlineLines = wrapLines(content.headline, Math.floor(contentWidth / (88 * 0.54)), 3);
  const hasPoll = Boolean(content.poll);
  const headlineTop = 300;
  const headlineEnd = headlineTop + (headlineLines.length - 1) * 96;
  const contextY = headlineEnd + 56;
  const pollY = 860;
  const priceBaseline = 1430;
  const ctaY = 1640;
  const ctaH = 88;

  return {
    defs: `<linearGradient id="storyScrim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${INK}" stop-opacity="0.88"/>
        <stop offset="0.32" stop-color="${INK}" stop-opacity="0.35"/>
        <stop offset="0.58" stop-color="${INK}" stop-opacity="0.35"/>
        <stop offset="0.78" stop-color="${INK}" stop-opacity="0.78"/>
        <stop offset="1" stop-color="${INK}" stop-opacity="0.96"/>
      </linearGradient>
      <clipPath id="storyClip"><rect width="${W}" height="${H}"/></clipPath>`,
    body: `<g>
      <image href="${xmlEscape(imageHref)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#storyClip)"/>
      <rect width="${W}" height="${H}" fill="url(#storyScrim)"/>
      ${svgBrand(pad, 68, 68, true)}
      ${svgBadge(W - pad, 78, content.eyebrow, { fill: SIGNAL, color: INK, size: 14, anchor: "end", height: 36 })}
      ${svgText(pad, headlineTop - 66, content.eyebrow, {
        size: 17,
        fill: SIGNAL,
        family: FONT_MONO,
        weight: 700,
        spacing: 3,
      })}
      ${svgLines(pad, headlineTop, headlineLines, 96, {
        size: 88,
        fill: PAPER,
        family: FONT_DISPLAY,
        weight: 600,
        spacing: -3.2,
      })}
      ${svgText(pad, contextY, content.context, { size: 26, fill: PAPER, opacity: 0.72 })}
      ${svgBadge(pad, contextY + 30, `${content.oem} · ${content.grade}`, {
        fill: "rgba(245,242,234,0.16)",
        color: PAPER,
        size: 14,
        height: 36,
      })}
      ${
        hasPoll && content.poll
          ? `<g>
              <rect x="${pad + 36}" y="${pollY}" width="${contentWidth - 72}" height="316" rx="34" fill="${PAPER}"/>
              ${svgText(pad + 72, pollY + 46, "ANKIETA", {
                size: 15,
                fill: ACCENT,
                family: FONT_MONO,
                weight: 700,
                spacing: 2.6,
              })}
              ${svgLines(
                pad + 72,
                pollY + 102,
                wrapLines(content.poll.question, Math.floor((contentWidth - 144) / (31 * 0.55)), 2),
                40,
                { size: 31, fill: INK, family: FONT_DISPLAY, weight: 600, spacing: -0.6 },
              )}
              <rect x="${pad + 72}" y="${pollY + 176}" width="${(contentWidth - 160) / 2 - 10}" height="62" rx="31" fill="${INK}"/>
              ${svgText(pad + 72 + ((contentWidth - 160) / 4 - 5), pollY + 216, content.poll.options[0], {
                size: 21,
                fill: PAPER,
                weight: 600,
                anchor: "middle",
              })}
              <rect x="${pad + 72 + (contentWidth - 160) / 2 + 10}" y="${pollY + 176}" width="${(contentWidth - 160) / 2 - 10}" height="62" rx="31" fill="${PAPER_2}" stroke="${LINE}"/>
              ${svgText(pad + 72 + ((contentWidth - 160) * 0.75 + 10), pollY + 216, content.poll.options[1], {
                size: 21,
                fill: INK,
                weight: 600,
                anchor: "middle",
              })}
            </g>`
          : `<g>
              <rect x="${pad}" y="${pollY}" width="${contentWidth}" height="150" rx="24" fill="${INK}" fill-opacity="0.58" stroke="${PAPER}" stroke-opacity="0.18"/>
              ${svgText(pad + 28, pollY + 44, "OEM", { size: 14, fill: SIGNAL, family: FONT_MONO, weight: 600, spacing: 2 })}
              ${svgText(pad + 28, pollY + 86, content.oem, { size: 34, fill: PAPER, family: FONT_MONO, weight: 700 })}
              ${svgText(pad + 28, pollY + 122, `${content.oemStatus} · ${content.gradeLong}`, { size: 20, fill: PAPER, opacity: 0.7 })}
            </g>`
      }
      ${svgPrice(pad, priceBaseline, content, { size: 124, light: true, label: "CENA" })}
      ${svgCta(pad, ctaY, contentWidth, ctaH, true)}
      ${svgFooter(pad, H - 70, contentWidth, content, true)}
    </g>`,
  };
}

function landscapeSvg(template: SocialTemplate, content: SocialTemplateContent, imageHref: string) {
  const { width: W, height: H } = SOCIAL_FORMATS.landscape;
  const pad = 56;
  const leftWidth = 596;
  const imageX = 704;
  const imageY = 64;
  const imageW = W - imageX - pad;
  const imageH = 448;
  const headlineLines = wrapLines(content.headline, Math.floor(leftWidth / (46 * 0.54)), 2);
  const headlineTop = 204;
  const contextY = headlineTop + (headlineLines.length - 1) * 54 + 54;

  return {
    defs: `<clipPath id="landscapeImage"><rect x="${imageX}" y="${imageY}" width="${imageW}" height="${imageH}" rx="26"/></clipPath>`,
    body: `${svgBackground(W, H)}
    ${svgBrand(pad, 42, 54)}
    ${svgBadge(W - pad, 18, content.eyebrow, { fill: INK, color: PAPER, size: 13, anchor: "end", height: 30 })}
    ${svgText(pad, 158, content.oemStatus, {
      size: 14,
      fill: content.oemStatus === "OEM zweryfikowany" ? MOSS : AMBER,
      family: FONT_MONO,
      weight: 600,
      spacing: 1.8,
    })}
    ${svgLines(pad, headlineTop, headlineLines, 54, {
      size: 46,
      fill: INK,
      family: FONT_DISPLAY,
      weight: 600,
      spacing: -1.6,
    })}
    ${svgText(pad, contextY, content.context, { size: 22, fill: STEEL })}
    ${svgText(pad, contextY + 38, content.fitment.slice(0, 2).join(" · ") || "Dopasowanie: potwierdź po OEM", {
      size: 16,
      fill: STEEL,
      opacity: 0.9,
    })}
    ${svgPrice(pad, 492, content, { size: 70, label: "CENA" })}
    ${svgCta(pad, 522, 548, 62)}
    ${svgImagePanel(imageX, imageY, imageW, imageH, imageHref, content, "landscapeImage")}
    ${svgText(imageX, imageY + imageH + 42, `${content.oemStatus} · ${content.availableLong}`, {
      size: 15,
      fill: STEEL,
      family: FONT_MONO,
    })}
    ${svgFooter(pad, H - 22, W - pad * 2, content)}
    `,
  };
}

export function buildSocialSvg(
  template: SocialTemplate,
  product: SocialProduct,
  options: { imageHref: string; channel?: SocialChannel },
): string {
  const channel = options.channel ?? template.channels[0] ?? "facebook";
  const content = buildTemplateContent(template, product, channel);
  const { width, height } = SOCIAL_FORMATS[template.format];
  const scene =
    template.format === "landscape"
      ? landscapeSvg(template, content, options.imageHref)
      : template.format === "story"
        ? storySvg(template, content, options.imageHref)
        : editorialSvg(template, content, options.imageHref);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xmlEscape(`${template.name} — ${product.shortTitle}`)}">
  <title>${xmlEscape(`${template.name} — ${product.shortTitle} — Części Kruszwica`)}</title>
  <desc>${xmlEscape(`Szablon ${template.name} dla produktu ${product.shortTitle}, OEM ${product.oem}.`)}</desc>
  <defs>${scene.defs}</defs>
  ${scene.body}
</svg>`;
}
