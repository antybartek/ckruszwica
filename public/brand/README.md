# Części Kruszwica — znak i zasady użycia

Krótka specyfikacja identyfikacji: co znaczy znak, jak go używać, gdzie leżą pliki.
Znak jest wdrożony w aplikacji przez `components/brand/logo.tsx` (`<Logo />`, `<BrandMark />`),
więc zmiana w jednym miejscu działa w nagłówku sklepu, stopce, panelu i faviconie.

---

## 1. Koncepcja

**„Cięcie”** — znak to tabliczka znamionowa części: pełna płytka z jednym fazowanym
narożnikiem i monogramem **K** (Sora ExtraBold), wyciętym z płytki jak odcisk stempla.

- **Płytka** = tabliczka z numerem części, etykieta magazynowa, blaszka znamionowa.
  Kwadrat 40 × 40 z promieniem 10 i ścięciem 45° (10 j.) w prawym górnym narożniku.
- **Faza** = ślad po obróbce. To jedyny „gest” znaku: zamiast generycznego koła zębatego
  mamy precyzyjne cięcie. Nawiązuje też do poprzedniego znaku (ukośny pas), ale zamiast
  naklejki jest teraz detal konstrukcyjny.
- **K** = monogram marki, litery z kroju, którym składany jest wordmark (Sora ExtraBold).
  Dzięki temu znak i nazwa są jednym systemem typograficznym, a nie dwiema osobnymi rzeczami.
- **Kontra** = K jest wycięte, nie dolepione. Na ciemnym tle płytka robi się papierowa,
  na jasnym — atramentowa; kontra zawsze przechodzi na kolor podłoża.

**Dlaczego monogram K, a nie „CK”?** Przy 28–32 px dwie litery w jednym kwadracie
zlewają się w plamę. „C” jest czytelne w wordmarku (`CZĘŚCI`), a znak ma jedną, mocną
formę, która przetrwa favicon i nadruk na etykiecie. To świadoma decyzja o kolejności
czytania: najpierw sygnet, potem nazwa.

**Dlaczego nie koło zębate / klucz / opona / auto?** To najbardziej zużyte klisze branży.
Znak ma wyglądać jak znak firmowy warsztatu z klasą, nie jak ikona z piktogramów.

### Siatka i proporcje

| element | wartość |
| --- | --- |
| pole znaku | 40 × 40 j. |
| promień płytki | 10 j. |
| ścięcie narożnika | 10 j. (45°) |
| wysokość kapitałów K | 25 j. (62,5% pola) |
| szerokość K | 24,3 j. |
| światło między znakiem a wordmarkiem | 11 j. |
| kapitały `KRUSZWICA` | 12,6 j. |
| kapitały `CZĘŚCI` | 6 j. |
| tracking `KRUSZWICA` | −0,04 em (Sora SemiBold) |
| tracking `CZĘŚCI` | 0,32 em (JetBrains Mono SemiBold) |

Wordmark i deskryptor są **zamienione na ścieżki** — logo nie zależy od załadowania
fontów, wygląda identycznie w aplikacji, na fakturze i w podglądzie social.

---

## 2. Warianty i pliki

| plik | użycie |
| --- | --- |
| `public/brand/logo-primary.svg` | pełne logo na papierze (`ink` na `paper`) — nagłówek sklepu, dokumenty, faktury kolorowe |
| `public/brand/logo-light.svg` | pełne logo na ciemnym tle (`paper` na `ink`) — sidebar panelu, stopka, okładki |
| `public/brand/logo-mark.svg` | sam znak, wersja ciemna (płytka `ink`, K `paper`) — etykiety, pieczątki, awatary |
| `public/brand/logo-mark-light.svg` | sam znak, wersja jasna (płytka `paper`, K `ink`) — na zdjęciach i ciemnych tłach |
| `public/brand/logo-monochrome.svg` | jeden kolor; K wycięte z płytki — faktury, etykiety, sitodruk, stempel |
| `public/brand/og-logo.svg` | karta 1200 × 630 do podglądów social |
| `app/icon.svg` | favicon (64 × 64, czytelny od 16 px) |
| `components/brand/logo.tsx` | komponent `<Logo />` + `<BrandMark />` |

Warianty pełne (poziomy lockup) mają proporcję **156 : 40**. Wersja `compact`
w aplikacji pokazuje sam znak w polu 40 × 40.

---

## 3. Clearspace

Minimalne pole ochronne wokół znaku i lockupu: **10 j. = 25% wysokości znaku**
(przy znaku 40 px — 10 px z każdej strony). W tym polu nie może pojawić się tekst,
kreska, krawędź zdjęcia ani inny element interfejsu.

W nagłówku sklepu odstęp od krawędzi wynika z siatki layoutu (`container-x`),
ale nie może być mniejszy niż 10 px przy znaku 40 px.

---

## 4. Minimalne rozmiary

| wersja | ekran | druk |
| --- | --- | --- |
| sam znak | 20 px | 6 mm |
| pełny lockup | 28 px wysokości (≈ 110 px szerokości) | 10 mm wysokości |
| favicon | 16 px | — |

Poniżej 20 px znak traci fazę — w takim miejscu używaj tylko znaku, bez wordmarku.
Nie zmniejszaj `CZĘŚCI` poniżej 28 px wysokości lockupu; deskryptor jest wtedy
nieczytelny i lepiej użyć wersji `compact`.

---

## 5. Kolory

| rola | kolor | hex |
| --- | --- | --- |
| atrament / płytka na jasnym | Ink | `#0B0E12` |
| papier / płytka na ciemnym | Paper | `#F5F2EA` |
| akcent marki (UI, CTA, podkreślenia) | Accent | `#FF4D14` |
| deskryptor `CZĘŚCI` na papierze | Steel | `#5D6672` |
| deskryptor `CZĘŚCI` na ink | Steel Light | `#8B939D` |

Znak jest **dwukolorowy maksymalnie** (płytka + K). Akcent `#FF4D14` nie wchodzi
do znaku — jest kolorem akcji i interfejsu, żeby logo pozostało spokojne i działało
w jednym kolorze. Wersja monochromatyczna: dokładnie jeden kolor + kontra podłoża.

---

## 6. Zasady (czego nie robić)

- Nie obracaj, nie pochylaj i nie rozciągaj znaku — proporcje 1:1 są częścią definicji.
- Nie zmieniaj kolorów płytki i litery; nie dodawaj gradientów, cieni, beveli, poświat.
- Nie zastępuj K inną literą, innym krojem ani tekstem `CK`.
- Nie zdejmuj fazy z narożnika i nie przenoś jej na inny róg w ramach jednego wariantu.
- Nie umieszczaj znaku bezpośrednio na zdjęciu bez płytki — użyj `logo-mark-light.svg`.
- Nie dodawaj obwódki wokół płytki, gdy znak stoi na tle o podobnym kontraście.
- Nie zmieniaj odstępu znak–wordmark (11 j.) ani trackingu `KRUSZWICA` / `CZĘŚCI`.
- Nie odtwarzaj wordmarku „na żywo” fontem w materiałach zewnętrznych — używaj SVG.
- Nie kadruj i nie skalecz znaku (nie obcinaj płytki ani K).

---

## 7. Wdrożenie w kodzie

```tsx
import { Logo, BrandMark } from "@/components/brand/logo";

<Logo />                                  {/* nagłówek sklepu, wariant ciemny */}
<Logo variant="light" href="/panel" />    {/* sidebar panelu */}
<Logo compact href="/panel" />            {/* wąski nagłówek — sam znak */}
<BrandMark size={64} />                   {/* favicon / social / etykieta */}
<BrandMark variant="light" size={32} />
```

- `Logo` zachowuje API: `variant: "dark" | "light"`, `href`, `compact`, `className`.
- `BrandMark` przyjmuje `variant`, `size` (domyślnie 40), `className` i dowolne atrybuty SVG.
- Link ma `aria-label` („Części Kruszwica — strona główna”), a oba SVG w lockupie są
  `aria-hidden` — czytnik ekranu czyta nazwę raz, nie dwa razy.
- Kolory są wpisane w SVG (nie `currentColor`), żeby pliki poza aplikacją wyglądały
  identycznie; w aplikacji warianty przełączają się przez `variant`.

---

## 8. Dostępność i kontrast

- Płytka `ink` na `paper`: kontrast ~17:1.
- K `paper` na płytce `ink`: kontrast ~17:1.
- Deskryptor `steel` na `paper`: ~5,4:1 (spełnia AA dla małego tekstu).
- Deskryptor `steel-light` na `ink`: ~4,9:1 (AA dla małego tekstu).
- Akcent `#FF4D14` nie jest używany do tekstu poniżej 14 px — tylko do elementów
  graficznych i stanów interakcji.
