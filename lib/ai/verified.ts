import type { PartAnalysis } from "./openai";

const SIDE_WORDS = /\b(lewa|lewy|lewe|lewą|lewego|lewym|prawa|prawy|prawe|prawą|prawego|prawym|przód|przod|tył|tyl|przedni\w*|tyln\w*)\b/giu;
const SIDE_WORD_TEST = /\b(lewa|lewy|lewe|lewą|lewego|lewym|prawa|prawy|prawe|prawą|prawego|prawym|przód|przod|tył|tyl|przedni\w*|tyln\w*)\b/iu;

export function titleCase(value: string, forceLower = false) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const hasDigit = /\d/.test(word);
      const acronym = word.length <= 4 && word === word.toUpperCase() && /[A-Z]/.test(word);
      if (!forceLower && (hasDigit || acronym)) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }
      const lower = word.toLowerCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

/** „ŚLIZG ZDERZAKA LEWY TYŁ AUDI A6 …” → „Ślizg zderzaka” (typ części bez strony/marki/modelu). */
const BRAND_ALIASES: Record<string, string[]> = {
  volkswagen: ["vw"],
  "mercedes-benz": ["mercedes", "benz"],
  citroen: ["citroen"],
  skoda: ["skoda"],
};

function matchesBrand(token: string, brand: string) {
  const value = token.toLowerCase().replace(/[^a-z]/g, "");
  const target = brand.toLowerCase().replace(/[^a-z]/g, "");
  return value === target || (BRAND_ALIASES[target] ?? []).includes(value);
}

export function partTypeFromCatalogName(name: string, brand: string) {
  const tokens = name.split(/\s+/).filter(Boolean);
  const index = tokens.findIndex((token) => matchesBrand(token, brand));
  const prefix = index > 0 ? tokens.slice(0, index) : tokens;
  const cleaned = prefix
    .filter((token) => !SIDE_WORD_TEST.test(token))
    .filter((token) => !(/^[A-Z0-9]*\d[A-Z0-9]*$/.test(token) && token.length > 3))
    .join(" ");
  return titleCase(cleaned) || "";
}

export function cleanPartType(value: string) {
  return titleCase(
    value
      .replace(SIDE_WORDS, " ")
      .replace(/\b(volkswagen|vw|audi|bmw|mercedes(?:-benz)?|opel|ford|renault|peugeot|citro[eë]n|toyota|skoda|seat|fiat|honda|mazda|nissan|hyundai|kia|volvo|chevrolet)\b/gi, " ")
      .replace(/\(?\s*do weryfikacji\s*\)?/gi, " ")
      .replace(/\b[A-Z0-9]{5,20}\b/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

const GRADE_LABEL: Record<PartAnalysis["conditionGrade"], string> = {
  A: "bardzo dobry (drobne ślady użytkowania)",
  B: "dobry (widoczne rysy i otarcia)",
  C: "do naprawy (uszkodzenia opisane poniżej)",
};

export interface VerifiedFacts {
  brand: string;
  model: string;
  yearRange: string;
  color: string;
  producer: string;
  ean: string;
  partType: string;
  front: "" | "przód" | "tył";
  hand: "" | "lewa" | "prawa";
  categoryLabel: string;
}

/** Usuwa z opisu zdania, w których model „zastrzega”, że nie zna OEM/modelu — po weryfikacji to nieaktualne. */
function cleanConditionNotes(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !/(nie|brak|trudno|nie można).*(potwierd|ustal|rozpozn|zidentyfik|określ)|numeru?\s*OEM|modelu pojazdu|na podstawie (tego )?zdjęcia/i.test(sentence))
    .join(" ")
    .trim();
}

export interface OfferTitleInput {
  partType: string;
  brand: string;
  model: string;
  front: string;
  hand: string;
  oem: string;
  yearRange?: string;
}

/** Tytuł oferty: ZAWSZE ze marką i modelem auta (gdy znane), maks. 75 znaków. */
export function buildOfferTitle(input: OfferTitleInput): string {
  const part = input.partType.trim();
  const side = [input.hand, input.front].filter(Boolean).join(" ").trim();
  const vehicle = [input.brand, input.model].filter(Boolean).join(" ").trim();
  const year = input.yearRange?.trim() ?? "";
  const variants = [
    [part, side, vehicle, year, input.oem],
    [part, vehicle, year, input.oem],
    [part, vehicle, input.oem],
    [part, side, vehicle, input.oem],
    [vehicle, part, input.oem],
    [part, input.oem],
  ];
  for (const variant of variants) {
    const title = variant.filter(Boolean).join(" ").trim();
    if (title.length > 75) continue;
    if (title.length < 12) continue;
    return title.charAt(0).toUpperCase() + title.slice(1);
  }
  const fallback = [part, vehicle, input.oem].filter(Boolean).join(" ").trim();
  return fallback.slice(0, 75).trim();
}

export interface VerifiedCopy {
  title: string;
  shortDescription: string;
  description: string;
  allegroDescriptionHtml: string;
  attributes: { label: string; value: string }[];
}

/**
 * Tekst oferty budowany WYŁĄCZNIE z danych potwierdzonych OEM-em (katalog Shopera)
 * plus obserwacje ze zdjęcia dotyczące stanu/koloru. Bez zgadywania marki czy modelu.
 */
export function buildVerifiedCopy(analysis: PartAnalysis, facts: VerifiedFacts): VerifiedCopy {
  const vehicle = [facts.brand, facts.model].filter(Boolean).join(" ").trim();
  const side = [facts.hand, facts.front].filter(Boolean).join(" ").trim();
  const year = facts.yearRange ? ` (${facts.yearRange})` : "";
  const partType = facts.partType || cleanPartType(analysis.partName) || "Część samochodowa";

  const title = buildOfferTitle({
    partType,
    brand: facts.brand,
    model: facts.model,
    front: facts.front,
    hand: facts.hand,
    oem: analysis.oem,
    yearRange: facts.yearRange,
  });

  const condition = GRADE_LABEL[analysis.conditionGrade] ?? GRADE_LABEL.B;
  const damage = analysis.damageNotes.filter(Boolean).join("; ");
  const color = facts.color || analysis.color || "";

  const attributes: { label: string; value: string }[] = [
    { label: "Stan", value: "Używany" },
    ...(facts.brand ? [{ label: "Marka", value: facts.brand }] : []),
    ...(facts.model ? [{ label: "Model", value: facts.model }] : []),
    ...(facts.yearRange ? [{ label: "Rok produkcji", value: facts.yearRange }] : []),
    ...(analysis.oem ? [{ label: "Numer katalogowy części", value: analysis.oem.slice(0, 25) }] : []),
    ...(side ? [{ label: "Strona zabudowy", value: side }] : []),
    ...(color ? [{ label: "Kolor", value: color }] : []),
    ...(facts.producer ? [{ label: "Producent części", value: facts.producer }] : []),
    ...(facts.ean ? [{ label: "EAN", value: facts.ean }] : []),
    { label: "Typ części", value: partType },
  ];

  const intro = `${partType} do ${vehicle || "pojazdu wskazanego numerem OEM"}${year}${side ? `, strona: ${side}` : ""}. Numer katalogowy części: ${analysis.oem || "do weryfikacji"}${color ? `. Kolor: ${color}` : ""}.`;
  const conditionNotes = cleanConditionNotes(analysis.conditionNotes ?? "");
  const conditionText = `Stan: ${condition}.${conditionNotes ? ` ${conditionNotes}` : ""}${damage ? ` Uwagi o uszkodzeniach: ${damage}.` : ""}`;
  const delivery = "Wysyłka: InPost, DPD lub DHL, nadanie w ciągu 24 h od potwierdzenia płatności. Możliwy odbiór osobisty w Kruszwicy. Zwrot 14 dni, gwarancja 12 miesięcy.";

  const description = `${intro}

${conditionText}

${delivery}`;

  const rows = attributes.map((item) => `<li><b>${item.label}:</b> ${item.value}</li>`).join("");
  const allegroDescriptionHtml = `<h2>Opis</h2><p>${intro}</p><h2>Dane techniczne</h2><ul>${rows}</ul><h2>Stan</h2><p>${conditionText}</p><h2>Wysyłka i zwroty</h2><p>${delivery}</p>`;

  const shortDescription = `${partType} ${vehicle}${year ? ` ${facts.yearRange}` : ""}${color ? `, ${color}` : ""}${analysis.oem ? `, OEM ${analysis.oem}` : ""}`.replace(/\s{2,}/g, " ").trim();

  return { title, shortDescription, description, allegroDescriptionHtml, attributes };
}
