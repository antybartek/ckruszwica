import { formatPLN } from "../utils";
import type { Product, SocialChannel } from "../types";
import { deepseekConfigured, deepseekJSON, DEEPSEEK_MODEL } from "./deepseek";

export interface GeneratedPost {
  channel: SocialChannel;
  caption: string;
  hashtags: string[];
  suggestedAt: string;
  source: "deepseek" | "demo";
  provider: { model: string; latencyMs: number; error?: string };
}

const CHANNEL_LABEL: Record<SocialChannel, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  pinterest: "Pinterest",
  google: "Google Merchant",
};

function hashtagsFor(product: Product) {
  const base = ["czescisamochodowe", "używaneczęści", "kruszwica"];
  const brand = product.brand.toLowerCase().replace(/[^a-z0-9]/g, "");
  const model = (product.donor?.model ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const category = product.category.replace(/-/g, "");
  return Array.from(new Set([...base, brand, model, category].filter(Boolean))).map((tag) => `#${tag}`);
}

function demoCaption(product: Product, channel: SocialChannel) {
  const availability = product.units.filter((unit) => unit.status === "available").length;
  const stockLine = availability === 1 ? "Jedna sztuka — nie powtórzy się." : availability > 1 ? `Dostępne ${availability} szt.` : "Ostatnie egzemplarze.";
  const donor = [product.brand, product.donor?.model].filter(Boolean).join(" ");
  const price = formatPLN(product.price);

  switch (channel) {
    case "facebook":
      return `${product.shortTitle} ${donor ? `do ${donor}` : ""} — sprawdzony egzemplarz z naszej rozbiórki.\n\nOEM ${product.oem}, stan ${product.conditionGrade}, cena ${price} zamiast ${product.compareAtPrice ? formatPLN(product.compareAtPrice) : "cen rynkowych"}. ${stockLine}\n\nGwarancja 12 miesięcy, wysyłka w 24 h lub odbiór w Kruszwicy.`;
    case "instagram":
      return `${product.shortTitle}${donor ? ` • ${donor}` : ""}\n\nOEM ${product.oem}\nStan ${product.conditionGrade}\n${price}\n\n${stockLine}\nSprawdzone, opisane uczciwie, gotowe do montażu.`;
    case "tiktok":
      return `POV: szukasz ${product.shortTitle.toLowerCase()} i nie chcesz przepłacać. ${donor} • OEM ${product.oem} • ${price}. Pokazujemy dokładnie ten egzemplarz — bez niespodzianek.`;
    case "pinterest":
      return `${product.shortTitle} ${donor ? `— ${donor}` : ""}. OEM ${product.oem}, stan ${product.conditionGrade}. ${price}. Części Kruszwica.`;
    default:
      return `${product.title} — OEM ${product.oem}, stan ${product.conditionGrade}, cena ${price}. Wysyłka 24 h, gwarancja 12 miesięcy.`;
  }
}

export async function generatePost(product: Product, channel: SocialChannel): Promise<GeneratedPost> {
  const demo: GeneratedPost = {
    channel,
    caption: demoCaption(product, channel),
    hashtags: hashtagsFor(product),
    suggestedAt: suggestTime(channel),
    source: "demo",
    provider: { model: "lokalny generator demo", latencyMs: 0 },
  };

  if (!deepseekConfigured()) return demo;

  const system = `Jesteś Marketing AI polskiego sklepu z używanymi częściami samochodowymi Części Kruszwica.
Piszesz konkretnie, uczciwie i bez spamu. Nie wymyślaj faktów ani zgodności z modelami aut.
Dla kanału ${CHANNEL_LABEL[channel]} przygotuj post po polsku.
Zasady: 2–5 zdań (Facebook), 1–3 krótkie linie (Instagram), 1–2 zdania (TikTok/Pinterest/Google).
Bez emoji. CTA: sprawdź dostępność na czesci-kruszwica.pl. Zwróć wyłącznie JSON:
{"caption":"string","hashtags":["#tag"]}`;
  const user = JSON.stringify(
    {
      produkt: {
        tytul: product.title,
        oem: product.oem,
        marka: product.brand,
        model: product.donor?.model,
        stan: product.conditionGrade,
        cena: product.price,
        cenaPrzekreslona: product.compareAtPrice,
        dostepnosc: product.units.filter((unit) => unit.status === "available").length,
        gwarancja: "12 miesięcy",
      },
      kanal: CHANNEL_LABEL[channel],
      limit_znakow: channel === "instagram" ? 500 : 900,
    },
    null,
    2,
  );

  const result = await deepseekJSON<{ caption?: string; hashtags?: string[] }>({ system, user, temperature: 0.65, maxTokens: 800 });
  if (!result.ok || !result.data?.caption) {
    return { ...demo, provider: { model: DEEPSEEK_MODEL, latencyMs: result.latencyMs, error: result.error } };
  }

  return {
    channel,
    caption: result.data.caption.trim(),
    hashtags: Array.isArray(result.data.hashtags)
      ? result.data.hashtags
          .filter((tag) => typeof tag === "string" && tag.trim())
          .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
          .slice(0, 8)
      : demo.hashtags,
    suggestedAt: suggestTime(channel),
    source: "deepseek",
    provider: { model: DEEPSEEK_MODEL, latencyMs: result.latencyMs },
  };
}

function suggestTime(channel: SocialChannel) {
  const hour = channel === "instagram" ? 18 : channel === "facebook" ? 17 : channel === "tiktok" ? 20 : 12;
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hour, 30, 0, 0);
  return date.toISOString();
}
