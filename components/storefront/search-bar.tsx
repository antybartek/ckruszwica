"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { cn, formatPLN } from "@/lib/utils";

interface SearchResult {
  id: string;
  title: string;
  code: string;
  price: number;
  image: string | null;
  stock: number;
  producer: string;
}

export function SearchBar({
  variant = "header",
  className,
  autoFocus = false,
  onNavigate,
}: {
  variant?: "header" | "hero" | "mobile";
  className?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const trimmed = query.trim();
  const isHero = variant === "hero";
  const isMobile = variant === "mobile";

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      if (trimmed.length === 0) setOpen(false);
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("search failed");
        const data = (await response.json()) as { results?: SearchResult[] };
        if (cancelled) return;
        setResults(data.results ?? []);
        setActive(-1);
        if (document.activeElement === inputRef.current) setOpen(true);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [trimmed]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const goToCatalog = () => {
    if (trimmed.length < 2) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/sklep?q=${encodeURIComponent(trimmed)}`);
  };

  const goToResult = (result: SearchResult) => {
    setOpen(false);
    onNavigate?.();
    router.push(`/sklep/${result.id}`);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (results.length ? (current + 1) % results.length : -1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => (results.length ? (current <= 0 ? results.length - 1 : current - 1) : -1));
    } else if (event.key === "Enter") {
      if (active >= 0 && results[active]) {
        event.preventDefault();
        goToResult(results[active]);
      }
    }
  };

  const showPanel = open && (loading || results.length > 0 || trimmed.length >= 2);

  return (
    <div
      ref={rootRef}
      className={cn("relative", isHero ? "w-full" : "w-full", className)}
    >
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          goToCatalog();
        }}
        className="relative"
      >
        <Search
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-steel",
            isHero ? "left-5 size-[18px]" : isMobile ? "left-4 size-4" : "left-3.5 size-4",
          )}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (trimmed.length >= 2) setOpen(true);
          }}
          onKeyDown={onKeyDown}
          placeholder={isHero ? "Numer OEM, np. 5G1941005" : "Szukaj po OEM lub nazwie"}
          aria-label="Szukaj części po numerze OEM, nazwie lub modelu auta"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={results.length > 0 ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          className={cn(
            "w-full rounded-full border text-ink transition-colors placeholder:text-steel-light focus:outline-none",
            isHero
              ? "h-14 border-white/10 bg-paper pl-12 pr-[132px] text-[14.5px] shadow-[0_18px_40px_-20px_rgba(0,0,0,.55)] focus:border-accent/60 md:pr-[148px]"
              : isMobile
                ? "h-12 border-ink/12 bg-white/80 pl-11 pr-10 text-[14px] focus:border-ink/40"
                : "h-10 border-ink/10 bg-white/70 pl-9 pr-8 text-[12.5px] focus:border-ink/35 focus:bg-white",
          )}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="Wyczyść wyszukiwanie"
            className={cn(
              "absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full text-steel transition-colors hover:bg-ink/[0.06] hover:text-ink",
              isHero ? "right-[118px] size-8 md:right-[134px]" : isMobile ? "right-3 size-7" : "right-2 size-6",
            )}
          >
            <X className={isHero ? "size-4" : "size-3.5"} />
          </button>
        ) : (
          !isHero && <span className="sr-only">Wpisz co najmniej 2 znaki</span>
        )}
        {isHero && (
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 inline-flex h-11 -translate-y-1/2 items-center gap-2 rounded-full bg-accent px-5 text-[13px] font-semibold text-white transition-colors hover:bg-accent-dark"
          >
            Szukaj
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}
      </form>

      {showPanel && (
        <div
          className={cn(
            "z-50 overflow-hidden rounded-2xl border border-ink/10 bg-paper shadow-pop",
            isHero || isMobile
              ? "mt-2 w-full"
              : "absolute right-0 top-full mt-2 w-[min(92vw,380px)]",
          )}
        >
          {loading && (
            <p className="flex items-center gap-2 px-4 py-3.5 text-[12px] text-steel">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Szukam w katalogu…
            </p>
          )}
          {!loading && results.length === 0 && trimmed.length >= 2 && (
            <div className="px-4 py-4">
              <p className="text-[13px] font-semibold text-ink">Brak wyników dla „{trimmed}”</p>
              <p className="mt-1 text-[11.5px] leading-snug text-steel">
                Spróbuj numeru OEM bez spacji lub sprawdź cały katalog. Możesz też zadzwonić — sprawdzimy
                numer przy Tobie.
              </p>
              <Link
                href={`/sklep?q=${encodeURIComponent(trimmed)}`}
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-accent hover:underline"
              >
                Szukaj „{trimmed}” w katalogu <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </div>
          )}
          {results.length > 0 && (
            <ul id={listId} role="listbox" aria-label="Podpowiedzi wyszukiwania" className="max-h-[min(60vh,380px)] overflow-y-auto scrollbar-thin">
              {results.map((result, index) => (
                <li key={result.id} role="option" id={`${listId}-${index}`} aria-selected={active === index}>
                  <Link
                    href={`/sklep/${result.id}`}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    onMouseEnter={() => setActive(index)}
                    className={cn(
                      "flex items-center gap-3 border-b border-ink/6 px-3.5 py-2.5 transition-colors last:border-b-0",
                      active === index ? "bg-ink/[0.05]" : "hover:bg-ink/[0.035]",
                    )}
                  >
                    {result.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={result.image}
                        alt=""
                        className="size-11 shrink-0 rounded-lg border border-ink/6 bg-white object-cover"
                      />
                    ) : (
                      <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-ink/6 bg-white text-steel-light">
                        <Search className="size-4" aria-hidden="true" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-semibold leading-tight text-ink">
                        {result.title}
                      </span>
                      <span className="mt-1 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-steel">
                        <span>{result.code ? `Kod ${result.code}` : "brak kodu"}</span>
                        <span className="text-steel-light">•</span>
                        <span className="truncate">{result.producer || (result.stock > 0 ? `${result.stock} szt.` : "niedostępny")}</span>
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink">{formatPLN(result.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {trimmed.length >= 2 && (
            <button
              type="button"
              onClick={goToCatalog}
              className="flex w-full items-center justify-between gap-2 border-t border-ink/10 bg-paper-2/70 px-4 py-2.5 text-left text-[11.5px] font-semibold text-ink transition-colors hover:bg-paper-2"
            >
              <span className="truncate">Zobacz wszystkie wyniki dla „{trimmed}”</span>
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {!isHero && !isMobile && open && trimmed.length === 1 && (
        <p className="absolute left-0 top-full mt-2 w-full rounded-xl border border-ink/10 bg-paper px-3.5 py-2 text-[11px] text-steel shadow-soft">
          Wpisz co najmniej 2 znaki, aby zobaczyć podpowiedzi.
        </p>
      )}
    </div>
  );
}
