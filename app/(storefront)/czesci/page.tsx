import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, SearchX } from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_MAP,
  CONDITION_LABEL,
  MAKES,
  MODELS,
} from "@/lib/catalog";
import { getStoreProducts } from "@/lib/db";
import {
  SORT_OPTIONS,
  catalogHref,
  filterProducts,
  type CatalogFilters,
} from "@/lib/search";
import { buttonStyles } from "@/components/ui/button";
import { ActiveFilterChips, CatalogFilters as CatalogFiltersPanel, CatalogSort } from "@/components/storefront/catalog-filters";
import { ProductCard } from "@/components/storefront/product-card";
import { piecesLabel, STORE } from "@/components/storefront/site";
import { formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const SIDES = ["lewa", "prawa", "przód", "tył"] as const;
const CONDITIONS = ["used", "new", "refurbished"] as const;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function text(value: string | string[] | undefined) {
  const raw = single(value)?.trim();
  return raw ? raw.slice(0, 80) : undefined;
}

function numeric(value: string | string[] | undefined) {
  const raw = single(value)?.replace(",", ".").trim();
  if (!raw) return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return Math.min(100000, Math.round(parsed));
}

function parseFilters(searchParams: Record<string, string | string[] | undefined>): {
  filters: CatalogFilters;
  year?: number;
} {
  const q = text(searchParams.q);
  const rawCategory = text(searchParams.category);
  const category = rawCategory && CATEGORIES.some((item) => item.key === rawCategory) ? rawCategory : undefined;
  const rawMake = text(searchParams.make);
  const make = rawMake && (MAKES as readonly string[]).includes(rawMake) ? rawMake : undefined;
  const rawModel = text(searchParams.model);
  const model = make && rawModel && (MODELS[make] ?? []).includes(rawModel) ? rawModel : undefined;
  const rawCondition = text(searchParams.condition);
  const condition = rawCondition && (CONDITIONS as readonly string[]).includes(rawCondition) ? rawCondition : undefined;
  const rawSide = text(searchParams.side);
  const side = rawSide && (SIDES as readonly string[]).includes(rawSide) ? rawSide : undefined;
  const rawSort = text(searchParams.sort);
  const sort = SORT_OPTIONS.some((option) => option.id === rawSort) ? (rawSort as CatalogFilters["sort"]) : "newest";
  const rawYear = Number(text(searchParams.year));
  const year = Number.isInteger(rawYear) && rawYear >= 1980 && rawYear <= 2027 ? rawYear : undefined;

  return {
    filters: {
      q,
      category,
      make,
      model,
      condition,
      minPrice: numeric(searchParams.minPrice),
      maxPrice: numeric(searchParams.maxPrice),
      side,
      sort,
    },
    year,
  };
}

function matchesYear(year: number) {
  return (fitmentYears: string) => {
    const range = fitmentYears.match(/(\d{4})\D+(\d{4})/);
    if (range) return year >= Number(range[1]) && year <= Number(range[2]);
    return fitmentYears.includes(String(year));
  };
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { filters } = parseFilters(await searchParams);
  const query = filters.q?.slice(0, 40);
  return {
    title: query ? `Części: „${query}”` : "Katalog używanych części samochodowych",
    description: query
      ? `Wyniki wyszukiwania „${query}” w katalogu Części Kruszwica. Oryginalne używane części OEM z opisem stanu, gwarancją 12 miesięcy i wysyłką 24 h.`
      : "Przeglądaj używane, oryginalne części samochodowe z Kruszwicy: reflektory, lampy, alternatory, rozruszniki, turbosprężarki, zawieszenie. Filtruj po marce, modelu i numerze OEM.",
    alternates: { canonical: "/czesci" },
    robots: { index: !query, follow: true },
  };
}

export default async function CatalogPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { filters, year } = parseFilters(params);

  const products = getStoreProducts();
  // Modele w katalogu są pełnymi nazwami („Golf VII”), a finder używa nazw bazowych („Golf”).
  // Dlatego model dopasowujemy prefiksowo, zamiast polegać na exact match w filterProducts.
  let results = filterProducts(products, { ...filters, model: undefined });
  if (filters.model) {
    const modelNeedle = filters.model.toLowerCase();
    results = results.filter(
      (product) =>
        Boolean(product.donor?.model && product.donor.model.toLowerCase().startsWith(modelNeedle)) ||
        product.fitment.some((fitment) => fitment.model.toLowerCase().startsWith(modelNeedle)),
    );
  }
  if (year) {
    const matches = matchesYear(year);
    results = results.filter((product) => product.fitment.some((fitment) => matches(fitment.years)));
  }

  const categoryCounts = products.reduce<Record<string, number>>((acc, product) => {
    acc[product.category] = (acc[product.category] ?? 0) + 1;
    return acc;
  }, {});

  const paramValues: Record<string, string | undefined> = {
    q: filters.q,
    category: filters.category,
    make: filters.make,
    model: filters.model,
    year: year ? String(year) : undefined,
    condition: filters.condition,
    minPrice: filters.minPrice !== undefined ? String(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice !== undefined ? String(filters.maxPrice) : undefined,
    side: filters.side,
    sort: filters.sort && filters.sort !== "newest" ? filters.sort : undefined,
  };

  const hrefWithout = (key: string) => {
    const query = new URLSearchParams();
    Object.entries(paramValues).forEach(([param, value]) => {
      if (value && param !== key && !(key === "make" && param === "model")) query.set(param, value);
    });
    const serialized = query.toString();
    return serialized ? `/czesci?${serialized}` : "/czesci";
  };

  const chips = [
    filters.q ? { key: "q", label: "Szukasz", value: `„${filters.q}”`, href: hrefWithout("q") } : null,
    filters.category
      ? { key: "category", label: "Kategoria", value: CATEGORY_MAP[filters.category as keyof typeof CATEGORY_MAP]?.label ?? filters.category, href: hrefWithout("category") }
      : null,
    filters.make ? { key: "make", label: "Marka", value: filters.make, href: hrefWithout("make") } : null,
    filters.model ? { key: "model", label: "Model", value: filters.model, href: hrefWithout("model") } : null,
    year ? { key: "year", label: "Rocznik", value: String(year), href: hrefWithout("year") } : null,
    filters.condition
      ? { key: "condition", label: "Stan", value: CONDITION_LABEL[filters.condition] ?? filters.condition, href: hrefWithout("condition") }
      : null,
    filters.minPrice !== undefined
      ? { key: "minPrice", label: "Cena od", value: formatPLN(filters.minPrice), href: hrefWithout("minPrice") }
      : null,
    filters.maxPrice !== undefined
      ? { key: "maxPrice", label: "Cena do", value: formatPLN(filters.maxPrice), href: hrefWithout("maxPrice") }
      : null,
    filters.side ? { key: "side", label: "Strona", value: filters.side, href: hrefWithout("side") } : null,
  ].filter((chip): chip is { key: string; label: string; value: string; href: string } => Boolean(chip));

  const activeSort = SORT_OPTIONS.find((option) => option.id === filters.sort) ?? SORT_OPTIONS[0];
  const hasFilters = chips.length > 0;

  return (
    <div className="bg-paper pb-20">
      <div className="border-b border-line bg-paper-2/40">
        <div className="container-x pt-6 md:pt-8">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-steel">
            <Link href="/" className="transition-colors hover:text-ink">
              Strona główna
            </Link>
            <ChevronRight className="size-3" aria-hidden="true" />
            <span className="text-ink">Części</span>
            {filters.category && (
              <>
                <ChevronRight className="size-3" aria-hidden="true" />
                <span className="text-ink">
                  {CATEGORY_MAP[filters.category as keyof typeof CATEGORY_MAP]?.label}
                </span>
              </>
            )}
          </nav>

          <div className="mt-5 flex flex-col gap-4 pb-6 md:mt-6 md:flex-row md:items-end md:justify-between md:gap-5 md:pb-10">
            <div className="max-w-2xl">
              <p className="u-eyebrow flex items-center gap-2.5 text-steel">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                Magazyn Kruszwica
                <span className="ml-auto rounded-full border border-ink/12 px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.08em] text-ink md:hidden">
                  {results.length} szt.
                </span>
              </p>
              <h1 className="mt-3 break-words font-display text-[clamp(1.95rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                {filters.q ? (
                  <>
                    Wyniki dla
                    <br />
                    <span className="text-steel">„{filters.q.length > 48 ? `${filters.q.slice(0, 48)}…` : filters.q}”</span>
                  </>
                ) : (
                  <>
                    Używane części.
                    <br />
                    <span className="text-steel">Opisane po kolei.</span>
                  </>
                )}
              </h1>
              <p className="mt-3 line-clamp-2 max-w-xl text-[12.5px] leading-relaxed text-steel sm:mt-4 sm:line-clamp-none sm:text-[13px]">
                Każdy egzemplarz ma swój numer, stan i historię dawcy. Filtruj po marce, modelu albo numerze OEM —
                a jeśli nie jesteś pewien dopasowania, zadzwoń: sprawdzimy je przy Tobie.
              </p>
            </div>
            <div className="hidden shrink-0 items-end gap-4 md:flex">
              <div>
                <p className="font-display text-[42px] font-semibold leading-none tracking-[-0.05em] tabular-nums">
                  {String(results.length).padStart(2, "0")}
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                  {results.length === 1 ? "część" : "części"} z {products.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x">
        <div id="marki" className="scroll-mt-24 border-b border-line py-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="shrink-0 pr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">Marki</span>
            <Link
              href={catalogHref({ ...filters, make: undefined, model: undefined })}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                !filters.make
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/12 text-steel hover:border-ink/30 hover:text-ink"
              }`}
            >
              Wszystkie
            </Link>
            {MAKES.map((make) => (
              <Link
                key={make}
                href={catalogHref({ ...filters, make: filters.make === make ? undefined : make, model: undefined })}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  filters.make === make
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/12 text-steel hover:border-ink/30 hover:text-ink"
                }`}
              >
                {make}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11.5px] text-steel">
            {results.length === 0 ? (
              "Brak części spełniających kryteria"
            ) : (
              <>
                <span className="font-semibold text-ink">{piecesLabel(results.length)}</span> — sortowanie:{" "}
                <span className="text-ink">{activeSort.label.toLowerCase()}</span>
              </>
            )}
          </p>
          <CatalogSort filters={filters} year={year} />
        </div>

        {chips.length > 0 && <ActiveFilterChips chips={chips} className="mt-4" />}

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-9">
          <CatalogFiltersPanel filters={filters} categoryCounts={categoryCounts} totalCount={products.length} year={year} />

          <div>
            {results.length === 0 ? (
              <div className="flex flex-col items-center rounded-3xl border border-dashed border-ink/15 bg-white/50 px-6 py-16 text-center">
                <span className="grid size-14 place-items-center rounded-2xl border border-ink/10 bg-paper">
                  <SearchX className="size-6 text-steel" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.035em]">Nic nie pasuje</h2>
                <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-steel">
                  {hasFilters
                    ? "Spróbuj usunąć jeden z filtrów albo poszukaj po samym numerze OEM. Części, których nie ma w katalogu, sprowadzamy na zamówienie."
                    : "Katalog jest chwilowo pusty. Zadzwoń — sprawdzimy dostępność w magazynie."}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/czesci" className={buttonStyles({ variant: "primary", size: "md" })}>
                    Wyczyść filtry
                  </Link>
                  <a href={STORE.phoneHref} className={buttonStyles({ variant: "outline", size: "md" })}>
                    Zadzwoń: {STORE.phone}
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
                  {results.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white/50 px-5 py-4">
                  <p className="text-[11.5px] text-steel">
                    Nie znajdujesz numeru OEM? Sprowadzamy części na zamówienie — zapytaj o dostępność.
                  </p>
                  <Link href="/kontakt" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                    Napisz do nas
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
