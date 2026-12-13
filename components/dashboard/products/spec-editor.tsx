"use client";

import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/form";
import { buttonStyles } from "@/components/ui/button";
import type { ProductSpec, VehicleFitment } from "@/lib/types";

export function SpecEditor({
  value,
  onChange,
  disabled,
}: {
  value: ProductSpec[];
  onChange: (specs: ProductSpec[]) => void;
  disabled?: boolean;
}) {
  const update = (index: number, patch: Partial<ProductSpec>) => {
    onChange(value.map((spec, i) => (i === index ? { ...spec, ...patch } : spec)));
  };

  return (
    <div className="space-y-2">
      {value.length === 0 && (
        <p className="rounded-xl border border-dashed border-ink/15 bg-paper/40 px-3 py-4 text-[11px] text-steel">
          Brak specyfikacji. Dodaj parametry, które pomagają klientowi dobrać część (np. technologia, kompletność, test).
        </p>
      )}
      {value.map((spec, index) => (
        <div key={index} className="flex items-start gap-2">
          <Input
            aria-label={`Nazwa parametru ${index + 1}`}
            value={spec.label}
            onChange={(event) => update(index, { label: event.target.value })}
            placeholder="Parametr, np. Technologia"
            className="h-9 w-[38%] text-[12px]"
            disabled={disabled}
          />
          <Input
            aria-label={`Wartość parametru ${index + 1}`}
            value={spec.value}
            onChange={(event) => update(index, { value: event.target.value })}
            placeholder="Wartość, np. Full LED"
            className="h-9 flex-1 text-[12px]"
            disabled={disabled}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
            disabled={disabled}
            className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg text-steel-light transition-colors hover:bg-rust-soft hover:text-rust"
            aria-label="Usuń parametr"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { label: "", value: "" }])}
        disabled={disabled || value.length >= 16}
        className={buttonStyles({ variant: "outline", size: "sm", className: "h-8 gap-1.5 px-3 text-[11px]" })}
      >
        <Plus className="size-3.5" />
        Dodaj parametr
      </button>
    </div>
  );
}

export function FitmentEditor({
  value,
  onChange,
  disabled,
}: {
  value: VehicleFitment[];
  onChange: (fitment: VehicleFitment[]) => void;
  disabled?: boolean;
}) {
  const update = (index: number, patch: Partial<VehicleFitment>) => {
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  return (
    <div className="space-y-2">
      {value.length === 0 && (
        <p className="rounded-xl border border-dashed border-ink/15 bg-paper/40 px-3 py-4 text-[11px] text-steel">
          Nie dodano kompatybilności. AI nie zgaduje zgodności pojazdu — uzupełnij tylko dane potwierdzone katalogiem OEM.
        </p>
      )}
      {value.map((fit, index) => (
        <div key={index} className="grid gap-1.5 rounded-xl border border-ink/8 bg-paper/30 p-2 sm:grid-cols-[1fr_1fr_0.8fr_1fr_auto]">
          <Input
            aria-label={`Marka kompatybilności ${index + 1}`}
            value={fit.make}
            onChange={(event) => update(index, { make: event.target.value })}
            placeholder="Marka"
            className="h-8 text-[11.5px]"
            disabled={disabled}
          />
          <Input
            aria-label={`Model kompatybilności ${index + 1}`}
            value={fit.model}
            onChange={(event) => update(index, { model: event.target.value })}
            placeholder="Model"
            className="h-8 text-[11.5px]"
            disabled={disabled}
          />
          <Input
            aria-label={`Lata kompatybilności ${index + 1}`}
            value={fit.years}
            onChange={(event) => update(index, { years: event.target.value })}
            placeholder="Lata (2013–2017)"
            className="h-8 text-[11.5px]"
            disabled={disabled}
          />
          <div className="flex gap-1.5 sm:contents">
            <Input
              aria-label={`Silnik kompatybilności ${index + 1}`}
              value={fit.engine ?? ""}
              onChange={(event) => update(index, { engine: event.target.value })}
              placeholder="Silnik"
              className="h-8 flex-1 text-[11.5px] sm:flex-none"
              disabled={disabled}
            />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
              disabled={disabled}
              className="grid size-8 shrink-0 place-items-center self-start rounded-lg text-steel-light transition-colors hover:bg-rust-soft hover:text-rust"
              aria-label="Usuń kompatybilność"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { make: "", model: "", years: "", engine: "" }])}
        disabled={disabled || value.length >= 10}
        className={buttonStyles({ variant: "outline", size: "sm", className: "h-8 gap-1.5 px-3 text-[11px]" })}
      >
        <Plus className="size-3.5" />
        Dodaj kompatybilność
      </button>
    </div>
  );
}

export function NoteListEditor({
  value,
  onChange,
  disabled,
  placeholder = "Uwaga o stanie",
  addLabel = "Dodaj uwagę",
}: {
  value: string[];
  onChange: (notes: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  addLabel?: string;
}) {
  return (
    <div className="space-y-2">
      {value.length === 0 && (
        <p className="rounded-xl border border-dashed border-ink/15 bg-paper/40 px-3 py-4 text-[11px] text-steel">
          Brak uwag. Opisz rysy, ubytki i kompletność — uczciwy opis zmniejsza liczbę zwrotów.
        </p>
      )}
      {value.map((note, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="w-5 shrink-0 text-right font-mono text-[9px] text-steel-light">{index + 1}.</span>
          <Input
            aria-label={`Uwaga ${index + 1}`}
            value={note}
            onChange={(event) => onChange(value.map((item, i) => (i === index ? event.target.value : item)))}
            placeholder={placeholder}
            className="h-9 flex-1 text-[12px]"
            disabled={disabled}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
            disabled={disabled}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-steel-light transition-colors hover:bg-rust-soft hover:text-rust"
            aria-label="Usuń uwagę"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, ""])}
        disabled={disabled || value.length >= 10}
        className={buttonStyles({ variant: "outline", size: "sm", className: "h-8 gap-1.5 px-3 text-[11px]" })}
      >
        <Plus className="size-3.5" />
        {addLabel}
      </button>
    </div>
  );
}
