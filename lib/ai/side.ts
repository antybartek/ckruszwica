export type SideFront = "" | "przód" | "tył";
export type SideHand = "" | "lewa" | "prawa";

export interface SideParts {
  front: SideFront;
  hand: SideHand;
}

/** Wyciąga z nazwy/opisu zarówno stronę auta (przód/tył), jak i bok (lewa/prawa). */
export function sideFromText(text: string): SideParts {
  const value = String(text || "").toLowerCase();
  const rear = /(^|\W)ty[lł](?=\W|$)|tyln/.test(value);
  const front = /(^|\W)prz[oó]d(?=\W|$)|przedni/.test(value);
  const left = /(^|\W)lew/.test(value);
  const right = /(^|\W)praw/.test(value);
  return {
    front: rear && !front ? "tył" : front && !rear ? "przód" : "",
    hand: left && !right ? "lewa" : right && !left ? "prawa" : "",
  };
}

export function sideLabel(parts: SideParts): string {
  return [parts.hand, parts.front].filter(Boolean).join(" ");
}

function preserveCase(original: string, target: string) {
  if (original === original.toUpperCase()) return target.toUpperCase();
  if (original[0] === original[0].toUpperCase()) return target[0].toUpperCase() + target.slice(1);
  return target;
}

function applyWordMap(text: string, map: Record<string, string>) {
  if (!text) return text;
  return text.replace(/[\p{L}]+/gu, (word) => {
    const target = map[word.toLowerCase()];
    return target ? preserveCase(word, target) : word;
  });
}

const HAND_RIGHT_TO_LEFT: Record<string, string> = {
  prawa: "lewa", prawy: "lewy", prawe: "lewe", prawą: "lewą", prawego: "lewego",
  prawemu: "lewemu", prawym: "lewym", prawej: "lewej", prawych: "lewych", prawymi: "lewymi", prawi: "lewi",
};
const HAND_LEFT_TO_RIGHT: Record<string, string> = Object.fromEntries(
  Object.entries(HAND_RIGHT_TO_LEFT).map(([right, left]) => [left, right]),
);

const FRONT_TO_REAR: Record<string, string> = {
  przód: "tył", przod: "tyl", przodu: "tyłu", przodzie: "tyle", przedni: "tylny", przednia: "tylna",
  przednie: "tylne", przedniej: "tylnej", przednim: "tylnym", przednich: "tylnych", przednimi: "tylnymi",
  przedniego: "tylnego", przedniemu: "tylnemu", "przedni-e": "tylne",
};
const REAR_TO_FRONT: Record<string, string> = {
  tył: "przód", tyl: "przod", tyłu: "przodu", tyle: "przodzie", tylny: "przedni", tylna: "przednia",
  tylne: "przednie", tylnej: "przedniej", tylnym: "przednim", tylnych: "przednich", tylnymi: "przednimi",
  tylnego: "przedniego", tylnemu: "przedniemu",
};

/** Poprawia odmienione słowa „lewa/prawa” i „przód/tył” w tekście oferty. */
export function applySideCorrection(text: string, from: SideParts, to: SideParts): string {
  let result = text;
  if (from.hand && to.hand && from.hand !== to.hand) {
    result = applyWordMap(result, to.hand === "lewa" ? HAND_RIGHT_TO_LEFT : HAND_LEFT_TO_RIGHT);
  }
  if (from.front && to.front && from.front !== to.front) {
    result = applyWordMap(result, to.front === "tył" ? FRONT_TO_REAR : REAR_TO_FRONT);
  }
  return result;
}
