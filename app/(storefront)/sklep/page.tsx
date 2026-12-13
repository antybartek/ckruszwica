import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageSearch, Search } from "lucide-react";
import {
  categoryFacets,
  displayCode,
  loadShoperMeta,
  queryShoperCatalog,
  shoperCatalogReady,
  type CatalogQuery,
} from "@/lib/shoper/catalog";
import { formatPLN } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Katalog części — Shoper",
  description: "Katalog produktów zintegrowany z Shoperem — wyszukiwanie po nazwie, numerze katalogowym i kodzie.",
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function text(value: string | string[] | undefined, max = 80) {
  const raw = single(value)?.trim();
  return raw ? raw.slice(0, max) : undefined;
}

function buildHref(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const query = search.toString();
  return query ? `/sklep?${query}` : "/sklep";
}

const SORTS = [
  { id: "newest", label: "Najnowsze" },
  { id: "price-asc", label: "Cena: od najniższej" },
  { id: "price-desc", label: "Cena: od najwyższej" },
  { id: "name", label: "Nazwa A–Z" },
] as const;

export default async function ShoperCatalogPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const q = text(params.q, 60);
  const category = text(params.kategoria, 20);
  const sortParam = text(params.sort, 20);
  const activeSort = (SORTS.find((option) => option.id === sortParam)?.id ?? "newest") as NonNullable<CatalogQuery["sort"]>;
  // Brak parametru = sortowanie domyślne (najnowsze, a przy wyszukiwaniu — trafność).
  const sort: CatalogQuery["sort"] = sortParam ? activeSort : undefined;
  const stockOnly = single(params.dostepne) === "1";
  const yearRaw = Number(single(params.rok));
  const year = Number.isFinite(yearRaw) && yearRaw > 1950 ? Math.floor(yearRaw) : undefined;
  const pageParam = Number(single(params.strona) ?? 1);

  if (!shoperCatalogReady()) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-24">
        <h1 className="text-3xl font-semibold">Katalog jeszcze się importuje</h1>
        <p className="mt-3 text-steel">
          Brak pliku <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-[12px]">data/shoper/products.ndjson</code>. Uruchom{" "}
          <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-[12px]">node scripts/shoper-import.mjs</code>, aby pobrać katalog z Shopera.
        </p>
      </main>
    );
  }

  const meta = loadShoperMeta();
  const facets = categoryFacets(meta, 24);
  let result = queryShoperCatalog({
    q,
    category,
    sort,
    stockOnly,
    year,
    page: Number.isFinite(pageParam) ? pageParam : 1,
  });
  let yearIgnored = false;
  let partialMatch = false;
  let matchedOn: string | null = null;
  if (result.total === 0 && q && q.trim().split(/\s+/).length > 1) {
    const tokens = q.trim().split(/\s+/);
    const attempts: string[] = [];

    // 1) bez rocznika (np. „lampa fiat ducato 2019” -> „lampa fiat ducato”)
    const withoutYears = tokens.filter((word) => !/^(19|20)\d{2}$/.test(word)).join(" ");
    if (withoutYears && withoutYears !== q.trim()) attempts.push(withoutYears);

    // 2) skracanie frazy od końca („lampa audi a4 b7” -> „lampa audi a4” -> „lampa audi”)
    for (let length = tokens.length - 1; length >= 1; length -= 1) {
      const candidate = tokens.slice(0, length).join(" ");
      if (!attempts.includes(candidate)) attempts.push(candidate);
    }

    for (const candidate of attempts) {
      const relaxed = queryShoperCatalog({ q: candidate, category, sort, stockOnly, year, page: 1 });
      if (relaxed.total > 0) {
        result = relaxed;
        partialMatch = true;
        matchedOn = candidate;
        break;
      }
    }

    // 3) ostatnia deska ratunku: najwęższe pojedyncze słowo
    if (!partialMatch) {
      let best: { candidate: string; total: number } | null = null;
      for (const word of tokens) {
        const single = queryShoperCatalog({ q: word, category, sort, stockOnly, year, page: 1 });
        if (single.total > 0 && (!best || single.total < best.total)) best = { candidate: word, total: single.total };
      }
      if (best) {
        result = queryShoperCatalog({ q: best.candidate, category, sort, stockOnly, year, page: 1 });
        partialMatch = true;
        matchedOn = best.candidate;
      }
    }
  }

  const baseParams = { q, kategoria: category, sort: activeSort, dostepne: stockOnly ? "1" : undefined, rok: year ? String(year) : undefined };
  const current = facets.find((facet) => facet.id === category);

  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-24 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel">Katalog · Shoper</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {current ? current.name : "Wszystkie części"}
          </h1>
          <p className="mt-2 text-[13px] text-steel">
            {result.total.toLocaleString("pl-PL")} produktów · {result.stockTotal.toLocaleString("pl-PL")} dostępnych od ręki
            {year && !yearIgnored ? ` · rocznik ${year}` : ""}
            {yearIgnored ? ` · brak dopasowań dla rocznika ${year}, pokazujemy bez filtra` : ""}
            {partialMatch && matchedOn ? ` · brak ścisłych dopasowań — wyniki dla „${matchedOn}”` : ""}
          </p>
        </div>
        <form action="/sklep" className="flex w-full max-w-md items-center gap-2">
          {sort && <input type="hidden" name="sort" value={sort} />}
          {stockOnly && <input type="hidden" name="dostepne" value="1" />}
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Nazwa, OEM, kod…"
              className="h-11 w-full rounded-xl border border-ink/10 bg-white pl-9 pr-3 text-[13px] outline-none focus:border-ink/30"
            />
          </label>
          <button type="submit" className="h-11 rounded-xl bg-ink px-4 text-[12px] font-semibold text-paper hover:bg-ink/90">
            Szukaj
          </button>
        </form>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href={buildHref({ q, dostepne: stockOnly ? "1" : undefined })}
          className={`rounded-full border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] ${
            category ? "border-ink/10 text-steel hover:text-ink" : "border-ink bg-ink text-paper"
          }`}
        >
          Wszystko
        </Link>
        {facets.map((facet) => (
          <Link
            key={facet.id}
            href={buildHref({ q, kategoria: facet.id, dostepne: stockOnly ? "1" : undefined })}
            className={`rounded-full border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] ${
              category === facet.id ? "border-ink bg-ink text-paper" : "border-ink/10 text-steel hover:text-ink"
            }`}
          >
            {facet.name} <span className="opacity-50">{facet.count}</span>
          </Link>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-ink/8 py-3">
        <div className="flex flex-wrap gap-2">
          {SORTS.map((option) => (
            <Link
              key={option.id}
              href={buildHref({ ...baseParams, sort: option.id })}
              className={`rounded-lg px-2.5 py-1 text-[11.5px] ${
                activeSort === option.id ? "bg-ink/8 font-semibold text-ink" : "text-steel hover:text-ink"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>
        <Link
          href={buildHref({ ...baseParams, dostepne: stockOnly ? undefined : "1" })}
          className={`rounded-lg border px-2.5 py-1 text-[11.5px] ${
            stockOnly ? "border-ink bg-ink text-paper" : "border-ink/10 text-steel hover:text-ink"
          }`}
        >
          Tylko dostępne
        </Link>
      </div>

      {result.items.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <PackageSearch className="h-10 w-10 text-steel-light" aria-hidden="true" />
          <p className="text-[15px] font-semibold text-ink">Nic nie znaleziono</p>
          <p className="max-w-md text-[13px] text-steel">Spróbuj innej frazy albo wyczyść filtry.</p>
          <Link href="/sklep" className="mt-2 rounded-xl bg-ink px-4 py-2 text-[12px] font-semibold text-paper">
            Wyczyść filtry
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {result.items.map((product) => (
            <li key={product.id}>
              <Link
                href={`/sklep/${product.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/8 bg-white/80 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ink/[0.04]">
                  {product.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.img}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-steel-light">
                      <PackageSearch className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-paper/85 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink backdrop-blur">
                    {product.stock > 0 ? `${product.stock} szt.` : "niedostępny"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink">{product.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-steel">
                    {displayCode(product.code) ? `Kod ${displayCode(product.code)}` : "brak kodu"}
                  </p>
                  <p className="mt-auto pt-2 text-[15px] font-semibold text-ink">{formatPLN(product.price)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {result.pages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Paginacja">
          <Link
            href={buildHref({ ...baseParams, strona: String(Math.max(1, result.page - 1)) })}
            aria-disabled={result.page === 1}
            className={`flex h-9 items-center gap-1 rounded-lg border border-ink/10 px-3 text-[12px] ${
              result.page === 1 ? "pointer-events-none opacity-40" : "text-ink hover:bg-ink/5"
            }`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Poprzednia
          </Link>
          <span className="px-2 font-mono text-[11px] text-steel">
            {result.page} / {result.pages}
          </span>
          <Link
            href={buildHref({ ...baseParams, strona: String(Math.min(result.pages, result.page + 1)) })}
            aria-disabled={result.page === result.pages}
            className={`flex h-9 items-center gap-1 rounded-lg border border-ink/10 px-3 text-[12px] ${
              result.page === result.pages ? "pointer-events-none opacity-40" : "text-ink hover:bg-ink/5"
            }`}
          >
            Następna <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </nav>
      )}
    </main>
  );
}
