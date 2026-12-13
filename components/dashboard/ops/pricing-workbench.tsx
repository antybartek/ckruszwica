"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BadgePercent,
  ChevronDown,
  Sparkles,
  SlidersHorizontal,
  Search,
  Wand2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { formatDateTime, money, percent } from "./format";
import { useToast } from "./toast";

export interface PricingOffer {
  seller: string;
  price: number;
  condition: "A" | "B" | "C";
  shipping: number;
}

export interface PricingAnalysisView {
  suggestedPrice: number;
  minPrice: number;
  marginPercent: number;
  confidence: number;
  rationale: string[];
  source: "deepseek" | "rules";
  updatedAt: string;
  median: number;
  offers: PricingOffer[];
}

export interface PricingRow {
  id: string;
  sku: string;
  title: string;
  image: string;
  price: number;
  available: number;
  grade: "A" | "B" | "C";
  cost: number;
  analysis: PricingAnalysisView | null;
}

type Filter = "all" | "analyzed" | "missing" | "change";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Wszystkie produkty" },
  { id: "analyzed", label: "Z analizą" },
  { id: "missing", label: "Bez analizy" },
  { id: "change", label: "Wymaga zmiany ceny" },
];

export function PricingWorkbench({ rows }: { rows: PricingRow[] }) {
  const router = useRouter();
  const { show, node } = useToast();
  const [analysisOverrides, setAnalysisOverrides] = useState<Record<string, PricingAnalysisView | null>>({});
  const [priceOverrides, setPriceOverrides] = useState<Record<string, number>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [applying, setApplying] = useState<string | null>(null);
  const [bulk, setBulk] = useState<{ running: boolean; done: number; total: number } | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const enriched = useMemo(
    () =>
      rows.map((row) => ({
        ...row,
        currentPrice: priceOverrides[row.id] ?? row.price,
        analysis: row.id in analysisOverrides ? analysisOverrides[row.id] : row.analysis,
      })),
    [rows, analysisOverrides, priceOverrides],
  );

  const missingCount = enriched.filter((row) => !row.analysis).length;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return enriched.filter((row) => {
      if (needle && !`${row.sku} ${row.title}`.toLowerCase().includes(needle)) return false;
      if (filter === "analyzed" && !row.analysis) return false;
      if (filter === "missing" && row.analysis) return false;
      if (filter === "change" && (!row.analysis || row.analysis.suggestedPrice === row.currentPrice)) return false;
      return true;
    });
  }, [enriched, query, filter]);

  async function analyze(row: PricingRow, quiet = false): Promise<boolean> {
    setAnalyzing(row.id);
    try {
      const response = await fetch("/api/ai/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: row.id }),
      });
      const data = (await response.json()) as { analysis?: Omit<PricingAnalysisView, "median" | "offers"> & PricingAnalysisView; error?: string };
      if (!response.ok || !data.analysis) throw new Error(data.error ?? "Nie udało się przeliczyć ceny.");
      const analysis = data.analysis;
      setAnalysisOverrides((current) => ({ ...current, [row.id]: analysis }));
      const saveResponse = await fetch("/api/ai/pricing/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: row.id, analysis }),
      });
      if (!saveResponse.ok) {
        const saveData = (await saveResponse.json().catch(() => ({}))) as { error?: string };
        if (!quiet) {
          show(
            `Analiza policzona (${analysis.source === "deepseek" ? "DeepSeek" : "reguły"}), ale nie zapisała się: ${saveData.error ?? "błąd zapisu"}.`,
            "info",
          );
        }
        return true;
      }
      if (!quiet) {
        show(
          `Analiza ${row.sku} gotowa (${analysis.source === "deepseek" ? "DeepSeek" : "silnik reguł"}). Rekomendacja: ${money(analysis.suggestedPrice)}.`,
        );
        router.refresh();
      }
      return true;
    } catch (error) {
      if (!quiet) show(error instanceof Error ? error.message : "Nie udało się przeliczyć ceny.", "error");
      return false;
    } finally {
      setAnalyzing(null);
    }
  }

  async function apply(row: PricingRow & { currentPrice: number; analysis: PricingAnalysisView }) {
    setApplying(row.id);
    try {
      const response = await fetch(`/api/products/${row.id}/price`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: row.analysis.suggestedPrice }),
      });
      const data = (await response.json()) as { product?: { price: number }; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Nie udało się zmienić ceny.");
      const applied = data.product?.price ?? row.analysis.suggestedPrice;
      setPriceOverrides((current) => ({ ...current, [row.id]: applied }));
      show(`Cena ${row.sku}: ${money(row.currentPrice)} → ${money(applied)}. Zmiana zapisana w audycie.`);
      router.refresh();
    } catch (error) {
      show(error instanceof Error ? error.message : "Nie udało się zmienić ceny.", "error");
    } finally {
      setApplying(null);
    }
  }

  async function fillMissing() {
    const targets = enriched.filter((row) => !row.analysis).map((row) => rows.find((entry) => entry.id === row.id)!);
    if (targets.length === 0) {
      show("Wszystkie produkty mają już analizę cenową.", "info");
      return;
    }
    setBulk({ running: true, done: 0, total: targets.length });
    let ok = 0;
    for (const target of targets) {
      const success = await analyze(target, true);
      if (success) ok += 1;
      setBulk((current) => (current ? { ...current, done: current.done + 1 } : current));
    }
    setBulk(null);
    if (ok === targets.length) {
      show(`Uzupełniono ${ok} analiz. Wynik zapisany w bazie.`);
    } else {
      show(`Uzupełniono ${ok} z ${targets.length} analiz — pozostałe zgłosiły błąd.`, ok > 0 ? "info" : "error");
    }
    router.refresh();
  }

  return (
    <div>
      {node}
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-[250px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Szukaj SKU lub produktu…"
            aria-label="Szukaj produktu w cenniku"
            className="h-9 w-full rounded-lg border border-ink/12 bg-white pl-9 pr-3 text-[12px] outline-none transition-colors placeholder:text-steel-light focus:border-ink/30"
          />
        </div>
        <div className="w-[178px]">
          <Select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
            aria-label="Filtr analiz cenowych"
            className="h-9 rounded-lg text-[12px]"
          >
            {FILTERS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        <Button
          type="button"
          variant="dark"
          size="sm"
          onClick={fillMissing}
          loading={bulk?.running}
          disabled={bulk?.running || missingCount === 0}
          className="ml-auto h-9 gap-1.5"
        >
          <Wand2 className="size-3.5" />
          {bulk?.running
            ? `Analizuję ${bulk.done + 1}/${bulk.total}…`
            : missingCount > 0
              ? `Uzupełnij analizy (${missingCount})`
              : "Wszystkie z analizą"}
        </Button>
      </div>

      {bulk?.running && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${Math.round((bulk.done / bulk.total) * 100)}%` }}
          />
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState
          icon={<BadgePercent className="size-5" />}
          title="Brak produktów dla tych filtrów"
          description="Zmień filtr lub frazę. Analizy generujesz pojedynczo albo przyciskiem „Uzupełnij analizy”."
          className="mt-4 border-ink/10 bg-white/40 py-10"
        />
      ) : (
        <div className="mt-3 space-y-2">
          <div className="hidden grid-cols-[minmax(0,2.1fr)_0.8fr_0.8fr_0.9fr_0.7fr_0.7fr_auto] items-center gap-2 px-3 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-steel xl:grid">
            <span>Produkt</span>
            <span className="text-right">Cena</span>
            <span className="text-right">Mediana</span>
            <span className="text-right">Sugerowana</span>
            <span className="text-right">Marża</span>
            <span className="text-right">Pewność</span>
            <span className="w-[178px] text-right">Akcje</span>
          </div>

          {visible.map((row) => {
            const analysis = row.analysis;
            const delta = analysis ? analysis.suggestedPrice - row.currentPrice : 0;
            const isOpen = expanded === row.id;
            const canApply = Boolean(analysis) && delta !== 0 && analysis!.suggestedPrice >= analysis!.minPrice;
            return (
              <div
                key={row.id}
                className={cn(
                  "overflow-hidden rounded-xl border bg-white/75 transition-colors",
                  isOpen ? "border-ink/25" : "border-ink/8 hover:border-ink/16",
                )}
              >
                <div className="grid grid-cols-2 gap-x-3 gap-y-2 p-3 xl:grid-cols-[minmax(0,2.1fr)_0.8fr_0.8fr_0.9fr_0.7fr_0.7fr_auto] xl:items-center xl:gap-2">
                  <div className="col-span-2 flex items-center gap-2.5 xl:col-span-1">
                    <span className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-ink/8 bg-paper-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={row.image} alt="" className="size-full object-cover" loading="lazy" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : row.id)}
                        className="flex max-w-full items-center gap-1.5 text-left"
                        aria-expanded={isOpen}
                      >
                        <span className="truncate text-[12.5px] font-medium hover:text-accent" title={row.title}>
                          {row.title}
                        </span>
                        <ChevronDown className={cn("size-3.5 shrink-0 text-steel transition-transform", isOpen && "rotate-180")} />
                      </button>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-steel">
                        <span>{row.sku}</span>
                        <span>· stan {row.grade}</span>
                        <span>· {row.available} szt.</span>
                        {analysis && (
                          <Badge
                            tone={analysis.source === "deepseek" ? "info" : "neutral"}
                            className="px-1.5 py-0.5 text-[8px]"
                          >
                            {analysis.source === "deepseek" ? "DeepSeek" : "reguły"}
                          </Badge>
                        )}
                      </p>
                    </div>
                  </div>

                  <MetricCell label="Cena" value={money(row.currentPrice)} />
                  <MetricCell label="Mediana" value={analysis ? money(analysis.median) : "—"} muted={!analysis} />
                  <MetricCell
                    label="Sugerowana"
                    value={analysis ? money(analysis.suggestedPrice) : "—"}
                    muted={!analysis}
                    highlight={Boolean(analysis && delta !== 0)}
                    delta={analysis && delta !== 0 ? delta : undefined}
                    sub={analysis ? `min. ${money(analysis.minPrice)}` : undefined}
                  />
                  <MetricCell label="Marża" value={analysis ? percent(analysis.marginPercent) : "—"} muted={!analysis} />
                  <MetricCell
                    label="Pewność"
                    value={analysis ? percent(analysis.confidence) : "—"}
                    muted={!analysis}
                    sub={analysis ? `${analysis.offers.length} ofert` : undefined}
                  />

                  <div className="col-span-2 flex items-center justify-end gap-1.5 xl:col-span-1 xl:w-[178px]">
                    {analysis ? (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => void analyze(row)}
                          loading={analyzing === row.id}
                          disabled={analyzing !== null || bulk?.running}
                          className="h-8 px-2 text-[10.5px]"
                          title="Przelicz ponownie przez POST /api/ai/pricing"
                        >
                          Przelicz
                        </Button>
                        <Button
                          type="button"
                          variant={canApply ? "primary" : "soft"}
                          size="sm"
                          disabled={!canApply || applying !== null || analyzing !== null}
                          loading={applying === row.id}
                          onClick={() => void apply({ ...row, analysis: analysis! })}
                          className="h-8 px-2.5 text-[10.5px]"
                          title={
                            delta === 0
                              ? "Rekomendacja równa obecnej cenie"
                              : analysis.suggestedPrice < analysis.minPrice
                                ? "Rekomendacja poniżej ceny minimalnej — zablokowana"
                                : "Zastosuj rekomendowaną cenę (POST /api/products/[id]/price)"
                          }
                        >
                          {delta === 0 ? "Cena aktualna" : `Zastosuj ${money(analysis.suggestedPrice)}`}
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="dark"
                        size="sm"
                        loading={analyzing === row.id}
                        disabled={analyzing !== null || bulk?.running}
                        onClick={() => void analyze(row)}
                        className="h-8 gap-1.5 text-[10.5px]"
                      >
                        <Sparkles className="size-3" />
                        Wygeneruj analizę
                      </Button>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-ink/6 bg-paper/40 px-3 py-3.5">
                    {analysis ? (
                      <div className="grid gap-4 lg:grid-cols-[1fr_1.05fr]">
                        <div>
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-steel">
                            Uzasadnienie {analysis.source === "deepseek" ? "DeepSeek" : "silnika reguł"}
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {analysis.rationale.map((item) => (
                              <li key={item} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink/80">
                                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                                {item}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <div className="rounded-lg border border-ink/8 bg-white/70 px-2.5 py-2">
                              <p className="text-[9px] uppercase tracking-[0.08em] text-steel">Cena minimalna</p>
                              <p className="mt-0.5 font-mono text-[12px] font-semibold">{money(analysis.minPrice)}</p>
                              <p className="text-[9px] text-steel">koszt {money(row.cost)}</p>
                            </div>
                            <div className="rounded-lg border border-ink/8 bg-white/70 px-2.5 py-2">
                              <p className="text-[9px] uppercase tracking-[0.08em] text-steel">Aktualizacja</p>
                              <p className="mt-0.5 font-mono text-[10.5px] font-semibold">{formatDateTime(analysis.updatedAt)}</p>
                              <p className="text-[9px] text-steel">{analysis.offers.length} ofert konkurencji</p>
                            </div>
                          </div>
                          <p className="mt-2.5 rounded-lg bg-white/60 px-2.5 py-2 text-[10px] leading-relaxed text-steel">
                            Rekomendacja jest przycinana do widełek ceny minimalnej przez silnik reguł. Zastosowanie
                            ceny zapisuje wpis w audycie; endpoint nie przyjmuje ceny poniżej zera, a panel blokuje
                            wartości poniżej minimum.
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-steel">
                            Oferty konkurencji
                          </p>
                          <div className="mt-2 overflow-hidden rounded-lg border border-ink/8 bg-white/70">
                            <table className="w-full border-collapse">
                              <thead>
                                <tr className="border-b border-ink/6 text-left">
                                  {["Sprzedawca", "Stan", "Cena", "Dostawa"].map((label) => (
                                    <th
                                      key={label}
                                      className="px-2.5 py-1.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-steel"
                                    >
                                      {label}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {analysis.offers.map((offer) => (
                                  <tr key={`${offer.seller}-${offer.price}`} className="border-b border-ink/5 last:border-0">
                                    <td className="px-2.5 py-1.5 text-[11px]">{offer.seller}</td>
                                    <td className="px-2.5 py-1.5">
                                      <span className="inline-grid size-[18px] place-items-center rounded border border-ink/10 bg-paper font-mono text-[8.5px] font-bold">
                                        {offer.condition}
                                      </span>
                                    </td>
                                    <td className="px-2.5 py-1.5 font-mono text-[11px] tabular-nums">{money(offer.price)}</td>
                                    <td className="px-2.5 py-1.5 font-mono text-[10px] text-steel">
                                      {offer.shipping === 0 ? "gratis" : money(offer.shipping)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-2 flex items-center justify-between rounded-lg border border-ink/8 bg-white/70 px-2.5 py-2">
                            <span className="text-[10px] text-steel">
                              Różnica do obecnej ceny
                            </span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 font-mono text-[11.5px] font-semibold",
                                delta === 0 ? "text-steel" : delta > 0 ? "text-moss" : "text-accent-dark",
                              )}
                            >
                              {delta === 0 ? (
                                "0 zł"
                              ) : (
                                <>
                                  {delta > 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                                  {delta > 0 ? "+" : "−"}
                                  {money(Math.abs(delta))}
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-2">
                          <SlidersHorizontal className="mt-0.5 size-4 shrink-0 text-steel" />
                          <div>
                            <p className="text-[12px] font-semibold">Brak analizy dla tego produktu</p>
                            <p className="mt-0.5 max-w-md text-[10.5px] leading-relaxed text-steel">
                              Analiza powstaje na żądanie: POST /api/ai/pricing zbiera oferty konkurencji, liczy medianę
                              i przycina rekomendację do ceny minimalnej. Wynik zapisujemy w bazie osobnym krokiem.
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          loading={analyzing === row.id}
                          onClick={() => void analyze(row)}
                          className="h-8 gap-1.5 text-[10.5px]"
                        >
                          <Sparkles className="size-3" />
                          Policz teraz
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-3 text-[10.5px] leading-relaxed text-steel">
        Ceny w panelu są brutto w PLN. „Mediana” to środkowa cena ofert konkurencji dla porównywalnego stanu. Marża
        liczona jest od kosztu egzemplarza, nie od ceny zakupu netto.
      </p>
    </div>
  );
}

function MetricCell({
  label,
  value,
  muted,
  highlight,
  delta,
  sub,
}: {
  label: string;
  value: string;
  muted?: boolean;
  highlight?: boolean;
  delta?: number;
  sub?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 xl:block xl:text-right">
      <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel xl:hidden">{label}</span>
      <div>
        <span
          className={cn(
            "font-mono text-[11.5px] tabular-nums",
            muted ? "text-steel-light" : highlight ? "font-semibold text-ink" : "text-ink/80",
          )}
        >
          {value}
        </span>
        {delta !== undefined && (
          <span className="ml-1 inline-flex items-center font-mono text-[9px] text-steel">
            {delta > 0 ? "+" : "−"}
            {money(Math.abs(delta))}
          </span>
        )}
        {sub && <p className="font-mono text-[8px] uppercase tracking-[0.04em] text-steel-light xl:mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
