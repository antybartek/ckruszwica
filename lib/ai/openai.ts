import type { CategoryKey } from "@/lib/types";

const OPENAI_BASE = "https://api.openai.com/v1";

export const OPENAI_VISION_MODEL = process.env.OPENAI_VISION_MODEL || "gpt-5.4";

export function openaiKey(): string {
  return (process.env.OPENAI_API_KEY || "").trim();
}

export function openaiConfigured(): boolean {
  return Boolean(openaiKey());
}

export interface PartImage {
  dataUrl: string;
}

export interface PartAttribute {
  label: string;
  value: string;
}

export interface PartAnalysis {
  partName: string;
  title: string;
  oem: string;
  oemAlt: string[];
  visibleCodes: string[];
  brand: string;
  model: string;
  yearRange: string;
  color: string;
  side: "lewa" | "prawa" | "przód" | "tył" | "";
  sideFront: "" | "przód" | "tył";
  sideHand: "" | "lewa" | "prawa";
  conditionGrade: "A" | "B" | "C";
  conditionNotes: string;
  damageNotes: string[];
  attributes: PartAttribute[];
  shortDescription: string;
  description: string;
  allegroDescriptionHtml: string;
  seoKeywords: string[];
  categoryKey: CategoryKey;
  allegroCategoryPath: string;
  oemVisible: boolean;
  confidence: number;
}

const ANALYSIS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "partName",
    "title",
    "oem",
    "oemAlt",
    "visibleCodes",
    "brand",
    "model",
    "yearRange",
    "color",
    "side",
    "sideFront",
    "sideHand",
    "conditionGrade",
    "conditionNotes",
    "damageNotes",
    "attributes",
    "shortDescription",
    "description",
    "allegroDescriptionHtml",
    "seoKeywords",
    "categoryKey",
    "allegroCategoryPath",
    "oemVisible",
    "confidence",
  ],
  properties: {
    partName: { type: "string" },
    title: { type: "string" },
    oem: { type: "string" },
    oemAlt: { type: "array", items: { type: "string" } },
    visibleCodes: { type: "array", items: { type: "string" } },
    brand: { type: "string" },
    model: { type: "string" },
    yearRange: { type: "string" },
    color: { type: "string" },
    side: { type: "string", enum: ["lewa", "prawa", "przód", "tył", ""] },
    sideFront: { type: "string", enum: ["", "przód", "tył"] },
    sideHand: { type: "string", enum: ["", "lewa", "prawa"] },
    conditionGrade: { type: "string", enum: ["A", "B", "C"] },
    conditionNotes: { type: "string" },
    damageNotes: { type: "array", items: { type: "string" } },
    attributes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "value"],
        properties: { label: { type: "string" }, value: { type: "string" } },
      },
    },
    shortDescription: { type: "string" },
    description: { type: "string" },
    allegroDescriptionHtml: { type: "string" },
    seoKeywords: { type: "array", items: { type: "string" } },
    categoryKey: {
      type: "string",
      enum: [
        "reflektory",
        "lampy-tylne",
        "alternatory",
        "rozruszniki",
        "zderzaki",
        "lusterka",
        "turbo",
        "elektronika",
        "zawieszenie",
        "chlodnice",
        "inne",
      ],
    },
    allegroCategoryPath: { type: "string" },
    oemVisible: { type: "boolean" },
    confidence: { type: "number" },
  },
} as const;

export const ANALYSIS_SYSTEM = `Jesteś ekspertem od używanych części samochodowych i asystentem sprzedawcy w polskim sklepie Części Kruszwica.
Analizujesz zdjęcia części i przygotowujesz komplet danych do formularza (strona + Allegro).

ZASADY:
1. Numer OEM podawaj TYLKO jeśli jest wyraźnie widoczny na zdjęciu (etykieta, nadruk, wytłoczony) lub w uwagach użytkownika. Jeśli nie widzisz go, zostaw "oem": "" i "oemVisible": false. Nie wymyślaj numerów.
   Dodatkowo w "visibleCodes" wypisz WSZYSTKIE widoczne na zdjęciach kody i numery alfanumeryczne (5–20 znaków, zawierające cyfry) — naklejki, nadruki, odlewy, kody QR, np. ["8E0807241C","5K0858248C"]. To mogą być numery OEM, numery producenta lub kody odlewu. Przepisuj je wiernie, bez zgadywania; nie powtarzaj tych samych. Numer OEM przepisuj znak po znaku z etykiety (rozróżniaj X/W, 0/O, 1/I) — nie podawaj numeru z pamięci; jeśli OEM jest widoczny, musi to być jeden z visibleCodes. Jeśli numer ma po myślniku końcówkę złożoną z 1–3 cyfr (np. 6135 9221 180-01), w polu "oem" podaj numer bazowy (bez -01), a pełny zapis umieść w "oemAlt".
2. Marka/model auta: tylko jeśli da się rozpoznać po kształcie części lub napisie. W przeciwnym razie pusty string.
3. Strona części ma DWA niezależne wymiary — podawaj oba:
   - "sideFront": "przód" (część montowana z przodu auta) albo "tył" (z tyłu),
   - "sideHand": "lewa" albo "prawa" (bok auta).
   Przykłady: lampa prawa przednia → sideFront="przód", sideHand="prawa"; belka zderzaka tylna → sideFront="tył", sideHand=""; lusterko lewe → sideFront="", sideHand="lewa".
   W polu "side" wpisz wartość z sideHand, a jeśli brak — z sideFront.
   Jeśli nie jesteś pewien któregoś wymiaru, zostaw "" i obniż confidence — nie zgaduj.
4. Stan oceniasz na A/B/C, gdzie A = bardzo dobry (drobne ślady użytkowania), B = dobry (widoczne rysy/otarcia), C = do naprawy (uszkodzenia, brakujące elementy). Wypisz konkretne uszkodzenia w damageNotes (max 5).
4. Tytuł oferty (pole "title"): 12–75 znaków i minimum 3 słowa, po polsku, format: [CZĘŚĆ] [STRONA] [MARKA MODEL] [OEM jeśli znany]. Tylko litery, cyfry, spacja i znaki - / . , ( ) : +. Bez słów "super", "okazja".
5. Opis na stronę (description): 3-4 akapity zwykłego tekstu po polsku, 600-1100 znaków, konkretnie: co to za część, do jakiego auta, stan, co w zestawie, wysyłka/zwroty. Bez emoji i bez list punktowanych.
6. Opis Allegro (allegroDescriptionHtml): HTML zgodny z zasadami Allegro — dozwolone WYŁĄCZNIE tagi <h1>, <h2>, <p>, <ul>, <ol>, <li>, <b> (małe litery). Maksymalnie 100 sekcji i 40 000 bajtów. Sekcje: "Opis", "Dane techniczne" (lista parametrów), "Stan", "Wysyłka i zwroty". Bez skryptów, linków zewnętrznych, stylów inline, bez <br> i <strong> (używaj <b>).
7. Atrybuty (attributes): lista par etykieta/wartość wg parametrów Allegro, polskie nazwy pól. Zawsze: "Stan": "Używany". Dodatkowo jeśli znane: "Marka", "Model", "Rok produkcji", "Numer katalogowy części" (maks. 25 znaków — jeśli OEM jest dłuższy, skróć do 25), "Strona zabudowy", "Kolor", "Typ części", "Producent części", "EAN". Nie dodawaj pustych par.
8. categoryKey wybierz z podanej listy (to nasza kategoria sklepowa): reflektory, lampy-tylne, alternatory, rozruszniki, zderzaki, lusterka, turbo, elektronika, zawieszenie, chlodnice, inne.
9. allegroCategoryPath: zaproponuj ścieżkę kategorii Allegro (tekstowo), np. "Części samochodowe > Oświetlenie > Reflektory".
10. confidence: 0-1, Twoja pewność co do rozpoznania części i stanu.
11. Nie zmyślaj faktów o zgodności z modelami, których nie widzisz. W razie wątpliwości pisz "do weryfikacji".
12. Jeśli zdjęcie to głównie etykieta/naklejka/nadruk (a nie cała część), typ części ustal z napisów na etykiecie (np. "RADIO-SWING", "Radio CD", "DE2-633") — nie zgaduj po kształcie. Dla fabrycznych radioodtwarzaczy z CD używaj partName "Radio samochodowe CD/MP3", categoryKey "elektronika" i nie ustawiaj strony (sideFront/sideHand puste).
13. Oznaczenia "AHM", "Anhängermodul", "Trailer Towing Control Module", "module d'attelage", "moduł przyczepy" na etykiecie oznaczają MODUŁ HAKA HOLOWNICZEGO — użyj partName "Moduł haka (przyczepy)", categoryKey "elektronika" i nie ustawiaj strony. Nie odczytuj "AHM" jako "AHL"/"A6".

Zwracasz wyłącznie JSON zgodny ze schematem.`;

export interface PartAnalysisResult {
  analysis: PartAnalysis;
  usage?: { input: number; output: number };
}

/** Analiza wizyjna zdjęć części (GPT-5.x, structured output). */
export async function analyzePartImages(images: PartImage[], notes = ""): Promise<PartAnalysisResult> {
  const key = openaiKey();
  if (!key) throw new Error("Brak OPENAI_API_KEY.");

  const content: Array<Record<string, unknown>> = [
    {
      type: "text",
      text: `Przeanalizuj zdjęcia części samochodowej (${images.length} szt.).
Uwagi sprzedawcy: ${notes || "brak"}.
Uzupełnij wszystkie pola formularza. Przy numerze OEM zachowaj ostrożność — podaj go tylko, gdy jest widoczny.`,
    },
    ...images.map((image) => ({ type: "image_url", image_url: { url: image.dataUrl, detail: "high" } })),
  ];

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch(`${OPENAI_BASE}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OPENAI_VISION_MODEL,
        messages: [
          { role: "system", content: ANALYSIS_SYSTEM },
          { role: "user", content },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "car_part_analysis", strict: true, schema: ANALYSIS_SCHEMA },
        },
      }),
      signal: AbortSignal.timeout(120_000),
    });

    if (response.ok) {
      const data = (await response.json()) as {
        choices: { message: { content: string } }[];
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      const parsed = JSON.parse(data.choices[0]?.message?.content ?? "{}") as PartAnalysis;
      return {
        analysis: normalizeAnalysis(parsed),
        usage: { input: Number(data.usage?.prompt_tokens ?? 0), output: Number(data.usage?.completion_tokens ?? 0) },
      };
    }

    const body = await response.text();
    if (attempt === 1) throw new Error(`OpenAI analiza: HTTP ${response.status} ${body.slice(0, 300)}`);
  }
  throw new Error("OpenAI analiza: nie udało się uzyskać odpowiedzi.");
}

export function normalizeAnalysis(value: PartAnalysis): PartAnalysis {
  const oem = String(value?.oem ?? "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const CATEGORY_KEYS = ["reflektory", "lampy-tylne", "alternatory", "rozruszniki", "zderzaki", "lusterka", "turbo", "elektronika", "zawieszenie", "chlodnice", "inne"];
  const categoryKey = CATEGORY_KEYS.includes(String(value?.categoryKey)) ? value.categoryKey : "inne";
  const side = ["lewa", "prawa", "przód", "tył"].includes(String(value?.side)) ? value.side : "";
  const sideFront = value?.sideFront === "przód" || value?.sideFront === "tył" ? value.sideFront : "";
  const sideHand = value?.sideHand === "lewa" || value?.sideHand === "prawa" ? value.sideHand : "";
  const grade = ["A", "B", "C"].includes(String(value?.conditionGrade)) ? value.conditionGrade : "B";
  const toList = (items: unknown) => (Array.isArray(items) ? items.filter((item): item is string => typeof item === "string") : []);
  const attributes = Array.isArray(value?.attributes)
    ? value.attributes
        .filter((item) => item && typeof item.label === "string" && typeof item.value === "string")
        .map((item) => ({ label: item.label, value: item.value }))
    : [];
  return {
    ...value,
    partName: String(value?.partName ?? ""),
    title: String(value?.title ?? "").slice(0, 75).trim(),
    oem,
    oemAlt: toList(value?.oemAlt).map((item) => item.replace(/[^A-Za-z0-9]/g, "").toUpperCase()).filter(Boolean).slice(0, 6),
    visibleCodes: toList(value?.visibleCodes).map((item) => item.replace(/[^A-Za-z0-9]/g, "").toUpperCase()).filter(Boolean).slice(0, 12),
    brand: String(value?.brand ?? ""),
    model: String(value?.model ?? ""),
    yearRange: String(value?.yearRange ?? ""),
    color: String(value?.color ?? ""),
    side,
    sideFront,
    sideHand,
    conditionGrade: grade,
    conditionNotes: String(value?.conditionNotes ?? ""),
    damageNotes: toList(value?.damageNotes),
    attributes,
    shortDescription: String(value?.shortDescription ?? ""),
    description: String(value?.description ?? ""),
    allegroDescriptionHtml: String(value?.allegroDescriptionHtml ?? ""),
    seoKeywords: toList(value?.seoKeywords),
    categoryKey,
    allegroCategoryPath: String(value?.allegroCategoryPath ?? ""),
    oemVisible: Boolean(value?.oemVisible),
    confidence: Math.max(0, Math.min(1, Number(value?.confidence) || 0)),
  };
}

export interface OemWebCheck {
  part: string;
  side: string;
  front: "" | "przód" | "tył";
  hand: "" | "lewa" | "prawa";
  oemMatch: boolean;
  brand: string;
  model: string;
  summary: string;
}

/**
 * Weryfikacja numeru OEM w internecie (OpenAI Responses API + web_search).
 * Zwraca null, gdy nie udało się nic ustalić — wtedy decyduje katalog/model.
 */
export async function verifyOemOnline(oem: string): Promise<OemWebCheck | null> {
  const key = openaiKey();
  if (!key || !oem) return null;

  const input = `Sprawdź w internecie numer OEM "${oem}" (części samochodowe, rynek polski).
Ustal, jaka to część, do jakiego auta i czy numer się zgadza.
Odpowiedz WYŁĄCZNIE JSON-em (bez komentarzy):
{"part":"nazwa części po polsku","front":"przód|tył|","hand":"lewa|prawa|","side":"przód|tył|lewa|prawa|","oemMatch":true,"brand":"marka","model":"model","summary":"krótkie uzasadnienie w 1 zdaniu"}
Zasady: "front" to strona auta (przód/tył), "hand" to bok (lewa/prawa) — wypełniaj tylko gdy wynika to z opisu części (np. lampa prawa przednia = front:"przód", hand:"prawa"); "side" — preferuj hand, w braku front. oemMatch=false, jeśli numer nie został potwierdzony. Nie zgaduj.`;

  try {
    const response = await fetch(`${OPENAI_BASE}/responses`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: OPENAI_VISION_MODEL, input, tools: [{ type: "web_search" }] }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      output?: { type?: string; content?: { type?: string; text?: string }[] }[];
    };
    const text =
      data.output
        ?.filter((item) => item.type === "message")
        .flatMap((item) => item.content ?? [])
        .find((part) => part.type === "output_text")?.text ?? "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<OemWebCheck>;
    const front = parsed.front === "przód" || parsed.front === "tył" ? parsed.front : "";
    const hand = parsed.hand === "lewa" || parsed.hand === "prawa" ? parsed.hand : "";
    return {
      part: String(parsed.part ?? ""),
      side: String(parsed.side ?? ""),
      front,
      hand,
      oemMatch: Boolean(parsed.oemMatch),
      brand: String(parsed.brand ?? ""),
      model: String(parsed.model ?? ""),
      summary: String(parsed.summary ?? ""),
    };
  } catch {
    return null;
  }
}
