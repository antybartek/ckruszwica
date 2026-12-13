import type { Category, CategoryKey } from "./types";

export const CATEGORIES: Category[] = [
  {
    key: "reflektory",
    label: "Reflektory",
    blurb: "Przednie lampy: LED, xenon, halogen. Sprawdzone, kompletne.",
    art: "/products/reflektor.svg",
  },
  {
    key: "lampy-tylne",
    label: "Lampy tylne",
    blurb: "Klapy, kombi, wersje LED. Kompletne wkłady i klosze.",
    art: "/products/lampa-tylna.svg",
  },
  {
    key: "alternatory",
    label: "Alternatory",
    blurb: "Testowane na stanowisku, z gwarancją 12 miesięcy.",
    art: "/products/alternator.svg",
  },
  {
    key: "rozruszniki",
    label: "Rozruszniki",
    blurb: "Sprawdzony rozruch, nowe tuleje i szczotki.",
    art: "/products/rozrusznik.svg",
  },
  {
    key: "zderzaki",
    label: "Zderzaki",
    blurb: "Oryginalne powłoki, kompletne zaczepy i czujniki.",
    art: "/products/zderzak.svg",
  },
  {
    key: "lusterka",
    label: "Lusterka",
    blurb: "Składane, podgrzewane, z kamerą 360°. Sprawdzone.",
    art: "/products/lusterko.svg",
  },
  {
    key: "turbo",
    label: "Turbosprężarki",
    blurb: "Z niskim przebiegiem, po kontroli wirnika i luzów.",
    art: "/products/turbo.svg",
  },
  {
    key: "elektronika",
    label: "Elektronika",
    blurb: "Sterowniki, moduły, wtryskiwacze. Z kodowaniem.",
    art: "/products/elektronika.svg",
  },
  {
    key: "zawieszenie",
    label: "Zawieszenie",
    blurb: "Amortyzatory, sprężyny, wahacze. Bez luzów.",
    art: "/products/zawieszenie.svg",
  },
  {
    key: "chlodnice",
    label: "Chłodnice",
    blurb: "Woda, klimatyzacja, intercoolery. Szczelne, czyste.",
    art: "/products/chlodnica.svg",
  },
  {
    key: "inne",
    label: "Inne części",
    blurb: "Elementy, które trudno zaszufladkować — zawsze opisane osobno.",
    art: "/products/inne.svg",
  },
];

export const CATEGORY_MAP: Record<CategoryKey, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
) as Record<CategoryKey, Category>;

export const MAKES = [
  "Audi",
  "BMW",
  "Citroën",
  "Ford",
  "Mercedes-Benz",
  "Opel",
  "Peugeot",
  "Renault",
  "Seat",
  "Skoda",
  "Toyota",
  "Volkswagen",
] as const;

export const MODELS: Record<string, string[]> = {
  Audi: ["A3", "A4", "A6", "Q3", "Q5"],
  BMW: ["Seria 1", "Seria 3", "Seria 5", "X1", "X3"],
  Citroën: ["C3", "C4", "C5", "Berlingo"],
  Ford: ["Focus", "Mondeo", "Kuga", "C-Max"],
  "Mercedes-Benz": ["Klasa A", "Klasa C", "Klasa E", "GLA"],
  Opel: ["Astra", "Insignia", "Corsa", "Mokka"],
  Peugeot: ["208", "308", "508", "3008"],
  Renault: ["Clio", "Megane", "Captur", "Scenic"],
  Seat: ["Ibiza", "Leon", "Ateca"],
  Skoda: ["Fabia", "Octavia", "Superb", "Kodiaq"],
  Toyota: ["Auris", "Corolla", "Yaris", "Avensis"],
  Volkswagen: ["Golf", "Passat", "Polo", "Tiguan", "Touran"],
};

export const FREE_SHIPPING_THRESHOLD = 299;

export const SHIPPING_OPTIONS = [
  {
    id: "inpost-locker" as const,
    label: "InPost Paczkomat",
    description: "Najczęściej 1–2 dni robocze",
    price: 14.99,
    carrier: "InPost",
  },
  {
    id: "dpd-courier" as const,
    label: "Kurier DPD",
    description: "Dostawa pod drzwi, 1–2 dni robocze",
    price: 19.99,
    carrier: "DPD",
  },
  {
    id: "dhl-courier" as const,
    label: "Kurier DHL",
    description: "Dostawa pod drzwi, 1–2 dni robocze",
    price: 21.99,
    carrier: "DHL",
  },
  {
    id: "pickup" as const,
    label: "Odbiór osobisty — Kruszwica",
    description: "Ul. Goplańska 18, pon.–pt. 8:00–17:00",
    price: 0,
    carrier: "Odbiór osobisty",
  },
];

export const PAYMENT_OPTIONS = [
  { id: "blik" as const, label: "BLIK", description: "Kod z aplikacji banku", badge: "BLIK" },
  { id: "p24" as const, label: "Przelewy24", description: "Szybki przelew online", badge: "P24" },
  { id: "payu" as const, label: "PayU", description: "BLIK, karta lub raty", badge: "PayU" },
  { id: "paypal" as const, label: "PayPal", description: "Karta lub saldo PayPal", badge: "PayPal" },
  { id: "transfer" as const, label: "Przelew tradycyjny", description: "Dane do przelewu w e-mailu", badge: "Przelew" },
];

export const CONDITION_LABEL: Record<string, string> = {
  used: "Używana",
  new: "Nowa",
  refurbished: "Po regeneracji",
};

export const GRADE_LABEL: Record<string, string> = {
  A: "Stan A — bardzo dobry",
  B: "Stan B — dobry",
  C: "Stan C — widoczne ślady",
};

export const STATUS_LABEL: Record<string, string> = {
  draft: "Szkic",
  review: "Do weryfikacji",
  active: "Aktywny",
  sold: "Sprzedany",
  archived: "Zarchiwizowany",
};

export const ORDER_STATUS_LABEL: Record<string, string> = {
  new: "Nowe",
  paid: "Opłacone",
  packing: "W pakowaniu",
  shipped: "Wysłane",
  delivered: "Dostarczone",
  cancelled: "Anulowane",
  returned: "Zwrot",
};
