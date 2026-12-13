"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Monitor, RotateCcw, Save, Smartphone } from "lucide-react";
import { StorePreview } from "@/components/platform/store-preview";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Switch } from "@/components/ui/misc";
import {
  DEFAULT_SECTIONS,
  PALETTES,
  STORE_THEMES,
  type CardStyle,
  type Density,
  type HeroLayout,
  type StoreSections,
  type TemplateFont,
  type TemplateId,
  type ThemeContent,
  type ThemeTokens,
  themeById,
} from "@/lib/platform/templates";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "partsflow-theme-demo-v1";

const FONT_OPTIONS: { id: TemplateFont; label: string; className: string }[] = [
  { id: "display", label: "Bricolage", className: "font-display" },
  { id: "sans", label: "Instrument", className: "font-sans" },
  { id: "mono", label: "IBM Plex", className: "font-mono" },
  { id: "sora", label: "Sora", className: "font-display" },
  { id: "manrope", label: "Manrope", className: "font-sans" },
];

const LAYOUT_OPTIONS: { id: ThemeTokens["layout"]; label: string }[] = [
  { id: "classic", label: "Klasyczny" },
  { id: "editorial", label: "Edycyjny" },
  { id: "catalog", label: "Katalog" },
  { id: "marketplace", label: "Marketplace" },
  { id: "boutique", label: "Boutique" },
];

const HERO_OPTIONS: { id: HeroLayout; label: string }[] = [
  { id: "split", label: "Split" },
  { id: "center", label: "Center" },
  { id: "cover", label: "Cover" },
];

const CARD_OPTIONS: { id: CardStyle; label: string }[] = [
  { id: "flat", label: "Płaskie" },
  { id: "outline", label: "Obrys" },
  { id: "shadow", label: "Cień" },
];

function readableInk(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return "#FFFFFF";
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#070B1A" : "#FFFFFF";
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

export function ThemeEditor({ initialTemplate }: { initialTemplate: string }) {
  const initial = themeById(initialTemplate);
  const [themeId, setThemeId] = useState<TemplateId>(initial.id);
  const [tokens, setTokens] = useState<ThemeTokens>({ ...initial.tokens });
  const [content, setContent] = useState<ThemeContent>({ ...initial.content, nav: [...initial.content.nav], trust: [...initial.content.trust] });
  const [sections, setSections] = useState<StoreSections>({ ...DEFAULT_SECTIONS });
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [status, setStatus] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const theme = useMemo(() => STORE_THEMES.find((item) => item.id === themeId) ?? STORE_THEMES[0], [themeId]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          themeId?: TemplateId;
          tokens?: ThemeTokens;
          content?: ThemeContent;
          sections?: StoreSections;
          device?: "desktop" | "mobile";
        };
        if (parsed.themeId && STORE_THEMES.some((item) => item.id === parsed.themeId)) {
          setThemeId(parsed.themeId);
          const base = themeById(parsed.themeId);
          setTokens({ ...base.tokens, ...(parsed.tokens ?? {}) });
          setContent({ ...base.content, ...(parsed.content ?? {}), nav: [...base.content.nav], trust: [...base.content.trust] });
          setSections({ ...DEFAULT_SECTIONS, ...(parsed.sections ?? {}) });
          setDevice(parsed.device ?? "desktop");
          setStatus("Wczytano zapisany projekt");
        }
      }
    } catch {
      // Brak zapisu albo uszkodzony JSON — startujemy od szablonu.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 3200);
    return () => clearTimeout(timer);
  }, [status]);

  const chooseTheme = (id: TemplateId) => {
    const next = themeById(id);
    setThemeId(next.id);
    setTokens({ ...next.tokens });
    setContent({ ...next.content, nav: [...next.content.nav], trust: [...next.content.trust] });
    setStatus(`Szablon: ${next.name}`);
  };

  const applyPalette = (id: string) => {
    const palette = PALETTES.find((item) => item.id === id);
    if (!palette) return;
    setTokens((current) => ({ ...current, ...palette.tokens }));
    setStatus(`Paleta: ${palette.name}`);
  };

  const setColor = (key: "bg" | "ink" | "accent", value: string) => {
    setTokens((current) => ({
      ...current,
      [key]: value,
      ...(key === "accent" ? { accentInk: readableInk(value) } : {}),
    }));
  };

  const updateContent = <K extends keyof ThemeContent>(key: K, value: ThemeContent[K]) => {
    setContent((current) => ({ ...current, [key]: value }));
  };

  const config = { themeId, tokens, content, sections, device };

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setStatus("Zapisano w tej przeglądarce");
    } catch {
      setStatus("Nie udało się zapisać — sprawdź ustawienia przeglądarki");
    }
  };

  const copy = async () => {
    const ok = await writeClipboard(JSON.stringify(config, null, 2));
    setCopied(ok);
    setStatus(ok ? "Konfiguracja skopiowana do schowka" : "Nie udało się skopiować");
    setTimeout(() => setCopied(false), 2500);
  };

  const reset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignorujemy
    }
    const base = themeById(initialTemplate);
    setThemeId(base.id);
    setTokens({ ...base.tokens });
    setContent({ ...base.content, nav: [...base.content.nav], trust: [...base.content.trust] });
    setSections({ ...DEFAULT_SECTIONS });
    setDevice("desktop");
    setStatus("Przywrócono ustawienia szablonu");
  };

  return (
    <div className="grid gap-5 text-ink lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[370px_minmax(0,1fr)]">
      <aside className="space-y-3">
        <div className="rounded-2xl border border-ink/10 bg-white/75 p-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-steel">Szablon</p>
            <span className="rounded-full bg-ink/[0.055] px-2 py-0.5 font-mono text-[8px] text-steel">{theme.name}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {STORE_THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseTheme(item.id)}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors",
                  item.id === themeId ? "border-ink bg-ink text-paper" : "border-ink/10 bg-white/60 text-ink hover:border-ink/30",
                )}
              >
                <span className="flex gap-0.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full border border-black/10" style={{ backgroundColor: item.tokens.bg }} />
                  <span className="size-2.5 rounded-full border border-black/10" style={{ backgroundColor: item.tokens.accent }} />
                </span>
                <span className="truncate text-[10.5px] font-semibold">{item.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/75 p-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-steel">Treść</p>
          <div className="mt-3 space-y-2.5">
            <Field label="Nazwa sklepu" htmlFor="store-name">
              <Input id="store-name" value={content.storeName} onChange={(event) => updateContent("storeName", event.target.value)} className="h-9 text-[12px]" />
            </Field>
            <Field label="Nagłówek" htmlFor="store-headline" hint="Enter = nowa linia">
              <Textarea
                id="store-headline"
                value={content.headline}
                onChange={(event) => updateContent("headline", event.target.value)}
                className="min-h-[64px] text-[12px]"
                rows={3}
              />
            </Field>
            <Field label="Podtytuł" htmlFor="store-sub">
              <Textarea id="store-sub" value={content.sub} onChange={(event) => updateContent("sub", event.target.value)} className="min-h-[56px] text-[12px]" rows={2} />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="CTA" htmlFor="store-cta">
                <Input id="store-cta" value={content.cta} onChange={(event) => updateContent("cta", event.target.value)} className="h-9 text-[12px]" />
              </Field>
              <Field label="Drugie CTA" htmlFor="store-cta2">
                <Input id="store-cta2" value={content.secondaryCta} onChange={(event) => updateContent("secondaryCta", event.target.value)} className="h-9 text-[12px]" />
              </Field>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/75 p-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-steel">Paleta</p>
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {PALETTES.map((palette) => (
              <button
                key={palette.id}
                type="button"
                onClick={() => applyPalette(palette.id)}
                title={palette.name}
                aria-label={`Paleta ${palette.name}`}
                className="group overflow-hidden rounded-lg border border-ink/10 bg-white p-1 transition-transform hover:-translate-y-0.5"
              >
                <span className="flex h-9 overflow-hidden rounded-md" aria-hidden="true">
                  <span className="flex-1" style={{ backgroundColor: palette.tokens.bg }} />
                  <span className="flex-1" style={{ backgroundColor: palette.tokens.accent }} />
                  <span className="flex-1" style={{ backgroundColor: palette.tokens.ink }} />
                </span>
                <span className="mt-1 block truncate text-center text-[7.5px] font-semibold text-steel group-hover:text-ink">{palette.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {(
              [
                ["bg", "Tło"],
                ["ink", "Tekst"],
                ["accent", "Akcent"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-[9.5px] font-semibold text-steel">{label}</span>
                <span className="flex items-center gap-1.5 rounded-lg border border-ink/10 bg-white px-1.5 py-1">
                  <input
                    type="color"
                    value={tokens[key]}
                    onChange={(event) => setColor(key, event.target.value)}
                    className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    aria-label={`Kolor: ${label}`}
                  />
                  <span className="truncate font-mono text-[8px] uppercase text-steel">{tokens[key]}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/75 p-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-steel">Kształt i typografia</p>

          <div className="mt-3 flex gap-1 rounded-lg bg-ink/[0.045] p-1">
            {FONT_OPTIONS.map((font) => (
              <button
                key={font.id}
                type="button"
                onClick={() => setTokens((current) => ({ ...current, font: font.id }))}
                className={cn(
                  "flex-1 rounded-md px-1.5 py-1.5 text-[10px] font-semibold transition-colors",
                  tokens.font === font.id ? "bg-white text-ink shadow-sm" : "text-steel hover:text-ink",
                  font.className,
                )}
              >
                {font.label}
              </button>
            ))}
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-steel">Zaokrąglenia</span>
              <span className="font-mono text-[9px] text-ink">{tokens.radius} px</span>
            </div>
            <input
              type="range"
              min={0}
              max={26}
              value={tokens.radius}
              onChange={(event) => setTokens((current) => ({ ...current, radius: Number(event.target.value) }))}
              className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink/15 accent-[var(--color-accent)]"
              aria-label="Promień zaokrąglenia"
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="block">
              <span className="mb-1 block text-[9.5px] font-semibold text-steel">Gęstość</span>
              <select
                value={tokens.density}
                onChange={(event) => setTokens((current) => ({ ...current, density: event.target.value as Density }))}
                className="h-8 w-full rounded-lg border border-ink/12 bg-white px-2 text-[10.5px]"
              >
                <option value="compact">Kompaktowa</option>
                <option value="comfortable">Przestronna</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[9.5px] font-semibold text-steel">Hero</span>
              <select
                value={tokens.hero}
                onChange={(event) => setTokens((current) => ({ ...current, hero: event.target.value as HeroLayout }))}
                className="h-8 w-full rounded-lg border border-ink/12 bg-white px-2 text-[10.5px]"
              >
                {HERO_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="col-span-2 block">
              <span className="mb-1 block text-[9.5px] font-semibold text-steel">Układ strony</span>
              <select
                value={tokens.layout}
                onChange={(event) => setTokens((current) => ({ ...current, layout: event.target.value as ThemeTokens["layout"] }))}
                className="h-8 w-full rounded-lg border border-ink/12 bg-white px-2 text-[10.5px]"
              >
                {LAYOUT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="col-span-2 block">
              <span className="mb-1 block text-[9.5px] font-semibold text-steel">Karty produktów</span>
              <select
                value={tokens.card}
                onChange={(event) => setTokens((current) => ({ ...current, card: event.target.value as CardStyle }))}
                className="h-8 w-full rounded-lg border border-ink/12 bg-white px-2 text-[10.5px]"
              >
                {CARD_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/75 p-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-steel">Sekcje</p>
          <div className="mt-2.5 space-y-2">
            {(
              [
                ["trust", "Pasek zaufania"],
                ["categories", "Kategorie"],
                ["reviews", "Opinia klienta"],
                ["newsletter", "Newsletter"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium">{label}</span>
                <Switch
                  size="sm"
                  checked={sections[key]}
                  onChange={(value) => setSections((current) => ({ ...current, [key]: value }))}
                  label={label}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/75 p-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={save} className="flex-1">
              <Save className="size-3.5" aria-hidden="true" />
              Zapisz
            </Button>
            <Button size="sm" variant="outline" onClick={copy}>
              {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
              {copied ? "Skopiowano" : "Kopiuj JSON"}
            </Button>
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold text-steel underline-offset-2 hover:text-ink hover:underline"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Przywróć szablon
          </button>
          <p className="mt-3 min-h-4 text-[10px] leading-snug text-steel">
            {status ?? (loaded ? "Zmiany widoczne na żywo. Zapis zostaje w tej przeglądarce." : "Wczytywanie zapisu…")}
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-[84px] z-20 flex flex-wrap items-center gap-2 rounded-t-2xl border border-ink/10 bg-white/80 px-3 py-2.5 backdrop-blur">
          <div className="flex items-center gap-2">
            <Link href="/platforma/szablony" className="grid size-8 place-items-center rounded-full border border-ink/10 text-steel hover:text-ink" aria-label="Wróć do szablonów">
              <ArrowLeft className="size-3.5" />
            </Link>
            <div>
              <p className="text-[11.5px] font-semibold">Podgląd na żywo</p>
              <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel">{theme.name} · {device === "mobile" ? "390 px" : "desktop"}</p>
            </div>
          </div>
          <div className="ml-auto flex rounded-full bg-ink/[0.055] p-1">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              aria-pressed={device === "desktop"}
              className={cn("flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-semibold", device === "desktop" ? "bg-white text-ink shadow-sm" : "text-steel")}
            >
              <Monitor className="size-3" aria-hidden="true" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              aria-pressed={device === "mobile"}
              className={cn("flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-semibold", device === "mobile" ? "bg-white text-ink shadow-sm" : "text-steel")}
            >
              <Smartphone className="size-3" aria-hidden="true" />
              Mobile
            </button>
          </div>
        </div>

        <div className="rounded-b-2xl border border-t-0 border-ink/10 bg-[#E4E7F3] p-3 sm:p-5">
          <div className={cn("mx-auto overflow-hidden rounded-xl border border-ink/15 bg-white shadow-[0_30px_80px_-40px_rgba(11,14,18,.5)] transition-all", device === "mobile" ? "w-[390px] max-w-full" : "w-full")}>
            <StorePreview theme={theme} tokens={tokens} content={content} sections={sections} device={device} chrome />
          </div>
          <p className="mt-3 text-center font-mono text-[8.5px] uppercase tracking-[0.12em] text-steel/80">
            To demo edytora. W pełnej wersji zmiany zapisują się w sklepie i mają historię wersji.
          </p>
        </div>
      </div>
    </div>
  );
}
