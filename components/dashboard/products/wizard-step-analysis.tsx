"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress, Skeleton } from "@/components/ui/misc";
import { AiStateBadge } from "@/components/dashboard/status";
import { InlineAlert, Panel } from "@/components/dashboard/ui";
import type { ProductAnalysis } from "@/lib/ai/product";
import { CATEGORY_MAP } from "@/lib/catalog";
import { formatPLN } from "@/lib/utils";

export const ANALYSIS_PIPELINE = [
  "Analiza zdjęć i OCR tabliczki",
  "Weryfikacja numeru OEM w katalogu",
  "Dopasowanie pojazdu i kompatybilności",
  "Wycena rynkowa i marża",
  "Opis sprzedażowy i SEO",
];

export function WizardStepAnalysis({
  analysis,
  analyzing,
  stage,
  error,
  aiMode,
  onBack,
  onRetry,
  onNext,
}: {
  analysis: ProductAnalysis | null;
  analyzing: boolean;
  stage: number;
  error: string | null;
  aiMode: "loading" | "live" | "demo";
  onBack: () => void;
  onRetry: () => void;
  onNext: () => void;
}) {
  const aiState = analysis ? (analysis.oemVerified ? (analysis.confidence >= 80 ? "verified" : "to-verify") : "to-verify") : "to-verify";

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)]">
        <Panel
          title="Pipeline agenta"
          subtitle={analyzing ? "Trwa analiza — zwykle 2–8 s" : analysis ? "Zakończono analizę" : "Oczekiwanie na dane"}
          action={
            <Badge tone={aiMode === "live" ? "success" : aiMode === "demo" ? "warning" : "neutral"} dot>
              {aiMode === "live" ? "Live" : aiMode === "demo" ? "Demo" : "AI"}
            </Badge>
          }
        >
          <ol className="relative space-y-0">
            {ANALYSIS_PIPELINE.map((label, index) => {
              const done = Boolean(analysis) || (!error && index < stage);
              const active = !analysis && !error && analyzing && index === stage;
              const failed = Boolean(error) && index === Math.max(0, stage);
              return (
                <li key={label} className="relative flex gap-3 pb-5 last:pb-0">
                  {index < ANALYSIS_PIPELINE.length - 1 && (
                    <span
                      className={done ? "absolute left-[11px] top-6 h-[calc(100%-16px)] w-px bg-moss/30" : "absolute left-[11px] top-6 h-[calc(100%-16px)] w-px bg-ink/10"}
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      done
                        ? "relative z-10 grid size-[23px] shrink-0 place-items-center rounded-full bg-moss text-white"
                        : active
                          ? "relative z-10 grid size-[23px] shrink-0 place-items-center rounded-full bg-accent text-white"
                          : failed
                            ? "relative z-10 grid size-[23px] shrink-0 place-items-center rounded-full bg-rust text-white"
                            : "relative z-10 grid size-[23px] shrink-0 place-items-center rounded-full border border-ink/15 bg-white font-mono text-[9px] text-steel"
                    }
                  >
                    {done ? (
                      <Check className="size-3.5" />
                    ) : active ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : failed ? (
                      <AlertTriangle className="size-3.5" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className={done || active ? "text-[12px] font-semibold text-ink" : "text-[12px] font-medium text-steel"}>{label}</p>
                    <p className="mt-0.5 text-[10px] text-steel-light">
                      {done
                        ? "Zakończono"
                        : active
                          ? "Przetwarzanie…"
                          : failed
                            ? "Przerwano"
                            : "W kolejce"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 rounded-xl border border-ink/8 bg-paper/50 px-3 py-2.5 text-[10px] leading-relaxed text-steel">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              <Sparkles className="size-3.5" />
              Product AI
            </p>
            <p className="mt-1">
              Agent przygotowuje treść i wycenę, ale nie podejmuje decyzji o zgodności. Każdą publikację zatwierdza
              pracownik.
            </p>
          </div>
        </Panel>

        <div className="space-y-5">
          {error && (
            <InlineAlert
              tone="danger"
              title="Analiza nie powiodła się"
              action={
                <Button variant="outline" size="sm" className="h-8 gap-1.5 px-3 text-[11px]" onClick={onRetry}>
                  <RefreshCw className="size-3.5" />
                  Spróbuj ponownie
                </Button>
              }
            >
              {error}
            </InlineAlert>
          )}

          {!analysis && analyzing && (
            <Panel title="Przygotowujemy kartę produktu" subtitle="Wynik pojawi się po zakończeniu pipeline'u">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-6 w-3/4" />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </div>
                <Skeleton className="h-24" />
                <div className="flex items-center gap-2 text-[11px] text-steel">
                  <Loader2 className="size-3.5 animate-spin" />
                  Agent analizuje dane wejściowe…
                </div>
              </div>
            </Panel>
          )}

          {!analysis && !analyzing && !error && (
            <Panel title="Brak wyniku" subtitle="Wróć do danych i uruchom analizę">
              <p className="text-[12px] text-steel">Po uruchomieniu analizy zobaczysz tutaj tytuł, wycenę, opis i uwagi agenta.</p>
              <div className="mt-4">
                <Button variant="outline" size="sm" onClick={onBack} className="h-9 gap-1.5 px-3 text-[12px]">
                  <ArrowLeft className="size-3.5" />
                  Wróć do danych
                </Button>
              </div>
            </Panel>
          )}

          {analysis && (
            <>
              <Panel
                title="Wynik analizy AI"
                subtitle="Do zatwierdzenia przez pracownika"
                action={
                  <div className="flex items-center gap-1.5">
                    <Badge tone={analysis.source === "deepseek" ? "info" : "warning"}>
                      {analysis.source === "deepseek" ? "DeepSeek" : "Demo"}
                    </Badge>
                    <AiStateBadge state={aiState} confidence={analysis.confidence} />
                  </div>
                }
              >
                <div className="space-y-4">
                  <div>
                    <p className="u-label text-[8.5px] text-steel-light">Proponowany tytuł</p>
                    <p className="mt-1.5 font-display text-[18px] font-semibold leading-snug tracking-[-0.02em]">{analysis.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge tone="neutral">{CATEGORY_MAP[analysis.category].label}</Badge>
                      {analysis.side && <Badge tone="outline">Strona: {analysis.side}</Badge>}
                      {analysis.color && <Badge tone="outline">Kolor: {analysis.color}</Badge>}
                      <Badge tone="outline">Stan {analysis.conditionGrade}</Badge>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr]">
                    <div className="rounded-xl border border-ink/8 bg-paper/40 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="u-label text-[8.5px] text-steel-light">Sugerowana cena</p>
                        <span className="font-mono text-[9px] text-steel-light">
                          {formatPLN(analysis.estimatedPrice.min)} – {formatPLN(analysis.estimatedPrice.max)}
                        </span>
                      </div>
                      <p className="mt-1.5 font-display text-[26px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                        {formatPLN(analysis.estimatedPrice.suggested)}
                      </p>
                      <p className="mt-2 text-[10px] leading-relaxed text-steel">{analysis.estimatedPrice.rationale}</p>
                    </div>
                    <div className="rounded-xl border border-ink/8 bg-paper/40 p-3.5">
                      <p className="u-label text-[8.5px] text-steel-light">Pewność analizy</p>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="font-display text-[26px] font-semibold leading-none tabular-nums">{analysis.confidence}%</span>
                        <div className="flex-1">
                          <Progress value={analysis.confidence} tone={analysis.confidence >= 80 ? "success" : "warning"} />
                        </div>
                      </div>
                      <p className="mt-2 text-[10px] leading-relaxed text-steel">
                        {analysis.confidence >= 80
                          ? "Wysoka pewność — nadal wymagane potwierdzenie OEM przez pracownika."
                          : "Poniżej progu 80% — obowiązkowa weryfikacja ręczna przed publikacją."}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-ink/8 p-3">
                      <p className="u-label text-[8.5px] text-steel-light">Numer OEM</p>
                      <p className="mt-1 font-mono text-[13px] font-semibold">{analysis.oem || "— brak —"}</p>
                      {analysis.oemAlt.length > 0 && (
                        <p className="mt-1 font-mono text-[9.5px] text-steel-light">Alternatywne: {analysis.oemAlt.join(", ")}</p>
                      )}
                      <p className="mt-1.5 flex items-center gap-1 text-[10px] text-steel">
                        <ShieldCheck className={analysis.oemVerified ? "size-3 text-moss" : "size-3 text-amber"} />
                        {analysis.oemVerified ? "Znaleziono w historii katalogu" : "Niepotwierdzony w katalogu"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-ink/8 p-3">
                      <p className="u-label text-[8.5px] text-steel-light">Kompatybilność</p>
                      {analysis.fitment.length ? (
                        <ul className="mt-1 space-y-0.5 text-[10.5px] text-steel">
                          {analysis.fitment.slice(0, 3).map((fit, index) => (
                            <li key={index} className="truncate">
                              {fit.make} {fit.model} · {fit.years}
                              {fit.engine ? ` · ${fit.engine}` : ""}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-[10.5px] text-amber">Brak potwierdzonej kompatybilności — nie zgadujemy.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="u-label text-[8.5px] text-steel-light">Opis</p>
                    <div className="mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-ink/8 bg-paper/40 p-3">
                      <p className="whitespace-pre-line text-[11.5px] leading-relaxed text-steel">{analysis.description}</p>
                    </div>
                    <p className="mt-1 text-[9.5px] text-steel-light">SEO: {analysis.seo.title}</p>
                  </div>

                  {analysis.notes.length > 0 && (
                    <div>
                      <p className="u-label text-[8.5px] text-steel-light">Uwagi agenta</p>
                      <ul className="mt-1.5 space-y-1.5">
                        {analysis.notes.map((note, index) => (
                          <li key={index} className="flex items-start gap-2 text-[11px] leading-relaxed text-steel">
                            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-amber" />
                            {note}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/6 pt-3 text-[9.5px] text-steel-light">
                    <span className="font-mono">
                      {analysis.source === "deepseek" ? `Model: ${analysis.provider.model}` : "Źródło: lokalny generator demo"}
                      {analysis.provider.latencyMs ? ` · ${analysis.provider.latencyMs} ms` : ""}
                    </span>
                    <span>adapter wizji: {analysis.visionSource}</span>
                  </div>
                </div>
              </Panel>

              {(analysis.source === "demo" || analysis.visionSource === "demo") && (
                <InlineAlert tone="warning" title="DeepSeek nie analizuje obrazów">
                  Warstwa vision jest adapterem demonstracyjnym — zdjęcia nie są rozpoznawane przez model.{" "}
                  {analysis.source === "demo"
                    ? "Treść i wycena pochodzą z lokalnego generatora reguł, nie z modelu DeepSeek."
                    : "Opis wygenerował DeepSeek na podstawie danych tekstowych."}{" "}
                  Zgodność OEM i stan części potwierdza pracownik.
                </InlineAlert>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white/70 px-4 py-3.5">
        <Button variant="outline" size="sm" onClick={onBack} disabled={analyzing} className="h-10 gap-1.5 px-4 text-[12px]">
          <ArrowLeft className="size-3.5" />
          Dane produktu
        </Button>
        <div className="flex items-center gap-2">
          {(analysis || error) && !analyzing && (
            <Button variant="ghost" size="sm" onClick={onRetry} className="h-10 gap-1.5 px-3 text-[12px]">
              <RefreshCw className="size-3.5" />
              Analizuj ponownie
            </Button>
          )}
          <Button
            size="sm"
            onClick={onNext}
            disabled={!analysis || analyzing}
            className="h-10 gap-2 px-5 text-[12.5px]"
          >
            Zatwierdź dane
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
