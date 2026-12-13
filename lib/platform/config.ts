/*
 * PartsFlow — warstwa SaaS dla sprzedawców części.
 * Wszystkie liczby i obietnice w jednym miejscu, żeby cennik na landingu,
 * checkout i materiały promocyjne nie rozjechały się po tygodniu.
 */

export const PLATFORM = {
  name: "PartsFlow",
  descriptor: "Commerce OS dla części",
  tagline: "Jeden system zamiast pięciu.",
  promise: "Dodaj część raz. Sprzedawaj wszędzie.",
  domain: "partsflow.pl",
  url: "http://localhost:4310/platforma",
  email: "hello@partsflow.pl",
  demoEmail: "demo@partsflow.pl",
  phone: "+48 52 000 00 00",
  city: "Bydgoszcz",
  nip: "000-000-00-00",
  pilot: "Części Kruszwica",
  since: 2026,
} as const;

export type PlanId = "monthly" | "annual" | "lifetime";

export interface Plan {
  id: PlanId;
  name: string;
  short: string;
  price: number;
  priceLabel: string;
  unit: string;
  equivalent: string;
  note: string;
  badge?: string;
  cta: string;
  highlight?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "monthly",
    name: "Miesięcznie",
    short: "500 zł / mies.",
    price: 500,
    priceLabel: "500",
    unit: "netto / miesiąc",
    equivalent: "bez zobowiązania",
    note: "Najniższy próg wejścia. Rezygnujesz, kiedy chcesz.",
    cta: "Wybierz miesięcznie",
  },
  {
    id: "annual",
    name: "Rocznie",
    short: "3 000 zł / rok",
    price: 3000,
    priceLabel: "3 000",
    unit: "netto / rok",
    equivalent: "250 zł miesięcznie",
    note: "250 zł/mies. — połowa ceny planu miesięcznego. Najczęściej wybierany przez sklepy ze stałym ruchem.",
    badge: "Najczęściej wybierany",
    cta: "Wybierz rocznie",
    highlight: true,
  },
  {
    id: "lifetime",
    name: "SELF",
    short: "9 000 zł SELF",
    price: 9000,
    priceLabel: "9 000",
    unit: "netto / jednorazowo",
    equivalent: "serwer po Twojej stronie",
    note: "Licencja na stałe. Aplikacja i dane na Twoim serwerze — hosting zwykle 50–150 zł/mies. Aktualizacje i wsparcie 12 miesięcy w cenie.",
    badge: "Licencja na stałe",
    cta: "Kup licencję SELF",
  },
];

export const PLAN_FEATURES = [
  "Sklep internetowy z edytorem i 12 szablonami",
  "Allegro, Otomoto, OLX i własny sklep — jedna publikacja",
  "AI: odczyt OEM, formularze, opis, SEO, wersje kanałowe",
  "Studio zdjęć: tło, cień, ostrość, packa 4 formatów",
  "Posty social: grafika + caption na FB, IG i TikTok",
  "Płatności: Przelewy24, PayU, PayPal (BLIK, karta, przelew)",
  "Kurierzy: InPost, DPD, DHL — etykiety i tracking",
  "Magazyn jednosztukowy, rezerwacje i zamówienia",
  "Faktury, KSeF i raporty sprzedaży",
  "Wdrożenie, migracja danych i domena w cenie",
  "Bez prowizji od sprzedaży",
  "Wsparcie po polsku, bez ticketowego kołowrotka",
] as const;

export const PLAN_LIMITS = [
  { label: "Sklep", value: "1 domena" },
  { label: "Kanały sprzedaży", value: "5" },
  { label: "Produkty", value: "10 000" },
  { label: "Użytkownicy", value: "5" },
  { label: "Analizy AI", value: "1 000 / mies." },
  { label: "Prowizja od sprzedaży", value: "0%" },
] as const;

export const PLAN_INCLUDES = [
  { label: "Wdrożenie", value: "w cenie" },
  { label: "Aktualizacje", value: "w cenie" },
  { label: "Wsparcie", value: "w cenie" },
] as const;

export const SELF_NOTE =
  "SELF to licencja jednorazowa. Serwer i hosting po Twojej stronie — zwykle 50–150 zł/mies. Dostarczamy obraz Dockera, backup i instrukcję wdrożenia.";

export const PACKAGE_PILLARS = [
  {
    number: "01",
    title: "Strona internetowa",
    short: "Sklep, domena, checkout",
    description:
      "Własny sklep z domeną, checkoutem, płatnościami i edytorem wyglądu. Dwanaście szablonów, które wyglądają jak różne sklepy, nie jak jeden z innym kolorem.",
    points: ["Domena i SSL", "Edytor bez kodu", "12 szablonów", "Checkout P24 / PayU / PayPal"],
  },
  {
    number: "02",
    title: "Aplikacja do produktu",
    short: "AI opis + pełny formularz",
    description:
      "Dodajesz zdjęcia i trzy fakty. AI czyta OEM, uzupełnia formularz, dopasowuje kompatybilność, przygotowuje opis i zdjęcia oraz wersje pod każdy kanał.",
    points: ["OCR tabliczki i OEM", "Formularze wszystkich kanałów", "Opis i SEO", "Studio zdjęć"],
  },
  {
    number: "03",
    title: "Synchronizacja sprzedaży",
    short: "Stany, zamówienia, magazyn",
    description:
      "Jedna baza stanów dla Allegro, Otomoto, OLX i sklepu. Rezerwacje egzemplarzy, zamówienia, zwroty i blokada podwójnej sprzedaży — bez arkusza w tle.",
    points: ["Jedna baza stanów", "Rezerwacje 30 min", "Zamówienia i zwroty", "Sync 4 kanałów"],
  },
  {
    number: "04",
    title: "Faktury, KSeF i wysyłka",
    short: "Back office w cenie",
    description:
      "Faktura po opłaceniu, numer KSeF, etykiety InPost/DPD/DHL, tracking i raporty sprzedaży. Płatność potwierdza webhook operatora, nie powrót klienta.",
    points: ["Faktury i KSeF", "InPost / DPD / DHL", "Etykiety i tracking", "Raporty i audyt"],
  },
] as const;

export const AUDIENCES = [
  {
    id: "migration",
    title: "Migrujesz z BaseLinker, Shoper, Apilo?",
    description:
      "Importujemy produkty, zamówienia, stany i historię. Mapujemy kanały i szablony. Nie zaczynasz od zera i nie tracisz tego, co wypracowałeś.",
    points: ["Import do 10 000 produktów", "Mapowanie kanałów", "Wdrożenie 3–10 dni", "Domena i płatności po naszej stronie"],
  },
  {
    id: "new",
    title: "Zaczynasz sprzedawać części?",
    description:
      "Nie musisz kupować pięciu systemów ani zatrudniać integratora. Pierwszy produkt publikujesz w kilka minut, a sklep i marketplace są w jednym pakiecie.",
    points: ["Start bez działu IT", "Pierwsza oferta w 5 minut", "Gotowe szablony", "Płatności i kurierzy od pierwszego dnia"],
  },
] as const;

export type ChannelKey = "allegro" | "otomoto" | "olx" | "store";

export const CHANNELS: {
  key: ChannelKey;
  name: string;
  short: string;
  color: string;
  ink: string;
  role: string;
  detail: string;
  example: string;
}[] = [
  {
    key: "allegro",
    name: "Allegro",
    short: "A",
    color: "#FF5A00",
    ink: "#ffffff",
    role: "Największy zasięg",
    detail: "Oferta z atrybutami, stanem i ceną. Synchronizacja zamówień i zwrotów.",
    example: "Oferta 1428… · 62% sprzedaży",
  },
  {
    key: "otomoto",
    name: "Otomoto",
    short: "O",
    color: "#1B4F9C",
    ink: "#ffffff",
    role: "Klienci szukający części",
    detail: "Ogłoszenie z kompatybilnością po modelu i roku. Odświeżanie i promowanie.",
    example: "Ogłoszenie 30 dni · 12 480 wyświetleń",
  },
  {
    key: "olx",
    name: "OLX",
    short: "OLX",
    color: "#0F8A5F",
    ink: "#ffffff",
    role: "Lokalna sprzedaż",
    detail: "Szybka oferta ze zdjęciem i odbiorem osobistym. Komentarze i wiadomości w panelu.",
    example: "1 szt. · odbiór w Kruszwicy",
  },
  {
    key: "store",
    name: "Twój sklep",
    short: "S",
    color: "#0B0E12",
    ink: "#F5F2EA",
    role: "Twoja marka",
    detail: "Własna domena, szablon i checkout. Pełna kontrola nad ceną i danymi klienta.",
    example: "SEO 98/100 · 0% prowizji",
  },
];

export const PAYMENT_PROVIDERS = [
  {
    id: "p24",
    name: "Przelewy24",
    short: "P24",
    description: "BLIK, karty, szybkie przelewy. Najwyższa konwersja w PL.",
    color: "#D8232A",
    methods: ["BLIK", "Karta", "Przelew"],
  },
  {
    id: "payu",
    name: "PayU",
    short: "PayU",
    description: "Bramka z BLIK-iem, kartami i ratami. Dobre API i rozliczenia.",
    color: "#2F8F3A",
    methods: ["BLIK", "Karta", "Raty"],
  },
  {
    id: "paypal",
    name: "PayPal",
    short: "PP",
    description: "Płatności międzynarodowe i karta bez zakładania konta.",
    color: "#1B5FA8",
    methods: ["PayPal", "Karta"],
  },
] as const;

export const COURIER_PROVIDERS = [
  {
    id: "inpost",
    name: "InPost",
    short: "InPost",
    description: "Paczkomaty 24/7 i kurier. Najczęstszy wybór w e-commerce.",
    color: "#FFCB05",
    ink: "#0B0E12",
    methods: ["Paczkomat", "Kurier"],
  },
  {
    id: "dpd",
    name: "DPD",
    short: "DPD",
    description: "Kurier krajowy i międzynarodowy. Przewidywalne okna dostaw.",
    color: "#DC0032",
    ink: "#ffffff",
    methods: ["Kurier", "Pickup"],
  },
  {
    id: "dhl",
    name: "DHL",
    short: "DHL",
    description: "Kurier i punkty DHL POP. Dobre stawki przy większym wolumenie.",
    color: "#FFCC00",
    ink: "#0B0E12",
    methods: ["Kurier", "POP"],
  },
] as const;

export const INTEGRATION_STRIP = [
  "Allegro",
  "Otomoto",
  "OLX",
  "Twój sklep",
  "Meta",
  "Instagram",
  "TikTok",
  "Google Merchant",
  "Przelewy24",
  "PayU",
  "PayPal",
  "InPost",
  "DPD",
  "DHL",
  "KSeF",
  "DeepSeek",
] as const;

export const NAV = [
  { href: "/platforma#flow", label: "Flow" },
  { href: "/platforma#moduly", label: "Moduły" },
  { href: "/platforma/szablony", label: "Szablony" },
  { href: "/platforma/sklepy", label: "Sklepy" },
  { href: "/platforma#cennik", label: "Cennik" },
  { href: "/platforma/materialy", label: "Materiały" },
] as const;

export function planById(id: string | undefined | null): Plan {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[1];
}
