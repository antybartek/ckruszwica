/*
 * Biblioteka tekstów promocyjnych PartsFlow. Jedno źródło dla strony
 * /platforma/materialy i dla pliku do pobrania. Wszystko po polsku,
 * bez obiecywania wyników, których nie ma w demo.
 */

export interface CopyItem {
  id: string;
  title: string;
  body: string;
  meta?: string;
  limit?: number;
}

export interface CopyGroup {
  id: string;
  label: string;
  short: string;
  description: string;
  items: CopyItem[];
}

export const COPY_GROUPS: CopyGroup[] = [
  {
    id: "meta",
    label: "Meta Ads",
    short: "Meta",
    description: "Teksty do kampanii na Facebooku i Instagramie. Długi wariant na cold traffic, krótki na retargeting.",
    items: [
      {
        id: "meta-long",
        title: "Cold traffic — długi",
        meta: "Facebook / Instagram · 1 250 znaków",
        body:
          "Prowadzisz sprzedaż części na Allegro, OLX i Otomoto, a sklep ogarniasz w Shoperze? Znasz to: ta sama oferta przepisana cztery razy, zdjęcia z telefonu, opisy na kolanie i Excel, który zawsze jest o jedno zamówienie do tyłu.\n\nPartsFlow robi to w jednym panelu. Dodajesz produkt raz — AI czyta numer OEM, uzupełnia formularze, przygotowuje opis i zdjęcia, a potem publikuje ofertę na Allegro, Otomoto, OLX i w Twoim sklepie. Z tego samego produktu powstaje post na Facebooka i Instagrama. Gdy przychodzi zamówienie, stan na wszystkich kanałach aktualizuje się sam.\n\nPłatności: Przelewy24, PayU, PayPal. Kurierzy: InPost, DPD, DHL. Własny sklep z edytorem wyglądu i dwunastoma szablonami. Faktury i KSeF w cenie.\n\nJeden pakiet: 500 zł/mies., 3 000 zł/rok albo 9 000 zł SELF (serwer po Twojej stronie). Bez prowizji od sprzedaży. Wdrożenie i migracja w cenie.\n\nWdrożenie w 3–10 dni. Napisz, policzymy Twój stack.",
      },
      {
        id: "meta-short",
        title: "Cold traffic — krótki",
        meta: "Facebook / Instagram · 1 200 znaków",
        body:
          "BaseLinker + Shoper + generator opisów AI w jednej cenie.\n\nDodajesz część raz. AI czyta OEM, uzupełnia formularze, usuwa tło ze zdjęć i pisze opis. Publikacja na Allegro, Otomoto, OLX i w Twoim sklepie zajmuje jedno kliknięcie. Po sprzedaży stany synchronizują się same — także z postem na social media.\n\n500 zł/mies. bez prowizji od sprzedaży. Wdrożenie w cenie. Faktury i KSeF w pakiecie.",
      },
      {
        id: "meta-retargeting",
        title: "Retargeting — konkret",
        meta: "Facebook / Instagram · 400 znaków",
        body:
          "Wiesz, ile kosztuje Cię ręczne przepisywanie ofert?\n\nPolicz: BaseLinker, Shoper, generator opisów, foto AI, social scheduler i ktoś, kto to poskłada. Robi się 3 000+ zł miesięcznie. PartsFlow robi to samo w jednym panelu za 500 zł/mies.\n\nZobacz flow na 90 sekund. Bez zobowiązań.",
      },
    ],
  },
  {
    id: "google",
    label: "Google Ads",
    short: "Google",
    description: "Nagłówki do 30 znaków i opisy do 90 znaków. Gotowe do wklejenia w responsywne reklamy Search.",
    items: [
      { id: "g-h1", title: "Nagłówek 1", meta: "30 znaków", limit: 30, body: "Sprzedaż części w jednym" },
      { id: "g-h2", title: "Nagłówek 2", meta: "30 znaków", limit: 30, body: "AI czyta OEM za Ciebie" },
      { id: "g-h3", title: "Nagłówek 3", meta: "30 znaków", limit: 30, body: "Allegro, OLX, Otomoto" },
      { id: "g-h4", title: "Nagłówek 4", meta: "30 znaków", limit: 30, body: "Własny sklep w cenie" },
      { id: "g-h5", title: "Nagłówek 5", meta: "30 znaków", limit: 30, body: "500 zł/mies. Bez prowizji" },
      { id: "g-h6", title: "Nagłówek 6", meta: "30 znaków", limit: 30, body: "Wdrożenie w cenie" },
      {
        id: "g-d1",
        title: "Opis 1",
        meta: "90 znaków",
        limit: 90,
        body: "Dodaj produkt raz. AI uzupełni formularze, opis i zdjęcia. Publikacja na 4 kanałach.",
      },
      {
        id: "g-d2",
        title: "Opis 2",
        meta: "90 znaków",
        limit: 90,
        body: "BaseLinker, Shoper i AI w jednej cenie. 500 zł/mies., bez prowizji od sprzedaży.",
      },
      {
        id: "g-d3",
        title: "Opis 3",
        meta: "90 znaków",
        limit: 90,
        body: "Zamówienia, płatności i etykiety w jednym panelu. Wdrożenie 3–10 dni, faktura VAT.",
      },
    ],
  },
  {
    id: "tiktok",
    label: "TikTok / Reels",
    short: "TikTok",
    description: "Hook, scenariusz i tekst na ekran. Trzy warianty: demo produktu, kontrast kosztów, dzień z życia.",
    items: [
      {
        id: "tt-demo",
        title: "Demo produktu — 30 s",
        meta: "Scenariusz 4 sceny",
        body:
          "HOOK (0–2 s): „Wrzucam zdjęcie części i nie dotykam formularza.”\n\nSCENA 1 (2–8 s): telefon nagrywa reflektor na półce. Napis: 1 produkt.\nSCENA 2 (8–15 s): AI odczytuje OEM 5G1941005, formularze wypełniają się same. Napis: 27/27 pól.\nSCENA 3 (15–24 s): publikacja na Allegro, Otomoto, OLX i w sklepie. Napis: 4 kanały, 38 sekund.\nSCENA 4 (24–30 s): zamówienie, stan 1 → 0, post na Instagramie. Napis: reszta dzieje się sama.\n\nCTA: „500 zł/mies. Sprawdź PartsFlow.”",
      },
      {
        id: "tt-koszt",
        title: "Kontrast kosztów — 20 s",
        meta: "Scenariusz 3 sceny",
        body:
          "HOOK: „Płacisz 3 000 zł miesięcznie za pięć narzędzi, które się nie znają.”\n\nSCENA 1: ekran z listą — BaseLinker 399, Shoper 299, AI opisy 299, foto 149, social 199, wdrożenie 1 400. Suma: 3 043 zł.\nSCENA 2: ten sam ekran, jedna linia: PartsFlow 500 zł.\nSCENA 3: „Ten sam efekt. 2 543 zł mniej co miesiąc.”\n\nCTA: „Policz swój stack na partsflow.pl.”",
      },
      {
        id: "tt-dzien",
        title: "Dzień z życia — 45 s",
        meta: "Vlog / founder",
        body:
          "HOOK: „Poniedziałek, 7:40. Nowa dostawa 18 części.”\n\nSCENA 1: magazyn, zdjęcia na telefon. „Kiedyś: 18 ofert × 4 kanały. Dziś: jedno zdjęcie i AI.”\nSCENA 2: panel, AI czyta OEM, pokazuje konflikty. „Nie zatwierdzam, dopóki numer nie trafi w katalog.”\nSCENA 3: publikacja, post social, pierwsze zamówienie.\nSCENA 4: wieczór, panel pokazuje 0 rozjazdów. „To nie magia. To jedna baza stanów.”\n\nCTA: „Zobacz demo. Link w bio.”",
      },
    ],
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    short: "LinkedIn",
    description: "Post founderski o koszcie złożoności. Ton: konkret, liczby, bez hype'u.",
    items: [
      {
        id: "li-post",
        title: "Post założycielski",
        meta: "1 900 znaków",
        body:
          "Polski sprzedawca części samochodowych prowadzi zwykle pięć systemów, które nie rozmawiają ze sobą.\n\nBaseLinker do zamówień. Shoper do sklepu. Generator AI do opisów. Osobne narzędzie do zdjęć. Social scheduler. Do tego Excel i człowiek, który skleja to w piątek po godzinach.\n\nPoliczmy uczciwie: 399 + 299 + 299 + 149 + 199 + 199 + 99 + 1 400 zł wdrożenia i opieki = 3 043 zł miesięcznie. I nadal nikt nie odpowiada za to, że stan na OLX nie zgadza się z magazynem.\n\nZbudowaliśmy PartsFlow, bo sami prowadzimy sklep z częściami w Kruszwicy. Najpierw był panel, magazyn jednosztukowy i agenci AI. Potem okazało się, że ten sam problem ma każdy sprzedawca części w Polsce.\n\nPartsFlow robi jedną rzecz: produkt dodajesz raz. AI czyta OEM, uzupełnia formularze, przygotowuje opis i zdjęcia, publikuje na Allegro, Otomoto, OLX i w sklepie. Po sprzedaży stan aktualizuje się wszędzie — łącznie z postem na social media.\n\nCena: 500 zł/mies., 3 000 zł/rok albo 9 000 zł SELF (serwer po Twojej stronie). Bez prowizji od sprzedaży.\n\nNie twierdzę, że zastąpimy każdy system w każdym sklepie. Twierdzę, że dla sprzedawcy części 80% pracy da się zrobić w jednym panelu. Reszta to integracje, które i tak muszą być.\n\nDemo jest otwarte. Chętnie posłucham, czego brakuje.",
      },
    ],
  },
  {
    id: "case",
    label: "Case study",
    short: "Rafał",
    description: "Historia wdrożenia i argument migracyjny. Krótkie formy do posta, landingu i rozmowy sprzedażowej.",
    items: [
      {
        id: "case-rafal",
        title: "Rafał — 3 000 zł/mies. → 3 000 zł/rok",
        meta: "Case study / landing",
        body:
          "Rafał handluje częściami od ośmiu lat. Za synchronizację Allegro i OLX, prymitywną stronę oraz kogoś, kto to ogarniał po godzinach, płacił około 3 000 zł miesięcznie — czyli 36 000 zł rocznie.\n\nPo wdrożeniu PartsFlow ma jeden panel, jeden stan i jeden rachunek: 3 000 zł za rok. 33 000 zł zostaje w kieszeni.\n\n„Nie potrzebowałem kolejnego systemu. Potrzebowałem, żeby ktoś w końcu policzył, ile mnie kosztuje chaos.”\n\nPrzykład wdrożenia; imię zmienione.",
      },
      {
        id: "case-migration",
        title: "Migracja z BaseLinker / Shoper / Apilo",
        meta: "Dla kogo / sprzedaż",
        body:
          "Masz już produkty, zamówienia i historię w BaseLinkerze, Shoperze albo Apilo? Nie każemy Ci zaczynać od zera.\n\nImportujemy katalog, stany i zamówienia, mapujemy kanały, podpinamy domenę, płatności i kurierów. Wdrożenie trwa zwykle 3–10 dni roboczych, a Ty w tym czasie normalnie sprzedajesz.\n\nPartsFlow jest dla sprzedawców, którzy chcą jednego systemu zamiast pięciu — nie dla tych, którzy chcą kolejnego dashboardu.",
      },
      {
        id: "case-new",
        title: "Nowy handlarz częściami",
        meta: "Dla kogo / start",
        body:
          "Zaczynasz sprzedawać części? Nie musisz kupować sklepu, BaseLinkera, generatora opisów i foto AI.\n\nW PartsFlow masz stronę, aplikację do dodawania produktu, synchronizację, płatności, kurierów, faktury i KSeF w jednym pakiecie. Pierwszy produkt publikujesz w kilka minut, a nie w kilka tygodni.",
      },
    ],
  },
  {
    id: "email",
    label: "E-mail",
    short: "E-mail",
    description: "Trzy maile powitalne. Krótkie, konkretne, z jednym CTA.",
    items: [
      {
        id: "em-1",
        title: "Dzień 0 — problem",
        meta: "Temat: 5 narzędzi, 1 sobota",
        body:
          "Temat: 5 narzędzi, 1 sobota i ta sama oferta cztery razy\n\nCześć,\n\njeśli prowadzisz sprzedaż części, znasz ten rytuał: zdjęcie, opis, Allegro, OLX, Otomoto, sklep. Za każdym razem od nowa.\n\nPartsFlow robi to inaczej. Dodajesz produkt raz. AI czyta OEM, uzupełnia formularze, przygotowuje opis i zdjęcia, a publikacja idzie na cztery kanały jednym kliknięciem.\n\nZobacz 8 kroków flow: /platforma#flow\n\n— zespół PartsFlow",
      },
      {
        id: "em-2",
        title: "Dzień 2 — koszt",
        meta: "Temat: 3 043 zł vs 500 zł",
        body:
          "Temat: 3 043 zł vs 500 zł — policz swój stack\n\nCześć,\n\nBaseLinker, Shoper, generator opisów, foto AI, social scheduler, fakturowanie i ktoś, kto to wdroży. Razem ok. 3 043 zł miesięcznie.\n\nPartsFlow to jeden pakiet za 500 zł/mies. (albo 3 000 zł/rok, albo 9 000 zł raz). Bez prowizji od sprzedaży, z wdrożeniem w cenie.\n\nPolicz swój stack: /platforma#koszt\n\n— PartsFlow",
      },
      {
        id: "em-3",
        title: "Dzień 5 — decyzja",
        meta: "Temat: Wdrożenie w 3–10 dni",
        body:
          "Temat: Wdrożenie w 3–10 dni, bez przestoju\n\nCześć,\n\nnie musisz wierzyć na słowo. Wejdź w demo panelu, dodaj produkt i zobacz, jak AI uzupełnia formularze, a potem publikuje na czterech kanałach.\n\nJeśli chcesz wdrożenie na własnych danych, odpowiadaj na tego maila. Zrobimy je w 3–10 dni roboczych, z migracją i szkoleniem.\n\nStart: /platforma/start\n\n— PartsFlow",
      },
    ],
  },
  {
    id: "banners",
    label: "Bannery",
    short: "Bannery",
    description: "Krótkie hasła na grafiki, stopki, nagłówki i reklamy displayowe.",
    items: [
      { id: "b-1", title: "Główne", body: "Jedna część. Cztery kanały. Zero przepisywania." },
      { id: "b-2", title: "Koszty", body: "3 043 zł/mies. za pięć narzędzi? Zrób to za 500." },
      { id: "b-3", title: "AI", body: "AI czyta OEM. Ty zatwierdzasz." },
      { id: "b-4", title: "Zdjęcia", body: "Zdjęcie z telefonu. Oferta gotowa do sprzedaży." },
      { id: "b-5", title: "Social", body: "Sprzedajesz część — post pisze się sam." },
      { id: "b-6", title: "Szablony", body: "Dwanaście sklepów. Jeden edytor. Trzy minuty." },
      { id: "b-7", title: "Płatności", body: "P24. PayU. PayPal. Wszystko w jednym zamówieniu." },
      { id: "b-8", title: "Kurierzy", body: "InPost, DPD, DHL. Etykieta po opłaceniu." },
      { id: "b-9", title: "Jeden pakiet", body: "Strona + aplikacja AI + synchronizacja + faktury i KSeF." },
      { id: "b-10", title: "SELF", body: "9 000 zł raz. Serwer po Twojej stronie — od 50 zł/mies." },
      { id: "b-11", title: "Rafał", body: "3 000 zł/mies. za chaos? Dziś 3 000 zł/rok." },
    ],
  },
];

export interface PosterMeta {
  id: string;
  title: string;
  ratio: string;
  width: number;
  height: number;
  file: string;
  description: string;
}

export const POSTERS: PosterMeta[] = [
  {
    id: "hero",
    title: "Dodaj raz. Sprzedaj wszędzie.",
    ratio: "1:1",
    width: 1080,
    height: 1080,
    file: "/marketing/poster-hero.png",
    description: "Główna grafika do feedu. Produkt → cztery kanały, cena 500 zł.",
  },
  {
    id: "porownanie",
    title: "3 043 zł vs 500 zł",
    ratio: "4:5",
    width: 1080,
    height: 1350,
    file: "/marketing/poster-koszty.png",
    description: "Rozbicie kosztu pięciu narzędzi. Idealne pod ads i sprzedaż consultative.",
  },
  {
    id: "story",
    title: "Zdjęcie → oferta w 90 s",
    ratio: "9:16",
    width: 1080,
    height: 1920,
    file: "/marketing/poster-story.png",
    description: "Story/Reels: telefon, produkt, publikacja i synchronizacja.",
  },
  {
    id: "ai",
    title: "AI czyta OEM. Ty zatwierdzasz.",
    ratio: "1:1",
    width: 1080,
    height: 1080,
    file: "/marketing/poster-ai.png",
    description: "Grafika zaufania: odczyt tabliczki, weryfikacja i pełny formularz.",
  },
  {
    id: "szablony",
    title: "12 szablonów. Edytor w 3 minuty.",
    ratio: "1:1",
    width: 1080,
    height: 1080,
    file: "/marketing/poster-szablony.png",
    description: "Trzy z dwunastu szablonów sklepu i zaproszenie do edytora.",
  },
  {
    id: "rafal",
    title: "Rafał: 3 000 zł/mies. → 3 000 zł/rok",
    ratio: "1:1",
    width: 1080,
    height: 1080,
    file: "/marketing/poster-rafal.png",
    description: "Case study: 33 000 zł zostaje w kieszeni. Grafika pod sprzedaż i retargeting.",
  },
  {
    id: "og",
    title: "PartsFlow — jeden system zamiast pięciu",
    ratio: "1.91:1",
    width: 1200,
    height: 628,
    file: "/marketing/og-platforma.png",
    description: "Open Graph strony /platforma. Podgląd w social i komunikatorach.",
  },
];

export const TONE_OF_VOICE = {
  yes: [
    "Mów konkretem: numer OEM, stan, czas, cena.",
    "Pokazuj flow, nie listę funkcji.",
    "Przyznawaj ograniczenia: adaptery demo, AI nie wymyśla OEM.",
    "Używaj krótkich zdań. Jedna myśl = jedno zdanie.",
    "Mów o jednym pakiecie: strona, aplikacja AI, synchronizacja, faktury i KSeF.",
  ],
  no: [
    "Nie pisz „rewolucyjny”, „game changer”, „magia AI”.",
    "Nie obiecuj wyników sprzedażowych bez danych.",
    "Nie ukrywaj ceny ani limitów.",
    "Nie porównuj się do konkurencji obraźliwie — tylko liczbowo.",
  ],
} as const;

export const BRAND_COLORS = [
  { name: "Ink", hex: "#070B1A", role: "tło, typografia" },
  { name: "Paper", hex: "#F3F5FB", role: "tło sekcji" },
  { name: "Accent", hex: "#6C4DFF", role: "CTA, akcent" },
  { name: "Signal", hex: "#C8FF3D", role: "status, AI" },
  { name: "Steel", hex: "#5A647C", role: "tekst pomocniczy" },
  { name: "Moss", hex: "#167A55", role: "sukces, synchronizacja" },
] as const;
