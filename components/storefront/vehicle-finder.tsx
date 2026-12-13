"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Car } from "lucide-react";
import { MAKES, MODELS } from "@/lib/catalog";
import { Select } from "@/components/ui/form";
import { cn } from "@/lib/utils";

const CURRENT_YEAR = 2026;
const YEARS = Array.from({ length: CURRENT_YEAR - 1994 }, (_, index) => String(CURRENT_YEAR - index));

export function VehicleFinder({ className }: { className?: string }) {
  const router = useRouter();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState<string | null>(null);

  const models = useMemo(() => (make ? MODELS[make] ?? [] : []), [make]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!make) {
      setError("Wybierz markę, aby zawęzić katalog.");
      return;
    }
    setError(null);
    const params = new URLSearchParams();
    params.set("make", make);
    if (model) params.set("model", model);
    if (year) params.set("year", year);
    router.push(`/czesci?${params.toString()}`);
  };

  return (
    <form
      onSubmit={submit}
      className={cn(
        "relative rounded-3xl border border-ink/10 bg-white/80 p-5 shadow-soft md:p-7",
        className,
      )}
      aria-label="Znajdź części do swojego auta"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-full bg-ink text-paper">
          <Car className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-[14.5px] font-semibold tracking-[-0.02em]">Dobierz po aucie</p>
          <p className="text-[11px] text-steel">Marka, model i rocznik — bez numeru OEM.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="finder-make" className="mb-1.5 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
            Marka
          </label>
          <Select
            id="finder-make"
            value={make}
            onChange={(event) => {
              setMake(event.target.value);
              setModel("");
              setError(null);
            }}
            aria-describedby={error ? "finder-error" : undefined}
          >
            <option value="">Wybierz markę</option>
            {MAKES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="finder-model" className="mb-1.5 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
            Model
          </label>
          <Select
            id="finder-model"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            disabled={!make}
          >
            <option value="">{make ? "Wybierz model" : "Najpierw marka"}</option>
            {models.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="finder-year" className="mb-1.5 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
            Rocznik
          </label>
          <Select id="finder-year" value={year} onChange={(event) => setYear(event.target.value)}>
            <option value="">Dowolny</option>
            {YEARS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-[12.5px] font-semibold text-paper transition-colors hover:bg-ink-2"
        >
          Pokaż pasujące części
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
        <p className="text-[10.5px] leading-snug text-steel">
          Dopasowanie potwierdź numerem OEM lub telefonicznie.
        </p>
      </div>
      {error && (
        <p id="finder-error" className="mt-3 text-[11.5px] font-medium text-rust" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
