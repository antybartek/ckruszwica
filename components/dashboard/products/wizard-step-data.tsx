"use client";

import { ArrowRight, ScanLine, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { InlineAlert, Panel } from "@/components/dashboard/ui";
import { CATEGORIES, MAKES, MODELS } from "@/lib/catalog";
import { ImageDropzone } from "./image-dropzone";
import { GRADE_OPTIONS, SIDE_OPTIONS, type UploadPreview, type WizardData } from "./wizard-types";
import type { CategoryKey } from "@/lib/types";

export function WizardStepData({
  data,
  onChange,
  uploads,
  onAddFiles,
  onRemove,
  sample,
  onSample,
  aiMode,
  error,
  analyzing,
  onAnalyze,
}: {
  data: WizardData;
  onChange: (patch: Partial<WizardData>) => void;
  uploads: UploadPreview[];
  onAddFiles: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  sample: string | null;
  onSample: (src: string | null) => void;
  aiMode: "loading" | "live" | "demo";
  error: string | null;
  analyzing: boolean;
  onAnalyze: () => void;
}) {
  const models = data.make ? MODELS[data.make] ?? [] : [];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
        <Panel
          title="Zdjęcia części"
          subtitle="Drag & drop, podgląd lokalny lub wizualizacja katalogowa"
          action={
            <Badge tone={aiMode === "live" ? "success" : aiMode === "demo" ? "warning" : "neutral"} dot>
              {aiMode === "loading" ? "Sprawdzam AI" : aiMode === "live" ? "DeepSeek live" : "Tryb demo"}
            </Badge>
          }
        >
          <ImageDropzone
            uploads={uploads}
            onAddFiles={onAddFiles}
            onRemove={onRemove}
            sample={sample}
            onSample={onSample}
            disabled={analyzing}
          />

          <div className="mt-4 rounded-xl border border-ink/8 bg-paper/50 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold">
              <ScanLine className="size-3.5 text-steel" />
              Jak działa analiza?
            </p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-steel">
              Liczymy zdjęcia i przekazujemy dane tekstowe do agenta Product AI. DeepSeek nie analizuje obrazów —
              rozpoznanie wizualne to wymienny adapter demo. Zgodność OEM i tak weryfikuje pracownik.
            </p>
          </div>
        </Panel>

        <Panel title="Dane części" subtitle="Im więcej potwierdzonych danych, tym wyższa pewność analizy">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Field label="Numer OEM" hint="Format OEM producenta, np. 5G1941005">
              <Input
                value={data.oem}
                onChange={(event) => onChange({ oem: event.target.value.toUpperCase() })}
                placeholder="np. 5G1941005"
                className="font-mono"
                autoComplete="off"
                disabled={analyzing}
              />
            </Field>
            <Field label="VIN dawcy" hint="Opcjonalnie — pomaga dopasować pojazd">
              <Input
                value={data.vin}
                onChange={(event) => onChange({ vin: event.target.value.toUpperCase() })}
                placeholder="WVWZZZ…"
                className="font-mono"
                maxLength={17}
                disabled={analyzing}
              />
            </Field>

            <Field label="Marka pojazdu">
              <Select value={data.make} onChange={(event) => onChange({ make: event.target.value, model: "" })} disabled={analyzing}>
                <option value="">Wybierz markę</option>
                {MAKES.map((make) => (
                  <option key={make} value={make}>
                    {make}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Model">
              <Input
                list="wizard-model-options"
                value={data.model}
                onChange={(event) => onChange({ model: event.target.value })}
                placeholder={data.make ? "np. Golf VII" : "Najpierw wybierz markę"}
                disabled={analyzing}
              />
              <datalist id="wizard-model-options">
                {models.map((model) => (
                  <option key={model} value={model} />
                ))}
              </datalist>
            </Field>

            <Field label="Rocznik">
              <Input
                value={data.year}
                onChange={(event) => onChange({ year: event.target.value })}
                placeholder="np. 2014"
                inputMode="numeric"
                disabled={analyzing}
              />
            </Field>
            <Field label="Silnik">
              <Input
                value={data.engine}
                onChange={(event) => onChange({ engine: event.target.value })}
                placeholder="np. 2.0 TDI CRBC"
                disabled={analyzing}
              />
            </Field>

            <Field label="Kategoria" hint="Puste = AI dobierze na podstawie opisu">
              <Select
                value={data.category}
                onChange={(event) => onChange({ category: event.target.value as CategoryKey | "" })}
                disabled={analyzing}
              >
                <option value="">Auto (AI)</option>
                {CATEGORIES.map((category) => (
                  <option key={category.key} value={category.key}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Strona montażu">
              <Select value={data.side} onChange={(event) => onChange({ side: event.target.value as WizardData["side"] })} disabled={analyzing}>
                {SIDE_OPTIONS.map((option) => (
                  <option key={option.value || "none"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Kolor">
              <Input
                value={data.color}
                onChange={(event) => onChange({ color: event.target.value })}
                placeholder="np. Czarny"
                disabled={analyzing}
              />
            </Field>
            <Field label="Producent części">
              <Input
                value={data.partBrand}
                onChange={(event) => onChange({ partBrand: event.target.value })}
                placeholder="np. Hella / Volkswagen"
                disabled={analyzing}
              />
            </Field>

            <Field label="Ocena stanu" hint="Ostateczną ocenę potwierdza pracownik">
              <Select
                value={data.grade}
                onChange={(event) => onChange({ grade: event.target.value as WizardData["grade"] })}
                disabled={analyzing}
              >
                {GRADE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="hidden sm:block" />

            <Field
              label="Uwagi dla AI / opis stanu"
              hint="Rysy, ubytki, kompletność, testy — wszystko, co widzisz na części"
              className="sm:col-span-2"
            >
              <Textarea
                value={data.notes}
                onChange={(event) => onChange({ notes: event.target.value })}
                placeholder="np. Klosz bez pęknięć, drobne rysy na dolnej krawędzi. Kompletny moduł LED, wszystkie mocowania. Testowany na pojeździe dawcy."
                className="min-h-[92px]"
                disabled={analyzing}
              />
            </Field>
          </div>
        </Panel>
      </div>

      {error && (
        <InlineAlert tone="danger" title="Uzupełnij dane">
          {error}
        </InlineAlert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white/70 px-4 py-3.5">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold">Gotowe do analizy?</p>
          <p className="mt-0.5 text-[10.5px] leading-relaxed text-steel">
            Wymagane: min. 1 zdjęcie lub wizualizacja oraz numer OEM albo marka/model/uwagi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={onAnalyze} loading={analyzing} className="h-10 gap-2 px-5 text-[12.5px]">
            {!analyzing && <Sparkles className="size-4" />}
            Analizuj z AI
            {!analyzing && <ArrowRight className="size-3.5" />}
          </Button>
        </div>
      </div>

      <p className="px-1 text-[10px] leading-relaxed text-steel-light">
        W trybie demo pliki nie są wysyłane na serwer — produkt otrzyma wybraną wizualizację katalogową. Analiza AI nie
        zastępuje weryfikacji numeru OEM w katalogu producenta.
      </p>
    </div>
  );
}
