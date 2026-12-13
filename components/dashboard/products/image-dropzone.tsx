"use client";

import { useState, type DragEvent, type ChangeEvent } from "react";
import { Check, ImagePlus, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SAMPLE_VISUALS, type UploadPreview } from "./wizard-types";

export function ImageDropzone({
  uploads,
  onAddFiles,
  onRemove,
  sample,
  onSample,
  disabled,
}: {
  uploads: UploadPreview[];
  onAddFiles: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  sample: string | null;
  onSample: (src: string | null) => void;
  disabled?: boolean;
}) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    if (event.dataTransfer.files?.length) onAddFiles(event.dataTransfer.files);
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) onAddFiles(event.target.files);
    event.target.value = "";
  };

  return (
    <div className="space-y-4">
      <label
        htmlFor="product-photos"
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-8 text-center transition-colors",
          dragging ? "border-accent bg-accent-soft/40" : "border-ink/20 bg-paper/40 hover:border-ink/35 hover:bg-paper/70",
          disabled && "pointer-events-none opacity-60",
        )}
      >
        <span className="grid size-11 place-items-center rounded-2xl bg-white text-ink shadow-sm">
          <UploadCloud className="size-5" />
        </span>
        <span className="mt-3 text-[12.5px] font-semibold">Przeciągnij zdjęcia albo kliknij, aby wybrać</span>
        <span className="mt-1 max-w-[300px] text-[10.5px] leading-relaxed text-steel">
          JPG, PNG, WebP. Maks. 8 zdjęć. Pliki pozostają w przeglądarce — do analizy wysyłamy tylko ich liczbę.
        </span>
        <span className="mt-2 font-mono text-[9px] uppercase tracking-wider text-steel-light">Podgląd lokalny · demo</span>
        <input
          id="product-photos"
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={handleInput}
          disabled={disabled}
        />
      </label>

      {uploads.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {uploads.map((upload) => (
            <li key={upload.id} className="group relative overflow-hidden rounded-xl border border-ink/10 bg-paper-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={upload.url} alt={upload.name} className="aspect-square w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(upload.id)}
                disabled={disabled}
                className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-ink/80 text-paper transition-colors hover:bg-rust"
                aria-label={`Usuń zdjęcie ${upload.name}`}
              >
                <X className="size-3.5" />
              </button>
              <span className="block truncate bg-white/90 px-1.5 py-1 text-[9px] text-steel">{upload.name}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-ink/6 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-[11.5px] font-semibold">
              <ImagePlus className="size-3.5 text-steel" />
              Wizualizacja poglądowa
            </p>
            <p className="mt-0.5 text-[10px] text-steel">Bez własnych zdjęć? Wybierz kafel z katalogu demo.</p>
          </div>
          {sample && (
            <button
              type="button"
              onClick={() => onSample(null)}
              className="text-[10px] font-semibold text-steel underline-offset-2 hover:text-ink hover:underline"
            >
              Odznacz
            </button>
          )}
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {SAMPLE_VISUALS.map((visual) => {
            const active = sample === visual.src;
            return (
              <button
                key={visual.src}
                type="button"
                onClick={() => onSample(active ? null : visual.src)}
                disabled={disabled}
                aria-pressed={active}
                className={cn(
                  "group relative overflow-hidden rounded-lg border bg-white/60 p-1 text-left transition-all",
                  active ? "border-accent ring-2 ring-accent/20" : "border-ink/10 hover:border-ink/25",
                )}
              >
                <span className="block overflow-hidden rounded-md bg-paper-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={visual.src} alt={visual.label} className="aspect-square w-full object-cover" loading="lazy" />
                </span>
                <span className="mt-1 block truncate px-0.5 text-[9px] font-medium text-steel">{visual.label}</span>
                {active && (
                  <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-accent text-white">
                    <Check className="size-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
