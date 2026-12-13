"use client";

import { useEffect, useId, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpDown, Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, CONDITION_LABEL, MAKES, MODELS } from "@/lib/catalog";
import type { CatalogFilters as Filters } from "@/lib/search";
import { Input, Select } from "@/components/ui/form";
import { Sheet } from "@/components/ui/overlay";
import { cn } from "@/lib/utils";
import { piecesLabel } from "./site";

/* Klient nie może importować lib/search — ciągnie za sobą lib/db (node:fs). */
const SORT_OPTIONS = [
  { id: "newest", label: "Najnowsze" },
  { id: "price-asc", label: "Cena: od najniższej" },
  { id: "price-desc", label: "Cena: od najwyższej" },
  { id: "popular", label: "Najczęściej oglądane" },
] as const;

function catalogHref(filters: Filters, year?: number) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) params.set(key, String(value));
  });
  if (year) params.set("year", String(year));
  const query = params.toString();
  return query ? `/czesci?${query}` : "/czesci";
}

const SIDES = [
  { value: "", label: "Wszystkie strony" },
  { value: "lewa", label: "Lewa" },
  { value: "prawa", label: "Prawa" },
  { value: "przód", label: "Przód" },
  { value: "tył", label: "Tył" },
];

interface FilterValues {
  q: string;
  category: string;
  make: string;
  model: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
  side: string;
}

function valuesFromFilters(filters: Filters): FilterValues {
  return {
    q: filters.q ?? "",
    category: filters.category ?? "",
    make: filters.make ?? "",
    model: filters.model ?? "",
    condition: filters.condition ?? "",
    minPrice: filters.minPrice !== undefined ? String(filters.minPrice) : "",
    maxPrice: filters.maxPrice !== undefined ? String(filters.maxPrice) : "",
    side: filters.side ?? "",
  };
}

function activeCount(filters: Filters) {
  return [filters.q, filters.category, filters.make, filters.model, filters.condition, filters.minPrice, filters.maxPrice, filters.side].filter(
    (value) => value !== undefined && value !== "",
  ).length;
}

export function CatalogFilters({
  filters,
  categoryCounts,
  totalCount,
  year,
}: {
  filters: Filters;
  categoryCounts: Record<string, number>;
  totalCount: number;
  year?: number;
}) {
  const [open, setOpen] = useState(false);
  const active = activeCount(filters) + (year ? 1 : 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-left lg:hidden"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className="flex items-center gap-2.5 text-[12.5px] font-semibold text-ink">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filtry
          {active > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-accent font-mono text-[10px] font-bold text-white">
              {active}
            </span>
          )}
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-steel">{piecesLabel(totalCount)}</span>
      </button>

      <aside className="hidden lg:block">
        <div className="sticky top-[92px]">
          <FilterPanel filters={filters} categoryCounts={categoryCounts} totalCount={totalCount} year={year} />
        </div>
      </aside>

      <Sheet open={open} onClose={() => setOpen(false)} side="left" title="Filtry katalogu" className="w-full sm:w-[420px]">
        <FilterPanel
          filters={filters}
          categoryCounts={categoryCounts}
          totalCount={totalCount}
          year={year}
          mobile
          onDone={() => setOpen(false)}
        />
      </Sheet>
    </>
  );
}

function FilterPanel({
  filters,
  categoryCounts,
  totalCount,
  year,
  mobile = false,
  onDone,
}: {
  filters: Filters;
  categoryCounts: Record<string, number>;
  totalCount: number;
  year?: number;
  mobile?: boolean;
  onDone?: () => void;
}) {
  const id = useId();
  const [values, setValues] = useState<FilterValues>(() => valuesFromFilters(filters));

  useEffect(() => {
    setValues(valuesFromFilters(filters));
  }, [
    filters.q,
    filters.category,
    filters.make,
    filters.model,
    filters.condition,
    filters.minPrice,
    filters.maxPrice,
    filters.side,
  ]);

  const models = values.make ? MODELS[values.make] ?? [] : [];

  const update = <K extends keyof FilterValues>(key: K, value: FilterValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return (
    <form
      action="/czesci"
      method="get"
      onSubmit={() => onDone?.()}
      className={cn(
        mobile
          ? "flex h-full flex-col bg-paper"
          : "rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-[0_1px_2px_rgba(11,14,18,.03)]",
      )}
    >
      {mobile && (
        <div className="border-b border-ink/8 px-5 pb-4 pt-16">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="u-eyebrow text-steel">Katalog</p>
              <h2 className="mt-1 font-display text-[22px] font-semibold tracking-[-0.04em]">Filtry</h2>
            </div>
            <Link
              href="/czesci"
              onClick={onDone}
              className="text-[11.5px] font-semibold text-steel underline decoration-ink/20 underline-offset-4 hover:text-ink"
            >
              Wyczyść
            </Link>
          </div>
        </div>
      )}

      <div className={cn(mobile && "flex-1 overflow-y-auto scrollbar-thin px-5 pb-6 pt-5")}>
        {!mobile && (
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="size-4 text-steel" aria-hidden="true" />
              <h2 className="font-display text-[15px] font-semibold tracking-[-0.02em]">Filtry</h2>
            </div>
            <Link
              href="/czesci"
              className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-steel transition-colors hover:text-ink"
            >
              Wyczyść
            </Link>
          </div>
        )}

        <input type="hidden" name="sort" value={filters.sort ?? "newest"} />
        {year ? <input type="hidden" name="year" value={year} /> : null}

        <div className="relative">
          <label htmlFor={`${id}-q`} className="sr-only">
            Szukaj w katalogu
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel" aria-hidden="true" />
          <Input
            id={`${id}-q`}
            name="q"
            type="search"
            value={values.q}
            onChange={(event) => update("q", event.target.value)}
            placeholder="OEM, nazwa, model…"
            className="h-10 pl-9 text-[12.5px]"
            autoComplete="off"
          />
        </div>

        <fieldset className="mt-5 border-t border-ink/8 pt-4">
          <legend className="u-label mb-2 text-steel">Kategoria</legend>
          <div className="-mx-1 max-h-[252px] space-y-0.5 overflow-y-auto pr-1 scrollbar-thin">
            <label className="block cursor-pointer">
              <input
                type="radio"
                name="category"
                value=""
                checked={values.category === ""}
                onChange={() => update("category", "")}
                className="peer sr-only"
              />
              <span className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[12px] font-medium text-steel transition-colors hover:bg-ink/[0.04] peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                <span>Wszystkie</span>
                <span className="font-mono text-[9.5px] opacity-60">{totalCount}</span>
              </span>
            </label>
            {CATEGORIES.map((category) => (
              <label key={category.key} className="block cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  value={category.key}
                  checked={values.category === category.key}
                  onChange={() => update("category", category.key)}
                  className="peer sr-only"
                />
                <span className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[12px] font-medium text-steel transition-colors hover:bg-ink/[0.04] peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                  <span className="truncate">{category.label}</span>
                  <span className="font-mono text-[9.5px] opacity-60">{categoryCounts[category.key] ?? 0}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-ink/8 pt-4">
          <div className="col-span-1">
            <label htmlFor={`${id}-make`} className="u-label mb-1.5 block text-steel">
              Marka
            </label>
            <Select
              id={`${id}-make`}
              name="make"
              value={values.make}
              onChange={(event) => {
                update("make", event.target.value);
                update("model", "");
              }}
              className="h-10 text-[12px]"
            >
              <option value="">Wszystkie</option>
              {MAKES.map((make) => (
                <option key={make} value={make}>
                  {make}
                </option>
              ))}
            </Select>
          </div>
          <div className="col-span-1">
            <label htmlFor={`${id}-model`} className="u-label mb-1.5 block text-steel">
              Model
            </label>
            <Select
              id={`${id}-model`}
              name="model"
              value={values.model}
              onChange={(event) => update("model", event.target.value)}
              disabled={!values.make}
              className="h-10 text-[12px]"
            >
              <option value="">{values.make ? "Wszystkie" : "—"}</option>
              {models.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor={`${id}-condition`} className="u-label mb-1.5 block text-steel">
            Stan
          </label>
          <Select
            id={`${id}-condition`}
            name="condition"
            value={values.condition}
            onChange={(event) => update("condition", event.target.value)}
            className="h-10 text-[12px]"
          >
            <option value="">Wszystkie</option>
            <option value="used">{CONDITION_LABEL.used}</option>
            <option value="new">{CONDITION_LABEL.new}</option>
            <option value="refurbished">{CONDITION_LABEL.refurbished}</option>
          </Select>
        </div>

        <div className="mt-4 border-t border-ink/8 pt-4">
          <p className="u-label mb-2 text-steel">Cena (zł)</p>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`${id}-min`}>
              Cena od
            </label>
            <Input
              id={`${id}-min`}
              name="minPrice"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={values.minPrice}
              onChange={(event) => update("minPrice", event.target.value)}
              placeholder="od"
              className="h-10 text-[12px]"
            />
            <span className="text-steel" aria-hidden="true">
              —
            </span>
            <label className="sr-only" htmlFor={`${id}-max`}>
              Cena do
            </label>
            <Input
              id={`${id}-max`}
              name="maxPrice"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={values.maxPrice}
              onChange={(event) => update("maxPrice", event.target.value)}
              placeholder="do"
              className="h-10 text-[12px]"
            />
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor={`${id}-side`} className="u-label mb-1.5 block text-steel">
            Strona montażu
          </label>
          <Select
            id={`${id}-side`}
            name="side"
            value={values.side}
            onChange={(event) => update("side", event.target.value)}
            className="h-10 text-[12px]"
          >
            {SIDES.map((side) => (
              <option key={side.value} value={side.value}>
                {side.label}
              </option>
            ))}
          </Select>
        </div>

        {!mobile && (
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-4 text-[12px] font-semibold text-paper transition-colors hover:bg-ink-2"
            >
              Zastosuj filtry
            </button>
            <Link
              href="/czesci"
              className="inline-flex h-9 items-center justify-center rounded-full text-[11px] font-semibold text-steel transition-colors hover:bg-ink/[0.04] hover:text-ink"
            >
              Wyczyść wszystkie
            </Link>
          </div>
        )}
      </div>

      {mobile && (
        <div className="flex items-center gap-2 border-t border-ink/10 bg-paper px-5 py-4">
          <Link
            href="/czesci"
            onClick={onDone}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-ink/15 text-[12.5px] font-semibold text-ink"
          >
            Wyczyść
          </Link>
          <button
            type="submit"
            className="inline-flex h-11 flex-[1.6] items-center justify-center gap-2 rounded-full bg-accent px-5 text-[12.5px] font-semibold text-white"
          >
            Pokaż wyniki
            <Filter className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </form>
  );
}

export function CatalogSort({ filters, year }: { filters: Filters; year?: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className="relative flex items-center gap-2">
      <ArrowUpDown className="pointer-events-none size-3.5 text-steel" aria-hidden="true" />
      <span className="sr-only">Sortuj wyniki</span>
      <Select
        value={filters.sort ?? "newest"}
        onChange={(event) => {
          const sort = event.target.value as Filters["sort"];
          startTransition(() => {
            router.push(catalogHref({ ...filters, sort }, year), { scroll: false });
          });
        }}
        aria-label="Sortuj wyniki"
        className={cn("h-9 w-auto min-w-[188px] bg-white/60 pr-8 text-[11.5px]", pending && "opacity-60")}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}

export function ActiveFilterChips({
  chips,
  className,
}: {
  chips: { key: string; label: string; value: string; href: string }[];
  className?: string;
}) {
  if (!chips.length) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          className="group inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink/30"
        >
          <span className="font-normal text-steel">{chip.label}:</span>
          <span className="max-w-[160px] truncate">{chip.value}</span>
          <X className="size-3 text-steel-light transition-colors group-hover:text-ink" aria-hidden="true" />
          <span className="sr-only">Usuń filtr {chip.label}</span>
        </Link>
      ))}
      <Link
        href="/czesci"
        className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-steel underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink"
      >
        Wyczyść wszystko
      </Link>
    </div>
  );
}
