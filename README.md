# Części Kruszwica — AI Automotive Commerce

Jeden system zamiast trzech programów: sklep, panel operacyjny, magazyn jednosztukowy i agenci AI w jednej aplikacji Next.js.

> **Status:** działające demo end-to-end + warstwa SaaS **PartsFlow** (landing, cennik, 12 szablonów, edytor wyglądu, aktualne sklepy, case study Rafała, materiały promocyjne). Dane trzymane są w `data/db.json` (tworzone przy pierwszym uruchomieniu). Płatności i część integracji są symulowane — kod pokazuje jednak właściwe granice i przepływy.

---

## 1. Szybki start

```bash
cd ckruszwica
npm install
npm run dev      # http://localhost:4310
```

- Sklep: `http://localhost:4310/`
- Panel: `http://localhost:4310/panel` (przekieruje na logowanie; przy pierwszym wejściu utworzysz hasło administratora)
- Kreator AI: `http://localhost:4310/panel/produkty/nowy`
- Agenci: `http://localhost:4310/panel/agenci`
- Platforma SaaS: `http://localhost:4310/platforma`
- Aktualne sklepy: `http://localhost:4310/platforma/sklepy`

Opcjonalnie — prawdziwy DeepSeek:

```bash
cp .env.example .env.local
# uzupełnij DEEPSEEK_API_KEY
```

Bez klucza aplikacja działa w **trybie demo** z lokalnym generatorem treści. Interfejs zawsze pokazuje, czy odpowiedź pochodzi z DeepSeek, czy z fallbacku — nie udajemy AI, którego nie ma.

```bash
npm run build && npm start   # produkcja
```

Reset danych demo: `POST /api/demo/reset` (po zalogowaniu do panelu) lub przycisk w `/panel/ustawienia`. Endpoint jest **tylko dla demo** — w realnym wdrożeniu usuń go albo ustaw `DISABLE_DEMO_RESET=true` i zabezpiecz rolą administratora.

Zrzuty ekranu działającej aplikacji: [`preview/`](preview/).

### Logowanie do panelu

- Panel chroni jedno konto administratora (`/panel/profil`). Przy pierwszym wejściu na `/panel` ekran `/panel/logowanie` prosi o **utworzenie hasła** (min. 8 znaków, litera i cyfra). Potem logujesz się tym hasłem, a zmienisz je w `/panel/profil`.
- Hasło nie jest zapisywane jawnie — w `data/db.json` trafia wyłącznie hash **scrypt** z losową solą (`auth.profile.passwordHash`). Nie da się go odczytać z bazy. Po zapomnieniu hasła wyczyść to pole i ustaw nowe na ekranie logowania.
- Sesja to podpisany HMAC-em token w ciasteczku `ck_panel_session` (`HttpOnly`, `SameSite=Lax`, 12 h). Kod działa w **proxy** (`proxy.ts`) i dodatkowo w layoutcie panelu oraz akcjach serwerowych.
- Zmiana hasła zwiększa `passwordVersion` i unieważnia wcześniejsze sesje, również dla API.
- Bez sesji `/panel/*` przekierowuje na logowanie, a endpointy panelu w `/api/*` zwracają `401`. Publiczne dla sklepu zostają: `GET /api/search`, `POST /api/orders`, `POST /api/payments/mock` i `/api/webhooks/*`.
- Sekret sesji pochodzi z `PANEL_SESSION_SECRET` (dowolny, długi ciąg); bez niego demo generuje `data/.session-secret` (uprawnienia 600). Reset danych demo zachowuje profil i hasło.
- To demo jednego konta i jednej roli. Produkcyjnie: Auth.js/OIDC, osobne konta, uprawnienia per rola, rate limiting i audyt zalogowanego aktora.

---

## 2. Najważniejsza decyzja architektoniczna

**AI rekomenduje. Backend egzekwuje.**

| Warstwa | Odpowiedzialność |
|---|---|
| **AI (DeepSeek + adaptery)** | rozpoznawanie tekstu/kontekstu, opisy, SEO, rekomendacje cen, treści marketingowe, podsumowania stanu |
| **Backend (deterministyczny)** | magazyn, rezerwacje, zamówienia, płatności, publikacja, synchronizacja kanałów, limity cen, audyt |
| **Człowiek** | zatwierdza publikację, potwierdza OEM i stan, akceptuje nietypowe decyzje |

AI **nie dotyka stanów magazynowych bezpośrednio**. Każda zmiana ceny, publikacja i rezerwacja przechodzi przez API z walidacją i historią w `audit`.

### Ważne ograniczenie: DeepSeek nie widzi obrazów

DeepSeek API obsługuje tekst i rozumowanie — **nie jest modelem vision**. Dlatego warstwa zdjęć jest wymiennym adapterem:

- teraz: adapter demo (na podstawie OEM, pojazdu, kategorii i uwag pracownika),
- docelowo: osobny model OCR/vision (np. GPT-4o / Gemini) → wynik trafia jako „odczyt” do DeepSeek, który weryfikuje i redaguje,
- weryfikacja OEM **nigdy** nie opiera się na samym formacie numeru — tylko na trafieniu w katalog/historię (`lib/ai/product.ts`).

To jest świadoma decyzja, nie luka: pozwala wymienić dostawcę vision bez przepisywania logiki produktu.

---

## 3. Uproszczenia względem pierwotnej koncepcji

Projekt z założenia unika przedwczesnej mikrousługowej infrastruktury. Co uproszczono i dlaczego:

| W koncepcji | W MVP | Dlaczego |
|---|---|---|
| Next.js + osobny NestJS | **jeden Next.js** (App Router, route handlers, server components) | modularność przez foldery `lib/`, `app/api`, warstwy domenowe; mniej ruchu sieciowego, jeden deploy |
| PostgreSQL | **plik JSON + warstwa repozytorium** (`lib/db.ts`) | demo bez setupu; interfejs funkcji jest gotowy do podmiany na Prisma/Postgres, transakcje i tak wymagają bazy w produkcji |
| Redis + BullMQ | **synchroniczne API + `mutate()` z kolejką zapisów** | 250 produktów/dzień nie wymaga kolejek w demo; produkcyjnie: outbox + kolejka + idempotencja |
| TecDoc | **własna historia + katalog OEM** | licencja TecDoc to osobna umowa; interfejs weryfikacji jest abstrakcją |
| Prawdziwe płatności | **symulowany webhook** `/api/payments/mock` | pokazuje zasadę: status potwierdza serwer, nie powrót klienta; podpięcie P24/PayPal to wymiana adaptera |
| Prawdziwe API Allegro/kurierów | **adaptery i log zdarzeń** | brak produkcyjnych credentiali; kontrakty i stany odwzorowane |
| Osobny storefront (Shoper) | **własny storefront** w tej samej aplikacji | jedno źródło prawdy dla produktów i stanów |

Kolejny krok produkcyjny: Postgres + Prisma (transakcje, unique constraints na rezerwacje), outbox pattern, worker BullMQ, S3 na zdjęcia oraz role i osobne konta (proste logowanie administratora z sesją już jest).

---

## 4. Model magazynowy — klucz do używek

Każda **fizyczna sztuka** to osobny `InventoryUnit`:

```ts
{ id, code, location, status: "available" | "reserved" | "sold" | "quarantine",
  conditionGrade, cost, donorVin, reservedFor, reservedUntil, soldAt }
```

Produkt (`SKU`) może mieć wiele egzemplarzy (np. 4 wtryskiwacze z jednego auta), ale sprzedajesz **konkretny egzemplarz** — z własnym stanem, zdjęciami i historią. Stany:

- `available` — można kupić,
- `reserved` — blokada na 30 min przy składaniu zamówienia (wygasa automatycznie),
- `sold` — po potwierdzeniu płatności,
- `quarantine` — uszkodzone/do weryfikacji.

Zdjęcia i opis są przypisane do produktu (egzemplarze tego samego OEM mogą się różnić — w produkcji należy rozdzielić `Product` jako model katalogowy i `Listing` jako konkretną sztukę; obecny model jest kompromisem demonstracyjnym i zostało to zaznaczone w UI).

Przepływ zakupu:

```
checkout → POST /api/orders → rezerwacja units (available→reserved, 30 min)
        → operator płatności → webhook → POST /api/payments/mock
        → units (reserved→sold) → sync event: sklep 0, Allegro zakończ ofertę
```

Podwójna sprzedaż jest blokowana na poziomie rezerwacji w `createOrder` (walidacja liczby dostępnych jednostek w jednej operacji zapisu). W produkcji: `SELECT ... FOR UPDATE` / unique index + idempotency key.

---

## 5. Moduły i agenci

| Agent | Rola | Autonomia | Guardrails |
|---|---|---|---|
| **Product AI** | identyfikacja, OEM, opis, atrybuty | assisted | OEM tylko z katalogu; pewność <80% → człowiek |
| **Pricing AI** | analiza rynku, rekomendacja ceny | assisted | min. marża, maks. obniżka, 1 zmiana/24 h |
| **Inventory Sync** | jedno źródło prawdy dla stanów | auto | rezerwacja transakcyjna; webhook + kolejka + reconcile |
| **Commerce AI** | publikacja sklep/Allegro | assisted | tylko po statusie „active”; walidacja atrybutów |
| **Fulfillment AI** | płatności, etykiety, powiadomienia | assisted | płatność tylko webhookiem; etykieta po opłaceniu |
| **Marketing AI** | treści, grafiki, harmonogram | manual | limit 3 posty/dzień; akceptacja grafiki |

Uruchamianie agentów: `/panel/agenci` → `POST /api/agents/run`. Konsola pokazuje kroki, a wynik trafia do `agentRuns` i audytu. To demonstracja orkiestracji; prawdziwe tool-callingi (Allegro, P24, kurierzy) są adapterami do podpięcia.

---

## 5a. Zarządzanie API i połączeniami w panelu

Wejście: **Panel → Integracje** (`/panel/ustawienia`) → **Połączenia i API**.

Możesz:

- dodać połączenie z katalogu szablonów (DeepSeek, Allegro, Przelewy24, PayPal, InPost, DPD, DHL, GLS, Meta, TikTok, Google Merchant, KSeF, Resend, webhook),
- dodać **własne API** (nazwa, kategoria, base URL, dokumentacja, auth, scopes, interwał synchronizacji, test endpoint),
- edytować, aktywować/dezaktywować i usuwać połączenia,
- dodawać dowolne pola uwierzytelniania (label, klucz techniczny, sekret/wartość jawna, wymagalność),
- ustawić webhook URL i zobaczyć go w sekcji „Webhooki”,
- uruchomić **Test** i zobaczyć wynik, latency, kod HTTP oraz tryb (`live` / `demo`).

### Sekrety

- Wartości oznaczone jako **sekret** są szyfrowane **AES-256-GCM** przed zapisem w `data/db.json`.
- Klucz szyfrowania pochodzi z `INTEGRATION_ENCRYPTION_KEY`; bez niego demo tworzy lokalny `data/.vault-key` (uprawnienia 600).
- API **nigdy nie zwraca** wartości sekretów — tylko informację `hasValue`.
- W produkcji użyj KMS/secret managera zamiast lokalnego pliku.

### Testy połączeń

- **DeepSeek** — realne `GET /models` z klucza z panelu lub env. Sukces ustawia status „połączone”.
- **Własne API z test endpointem** — realne żądanie HTTP(S) z nagłówkami auth; wynik, kod i latency trafiają do karty.
- **Pozostali dostawcy bez adaptera testowego** — test jest jawnie oznaczony jako `demo`; status pozostaje „skonfigurowane”, nie „połączone”.
- Test endpointy na adresy prywatne są domyślnie blokowane (SSRF); obejście tylko przez `ALLOW_PRIVATE_TEST_URLS=true`.
- Odbiornik webhooków działa pod `/api/webhooks/[provider]` — przyjmuje POST, zapisuje zdarzenie w logu i audycie. To demo bez weryfikacji podpisu.
- OAuth 2.0: panel zapisuje client ID/secret i scopes, ale pełny flow (redirect, wymiana tokenu, refresh) wymaga adaptera callbacku. Do tego czasu test live nie wykona wymiany tokenu.

### DeepSeek z panelu

Klucz dodany w panelu jest od razu używany przez agentów, jeśli nie ustawiono `DEEPSEEK_API_KEY` (env ma priorytet). Model i base URL również można nadpisać w połączeniu. Panel pokazuje źródło klucza (`ENV` / `panel`) i nie ujawnia wartości.

### Reset demo

Reset danych biznesowych **zachowuje konfiguracje integracji, sekrety oraz profil i hasło administratora** — to konfiguracja systemu, nie dane demo. Usuwa produkty, zamówienia, posty, ceny i agentów do stanu startowego.

> Dostęp do panelu wymaga hasła administratora (sesja w ciasteczku), ale to nadal jedno konto bez ról. W produkcji: RBAC, audyt aktora z sesji, rotacja sekretów i KMS.

---

## 5b. Logo i szablony social

### Logo „Cięcie”

Nowy znak marki to tabliczka znamionowa części z jednym fazowanym narożnikiem i monogramem **K** wyciętym z płytki. To świadoma decyzja: przy 32 px dwuliterowy monogram „CK” się zlewa, a „C” jest czytelne w wordmarku `CZĘŚCI`. Znak jest dwukolorowy (ink + paper), więc działa też jednokolorowo — pomarańcz żyje w UI, nie w sygnecie.

- Komponent: [`components/brand/logo.tsx`](components/brand/logo.tsx) — `<Logo />` (API bez zmian) + `<BrandMark />`.
- Assety: `public/brand/logo-primary.svg`, `logo-light.svg`, `logo-mark.svg`, `logo-mark-light.svg`, `logo-monochrome.svg`, `og-logo.svg`.
- Favicon: `app/icon.svg`.
- Zasady, clearspace i warianty: `public/brand/README.md`.
- Wordmark i deskryptor są zamienione na ścieżki — logo nie zależy od załadowania fontów.

### Szablony social

Nowa strona: **Panel → Marketing → Szablony social** (`/panel/marketing/szablony`).

- **9 scenariuszy**: nowa dostawa, spadek ceny, ostatnia sztuka, kompatybilność/OEM, story z ankietą, zaufanie/serwis, TikTok hook, Pinterest pin, Google/Meta ad.
- **4 formaty**: 1:1, 4:5, 9:16, 1.91:1. Podglądy są budowane na realnych produktach z magazynu.
- **Kopiuj caption** działa (clipboard + fallback + toast).
- **Pobierz SVG** generuje prawdziwy plik 1080×1080 / 1080×1920 / 1200×628 z osadzoną wizualizacją produktu (data URI). Tekst w SVG korzysta z fontów systemowych — UI to komunikuje.
- Każdy caption respektuje dane: OEM zweryfikowany tylko przy potwierdzeniu, gwarancja tylko gdy produkt ją ma, brak wymyślania kompatybilności.
- Auto-publikacja do Meta/TikTok/Google nie jest podłączona — szablony służą do przygotowania treści i pliku, publikacja pozostaje po stronie człowieka/API.
- Pliki: `lib/social-templates.ts`, `components/marketing/social-templates.tsx`, strona panelu.

---

## 5c. Wysyłka — Polkurier, InPost, DPD

Moduł: **Panel → Wysyłki** (`/panel/wysylki`) oraz panel **„Wysyłka”** na karcie zamówienia.

### Co robi

- wybór przewoźnika i usługi (Polkurier: InPost Paczkomat / DPD / DHL; InPost: Paczkomat / Kurier; DPD: Classic / Next Day / Pickup),
- wymiary i waga paczki, kod Paczkomatu,
- utworzenie przesyłki, pobranie etykiety, tracking i historia zdarzeń,
- aktualizacja trackingu w zamówieniu i statusu realizacji,
- hub `/panel/wysylki` z gotowością API, brakami konfiguracji, etykietami i listą „do nadania”.

### Tryby

- **live** — komplet danych API w Integracjach lub env; adapter wywołuje API przewoźnika.
- **demo** — brak wymaganych danych; generowana jest czytelna etykieta SVG z nadrukiem `ETYKIETA TESTOWA — NIE DO WYSYŁKI` i tracking `DEMO-*`. To celowo nie udaje realnej wysyłki.
- `SHIPPING_FORCE_DEMO=true` wymusza demo także przy kompletnych danych.

### Adaptery i wymagane dane

| Przewoźnik | API | Wymagane dane | Etykieta / tracking |
|---|---|---|---|
| **Polkurier** | JSON `create_order`, `get_label`, `get_status`; sandbox `api-sandbox.polkurier.pl` | `login`, `token` | PDF z `get_label`; status z `get_status` |
| **InPost ShipX** | v1: create shipment → offer → buy → label; sandbox `sandbox-api-shipx-pl.easypack24.net` | `organizationId`, `token` | PDF z API; tracking z `/v1/tracking` |
| **DPD** | `generateShipment` + Basic auth + `x-dpd-fid`; sandbox `dpdservicesdemo.dpd.com.pl` | `login`, `password`, `masterFid` | PDF z `documentData`; tracking uzupełniany ręcznie (brak adaptera statusów DPD) |

Wszystkie dane ustawisz w **Integracje → Połączenia i API**; są szyfrowane tak jak pozostałe sekrety. Można też użyć env: `POLKURIER_LOGIN`, `POLKURIER_TOKEN`, `INPOST_ORGANIZATION_ID`, `INPOST_TOKEN`, `DPD_LOGIN`, `DPD_PASSWORD`, `DPD_MASTER_FID`.

### API wewnętrzne

- `GET /api/shipments?orderId=…` — lista przesyłek (bez etykiety w JSON),
- `POST /api/shipments` — utworzenie przesyłki,
- `POST /api/shipments/[id]/refresh` — odświeżenie trackingu,
- `GET /api/shipments/[id]/label` — etykieta PDF (live) lub SVG (demo).

### Ważne

- Live API nie było wywoływane w tym środowisku, bo nie ma produkcyjnych/sandboxowych danych dostępowych. Kod adapterów jest oparty na dokumentacji i wymaga testu w sandboxie przed produkcją.
- DPD: generowanie etykiety jest zaimplementowane; statusy/tracking DPD wymagają jeszcze adaptera statusów (na ten moment tracking uzupełniasz ręcznie).
- Etykieta demo jest prawdziwym plikiem SVG, ale **nie jest dokumentem przewozowym**.
- Endpointy wysyłki są chronione sesją panelu, ale nie ma w nich RBAC ani idempotency key — to demo. W produkcji: role, idempotency key, podpisane webhooki i kolejka retry.

Dokumentacja dostawców: [Polkurier API](https://www.polkurier.pl/integracje), [InPost ShipX](https://docs.inpost.pl), [DPD Polska](https://dpd.com.pl).

---

## 5d. Sprzedaż i analityka

Nowy panel: **Panel → Sprzedaż** (`/panel/sprzedaz`). Zakresy: **7 / 30 / 90 dni** (parametr `?period=`).

Co pokazuje:

- **KPI**: przychód, marża brutto, liczba opłaconych zamówień, AOV — z porównaniem do poprzedniego okresu i mini-wykresem,
- **przychód dziennie/tygodniowo** (90 dni agregowane tygodniowo), najlepszy dzień, średnia dzienna,
- **kanały** sklep/Allegro z udziałem w przychodzie i metodami płatności,
- **top produkty** według przychodu, egzemplarzy i marży,
- **kategorie** — przychód, sztuki i marża,
- **statusy zamówień**, skuteczność płatności, anulowania i zwroty,
- **klienci** — nowi, powracający, najlepsi,
- **ostatnie sprzedaże** z linkami do zamówień.

Definicje:

- przychód = opłacone zamówienia bez anulowanych i zwrotów; zawiera dostawę,
- marża = przychód części − koszt egzemplarzy z magazynu; gdy historyczne zamówienie nie ma powiązania z egzemplarzem, używany jest koszt średni produktu, a przy jego braku 55% ceny,
- „skuteczność” = opłacone / wszystkie zamówienia w okresie, a nie konwersja sesji — tracker ruchu nie jest częścią demo,
- dane pochodzą z `data/db.json`; panel jest read-only i nie zmienia zamówień.

Pliki: `lib/sales-analytics.ts` (czysta analityka), `app/panel/sprzedaz/page.tsx`, `components/dashboard/sales/sales-chart.tsx`.

---

## 5e. PartsFlow — warstwa SaaS

Obok sklepu demo powstała warstwa produktowa **PartsFlow**: ten sam system opowiedziany jako platforma dla innych sprzedawców części. Sklep Części Kruszwica jest pierwszym tenantem/pilotem, a nie osobnym produktem.

### Strony

| Ścieżka | Co robi |
|---|---|
| `/platforma` | Landing: hero, problem, **jeden pakiet = 4 systemy**, interaktywny flow 8 kroków, kanały, migracja/nowi sprzedawcy, 12 szablonów, aktualne sklepy, cennik, kalkulator kosztu, case study Rafała, pilot, FAQ. |
| `/platforma/szablony` | Galeria 12 szablonów z filtrami i podglądem na żywo. |
| `/platforma/sklepy` | **Aktualne sklepy**: 12 demo-sklepów w różnych układach (edytorski, katalogowy, marketplace, boutique), nie tylko w innych kolorach. |
| `/platforma/edytor` | Działający edytor: szablon, układ, paleta, typografia (Bricolage / Instrument Sans / IBM Plex Mono), promień, gęstość, hero, karty, sekcje, treść, desktop/mobile, zapis w `localStorage`, kopiowanie JSON. |
| `/platforma/materialy` | Media kit: 7 grafik PNG (w tym case study Rafała), biblioteka tekstów (Meta, Google, TikTok, LinkedIn, e-mail, bannery, case study), brand kit, pobieranie `.md`. |
| `/platforma/start` | Demo zamówienia wdrożenia: wybór planu, dane sklepu, P24/PayU/PayPal. Nic nie jest pobierane. |
| `/print/grafika/[slug]` | Źródła grafików do renderowania przez Playwright (noindex). |

### Cennik i model kosztu

- **500 zł/mies.** netto — bez zobowiązania,
- **3 000 zł/rok** netto — 250 zł/mies., czyli połowa ceny planu miesięcznego,
- **9 000 zł jednorazowo** netto — **SELF**: licencja na stałe, ale serwer i hosting po Twojej stronie (zwykle 50–150 zł/mies.). Dostarczamy obraz Dockera i instrukcję.

Wszystkie opcje to ten sam pakiet; różni się tylko model płatności. Limity są jawne: 1 sklep, 5 kanałów, 10 000 produktów, 5 użytkowników, 1 000 analiz AI/mies., 0% prowizji. SELF nie zawiera hostingu — to świadoma różnica, pokazana w cenniku i checkoucie.

Kalkulator kosztu (`/platforma#koszt`) porównuje 8 pozycji: BaseLinker 399, Shoper 299, AI opisy 299, Foto AI 149, social 199, feed/analityka 199, faktury/KSeF 99 i wdrożenie/opieka 1 400 zł. Suma **3 043 zł/mies.**; same abonamenty **1 643 zł/mies.**. Ceny orientacyjne netto, źródła i zastrzeżenia są widoczne w UI.

### Flow (8 kroków)

1. dodanie produktu (zdjęcia + trzy fakty),
2. OCR/vision: tabliczka i numer OEM,
3. OEM uzupełnia formularze i kompatybilność,
4. opis i SEO w wersjach kanałowych,
5. studio zdjęć: tło, cień, jakość, formaty,
6. publikacja: Allegro, Otomoto, OLX, sklep,
7. post social: grafika + caption,
8. sprzedaż i synchronizacja: płatność, stan, etykieta, faktura.

Flow jest interaktywny (`components/platform/flow-demo.tsx`): kroki można klikać albo odtworzyć całość. Podglądy pokazują prawdziwe dane demo i jawnie oznaczają, gdzie AI wymaga decyzji człowieka.

### Szablony i edytor

Dwanaście kierunków: **Warsztat 09, Półka, Nocna zmiana, Bazar, Serwis, Katalog OEM, Torque, Osiedle, Magazyn Live, Neon, Aukcja, Studio**. Każdy ma nie tylko inne kolory, ale też inny **layout**: `classic`, `editorial`, `catalog`, `marketplace`, `boutique`. Ten sam komponent `StorePreview` napędza galerię, edytor, stronę „Aktualne sklepy” i podgląd w landingu — szablon nie jest obrazkiem, tylko działającym sklepem.

Nowa marka PartsFlow ma odrębny system wizualny od Części Kruszwica: granatowo-fioletowa paleta, akcent `#6C4DFF`, sygnał `#C8FF3D`, typografia **Bricolage Grotesque + Instrument Sans + IBM Plex Mono** oraz nowy znak (trzy chevrony). Stary sklep i panel pozostają w stylu Kruszwicy.

Edytor zapisuje konfigurację w `localStorage` (klucz `partsflow-theme-demo-v1`) i pozwala skopiować JSON. To demo warstwy edycyjnej; w produkcji zmiany trafiają do wersjonowanego storefrontu.

### Materiały promocyjne

- Grafiki: `public/marketing/poster-hero.png`, `poster-koszty.png`, `poster-story.png`, `poster-ai.png`, `poster-szablony.png`, `poster-rafal.png`, `og-platforma.png`.
- Teksty: `public/marketing/promo-teksty.md` + interaktywna biblioteka z licznikami znaków.
- Regeneracja: uruchom serwer (np. `npm run dev`), potem:
  ```bash
  npx playwright install chromium   # jednorazowo
  npm run marketing                 # grafiki do public/marketing
  npm run previews                  # zrzuty do preview/platforma-*.png
  ```
  Bazowy URL można nadpisać: `MARKETING_BASE_URL=http://localhost:4310 npm run marketing` oraz `PREVIEW_BASE_URL=http://localhost:4310 npm run previews`.

### Integracje dodane dla SaaS

W `lib/integration-presets.ts` doszły presety **PayU**, **Otomoto API** i **OLX API** obok istniejących P24, PayPal, InPost, DPD, DHL. To kontrakty konfiguracji i testów — nie udajemy, że produkcja jest podłączona.

Zrzuty ekranu warstwy SaaS: `preview/platforma-hero.png`, `platforma-flow.png`, `platforma-pakiet.png`, `platforma-dla-kogo.png`, `platforma-moduly.png`, `platforma-cennik.png`, `platforma-koszt.png`, `platforma-rafal.png`, `platforma-szablony.png`, `platforma-sklepy.png`, `platforma-sklepy-sekcja.png`, `platforma-edytor.png`, `platforma-materialy.png`, `platforma-start.png`, `platforma-mobile.png`.

### Granica demo

Panel operacyjny nadal publikuje realnie **sklep + Allegro** i pokazuje social. Otomoto i OLX są w warstwie SaaS pokazane jako docelowe kanały (presety integracji + flow), ale backend demo nie tworzy tam ofert. Nie ma też multi-tenancy ani rozliczania subskrypcji — to warstwa marketingowo-produktowa i demo przepływu, nie gotowy operator SaaS. Sam panel ma proste logowanie jednego administratora, ale nie ma ról ani kont dla wielu osób.

Sekcja „Aktualne sklepy” i historia Rafała są **demo**. Sklepy są fikcyjne, a case study to przykład wdrożenia z zmienionym imieniem — nie prawdziwy klient produkcyjny.

---

## 6. Struktura kodu

```
app/
  (storefront)/          sklep: strona główna, katalog, produkt, koszyk, checkout
  panel/                 panel operacyjny: przegląd, produkty, magazyn, zamówienia,
                         ceny, marketing, agenci, integracje
  platforma/             SaaS: landing, szablony, edytor, materiały, start
  print/grafika/         źródła grafików promocyjnych (PNG renderowane Playwrightem)
  api/                   products, orders, payments, ai, posts, agents, search, demo
components/
  ui/                    design system (button, form, overlay, tabs, misc)
  brand/                 logo
  platform/              chrome, hero console, flow demo, store preview, edytor,
                         galeria szablonów, kalkulator kosztu, biblioteka tekstów,
                         checkout SaaS, postery
  storefront/            header, footer, karty, koszyk, checkout
  dashboard/             chrome, KPI, wykresy, statusy, moduły operacyjne
lib/
  types.ts               modele domenowe
  platform/              config (cennik, kanały, płatności), szablony, koszt, teksty
  seed.ts                dane demo (27 produktów, 14 zamówień, agenci, audyt)
  db.ts                  repozytorium + mutacje (rezerwacje, płatności, publikacja)
  catalog.ts             kategorie, marki, modele, dostawy, płatności
  cart.ts                koszyk (zustand + localStorage)
  search.ts              wyszukiwanie i filtry
  ai/                    deepseek, product, pricing, marketing, agents
lib/shipping/            adaptery Polkurier / InPost / DPD, etykiety, tracking
lib/sales-analytics.ts   metryki sprzedaży i marży (czysta funkcja)
public/products/         wektorowe wizualizacje części (bez zdjęć stockowych)
public/brand/            logo, warianty, brand sheet
public/marketing/        grafiki PNG + promo-teksty.md
components/marketing/    szablony social media
scripts/render-marketing.mjs  render grafik z /print/grafika/[slug]
data/db.json             lokalna baza demo (generowana)
```

---

## 7. Co jest realne, a co symulowane

**Działa realnie:**
- warstwa SaaS PartsFlow: landing, interaktywny flow, 12 szablonów w 5 układach, edytor wyglądu, aktualne sklepy, kalkulator kosztu, case study Rafała, media kit i demo zamówienia wdrożenia,
- wygenerowane grafiki promocyjne PNG i teksty do publikacji,
- nowa identyfikacja wizualna Części Kruszwica (logo, favicon, warianty) i szablony social z eksportem SVG,
- odrębna identyfikacja PartsFlow: znak, paleta granat/fiolet/lime, Bricolage + Instrument Sans + IBM Plex Mono,
- wysyłka Polkurier / InPost / DPD: przesyłki, etykiety, tracking, tryb demo i live,
- panel sprzedaży: przychód, marża, kanały, bestsellery, kategorie, klienci i statusy w okresach 7/30/90 dni,
- dodawanie, edycja, testowanie i usuwanie integracji/API wraz z szyfrowaniem sekretów,
- klucz DeepSeek dodany w panelu jest używany przez agentów (env ma priorytet),
- dodawanie produktu przez kreator (zapis do bazy, SKU, publikacja, kanały),
- analiza AI produktu (DeepSeek lub fallback) + weryfikacja OEM,
- rezerwacja egzemplarza, zamówienie, potwierdzenie płatności (webhook demo), zmiana stanu, sync eventy,
- faktura demo i numer KSeF wystawiane po potwierdzeniu płatności (przepływ prawdziwy, identyfikatory symulowane),
- koszyk, checkout, strona potwierdzenia, numer zamówienia,
- ceny: rekomendacje i zastosowanie ceny z audytem,
- marketing: generowanie i zapis/planowanie postów,
- agenci: uruchamianie, zapis przebiegu, włączanie/wyłączanie i autonomia,
- reset danych demo, eksport CSV produktów.

**Symulowane / do podpięcia:**
- płatności (P24/PayU/PayPal), Allegro API, kurierzy (InPost/DPD/DHL), social media, produkcyjny KSeF,
- wysyłka zdjęć do storage (obecnie lokalne wizualizacje katalogowe),
- powiadomienia e-mail/SMS,
- role i wielu użytkowników (panel ma już jedno konto administratora z hasłem i sesją).

Każde takie miejsce jest oznaczone w UI lub w kodzie jako demo/adapter.

---

## 8. Bezpieczeństwo i granice (produkcja)

- Role i osobne konta (właściciel / magazyn / obsługa); jest już logowanie jednego administratora z sesją.
- Webhooki: weryfikacja podpisu, kwoty, idempotency key; brak zaufania do redirectu klienta.
- Rezerwacje: transakcje DB, `FOR UPDATE`, wygasanie przez worker.
- Kolejka outbox dla synchronizacji kanałów + retry z backoffem + reconcile co N minut.
- Sekrety wyłącznie w env; audyt każdej zmiany ceny/stanu/publikacji.
- Walidacja wejścia (Zod) i rate limiting na API.
- RODO: polityka prywatności, minimalizacja danych, retencja.

---

## 9. Dalsze kroki

1. Multi-tenancy: izolacja danych i subdomeny dla PartsFlow.
2. Auth.js/OIDC, role i osobne konta (obecnie jedno konto administratora) oraz audit aktora z sesji.
3. Podłączenie Otomoto i OLX adapterów po stronie backendu (nie tylko presetów i flow).
4. Postgres + Prisma, migracje, transakcyjne rezerwacje.
5. Prawdziwy adapter vision (OCR tabliczek) + katalog OEM/TecDoc.
6. P24/PayU + Allegro w sandboxie, webhooki, outbox.
7. Zdjęcia: S3 + optymalizacja + kolejka generowania grafik social.
8. Testy: jednostkowe reguł cenowych i rezerwacji, e2e Playwright dla checkoutu i publikacji.

---

## 10. Znane ograniczenia demo (świadome)

- `SITE_URL` i `metadataBase` wskazują `localhost:4310` — przed wdrożeniem podmień na domenę.
- Link do potwierdzenia zamówienia (`/zamowienie/o_N`) jest zgadywalny; w produkcji użyj niezgadywalnego tokenu.
- Formularz kontaktowy działa przez `mailto:`; brak backendu e-mail.
- Panel ma jedno konto administratora z hasłem i sesją, ale nie ma ról ani wielu użytkowników — to demonstracja przepływów, nie gotowy system produkcyjny.
- Panel publikuje sklep + Allegro; Otomoto/OLX są pokazane w SaaS i presetach integracji, ale nie w backendzie demo.
- Cennik SaaS (500/3 000/9 000) i checkout są demonstracją; nie ma multi-tenancy ani prawdziwego rozliczania subskrypcji.
- Kwoty w kalkulatorze kosztu są orientacyjne (netto, 12.2026) i nie stanowią oferty dostawców.
- DeepSeek nie analizuje obrazów; adapter vision jest mockiem wymiennym (szczegóły wyżej).
- Etykiety kurierskie, publikacja social, płatności i Allegro są adapterami demo; UI oznacza to wprost.
