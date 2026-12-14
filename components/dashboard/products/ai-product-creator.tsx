"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Sparkles, Upload, X } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";
import type { CategoryKey, ConditionGrade } from "@/lib/types";
import { ProductGallery } from "@/components/storefront/product-gallery";

interface ScanResult {
  id: string;
  images: { originals: string[] };
  analysis: {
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
    attributes: { label: string; value: string }[];
    shortDescription: string;
    description: string;
    allegroDescriptionHtml: string;
    seoKeywords: string[];
    categoryKey: CategoryKey;
    allegroCategoryPath: string;
    oemVisible: boolean;
    confidence: number;
  };
  price: { suggested: number; min: number; max: number; count: number; basis: string } | null;
  oemCheck: { found: boolean; count: number; example: string; front: string; hand: string; source: string } | null;
  oemWeb: { part: string; side: string; front: string; hand: string; oemMatch: boolean; brand: string; model: string; summary: string } | null;
  sideCorrectedFrom: { front: string; hand: string } | null;
  oemFromCodes?: boolean;
  oemFromUser?: boolean;
  oemCorrectedFrom?: string | null;
  dataFromCatalog?: boolean;
  catalogLookup?: boolean;
  usage?: { input: number; output: number };
}

const ALLEGRO_TAGS = new Set(["h1", "h2", "p", "ul", "ol", "li", "b"]);

/** Allegro w opisie dopuszcza tylko h1 h2 p ul ol li b — resztę usuwamy. */
function sanitizeHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<\/?([a-zA-Z0-9]+)[^>]*>/g, (match, tag: string) => {
      const name = tag.toLowerCase();
      if (!ALLEGRO_TAGS.has(name)) return "";
      return match.startsWith("</") ? `</${name}>` : `<${name}>`;
    });
}

export function AiProductCreator() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [meta, setMeta] = useState<{ name: string; size: number; width: number; height: number }[]>([]);
  const [notes, setNotes] = useState("");
  const [oemHint, setOemHint] = useState("");
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [saved, setSaved] = useState<{ id: string; sku: string } | null>(null);

  const [title, setTitle] = useState("");
  const [oem, setOem] = useState("");
  const [oemAlt, setOemAlt] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [yearRange, setYearRange] = useState("");
  const [category, setCategory] = useState<CategoryKey>("inne");
  const [allegroCategory, setAllegroCategory] = useState("");
  const [allegroCategories, setAllegroCategories] = useState<string[]>([]);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [sideFront, setSideFront] = useState<"" | "przód" | "tył">("");
  const [sideHand, setSideHand] = useState<"" | "lewa" | "prawa">("");
  const [color, setColor] = useState("");
  const [grade, setGrade] = useState<ConditionGrade>("B");
  const [price, setPrice] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [damageNotes, setDamageNotes] = useState("");
  const [attributes, setAttributes] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    fetch("/api/allegro/categories")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { categories?: string[] } | null) => {
        if (data?.categories?.length) setAllegroCategories(data.categories);
      })
      .catch(() => undefined);
  }, []);

  const categoryMatches = useMemo(() => {
    const query = allegroCategory.trim().toLowerCase();
    if (!query) return [] as string[];
    return allegroCategories.filter((item) => item.toLowerCase().includes(query)).slice(0, 80);
  }, [allegroCategory, allegroCategories]);

  const images = result ? result.images.originals : previews;
  const lowResolution = meta.some((item) => item.width > 0 && Math.min(item.width, item.height) < 500);

  const refreshMeta = async (next: File[]) => {
    const entries = await Promise.all(
      next.map(
        (file) =>
          new Promise<{ name: string; size: number; width: number; height: number }>((resolve) => {
            const url = URL.createObjectURL(file);
            const image = new Image();
            image.onload = () => {
              resolve({ name: file.name, size: file.size, width: image.naturalWidth, height: image.naturalHeight });
              URL.revokeObjectURL(url);
            };
            image.onerror = () => {
              resolve({ name: file.name, size: file.size, width: 0, height: 0 });
              URL.revokeObjectURL(url);
            };
            image.src = url;
          }),
      ),
    );
    setMeta(entries);
  };

  const addFiles = (list: FileList | File[]) => {
    const next = [...files, ...Array.from(list)].slice(0, 6);
    setFiles(next);
    setPreviews(next.map((file) => URL.createObjectURL(file)));
    void refreshMeta(next);
    setSaved(null);
  };

  const removeFile = (index: number) => {
    const next = files.filter((_, position) => position !== index);
    setFiles(next);
    setPreviews(next.map((file) => URL.createObjectURL(file)));
    void refreshMeta(next);
  };

  const analyze = async () => {
    setError(null);
    if (files.length === 0) {
      setError("Dodaj przynajmniej jedno zdjęcie.");
      return;
    }
    setScanning(true);
    try {
      const body = new FormData();
      files.forEach((file) => body.append("images", file));
      body.append("notes", notes);
      body.append("oemHint", oemHint);
      const response = await fetch("/api/ai/product/scan", { method: "POST", body });
      const data = (await response.json()) as ScanResult & { error?: string };
      if (!response.ok) throw new Error(data.error || "Analiza nie powiodła się.");
      setResult(data);

      const a = data.analysis;
      setTitle(a.title);
      setOem(a.oem);
      setOemAlt(a.oemAlt.join(", "));
      setBrand(a.brand);
      setModel(a.model);
      setYearRange(a.yearRange);
      setCategory(a.categoryKey);
      setAllegroCategory(a.allegroCategoryPath || "");
      setSideFront(a.sideFront || (a.side === "przód" || a.side === "tył" ? a.side : ""));
      setSideHand(a.sideHand || (a.side === "lewa" || a.side === "prawa" ? a.side : ""));
      setColor(a.color);
      setGrade(a.conditionGrade);
      setPrice(String(data.price?.suggested ?? ""));
      setShortDescription(a.shortDescription);
      setDescription(a.description);
      setDamageNotes(a.damageNotes.join("; "));
      setAttributes(a.attributes);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Analiza nie powiodła się.");
    } finally {
      setScanning(false);
    }
  };

  const titleWords = title.trim().split(/\s+/).filter(Boolean).length;
  const titleInvalid = title.trim().length < 12 || title.trim().length > 75 || titleWords < 3;

  const save = async (publish: boolean) => {
    if (!result) return;
    setError(null);
    if (titleInvalid) {
      setError("Tytuł Allegro musi mieć 12–75 znaków i minimum 3 słowa.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        shortTitle: title.trim(),
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        oem: oem.trim().toUpperCase(),
        oemAlt: oemAlt.split(",").map((item) => item.trim().toUpperCase()).filter(Boolean),
        brand: brand.trim() || "Do uzupełnienia",
        category,
        allegroCategoryPath: allegroCategory.trim(),
        price: Number(price),
        conditionGrade: grade,
        side: sideHand || sideFront || null,
        color: color.trim() || null,
        damageNotes: damageNotes.split(";").map((item) => item.trim()).filter(Boolean),
        specs: attributes.filter((item) => item.label.trim() && item.value.trim()),
        images,
        publish,
      };
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { product?: { id: string; sku: string }; error?: string };
      if (!response.ok) throw new Error(data.error || "Nie udało się zapisać produktu.");
      setSaved({ id: data.product!.id, sku: data.product!.sku });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Nie udało się zapisać produktu.");
    } finally {
      setSaving(false);
    }
  };

  const html = result ? sanitizeHtml(result.analysis.allegroDescriptionHtml) : "";

  return (
    <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
      <div className="space-y-4">
        <section className="rounded-2xl border border-ink/8 bg-white/80 p-4">
          <h2 className="text-[13px] font-semibold">1. Zdjęcia</h2>
          <p className="mt-0.5 text-[11.5px] text-steel">
            Dodaj 2–6 zdjęć części (przód, tył, etykieta z numerem, uszkodzenia). AI (DeepSeek) przeanalizuje zdjęcia i odczyta dane — bez edycji i bez usuwania tła.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => {
              if (event.target.files) addFiles(event.target.files);
              event.target.value = "";
            }}
          />

          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {previews.map((src, index) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-lg border border-ink/8 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  aria-label="Usuń zdjęcie"
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-ink/70 text-paper"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </div>
            ))}
            {files.length < 6 && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="grid aspect-square place-items-center rounded-lg border border-dashed border-ink/20 text-steel transition hover:border-ink/40 hover:text-ink"
              >
                <Upload className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {lowResolution && (
            <p className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-[11.5px] text-amber-900">
              Uwaga: co najmniej jedno zdjęcie ma małą rozdzielczość (
              {meta
                .filter((item) => item.width > 0 && Math.min(item.width, item.height) < 500)
                .map((item) => `${item.width}×${item.height}`)
                .join(", ")}{" "}
              px). AI może źle odczytać numery — użyj oryginalnych zdjęć, nie miniatur.
            </p>
          )}
          {meta.length > 0 && (
            <p className="mt-2 text-[10.5px] text-steel">
              Wgrane pliki: {meta.map((item) => `${item.width}×${item.height} (${Math.max(1, Math.round(item.size / 1024))} KB)`).join(" · ")}
            </p>
          )}
          <label className="mt-3 block">
            <span className="mb-1 block text-[11px] font-medium text-steel">Numer OEM (opcjonalnie — jeśli znasz; nadpisuje odczyt ze zdjęcia)</span>
            <input
              value={oemHint}
              onChange={(event) => setOemHint(event.target.value)}
              placeholder="np. 5N1941032AB"
              className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 font-mono text-[12px] outline-none focus:border-ink/30"
            />
          </label>
          <label className="mt-3 block">
            <span className="mb-1 block text-[11px] font-medium text-steel">Uwagi dla AI (opcjonalnie)</span>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
              placeholder="np. auto: VW Tiguan 2009, OEM 5N1941032AB, drobne rysy na kloszu"
              className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30"
            />
          </label>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={analyze}
              disabled={scanning || files.length === 0 || lowResolution}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-[12px] font-semibold text-paper disabled:opacity-50"
            >
              {scanning ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
              {scanning ? "Analizuję zdjęcia…" : "Analizuj zdjęcia"}
            </button>
            {scanning && <span className="text-[11.5px] text-steel">To może zająć 20–90 sekund…</span>}
          </div>

          {error && <p className="mt-3 rounded-lg bg-rust-soft px-3 py-2 text-[12px] text-rust">{error}</p>}

          {saved && (
            <div className="mt-3 rounded-lg bg-moss-soft px-3 py-2 text-[12px] text-moss">
              Zapisano produkt <strong>{saved.sku}</strong>.{" "}
              <Link href="/panel/produkty" className="font-semibold underline">
                Przejdź do listy
              </Link>
            </div>
          )}
        </section>

        {result && (
          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold">2. Dane z analizy — sprawdź i popraw</h2>
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[10.5px] text-steel">
                  pewność {Math.round(result.analysis.confidence * 100)}% · OEM {result.analysis.oemVisible ? "widoczny" : "nieczytelny"}
                </span>
                {result.oemCheck?.found && (
                  <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[10.5px] text-moss">
                    OEM potwierdzony w katalogu ({result.oemCheck.count})
                  </span>
                )}
                {result.oemCheck && !result.oemCheck.found && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10.5px] text-amber-900">
                    OEM nieznaleziony w katalogu — zweryfikuj
                  </span>
                )}
                {result.oemWeb?.oemMatch && (
                  <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[10.5px] text-moss">
                    OEM potwierdzony w sieci: {result.oemWeb.part || "część"}
                    {[result.oemWeb.hand, result.oemWeb.front].filter(Boolean).length > 0
                      ? ` (${[result.oemWeb.hand, result.oemWeb.front].filter(Boolean).join(" ")})`
                      : ""}
                  </span>
                )}
                {result.oemWeb && !result.oemWeb.oemMatch && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10.5px] text-amber-900">
                    OEM niepotwierdzony w wyszukiwaniu
                  </span>
                )}
                {result.catalogLookup === false && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10.5px] text-amber-900">
                    tryb bez katalogu — dane tylko z modelu
                  </span>
                )}
                {result.dataFromCatalog && (
                  <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[10.5px] text-moss">
                    dane z katalogu (OEM)
                  </span>
                )}
                {result.oemCorrectedFrom && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10.5px] text-amber-900">
                    OEM poprawiony z etykiety (z {result.oemCorrectedFrom})
                  </span>
                )}
                {result.oemFromUser && (
                  <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[10.5px] text-steel">OEM z formularza</span>
                )}
                {result.oemFromCodes && (
                  <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[10.5px] text-moss">
                    OEM z odczytu kodu (potwierdzony w katalogu)
                  </span>
                )}
                {!result.analysis.oem && result.analysis.visibleCodes?.length > 0 && (
                  <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[10.5px] text-steel">
                    widoczne kody: {result.analysis.visibleCodes.slice(0, 4).join(", ")}
                  </span>
                )}
                {result.usage && (
                  <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 font-mono text-[10px] text-steel">
                    AI: {result.usage.input}+{result.usage.output} tok
                  </span>
                )}
                {result.sideCorrectedFrom && (
                  <span className="rounded-full bg-ocean-soft px-2 py-0.5 text-[10.5px] text-ocean">
                    strona skorygowana: {[result.sideCorrectedFrom.hand, result.sideCorrectedFrom.front].filter(Boolean).join(" ") || "?"} →{" "}
                    {[result.analysis.sideHand, result.analysis.sideFront].filter(Boolean).join(" ") || "?"} (katalog/sieć)
                  </span>
                )}
              </span>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1 block text-[11px] font-medium text-steel">Tytuł (max 75 znaków)</span>
                <input
                  value={title}
                  maxLength={75}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30"
                />
                <span className="mt-1 flex items-center justify-between gap-2 text-[10px]">
                  <span className={title && titleInvalid ? "text-rust" : "text-steel"}>
                    {title && titleInvalid ? "Wymagane 12–75 znaków i minimum 3 słowa (zasady Allegro)." : ""}
                  </span>
                  <span className="font-mono text-steel">{title.length}/75</span>
                </span>
              </label>

              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Numer OEM</span>
                <input
                  value={oem}
                  onChange={(event) => setOem(event.target.value)}
                  className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 font-mono text-[12px] outline-none focus:border-ink/30"
                />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">OEM zamienniki (przecinkiem)</span>
                <input
                  value={oemAlt}
                  onChange={(event) => setOemAlt(event.target.value)}
                  className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 font-mono text-[12px] outline-none focus:border-ink/30"
                />
              </label>

              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Marka auta</span>
                <input value={brand} onChange={(event) => setBrand(event.target.value)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30" />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Model</span>
                <input value={model} onChange={(event) => setModel(event.target.value)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30" />
              </label>

              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Lata produkcji</span>
                <input value={yearRange} onChange={(event) => setYearRange(event.target.value)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30" />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Kolor</span>
                <input value={color} onChange={(event) => setColor(event.target.value)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30" />
              </label>

              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Kategoria sklepu</span>
                <select value={category} onChange={(event) => setCategory(event.target.value as CategoryKey)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30">
                  {CATEGORIES.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="relative sm:col-span-2">
                <span className="mb-1 flex items-center justify-between text-[11px] font-medium text-steel">
                  <span>Kategoria Allegro (pełna lista)</span>
                  <span className="text-[10px] font-normal text-steel/70">{allegroCategories.length.toLocaleString("pl-PL")} kategorii</span>
                </span>
                <input
                  value={allegroCategory}
                  autoComplete="off"
                  placeholder="np. lampy przednie, radio, zderzak, olej..."
                  onChange={(event) => {
                    setAllegroCategory(event.target.value);
                    setCategoryOpen(true);
                  }}
                  onFocus={() => setCategoryOpen(true)}
                  onBlur={() => window.setTimeout(() => setCategoryOpen(false), 180)}
                  className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30"
                />
                {categoryOpen && categoryMatches.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-auto rounded-xl border border-ink/10 bg-white shadow-lg">
                    {categoryMatches.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onMouseDown={(event) => {
                          event.preventDefault();
                          setAllegroCategory(item);
                          setCategoryOpen(false);
                        }}
                        className="block w-full px-3 py-1.5 text-left text-[11.5px] leading-snug hover:bg-ink/5"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Strona zabudowy (przód/tył) i bok (lewa/prawa)</span>
                <div className="grid grid-cols-2 gap-2">
                  <select value={sideFront} onChange={(event) => setSideFront(event.target.value as typeof sideFront)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30">
                    <option value="">strona —</option>
                    <option value="przód">przód</option>
                    <option value="tył">tył</option>
                  </select>
                  <select value={sideHand} onChange={(event) => setSideHand(event.target.value as typeof sideHand)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30">
                    <option value="">bok —</option>
                    <option value="lewa">lewa</option>
                    <option value="prawa">prawa</option>
                  </select>
                </div>
              </label>

              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">Stan (ocena)</span>
                <select value={grade} onChange={(event) => setGrade(event.target.value as ConditionGrade)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30">
                  <option value="A">A — bardzo dobry</option>
                  <option value="B">B — dobry</option>
                  <option value="C">C — do naprawy</option>
                </select>
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-medium text-steel">
                  Cena {result.price ? `(sugestia ${result.price.suggested} zł, ${result.price.min}–${result.price.max} zł)` : ""}
                </span>
                <input
                  type="number"
                  min={1}
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="mb-1 block text-[11px] font-medium text-steel">Krótki opis</span>
                <textarea value={shortDescription} onChange={(event) => setShortDescription(event.target.value)} rows={2} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30" />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1 block text-[11px] font-medium text-steel">Opis (strona)</span>
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30" />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1 block text-[11px] font-medium text-steel">Uwagi o uszkodzeniach / stanie (średnikiem)</span>
                <input value={damageNotes} onChange={(event) => setDamageNotes(event.target.value)} className="w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-[12px] outline-none focus:border-ink/30" />
              </label>
            </div>

            {attributes.length > 0 && (
              <div className="mt-4">
                <p className="mb-1.5 text-[11px] font-medium text-steel">Parametry (Allegro)</p>
                <div className="space-y-1.5">
                  {attributes.map((attribute, index) => (
                    <div key={`${attribute.label}-${index}`} className="grid grid-cols-[1fr_1.3fr] gap-2">
                      <input
                        value={attribute.label}
                        onChange={(event) =>
                          setAttributes((current) => current.map((item, position) => (position === index ? { ...item, label: event.target.value } : item)))
                        }
                        className="rounded-lg border border-ink/10 bg-white px-2.5 py-1.5 text-[11.5px] outline-none focus:border-ink/30"
                      />
                      <input
                        value={attribute.value}
                        onChange={(event) =>
                          setAttributes((current) => current.map((item, position) => (position === index ? { ...item, value: event.target.value } : item)))
                        }
                        className="rounded-lg border border-ink/10 bg-white px-2.5 py-1.5 text-[11.5px] outline-none focus:border-ink/30"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => save(false)}
                disabled={saving}
                className="h-10 rounded-xl border border-ink/15 bg-white px-4 text-[12px] font-semibold text-ink hover:bg-ink/5 disabled:opacity-50"
              >
                {saving ? "Zapisuję…" : "Zapisz jako szkic"}
              </button>
              <button
                type="button"
                onClick={() => save(true)}
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-[12px] font-semibold text-paper disabled:opacity-50"
              >
                <Check className="size-4" aria-hidden="true" /> Opublikuj na stronie
              </button>
            </div>
          </section>
        )}
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <div className="rounded-2xl border border-ink/8 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13px] font-semibold">Podgląd oferty Allegro</h2>
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10.5px] text-amber-900">
              mock — bez API Allegro
            </span>
          </div>

          {result ? (
            <>
              <ProductGallery images={images} alt={title || result.analysis.partName} />

              {meta.length > 0 && (
                <p className="mt-2 text-[10.5px] text-steel">
                  Źródło zdjęć: {meta.map((item) => `${item.width}×${item.height} px`).join(" · ")} — podgląd pokazuje
                  dokładnie wgrane pliki, bez zmian.
                </p>
              )}

              <h3 className="mt-4 text-[17px] font-semibold leading-snug text-ink">{title || result.analysis.partName}</h3>

              <div className="mt-2 flex items-end gap-3">
                <span className="text-[26px] font-semibold text-ink">{Number(price) > 0 ? `${Number(price)} zł` : "— zł"}</span>
                <span className="pb-1.5 text-[11px] text-steel">zawiera VAT · stan: Używany</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 text-[10.5px] text-steel">
                {["InPost Paczkomat", "DPD", "DHL", "Zwrot 14 dni", "Gwarancja 12 mies."].map((item) => (
                  <span key={item} className="rounded-full border border-ink/10 px-2 py-0.5">
                    {item}
                  </span>
                ))}
              </div>

              <dl className="mt-4 divide-y divide-ink/6 rounded-xl border border-ink/8 text-[11.5px]">
                {attributes.slice(0, 8).map((attribute) => (
                  <div key={attribute.label} className="flex justify-between gap-3 px-3 py-1.5">
                    <dt className="text-steel">{attribute.label}</dt>
                    <dd className="text-right text-ink">{attribute.value}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 px-3 py-1.5">
                  <dt className="text-steel">Stan</dt>
                  <dd className="text-ink">Używany</dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-ink/8 pt-3">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.1em] text-steel">Opis oferty</p>
                <div
                  className="prose prose-sm max-w-none text-[12px] leading-relaxed text-ink/85 [&_h2]:mt-3 [&_h2]:text-[13px] [&_h2]:font-semibold [&_li]:ml-4 [&_p]:mb-2 [&_ul]:list-disc"
                  // Treść wygenerowana przez AI jest sanityzowana (usunięte script/style/on*).
                  dangerouslySetInnerHTML={{ __html: html || `<p>${description}</p>` }}
                />
              </div>

              <p className="mt-3 text-[10.5px] text-steel">
                Kategoria Allegro: {allegroCategory || result.analysis.allegroCategoryPath || "do wyboru"} · sprzedawca: Auto-Maja Rafał Radomski ·{" "}
                {result.price ? `wycena: ${result.price.basis}` : "brak wyceny z katalogu"}
              </p>
            </>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 text-center text-[12px] text-steel">
              <Sparkles className="size-6 text-steel-light" aria-hidden="true" />
              <p>Dodaj zdjęcia i kliknij „Analizuj zdjęcia”. Tutaj pojawi się podgląd oferty Allegro z wygenerowanym tytułem, ceną i opisem.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
