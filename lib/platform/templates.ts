/*
 * Szablony sklepu dla PartsFlow. Każdy to komplet tokenów (kolory, typografia,
 * promień, układ) + treść demo. Ten sam obiekt napędza galerię, edytor i podgląd,
 * więc „szablon” nie jest obrazkiem — jest działającym sklepem.
 */

export type TemplateId = "warsztat" | "polka" | "nocna" | "bazar" | "serwis" | "oem" | "torque" | "osiedle" | "magazyn" | "neon" | "aukcja" | "studio";
export type TemplateFont = "display" | "sans" | "mono" | "sora" | "manrope";
export type ThemeFont = TemplateFont;
export type HeroLayout = "split" | "center" | "cover";
export type StoreLayout = "classic" | "editorial" | "catalog" | "marketplace" | "boutique";
export type Density = "compact" | "comfortable";
export type CardStyle = "flat" | "outline" | "shadow";

export interface ThemeTokens {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  accentInk: string;
  soft: string;
  radius: number;
  font: TemplateFont;
  layout: StoreLayout;
  hero: HeroLayout;
  density: Density;
  card: CardStyle;
}

export interface ThemeProduct {
  id: string;
  title: string;
  fit: string;
  oem: string;
  price: number;
  compareAt: number | null;
  image: string;
  grade: string;
  stock: string;
}

export interface ThemeContent {
  storeName: string;
  eyebrow: string;
  headline: string;
  sub: string;
  cta: string;
  secondaryCta: string;
  nav: string[];
  trust: string[];
  footerNote: string;
  heroImage: string;
}

export interface StoreTheme {
  id: TemplateId;
  name: string;
  family: "dark" | "light";
  description: string;
  tags: string[];
  tokens: ThemeTokens;
  content: ThemeContent;
}

export interface StoreSections {
  trust: boolean;
  categories: boolean;
  reviews: boolean;
  newsletter: boolean;
}

export const DEFAULT_SECTIONS: StoreSections = {
  trust: true,
  categories: true,
  reviews: true,
  newsletter: true,
};

export const DEMO_PRODUCTS: ThemeProduct[] = [
  {
    id: "reflektor",
    title: "Reflektor LED lewy",
    fit: "VW Golf VII · 2012–2019",
    oem: "5G1941005",
    price: 429,
    compareAt: null,
    image: "/products/reflektor.svg",
    grade: "Stan A",
    stock: "1 szt.",
  },
  {
    id: "turbo",
    title: "Turbosprężarka 2.0 TDI",
    fit: "Audi A4 B8 · 2008–2015",
    oem: "04L253056",
    price: 1290,
    compareAt: 1590,
    image: "/products/turbo.svg",
    grade: "Stan A",
    stock: "1 szt.",
  },
  {
    id: "alternator",
    title: "Alternator Valeo 140A",
    fit: "Skoda Octavia II · 1.9 TDI",
    oem: "06F903023F",
    price: 349,
    compareAt: null,
    image: "/products/alternator.svg",
    grade: "Stan B",
    stock: "2 szt.",
  },
];

export const STORE_THEMES: StoreTheme[] = [
  {
    id: "warsztat",
    name: "Warsztat 09",
    family: "dark",
    description: "Ciemny, techniczny sklep dla magazynu, który sprzedaje konkretne egzemplarze. Duże zdjęcie, numer OEM i zero ozdóbek.",
    tags: ["ciemny", "techniczny", "warsztat"],
    tokens: {
      bg: "#0B0E12",
      surface: "#141A21",
      ink: "#F5F2EA",
      muted: "#9AA3AD",
      line: "rgba(245,242,234,0.13)",
      accent: "#FF4D14",
      accentInk: "#FFFFFF",
      soft: "#1D2630",
      radius: 4,
      font: "sora",
      layout: "classic",
      hero: "cover",
      density: "compact",
      card: "outline",
    },
    content: {
      storeName: "Magazyn 09",
      eyebrow: "MAGAZYN / 09 · KRUSZWICA",
      headline: "Części, które\nwracają do pracy.",
      sub: "Używane OEM-y z konkretnych aut. Sprawdzone, opisane i wysłane w 24 h.",
      cta: "Szukaj po OEM",
      secondaryCta: "Zobacz dostawę",
      nav: ["Części", "Marki", "Dostawa", "Kontakt"],
      trust: ["Wysyłka 24 h", "OEM zweryfikowany", "Gwarancja 12 mies."],
      footerNote: "Stan opisany uczciwie. Zdjęcia konkretnego egzemplarza.",
      heroImage: "/products/reflektor.svg",
    },
  },
  {
    id: "polka",
    name: "Półka",
    family: "light",
    description: "Ciepły, redakcyjny szablon dla sklepu, który opowiada historię części. Dużo powietrza, zielony akcent i miękkie karty.",
    tags: ["jasny", "redakcyjny", "ciepły"],
    tokens: {
      bg: "#F5F2EA",
      surface: "#FFFDF7",
      ink: "#1D2A23",
      muted: "#6B746C",
      line: "#DED8CA",
      accent: "#1F7A53",
      accentInk: "#FFFFFF",
      soft: "#E8EFE8",
      radius: 18,
      font: "manrope",
      layout: "classic",
      hero: "split",
      density: "comfortable",
      card: "shadow",
    },
    content: {
      storeName: "Półka z częściami",
      eyebrow: "OD 2014 · CZĘŚCI Z ROZBIÓRKI",
      headline: "Części z historią,\nnie z przypadku.",
      sub: "Każda sztuka ma swojego dawcę, swój numer i swoją historię. Pokazujemy ją bez ściemy.",
      cta: "Zobacz dostępne",
      secondaryCta: "Jak kupujemy",
      nav: ["Części", "Historie", "Dostawa", "Kontakt"],
      trust: ["Sprawdzone ręcznie", "Odbiór w Kruszwicy", "30 dni na zwrot"],
      footerNote: "Kilka sztuk, jeden standard opisu. Zawsze z numerem OEM.",
      heroImage: "/products/turbo.svg",
    },
  },
  {
    id: "nocna",
    name: "Nocna zmiana",
    family: "dark",
    description: "Sklep dla sprzedawcy, który żyje synchronizacją. Czarny magazyn, sygnałowy akcent i mono, które brzmi jak terminal.",
    tags: ["ciemny", "techniczny", "24/7"],
    tokens: {
      bg: "#070C09",
      surface: "#0F1711",
      ink: "#EAF6E7",
      muted: "#8EA390",
      line: "#1E2E22",
      accent: "#C8F05A",
      accentInk: "#0B0E12",
      soft: "#142016",
      radius: 22,
      font: "mono",
      layout: "classic",
      hero: "center",
      density: "compact",
      card: "flat",
    },
    content: {
      storeName: "Nocna zmiana",
      eyebrow: "NOCNA ZMIANA / AI",
      headline: "MAGAZYN\nOTWARTY 24/7",
      sub: "Nowe dostawy wchodzą na wszystkie kanały, zanim zdążysz wypić kawę.",
      cta: "Wejdź do magazynu",
      secondaryCta: "Nowa dostawa",
      nav: ["Magazyn", "Dostawy", "API", "Kontakt"],
      trust: ["Stan live", "Publikacja 24/7", "Bez ręcznego przepisywania"],
      footerNote: "Jeden stan. Cztery kanały. Zero rozjazdów.",
      heroImage: "/products/alternator.svg",
    },
  },
  {
    id: "bazar",
    name: "Bazar",
    family: "light",
    description: "Głośny, targowy szablon z mocnym akcentem ceny. Dla sklepu, w którym liczy się okazja i szybki kontakt.",
    tags: ["jasny", "targowy", "mocny"],
    tokens: {
      bg: "#FFF1D0",
      surface: "#FFFFFF",
      ink: "#241B0D",
      muted: "#6E5A3A",
      line: "#E8D5AC",
      accent: "#D7261E",
      accentInk: "#FFFFFF",
      soft: "#FFE29A",
      radius: 2,
      font: "manrope",
      layout: "classic",
      hero: "split",
      density: "compact",
      card: "outline",
    },
    content: {
      storeName: "Bazar OEM",
      eyebrow: "BAZAR / CZĘŚCI UŻYWANE",
      headline: "Dobra cena.\nKonkretny numer.",
      sub: "Reflektory, alternatory i turbo z rozbiórki. Bez lakieru, bez ściemy.",
      cta: "Targuj się",
      secondaryCta: "Zobacz wszystkie",
      nav: ["Dziś", "Reflektory", "Turbo", "Kontakt"],
      trust: ["Cena bez pośredników", "Wysyłka tego dnia", "Oględziny na miejscu"],
      footerNote: "Cena jest cena. Stan jest stan. Reszta to gadanie.",
      heroImage: "/products/reflektor.svg",
    },
  },
  {
    id: "serwis",
    name: "Serwis",
    family: "light",
    description: "Spokojny, zaufaniowy szablon dla warsztatu i sklepu z obsługą. Niebieski akcent, centrowany hero i dużo konkretów.",
    tags: ["jasny", "zaufanie", "warsztat"],
    tokens: {
      bg: "#F3F7FC",
      surface: "#FFFFFF",
      ink: "#0F1B2D",
      muted: "#5A6C84",
      line: "#D7E1EF",
      accent: "#2456A6",
      accentInk: "#FFFFFF",
      soft: "#E5EDF9",
      radius: 14,
      font: "sora",
      layout: "classic",
      hero: "center",
      density: "comfortable",
      card: "shadow",
    },
    content: {
      storeName: "Serwis Plus",
      eyebrow: "PARTSFLOW / SKLEP",
      headline: "Naprawiamy\nTwój czas.",
      sub: "Części dobrane po VIN, dostawa 24 h, zwrot 30 dni. Dla warsztatów i kierowców.",
      cta: "Dobierz część",
      secondaryCta: "Pomoc w doborze",
      nav: ["Katalog", "Dobór VIN", "Warsztat", "Kontakt"],
      trust: ["Dobór po VIN", "Wysyłka 24 h", "Zwrot 30 dni"],
      footerNote: "Zamówienie, płatność i etykieta w jednym panelu.",
      heroImage: "/products/turbo.svg",
    },
  },
  {
    id: "oem",
    name: "Katalog OEM",
    family: "light",
    description: "Maksymalny minimalizm: numer, stan, wysyłka. Dla sprzedawcy, którego klient wie, czego szuka, i nie chce czytać marketingowego wstępu.",
    tags: ["jasny", "minimal", "katalog"],
    tokens: {
      bg: "#FFFFFF",
      surface: "#F6F6F3",
      ink: "#0B0E12",
      muted: "#6B7280",
      line: "#E3E3DE",
      accent: "#0B0E12",
      accentInk: "#FFFFFF",
      soft: "#EDEDE8",
      radius: 0,
      font: "sora",
      layout: "classic",
      hero: "split",
      density: "compact",
      card: "flat",
    },
    content: {
      storeName: "Katalog OEM",
      eyebrow: "KATALOG OEM / 5 000 POZYCJI",
      headline: "Numer.\nStan.\nWysyłka.",
      sub: "Minimalizm, który nie zasłania produktu. Numer OEM pierwszy, marketing drugi.",
      cta: "Sprawdź numer",
      secondaryCta: "Lista kategorii",
      nav: ["Katalog", "Numery", "Dostawa", "Kontakt"],
      trust: ["5 000 numerów", "Dostępność live", "Wysyłka 24 h"],
      footerNote: "Bez ozdóbek. Numer, stan, cena, wysyłka.",
      heroImage: "/products/alternator.svg",
    },
  },
  {
    id: "torque",
    name: "Torque",
    family: "light",
    description: "Edycyjny, brutalistyczny katalog performance. Wielkie numery, ostre reguły i produkt bez ozdobników — dla marki, która sprzedaje osiągi.",
    tags: ["jasny", "techniczny", "edycyjny"],
    tokens: {
      bg: "#E9E9E2",
      surface: "#FFFFFF",
      ink: "#101218",
      muted: "#646A75",
      line: "#D5D6CE",
      accent: "#0037FF",
      accentInk: "#FFFFFF",
      soft: "#E4E6FF",
      radius: 0,
      font: "display",
      layout: "editorial",
      hero: "split",
      density: "compact",
      card: "flat",
    },
    content: {
      storeName: "Torque Parts",
      eyebrow: "TORQUE / PERFORMANCE PARTS",
      headline: "Moc.\nNumer.\nDostawa.",
      sub: "Części do aut, które jeżdżą, a nie stoją w garażu.",
      cta: "Szukaj po OEM",
      secondaryCta: "Katalog",
      nav: ["Katalog", "Performance", "Dostawa", "Kontakt"],
      trust: ["OEM zweryfikowany", "Wysyłka 24 h", "Do 500 KM"],
      footerNote: "Performance without the noise.",
      heroImage: "/products/turbo.svg",
    },
  },
  {
    id: "osiedle",
    name: "Osiedle",
    family: "light",
    description: "Ciepły, lokalny sklep z dużymi zaokrągleniami i miękkimi kartami. Dla sprzedawcy, u którego liczy się „wpadnij po odbiór”.",
    tags: ["jasny", "ciepły", "lokalny"],
    tokens: {
      bg: "#FBF3E3",
      surface: "#FFFDF8",
      ink: "#233028",
      muted: "#6E786D",
      line: "#E5DCC8",
      accent: "#1E6B4E",
      accentInk: "#FFFFFF",
      soft: "#E9F1E4",
      radius: 24,
      font: "sans",
      layout: "boutique",
      hero: "split",
      density: "comfortable",
      card: "shadow",
    },
    content: {
      storeName: "Osiedle Parts",
      eyebrow: "OSIEDLE / CZĘŚCI Z OKOLICY",
      headline: "Części z twojej\nokolicy.",
      sub: "Zamów do paczkomatu albo wpadnij po odbiór. Bez wielkiego korpo.",
      cta: "Zamów z odbiorem",
      secondaryCta: "Jak kupujemy",
      nav: ["Części", "Odbiór", "Dostawa", "Kontakt"],
      trust: ["Odbiór tego samego dnia", "Lokalny magazyn", "Zwrot 30 dni"],
      footerNote: "Krótka droga od magazynu do garażu.",
      heroImage: "/products/alternator.svg",
    },
  },
  {
    id: "magazyn",
    name: "Magazyn Live",
    family: "dark",
    description: "Gęsty, terminalowy katalog z tabelą stanów. Zero hero i zero ozdóbek — dla klienta, który przychodzi z numerem OEM.",
    tags: ["ciemny", "techniczny", "katalog"],
    tokens: {
      bg: "#0C1210",
      surface: "#121C17",
      ink: "#EAF7ED",
      muted: "#8BA394",
      line: "#25362C",
      accent: "#B7FF3C",
      accentInk: "#0B0E12",
      soft: "#17251D",
      radius: 6,
      font: "mono",
      layout: "catalog",
      hero: "center",
      density: "compact",
      card: "flat",
    },
    content: {
      storeName: "Magazyn Live",
      eyebrow: "MAGAZYN / LIVE",
      headline: "Stan.\nNumer.\nCena.",
      sub: "Tabela dostępności, nie katalog życzeń.",
      cta: "Sprawdź stan",
      secondaryCta: "Pobierz CSV",
      nav: ["Stan", "Numery", "Dostawa", "Kontakt"],
      trust: ["Dane live", "5 000 numerów", "Wysyłka 24 h"],
      footerNote: "Jedna tabela. Jedna prawda o stanie.",
      heroImage: "/products/alternator.svg",
    },
  },
  {
    id: "neon",
    name: "Neon",
    family: "dark",
    description: "Magazynowy, nocny szablon z mocnym różem i wielką typografią. Dla aftermarketu i projektów, które mają rzucać się w oczy.",
    tags: ["ciemny", "edycyjny", "mocny"],
    tokens: {
      bg: "#0A0014",
      surface: "#150022",
      ink: "#F7EFFF",
      muted: "#A897B8",
      line: "#2E1440",
      accent: "#FF2E93",
      accentInk: "#FFFFFF",
      soft: "#24002F",
      radius: 18,
      font: "display",
      layout: "editorial",
      hero: "cover",
      density: "compact",
      card: "outline",
    },
    content: {
      storeName: "Neon Parts",
      eyebrow: "NEON / AFTERMARKET",
      headline: "Nocna jazda.\nNocna dostawa.",
      sub: "Części do projektu, który nie może wyglądać jak stock.",
      cta: "Zobacz drop",
      secondaryCta: "Nowa dostawa",
      nav: ["Drop", "Projekty", "Dostawa", "Kontakt"],
      trust: ["Limitowane sztuki", "Wysyłka 24 h", "OEM zweryfikowany"],
      footerNote: "Built for the night shift.",
      heroImage: "/products/reflektor.svg",
    },
  },
  {
    id: "aukcja",
    name: "Aukcja",
    family: "light",
    description: "Gęsty marketplace z filtrami, małymi zdjęciami i ceną na pierwszym planie. Dla sprzedawcy, który konkuruje okazją, nie storytellingiem.",
    tags: ["jasny", "marketplace", "targowy"],
    tokens: {
      bg: "#F3F3EE",
      surface: "#FFFFFF",
      ink: "#161616",
      muted: "#6B6B66",
      line: "#DDDDD5",
      accent: "#FFB800",
      accentInk: "#161616",
      soft: "#FFF0B8",
      radius: 8,
      font: "sans",
      layout: "marketplace",
      hero: "center",
      density: "compact",
      card: "outline",
    },
    content: {
      storeName: "Aukcja OEM",
      eyebrow: "AUKCJA / 3 200 OFERT",
      headline: "Kupuj taniej.\nSprawdź numer.",
      sub: "Ogłoszenia jak na marketplace, ale stan i OEM ogarnięte.",
      cta: "Przeglądaj oferty",
      secondaryCta: "Wystaw część",
      nav: ["Oferty", "Kategorie", "Sprzedaj", "Pomoc"],
      trust: ["3 200 ofert", "Ochrona kupującego", "Wysyłka 24 h"],
      footerNote: "Marketplace bez bałaganu.",
      heroImage: "/products/reflektor.svg",
    },
  },
  {
    id: "studio",
    name: "Studio",
    family: "light",
    description: "Spokojny, kuratorski sklep z dużą fotografią i miękkim rytmem. Dla premium części i marki, która sprzedaje detalem.",
    tags: ["jasny", "edycyjny", "premium"],
    tokens: {
      bg: "#F2EEE6",
      surface: "#FFFDF8",
      ink: "#1D1B18",
      muted: "#6E6A62",
      line: "#DDD6C8",
      accent: "#6C4DFF",
      accentInk: "#FFFFFF",
      soft: "#E9E4FA",
      radius: 20,
      font: "display",
      layout: "boutique",
      hero: "center",
      density: "comfortable",
      card: "shadow",
    },
    content: {
      storeName: "Studio Parts",
      eyebrow: "STUDIO / CURATED PARTS",
      headline: "Części.\nAle ładnie.",
      sub: "Katalog dla tych, którzy zwracają uwagę na detal.",
      cta: "Zobacz kolekcję",
      secondaryCta: "O marce",
      nav: ["Kolekcja", "Marki", "Dostawa", "Kontakt"],
      trust: ["Selekcja ręczna", "Pakowanie prezentowe", "Zwrot 30 dni"],
      footerNote: "Dobra część zasługuje na dobry kadr.",
      heroImage: "/products/turbo.svg",
    },
  },

];

export const THEME_MAP: Record<TemplateId, StoreTheme> = Object.fromEntries(
  STORE_THEMES.map((theme) => [theme.id, theme]),
) as Record<TemplateId, StoreTheme>;

export const TEMPLATE_FILTERS = [
  { id: "all", label: "Wszystkie" },
  { id: "dark", label: "Ciemne" },
  { id: "light", label: "Jasne" },
  { id: "technical", label: "Techniczne" },
  { id: "warm", label: "Ciepłe" },
  { id: "editorial", label: "Edycyjne" },
  { id: "catalog", label: "Katalog" },
  { id: "marketplace", label: "Marketplace" },
] as const;

export function themeById(id: string | undefined | null): StoreTheme {
  return THEME_MAP[(id as TemplateId) ?? "warsztat"] ?? STORE_THEMES[0];
}

export function themeMatchesFilter(theme: StoreTheme, filter: string) {
  if (filter === "all") return true;
  if (filter === "dark") return theme.family === "dark";
  if (filter === "light") return theme.family === "light";
  if (filter === "technical") return theme.tags.includes("techniczny");
  if (filter === "warm") return theme.tags.includes("ciepły") || theme.tags.includes("targowy");
  if (filter === "editorial") return theme.tokens.layout === "editorial" || theme.tokens.layout === "boutique";
  if (filter === "catalog") return theme.tokens.layout === "catalog";
  if (filter === "marketplace") return theme.tokens.layout === "marketplace";
  return true;
}

export const PALETTES: { id: string; name: string; tokens: Pick<ThemeTokens, "bg" | "surface" | "ink" | "muted" | "line" | "accent" | "accentInk" | "soft"> }[] = [
  {
    id: "ink",
    name: "Ink & Orange",
    tokens: {
      bg: "#0B0E12",
      surface: "#141A21",
      ink: "#F5F2EA",
      muted: "#9AA3AD",
      line: "rgba(245,242,234,0.13)",
      accent: "#FF4D14",
      accentInk: "#FFFFFF",
      soft: "#1D2630",
    },
  },
  {
    id: "paper",
    name: "Paper & Moss",
    tokens: {
      bg: "#F5F2EA",
      surface: "#FFFDF7",
      ink: "#1D2A23",
      muted: "#6B746C",
      line: "#DED8CA",
      accent: "#1F7A53",
      accentInk: "#FFFFFF",
      soft: "#E8EFE8",
    },
  },
  {
    id: "night",
    name: "Night & Signal",
    tokens: {
      bg: "#070C09",
      surface: "#0F1711",
      ink: "#EAF6E7",
      muted: "#8EA390",
      line: "#1E2E22",
      accent: "#C8F05A",
      accentInk: "#0B0E12",
      soft: "#142016",
    },
  },
  {
    id: "bazar",
    name: "Bazar",
    tokens: {
      bg: "#FFF1D0",
      surface: "#FFFFFF",
      ink: "#241B0D",
      muted: "#6E5A3A",
      line: "#E8D5AC",
      accent: "#D7261E",
      accentInk: "#FFFFFF",
      soft: "#FFE29A",
    },
  },
  {
    id: "ocean",
    name: "Ocean",
    tokens: {
      bg: "#F3F7FC",
      surface: "#FFFFFF",
      ink: "#0F1B2D",
      muted: "#5A6C84",
      line: "#D7E1EF",
      accent: "#2456A6",
      accentInk: "#FFFFFF",
      soft: "#E5EDF9",
    },
  },
  {
    id: "torque",
    name: "Torque",
    tokens: {
      bg: "#E9E9E2",
      surface: "#FFFFFF",
      ink: "#101218",
      muted: "#646A75",
      line: "#D5D6CE",
      accent: "#0037FF",
      accentInk: "#FFFFFF",
      soft: "#E4E6FF",
    },
  },
  {
    id: "neon",
    name: "Neon",
    tokens: {
      bg: "#0A0014",
      surface: "#150022",
      ink: "#F7EFFF",
      muted: "#A897B8",
      line: "#2E1440",
      accent: "#FF2E93",
      accentInk: "#FFFFFF",
      soft: "#24002F",
    },
  },
  {
    id: "marketplace",
    name: "Aukcja",
    tokens: {
      bg: "#F3F3EE",
      surface: "#FFFFFF",
      ink: "#161616",
      muted: "#6B6B66",
      line: "#DDDDD5",
      accent: "#FFB800",
      accentInk: "#161616",
      soft: "#FFF0B8",
    },
  },
];
