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
  Audi: ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "Q2", "Q3", "Q5", "Q7", "Q8", "TT"],
  BMW: ["Seria 1", "Seria 2", "Seria 3", "Seria 4", "Seria 5", "Seria 6", "Seria 7", "X1", "X2", "X3", "X4", "X5", "X6", "Z3", "Z4"],
  Citroën: ["C1", "C2", "C3", "C3 Picasso", "C4", "C4 Cactus", "C4 Picasso", "C5", "C6", "C8", "C-Elysee", "Berlingo", "Jumpy", "Jumper", "Nemo", "Saxo", "Xsara", "Xantia", "Evasion", "Xsara Picasso"],
  Ford: ["Fiesta", "Focus", "Mondeo", "Kuga", "C-Max", "S-Max", "Galaxy", "Transit", "Transit Custom", "Transit Connect", "Tourneo", "Tourneo Custom", "EcoSport", "Puma", "Ranger", "Escort", "Fusion", "Ka", "Maverick", "Mustang", "Explorer", "Edge", "Cougar", "Scorpio"],
  "Mercedes-Benz": ["Klasa A", "Klasa B", "Klasa C", "Klasa E", "Klasa S", "Klasa V", "CLA", "CLS", "GLA", "GLB", "GLC", "GLE", "GLS", "Sprinter", "Vito", "Viano", "Citan", "ML", "GL", "SLK", "SL", "CLK", "CL", "Atego", "Actros"],
  Opel: ["Astra", "Insignia", "Corsa", "Mokka", "Zafira", "Meriva", "Vectra", "Signum", "Agila", "Adam", "Cascada", "Combo", "Vivaro", "Movano", "Tigra", "Calibra", "Omega", "Antara", "Grandland", "Crossland"],
  Peugeot: ["106", "107", "108", "205", "206", "207", "208", "301", "307", "308", "3008", "406", "407", "408", "5008", "508", "607", "806", "807", "Partner", "Expert", "Boxer", "Bipper", "RCZ", "Traveller", "Rifter"],
  Renault: ["Clio", "Megane", "Megane Scenic", "Captur", "Scenic", "Grand Scenic", "Kadjar", "Koleos", "Laguna", "Espace", "Twingo", "Modus", "Kangoo", "Trafic", "Master", "Symbol", "Thalia", "Fluence", "Latitude", "Zoe", "Talisman", "Arkana", "Austral"],
  Seat: ["Ibiza", "Leon", "Ateca", "Altea", "Toledo", "Arona", "Tarraco", "Exeo", "Cordoba", "Mii", "Alhambra", "Arosa", "Inca"],
  Skoda: ["Fabia", "Octavia", "Superb", "Kodiaq", "Kamiq", "Karoq", "Yeti", "Roomster", "Rapid", "Scala", "Citigo", "Felicia", "Enyaq", "Praktik"],
  Toyota: ["Auris", "Corolla", "Yaris", "Yaris Cross", "Avensis", "Aygo", "C-HR", "RAV4", "Land Cruiser", "Prius", "Verso", "Camry", "Hilux", "Proace", "Supra", "GT86", "Celica", "Carina", "Highlander"],
  Volkswagen: ["Golf", "Passat", "Polo", "Tiguan", "Touran", "Sharan", "Arteon", "Touareg", "T-Roc", "T-Cross", "Taigo", "Up", "Lupo", "Fox", "Jetta", "Bora", "Beetle", "Scirocco", "Caddy", "Crafter", "Transporter", "Multivan", "California", "Amarok", "ID.3", "ID.4", "ID.5", "ID.6", "ID.7", "Phaeton", "CC", "Eos", "Vento", "Derby", "Santana"],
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
    description: "Ul. Kwiatowa 27, pon.–pt. 8:00–16:00",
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
