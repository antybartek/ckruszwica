# Baza firm — części samochodowe, demontaż pojazdów, szroty (PL)

Wygenerowano: 2026-12-11 · pipeline: `scripts/firmscraper/`

## Pliki

| Plik | Opis |
| --- | --- |
| `baza_firm_czesci_2026-12-11.xlsx` | główny plik: 7 arkuszy, filtry, sortowanie |
| `baza_firm_czesci_2026-12-11.csv` | ten sam zbiór (UTF-8 z BOM, separator `;`) |
| `raw.jsonl` | surowe wiersze ze wszystkich zapytań (przed deduplikacją) |
| `cache/` | cache HTTP (gzip) — pozwala odtworzyć wynik bez ponownego scrapowania |
| `marketplaces.jsonl` | wynik skanu stron firm pod kątem linków do Allegro/OLX/Otomoto |
| `run.log`, `run_topup.log`, `marketplaces.log` | logi przebiegów |

## Wynik

| Grupa | Liczba |
| --- | --- |
| A — stacje demontażu pojazdów | 916 |
| B — auto-szroty / hurtownie części używanych | 815 |
| C — warsztaty / drobni handlarze | 2 469 |
| **razem** | **4 200** |

Kontakty: 3 220 firm ma telefon i/lub e-mail (2 296 — oba), 3 018 unikalnych
numerów, 2 586 unikalnych adresów e-mail, 1 785 firm z własną stroną WWW.

Obecność na marketplace (arkusz „Sprzedają na marketplace"): 140 firm —
68 z linkiem do Allegro, 31 do OLX, 70 do Otomoto.

## Metodologia

1. **Zapytania** — 45 fraz pogrupowanych tematycznie (stacja demontażu, kasacja,
   złomowanie, skup samochodów, części używane, hurtownia, rozbiórka, warsztat,
   mechanika, blacharstwo, komis, marki: BMW/Audi/VW/Mercedes/Opel/Ford).
   Szerokie kategorie cięte dodatkowo na 16 województw, żeby ominąć limit
   wyników na zapytanie.
2. **Pobieranie** — `urllib` + cache na dysku, throttling ~1,2 s/żądanie,
   retry z backoffem. Łącznie ~400 stron, 0 błędów końcowych.
3. **Parsowanie** — każda karta firmy w wynikach pkt.pl zawiera nazwę, telefon,
   e-mail, WWW i adres; dane wyciągane regexami z bloku `div id="id-<id>"`.
4. **Deduplikacja** — spójność po: numerze telefonu (9 cyfr), adresie e-mail,
   domenie WWW oraz nazwie+miastie. Scala rekordy, które dzielą którykolwiek klucz.
5. **Klasyfikacja A/B/C** — najpierw frazy prawne (`stacja demontażu`,
   `demontaż pojazdów`, `kasacja pojazdów`, `złomowanie pojazdów`), potem
   `skup/części używane/rozbiórka`, na końcu warsztat/komis. Firmy, które
   trafiły do wyników „demontaż" tylko jako pomoc drogowa lub sklep, są
   degradowane do C.

## Dlaczego nie ma sprzedawców z Allegro/OLX/Otomoto jako osobnego źródła

Sprawdzone empirycznie 2026-12-11:

- **Allegro** — listingi zwracają `403` (ochrona antybotowa), robots.txt
  przekierowuje; brak publicznego API do wylistowania sprzedawców.
- **OLX** — listingi działają, ale w HTML jest **0 adresów e-mail i 0 numerów
  telefonu**; numer odsłania dopiero endpoint `/api/`, jawnie zabroniony
  w robots.txt. E-maila nie ma w ogóle — kontakt idzie przez wiadomość w portalu.
- **Otomoto** — to samo: 0 e-maili i 0 telefonów w HTML, kontakt za przyciskiem.

Wniosek: z tych trzech serwisów **nie da się zebrać adresów e-mail**, a numery
telefonów są zablokowane technicznie i regulaminowo. Dlatego zamiast scrapować
platformy (wbrew ich regulaminom), skanujemy **własne strony firm** i wyciągamy
linki do ich sklepów na Allegro/OLX/Otomoto — to legalne i daje realny wynik
(140 firm). Dla pozostałych sprzedawców jedyna droga to ich własna strona WWW
albo oficjalne API Allegro (wymaga klucza aplikacji; zwraca oferty i loginy
sprzedawców, ale nie dane kontaktowe).

## Ograniczenia — przeczytaj przed użyciem

- **To nie jest rejestr urzędowy.** Lista pochodzi z publicznej bazy firm
  pkt.pl, a nie z rejestru BDO/GIOŚ ani z wykazów marszałkowskich. Nie ma NIP-u,
  numeru rejestrowego BDO ani potwierdzenia, że podmiot nadal prowadzi
  działalność. Oficjalny rejestr BDO liczy ~1 000–1 100 stacji demontażu;
  tu jest 916 pozycji z katalogu — część się pokrywa, ale część stacji
  (zwłaszcza małych, bez wizytówki) nie występuje w pkt.pl.
- **980 rekordów nie ma żadnego kontaktu** — zostawione, bo mają nazwę i adres;
  do akcji nadaje się arkusz „Tylko z kontaktem".
- **Możliwe duplikaty** tej samej firmy pod dwiema nazwami (np. „Auto Mar" vs
  „Auto Mar Marta Racinowska") — dedupe łapie je tylko przy wspólnym telefonie
  lub domenie.
- **Allegro/OLX nie były scrapowane.** Oba serwisy zakazują scrapowania
  w regulaminie; do ich danych jest osobna ścieżka (Allegro REST API z kluczem
  aplikacji, OLX — brak publicznego API). Sprzedawcy z tych platform częściowo
  pokrywają się z firmami z tej listy (mają własne sklepy), ale tysiące
  „dużych kont aukcyjnych" to często osoby prywatne bez wizytówki — ich nie ma.
- **Dane mogą być nieaktualne.** Katalogi firm rzadko usuwają wpisy.
  Zalecana weryfikacja telefoniczna przed wysyłką.

## Aspekty prawne (RODO i regulaminy)

- Dane kontaktowe firm są przetwarzane na podstawie prawnie uzasadnionego
  interesu (art. 6 ust. 1 lit. f RODO). Przy jednoosobowych działalnościach
  imię i nazwisko + telefon/e-mail to dane osobowe — przy pierwszym kontakcie
  obowiązek informacyjny (art. 14 RODO).
- Masowa wysyłka e-mail wymaga zgody (art. 10 ustawy o świadczeniu usług drogą
  elektroniczną + art. 172 Prawa telekomunikacyjnego). Telefon w celach
  marketingowych — tylko za zgodą.
- Scrapowanie pkt.pl: dane publiczne, ale regulamin serwisu może ograniczać
  automatyczny dostęp. Ten przebieg był jednorazowy, z throttlingiem i cache.

## Uruchomienie ponownie

```bash
PY=/Users/bartek/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3

$PY -m scripts.firmscraper.build                 # pełny przebieg (~400 stron)
$PY -m scripts.firmscraper.build --plan topup --append   # dobicie grup A/B
$PY -m scripts.firmscraper.build --reuse-raw     # sam eksport z raw.jsonl
$PY -m scripts.firmscraper.build --limit-pages 10        # szybki test
$PY -m scripts.firmscraper.marketplaces                  # skan linków Allegro/OLX/Otomoto
```

Flagi: `--reuse-raw`, `--append`, `--plan full|topup`, `--limit-pages N`,
`--osm` (OpenStreetMap — moduł gotowy, ale publiczne instancje Overpass były
w tym środowisku niedostępne, więc dane OSM nie weszły do wyniku).

## Struktura kodu

```
scripts/firmscraper/
  http.py       # cache + retry + throttling + fallback TLS
  pkt.py        # adresy zapytań i parser kart firm
  overpass.py   # źródło OSM (opcjonalne)
  marketplaces.py  # wykrywanie obecności na Allegro/OLX/Otomoto
  classify.py   # reguły A/B/C
  build.py      # plan zapytań, dedupe, eksport CSV/XLSX
```
