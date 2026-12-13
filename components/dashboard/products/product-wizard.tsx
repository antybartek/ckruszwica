"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  PackagePlus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { ProductStatusBadge, Channels } from "@/components/dashboard/status";
import { InlineAlert } from "@/components/dashboard/ui";
import { cn, formatPLN } from "@/lib/utils";
import type { Product } from "@/lib/types";
import type { ProductAnalysis } from "@/lib/ai/product";
import { ANALYSIS_PIPELINE, WizardStepAnalysis } from "./wizard-step-analysis";
import { WizardStepData } from "./wizard-step-data";
import { WizardStepPublish } from "./wizard-step-publish";
import {
  EMPTY_WIZARD_DATA,
  buildDraftFromAnalysis,
  resolveImage,
  type PublishDraft,
  type UploadPreview,
  type WizardData,
} from "./wizard-types";

const STEPS = [
  { number: 1, label: "Zdjęcia i dane", hint: "OEM, pojazd, stan" },
  { number: 2, label: "Analiza AI", hint: "Product AI i wycena" },
  { number: 3, label: "Zatwierdzenie", hint: "Publikacja lub szkic" },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function ProductWizard() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [data, setData] = useState<WizardData>(EMPTY_WIZARD_DATA);
  const [uploads, setUploads] = useState<UploadPreview[]>([]);
  const [sample, setSample] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<"loading" | "live" | "demo">("loading");
  const [analysis, setAnalysis] = useState<ProductAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [stage, setStage] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<PublishDraft | null>(null);
  const [creating, setCreating] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [created, setCreated] = useState<Product | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/ai/status", { cache: "no-store" })
      .then((response) => response.json())
      .then((body: { mode?: string }) => {
        if (active) setAiMode(body.mode === "live" ? "live" : "demo");
      })
      .catch(() => {
        if (active) setAiMode("demo");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      for (const url of urlsRef.current) URL.revokeObjectURL(url);
    };
  }, []);

  const updateData = (patch: Partial<WizardData>) => {
    setData((previous) => ({ ...previous, ...patch }));
    if (error) setError(null);
  };

  const addFiles = (files: FileList | File[]) => {
    const incoming = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (!incoming.length) {
      setError("Wybierz pliki graficzne (JPG, PNG, WebP).");
      return;
    }
    const room = Math.max(0, 8 - uploads.length);
    if (room === 0) {
      setError("Możesz dodać maksymalnie 8 zdjęć.");
      return;
    }
    const previews: UploadPreview[] = incoming.slice(0, room).map((file) => {
      const url = URL.createObjectURL(file);
      urlsRef.current.push(url);
      return {
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        url,
      };
    });
    setUploads((previous) => [...previous, ...previews]);
    setError(null);
  };

  const removeUpload = (id: string) => {
    const target = uploads.find((upload) => upload.id === id);
    if (target) {
      URL.revokeObjectURL(target.url);
      urlsRef.current = urlsRef.current.filter((url) => url !== target.url);
    }
    setUploads((previous) => previous.filter((upload) => upload.id !== id));
  };

  const validationMessage = () => {
    if (!uploads.length && !sample) return "Dodaj co najmniej jedno zdjęcie albo wybierz wizualizację poglądową.";
    if (!data.oem.trim() && !data.model.trim() && !data.notes.trim())
      return "Podaj numer OEM albo markę, model lub uwagi — bez tego agent nie ma danych do analizy.";
    return null;
  };

  const handleAnalyze = () => {
    const message = validationMessage();
    if (message) {
      setError(message);
      return;
    }
    void runAnalysis();
  };

  const runAnalysis = async () => {
    setError(null);
    setStep(2);
    setAnalyzing(true);
    setStage(0);
    setAnalysis(null);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000);

    const request = fetch("/api/ai/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        oem: data.oem.trim(),
        vehicle: {
          make: data.make,
          model: data.model,
          year: data.year,
          engine: data.engine,
          vin: data.vin,
        },
        notes: data.notes,
        category: data.category || undefined,
        side: data.side === "lewa" || data.side === "prawa" ? data.side : null,
        color: data.color,
        partBrand: data.partBrand,
        grade: data.grade,
        imageCount: uploads.length + (sample ? 1 : 0),
      }),
    }).then(async (response) => {
      const body = (await response.json().catch(() => null)) as { analysis?: ProductAnalysis; error?: string } | null;
      if (!response.ok || !body?.analysis) throw new Error(body?.error ?? "Serwer nie zwrócił wyniku analizy.");
      return body.analysis;
    });

    let result: ProductAnalysis | undefined;
    let failure: unknown;
    const settled = request.then(
      (value) => {
        result = value;
      },
      (reason) => {
        failure = reason;
      },
    );

    for (let index = 0; index < ANALYSIS_PIPELINE.length; index += 1) {
      setStage(index);
      await delay(560);
    }
    await settled;
    clearTimeout(timeout);

    if (failure || !result) {
      const message =
        failure instanceof DOMException && failure.name === "AbortError"
          ? "Analiza trwała zbyt długo (limit 45 s). Spróbuj ponownie lub uzupełnij mniej danych."
          : failure instanceof Error
            ? failure.message
            : "Nie udało się wykonać analizy. Spróbuj ponownie.";
      setError(message);
      setStage(-1);
      setAnalyzing(false);
      return;
    }

    setAnalysis(result);
    setDraft(null);
    setStage(ANALYSIS_PIPELINE.length);
    setAnalyzing(false);
  };

  const goToPublish = () => {
    if (!analysis) return;
    const currentAnalysis = analysis;
    setDraft((previous) => previous ?? buildDraftFromAnalysis(currentAnalysis, data));
    setPublishError(null);
    setStep(3);
  };

  const createProduct = async (publish: boolean) => {
    if (!draft) return;
    setPublishError(null);

    const title = draft.title.trim();
    if (!title) return setPublishError("Tytuł produktu jest wymagany.");
    if (!draft.oem.trim()) return setPublishError("Numer OEM jest wymagany, aby zapisać produkt. Uzupełnij go w danych.");
    const price = Number(draft.price.replace(",", "."));
    if (!Number.isFinite(price) || price <= 0) return setPublishError("Cena musi być liczbą większą od zera.");
    const compareRaw = draft.compareAtPrice.trim();
    const compare = compareRaw ? Number(compareRaw.replace(",", ".")) : null;
    if (compareRaw && (compare === null || !Number.isFinite(compare) || compare <= 0))
      return setPublishError("Cena przekreślona musi być poprawną liczbą większą od zera.");
    if (publish && !draft.channels.store && !draft.channels.allegro && !draft.channels.social)
      return setPublishError("Wybierz co najmniej jeden kanał publikacji (Sklep, Allegro lub Social media).");

    setCreating(true);
    try {
      const image = resolveImage(sample, draft.category);
      const donor =
        data.make || data.model
          ? {
              make: data.make || "—",
              model: data.model || "—",
              generation: "",
              years: data.year || "—",
              engine: data.engine || "—",
              vin: data.vin || undefined,
            }
          : null;
      const ai = {
        confidence: analysis?.confidence ?? 55,
        oemVerified: analysis?.oemVerified ?? false,
        state: analysis?.oemVerified && analysis.confidence >= 80 ? ("verified" as const) : ("to-verify" as const),
        notes: analysis?.notes ?? ["Produkt zatwierdzony ręcznie w kreatorze — brak analizy AI."],
        analyzedAt: analysis ? new Date().toISOString() : undefined,
      };

      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          shortTitle: draft.shortTitle.trim() || title,
          category: draft.category,
          oem: draft.oem.trim().toUpperCase(),
          oemAlt: analysis?.oemAlt ?? [],
          brand: draft.brand.trim() || data.make || "Do uzupełnienia",
          partBrand: draft.partBrand.trim() || undefined,
          donor,
          conditionGrade: draft.conditionGrade,
          condition: "used",
          side: draft.side || null,
          color: draft.color || null,
          price: Math.round(price),
          compareAtPrice: compare !== null && Number.isFinite(compare) ? Math.round(compare) : null,
          description: draft.description,
          shortDescription: draft.shortDescription,
          specs: draft.specs.filter((spec) => spec.label.trim() && spec.value.trim()),
          fitment: draft.fitment.filter((fit) => fit.make.trim() && fit.model.trim()),
          damageNotes: draft.damageNotes.filter((note) => note.trim()),
          images: [image],
          location: draft.location || "Nowe przyjęcie",
          channels: draft.channels,
          publish,
          ai,
        }),
      });
      const body = (await response.json().catch(() => null)) as { product?: Product; error?: string } | null;
      if (!response.ok || !body?.product) throw new Error(body?.error ?? "Nie udało się zapisać produktu.");
      setCreated(body.product);
      setStep(4);
      router.refresh();
    } catch (reason) {
      setPublishError(reason instanceof Error ? reason.message : "Nie udało się zapisać produktu.");
    } finally {
      setCreating(false);
    }
  };

  const resetWizard = () => {
    for (const url of urlsRef.current) URL.revokeObjectURL(url);
    urlsRef.current = [];
    setUploads([]);
    setSample(null);
    setData(EMPTY_WIZARD_DATA);
    setAnalysis(null);
    setDraft(null);
    setCreated(null);
    setError(null);
    setPublishError(null);
    setStage(-1);
    setAnalyzing(false);
    setStep(1);
  };

  const imageSrc = draft ? resolveImage(sample, draft.category) : resolveImage(sample, data.category);

  return (
    <div className="space-y-5">
      <Stepper step={step} onNavigate={(target) => setStep(target)} disabled={creating || analyzing || step === 4} />

      {step === 1 && (
        <WizardStepData
          data={data}
          onChange={updateData}
          uploads={uploads}
          onAddFiles={addFiles}
          onRemove={removeUpload}
          sample={sample}
          onSample={(src) => {
            setSample(src);
            setError(null);
          }}
          aiMode={aiMode}
          error={error}
          analyzing={analyzing}
          onAnalyze={handleAnalyze}
        />
      )}

      {step === 2 && (
        <WizardStepAnalysis
          analysis={analysis}
          analyzing={analyzing}
          stage={stage}
          error={error}
          aiMode={aiMode}
          onBack={() => {
            setError(null);
            setStep(1);
          }}
          onRetry={() => {
            if (validationMessage()) {
              setStep(1);
              setError(validationMessage());
              return;
            }
            void runAnalysis();
          }}
          onNext={goToPublish}
        />
      )}

      {step === 3 && draft && (
        <WizardStepPublish
          draft={draft}
          onChange={(patch) => setDraft((previous) => (previous ? { ...previous, ...patch } : previous))}
          onCreate={(publish) => void createProduct(publish)}
          creating={creating}
          error={publishError}
          confidence={analysis?.confidence ?? 55}
          imageSrc={imageSrc}
          onBack={() => {
            setPublishError(null);
            setStep(2);
          }}
        />
      )}

      {step === 3 && !draft && (
        <InlineAlert tone="warning" title="Brak danych do zatwierdzenia">
          Wróć do analizy i zatwierdź wynik AI, aby przejść do publikacji.
        </InlineAlert>
      )}

      {step === 4 && created && <WizardSuccess product={created} onReset={resetWizard} />}

      <div className="flex items-start gap-2 rounded-xl border border-ink/8 bg-white/50 px-3.5 py-3 text-[10.5px] leading-relaxed text-steel">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-moss" />
        <p>
          AI wspiera pracownika, ale nie decyduje o zgodności części. Numer OEM, kompatybilność i stan muszą zostać
          zweryfikowane w katalogu producenta. Publikacja następuje wyłącznie po Twoim zatwierdzeniu.
        </p>
      </div>
    </div>
  );
}

function Stepper({ step, onNavigate, disabled }: { step: number; onNavigate: (step: number) => void; disabled: boolean }) {
  return (
    <div className="rounded-2xl border border-ink/8 bg-white/70 px-3 py-3 sm:px-4">
      <ol className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        {STEPS.map((item, index) => {
          const completed = step > item.number;
          const current = step === item.number;
          return (
            <li key={item.number} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!disabled && completed) onNavigate(item.number);
                }}
                disabled={disabled || !completed}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "flex min-w-0 items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors",
                  completed && !disabled ? "hover:bg-ink/[0.03]" : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                    completed
                      ? "bg-moss text-white"
                      : current
                        ? "bg-accent text-white"
                        : "border border-ink/15 bg-white text-steel",
                  )}
                >
                  {completed ? <Check className="size-3.5" /> : item.number}
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] font-semibold leading-tight">{item.label}</span>
                  <span className="mt-0.5 block truncate text-[9.5px] text-steel">{item.hint}</span>
                </span>
              </button>
              {index < STEPS.length - 1 && <span className="ml-auto hidden h-px w-6 shrink-0 bg-ink/10 sm:block" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function WizardSuccess({ product, onReset }: { product: Product; onReset: () => void }) {
  const published = product.status === "active";
  return (
    <div className="rounded-2xl border border-ink/8 bg-white/85 p-5 sm:p-8">
      <div className="mx-auto max-w-xl text-center">
        <span className={cn("mx-auto grid size-14 place-items-center rounded-2xl", published ? "bg-moss-soft text-moss" : "bg-amber-soft text-amber")}>
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="mt-4 font-display text-[24px] font-semibold tracking-[-0.03em]">
          {published ? "Produkt opublikowany" : "Szkic zapisany do weryfikacji"}
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-steel">
          {published
            ? "Pozycja trafiła do wybranych kanałów. Agent Commerce AI zaktualizuje ofertę, a pracownik może ją jeszcze edytować."
            : "Produkt ma status „do weryfikacji”. Nie jest widoczny w sklepie ani na Allegro, dopóki nie opublikujesz go w edycji."}
        </p>

        <div className="mt-5 rounded-xl border border-ink/10 bg-paper/50 px-4 py-3">
          <p className="u-label text-[8.5px] text-steel-light">Nadane SKU</p>
          <p className="mt-1 font-mono text-[18px] font-semibold tracking-tight">{product.sku}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <ProductStatusBadge status={product.status} />
            <Badge tone="neutral">{formatPLN(product.price)}</Badge>
            <Channels channels={product.channels} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Link href={`/panel/produkty/${product.id}`} className={buttonStyles({ size: "sm", className: "h-10 gap-1.5 px-4 text-[12px]" })}>
            Otwórz w panelu
            <ChevronRight className="size-3.5" />
          </Link>
          {published && product.channels.store && (
            <Link
              href={`/sklep?q=${encodeURIComponent(product.sku ?? product.slug)}`}
              className={buttonStyles({ variant: "outline", size: "sm", className: "h-10 gap-1.5 px-4 text-[12px]" })}
            >
              Podgląd w sklepie
              <ExternalLink className="size-3.5" />
            </Link>
          )}
          <Button variant="ghost" size="sm" onClick={onReset} className="h-10 gap-1.5 px-3 text-[12px]">
            <PackagePlus className="size-3.5" />
            Dodaj kolejny
          </Button>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-steel-light">
          <Sparkles className="size-3" />
          Produkt zapisany w lokalnej bazie demo (data/db.json).
        </p>
      </div>
    </div>
  );
}
