"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertTriangle, CalendarDays, Check, Save, Send, Sparkles, Wand2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { formatDateTime, money, warsawParts } from "./format";
import { useToast } from "./toast";

export interface MarketingProduct {
  id: string;
  sku: string;
  title: string;
  image: string;
  price: number;
  available: number;
  grade: "A" | "B" | "C";
  oem: string;
  donor: string;
}

export type MarketingChannel = "facebook" | "instagram" | "tiktok" | "pinterest" | "google";

interface GeneratedPost {
  caption: string;
  hashtags: string[];
  suggestedAt: string;
  source: "deepseek" | "demo";
  provider: { model: string; latencyMs: number; error?: string };
}

const CHANNELS: { id: MarketingChannel; label: string; short: string; tone: string; hint: string }[] = [
  { id: "facebook", label: "Facebook", short: "f", tone: "bg-[#1877f2] text-white", hint: "2–5 zdań, link do oferty" },
  { id: "instagram", label: "Instagram", short: "IG", tone: "bg-[#c13584] text-white", hint: "krótko, 1–3 linie, hashtagi" },
  { id: "tiktok", label: "TikTok", short: "TT", tone: "bg-ink text-white", hint: "1–2 zdania, hook na start" },
  { id: "pinterest", label: "Pinterest", short: "P", tone: "bg-[#b3121b] text-white", hint: "opis części + cena" },
  { id: "google", label: "Google", short: "G", tone: "bg-[#1a73e8] text-white", hint: "krótki opis oferty" },
];

const CHANNEL_LABEL = Object.fromEntries(CHANNELS.map((channel) => [channel.id, channel.label])) as Record<
  MarketingChannel,
  string
>;

/** Pole datetime-local traktujemy jako czas warszawski, nie czas przeglądarki. */
function toWarsawInput(iso: string) {
  const parts = warsawParts(iso);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

function warsawOffsetMs(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - date.getTime();
}

function fromWarsawInput(value: string) {
  const [datePart, timePart = "00:00"] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute));
  return new Date(guess.getTime() - warsawOffsetMs(guess)).toISOString();
}

export function MarketingGenerator({
  products,
  dayCounts,
}: {
  products: MarketingProduct[];
  dayCounts: Record<string, number>;
}) {
  const router = useRouter();
  const { show, node } = useToast();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [channel, setChannel] = useState<MarketingChannel>("facebook");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedPost | null>(null);
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [saving, setSaving] = useState<"draft" | "scheduled" | null>(null);

  const product = products.find((item) => item.id === productId) ?? products[0];
  const channelMeta = CHANNELS.find((item) => item.id === channel) ?? CHANNELS[0];
  const dayKey = scheduledAt ? scheduledAt.slice(0, 10) : null;
  const plannedThatDay = dayKey ? dayCounts[dayKey] ?? 0 : 0;
  const overLimit = plannedThatDay >= 3;

  const hashtagList = useMemo(
    () =>
      hashtags
        .split(/[\s,]+/)
        .map((tag) => tag.trim())
        .filter(Boolean)
        .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`)),
    [hashtags],
  );

  async function generate() {
    if (!product) return;
    setGenerating(true);
    try {
      const response = await fetch("/api/ai/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, channel, save: false }),
      });
      const data = (await response.json()) as { post?: GeneratedPost; error?: string };
      if (!response.ok || !data.post) throw new Error(data.error ?? "Generator nie odpowiedział.");
      setResult(data.post);
      setCaption(data.post.caption);
      setHashtags(data.post.hashtags.join(" "));
      setScheduledAt(toWarsawInput(data.post.suggestedAt));
      show(
        data.post.source === "deepseek"
          ? `Treść wygenerowana przez DeepSeek (${data.post.provider.latencyMs} ms).`
          : "Treść wygenerowana lokalnie (tryb demo) — DeepSeek nie jest podłączony.",
        data.post.source === "deepseek" ? "success" : "info",
      );
    } catch (error) {
      show(error instanceof Error ? error.message : "Nie udało się wygenerować treści.", "error");
    } finally {
      setGenerating(false);
    }
  }

  async function save(status: "draft" | "scheduled") {
    if (!product) return;
    if (!caption.trim()) {
      show("Uzupełnij treść posta przed zapisem.", "error");
      return;
    }
    if (status === "scheduled" && !scheduledAt) {
      show("Wybierz datę i godzinę publikacji.", "error");
      return;
    }
    if (status === "scheduled" && overLimit) {
      show("Ten dzień ma już 3 zaplanowane posty. Wybierz inny termin lub zapisz szkic.", "error");
      return;
    }
    setSaving(status);
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          channel,
          caption: caption.trim(),
          hashtags: hashtagList.slice(0, 12),
          scheduledAt: scheduledAt ? fromWarsawInput(scheduledAt) : undefined,
          status,
        }),
      });
      const data = (await response.json()) as { post?: { id: string }; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Nie udało się zapisać posta.");
      show(
        status === "scheduled"
          ? `Post zaplanowany na ${formatDateTime(fromWarsawInput(scheduledAt))}.`
          : "Szkic zapisany. Możesz go później zaplanować lub opublikować.",
      );
      router.refresh();
    } catch (error) {
      show(error instanceof Error ? error.message : "Nie udało się zapisać posta.", "error");
    } finally {
      setSaving(null);
    }
  }

  return (
    <div>
      {node}
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Produkt" hint="Tylko aktywne produkty z magazynu" htmlFor="generator-product">
              <Select
                id="generator-product"
                value={productId}
                onChange={(event) => setProductId(event.target.value)}
                className="text-[12.5px]"
              >
                {products.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.sku} · {item.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Kanał" hint={channelMeta.hint} htmlFor="generator-channel">
              <Select
                id="generator-channel"
                value={channel}
                onChange={(event) => setChannel(event.target.value as MarketingChannel)}
                className="text-[12.5px]"
              >
                {CHANNELS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {product && (
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-ink/8 bg-paper/50 p-2.5">
              <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-ink/8 bg-paper-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.image} alt="" className="size-full object-cover" loading="lazy" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium">{product.title}</p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-steel">
                  {product.sku} · OEM {product.oem} · stan {product.grade}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[12px] font-semibold">{money(product.price)}</p>
                <p className="text-[9px] text-steel">{product.available} szt.</p>
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="button" variant="dark" size="sm" onClick={generate} loading={generating} className="h-10 gap-1.5 px-4">
              <Wand2 className="size-3.5" />
              {result ? "Wygeneruj ponownie" : "Wygeneruj treść"}
            </Button>
            {!result && (
              <span className="text-[10.5px] text-steel">
                {product ? `${CHANNEL_LABEL[channel]} · ${product.available} szt. na stanie` : "Brak produktów"}
              </span>
            )}
            {result && (
              <Badge tone={result.source === "deepseek" ? "info" : "neutral"} dot>
                {result.source === "deepseek" ? `DeepSeek · ${result.provider.model}` : "Generator demo"}
              </Badge>
            )}
          </div>

          {result ? (
            <div className="mt-3 space-y-3">
              {result.provider.error && (
                <div className="flex items-start gap-2 rounded-lg border border-amber/25 bg-amber-soft/50 px-2.5 py-2 text-[10.5px] leading-relaxed text-amber">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                  DeepSeek niedostępny: {result.provider.error} Użyto lokalnego generatora demo.
                </div>
              )}
              <Field
                label="Treść posta"
                hint={`${caption.length} znaków · możesz edytować przed zapisem`}
                htmlFor="generator-caption"
              >
                <Textarea
                  id="generator-caption"
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  className="min-h-[132px] text-[12.5px]"
                />
              </Field>
              <Field label="Hashtagi" hint="Oddziel spacjami; maks. 12" htmlFor="generator-hashtags">
                <Input
                  id="generator-hashtags"
                  value={hashtags}
                  onChange={(event) => setHashtags(event.target.value)}
                  className="h-10 font-mono text-[11.5px]"
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <Field label="Termin publikacji" htmlFor="generator-date" hint="Czas warszawski">
                  <Input
                    id="generator-date"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(event) => setScheduledAt(event.target.value)}
                    className="h-10 text-[12.5px]"
                  />
                </Field>
                <div className="flex gap-1.5 pb-0.5">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => save("draft")}
                    loading={saving === "draft"}
                    disabled={saving !== null}
                    className="h-10 gap-1.5"
                  >
                    <Save className="size-3.5" />
                    Szkic
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => save("scheduled")}
                    loading={saving === "scheduled"}
                    disabled={saving !== null || overLimit}
                    title={overLimit ? "Limit 3 postów dziennie — wybierz inny termin lub zapisz szkic" : undefined}
                    className="h-10 gap-1.5"
                  >
                    <CalendarDays className="size-3.5" />
                    Zaplanuj
                  </Button>
                </div>
              </div>
              {overLimit && (
                <div className="flex items-start gap-2 rounded-lg border border-amber/25 bg-amber-soft/50 px-2.5 py-2 text-[10.5px] leading-relaxed text-amber">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                  W tym dniu zaplanowano już {plannedThatDay} posty. Limit Marketing AI to 3 posty dziennie —
                  zaplanowanie kolejnego jest zablokowane. Wybierz inny termin albo zapisz szkic.
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-ink/15 bg-white/40 px-3.5 py-6 text-center">
              <Sparkles className="mx-auto size-5 text-steel" />
              <p className="mt-2 text-[12px] font-semibold">Wybierz produkt i kanał</p>
              <p className="mx-auto mt-1 max-w-xs text-[10.5px] leading-relaxed text-steel">
                Generator użyje DeepSeek, jeśli klucz jest ustawiony, a w przeciwnym razie lokalnego szablonu. Zawsze
                pokazujemy, które źródło zostało użyte.
              </p>
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">Podgląd posta</p>
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-soft">
            <div className="flex items-center gap-2.5 border-b border-ink/6 px-3.5 py-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-ink font-display text-[11px] font-bold text-paper">
                CK
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] font-semibold">Części Kruszwica</p>
                <p className="text-[9px] text-steel">czesci-kruszwica.pl · sponsorowane</p>
              </div>
              <span className={cn("grid size-6 place-items-center rounded-md font-mono text-[9px] font-bold", channelMeta.tone)}>
                {channelMeta.short}
              </span>
            </div>
            <div className="relative aspect-[16/10] w-full bg-paper-2">
              {product && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image} alt={product.title} className="size-full object-cover" />
              )}
              <span className="absolute left-2.5 top-2.5 rounded-md bg-ink/85 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-paper">
                {CHANNEL_LABEL[channel]}
              </span>
              {product && (
                <span className="absolute bottom-2.5 right-2.5 rounded-md bg-white/90 px-2 py-1 font-mono text-[11px] font-bold">
                  {money(product.price)}
                </span>
              )}
            </div>
            <div className="px-3.5 py-3">
              <p className="whitespace-pre-line text-[11.5px] leading-relaxed text-ink/85">
                {caption || "Tu pojawi się wygenerowana treść. Możesz ją edytować przed zapisem."}
              </p>
              <p className="mt-2 text-[10.5px] leading-relaxed text-ocean">
                {hashtagList.length > 0 ? hashtagList.join(" ") : "#czescisamochodowe #kruszwica"}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-ink/5 pt-2 text-[9px] text-steel">
                <span>Zasięg organiczny + płatny</span>
                <span className="inline-flex items-center gap-1">
                  <Send className="size-3" />
                  {scheduledAt ? formatDateTime(fromWarsawInput(scheduledAt)) : "termin nieustawiony"}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-ink/8 bg-paper/50 px-2.5 py-2 text-[10px] leading-relaxed text-steel">
            <Check className="mt-0.5 size-3.5 shrink-0 text-moss" />
            Zapis przez POST /api/posts tworzy post w bazie. Publikacja w panelu zmienia status — nie wysyła treści do
            Meta/TikTok/Google, bo te integracje nie są podłączone w demo.
          </div>
        </div>
      </div>
    </div>
  );
}
