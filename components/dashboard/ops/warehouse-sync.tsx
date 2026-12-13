"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  RefreshCw,
  Search,
  Store,
  Warehouse,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { formatDateTime } from "./format";
import { useToast } from "./toast";

export interface ChannelMatrixRow {
  id: string;
  sku: string;
  title: string;
  image: string;
  available: number;
  store: boolean;
  allegro: boolean;
  social: boolean;
  allegroOfferId?: string;
  issues: { tone: "warning" | "danger"; label: string; hint: string }[];
}

export function ChannelMatrix({ rows }: { rows: ChannelMatrixRow[] }) {
  const [query, setQuery] = useState("");
  const [onlyIssues, setOnlyIssues] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (onlyIssues && row.issues.length === 0) return false;
      if (!needle) return true;
      return `${row.sku} ${row.title} ${row.allegroOfferId ?? ""}`.toLowerCase().includes(needle);
    });
  }, [rows, query, onlyIssues]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-[260px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Szukaj SKU lub produktu…"
            aria-label="Szukaj w macierzy kanałów"
            className="h-9 w-full rounded-lg border border-ink/12 bg-white pl-9 pr-3 text-[12px] outline-none transition-colors placeholder:text-steel-light focus:border-ink/30"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyIssues((value) => !value)}
          aria-pressed={onlyIssues}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[11.5px] font-semibold transition-colors",
            onlyIssues
              ? "border-amber/40 bg-amber-soft text-amber"
              : "border-ink/12 bg-white text-steel hover:border-ink/25 hover:text-ink",
          )}
        >
          <AlertTriangle className="size-3.5" />
          Tylko rozbieżności
        </button>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-steel">
          {filtered.length} z {rows.length} ofert
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="size-5" />}
          title="Brak rozbieżności w tym widoku"
          description="Wszystkie aktywne oferty mają spójny stan między sklepem i Allegro. Wyczyść filtr, aby zobaczyć pełną macierz."
          className="mt-4 border-ink/10 bg-white/40 py-10"
        />
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr className="border-b border-ink/8 text-left">
                {["Produkt", "Dostępne", "Sklep", "Allegro", "Social", "Wykryte rozbieżności", ""].map((label) => (
                  <th
                    key={label}
                    className="whitespace-nowrap px-2 py-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-steel first:pl-0 last:pr-0"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]">
                  <td className="max-w-[260px] px-2 py-2.5 pl-0">
                    <div className="flex items-center gap-2.5">
                      <span className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-ink/8 bg-paper-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={row.image} alt="" className="size-full object-cover" loading="lazy" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium" title={row.title}>
                          {row.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-steel">{row.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2.5">
                    <span
                      className={cn(
                        "font-mono text-[13px] font-semibold tabular-nums",
                        row.available === 0 ? "text-rust" : "text-ink",
                      )}
                    >
                      {row.available}
                    </span>
                    <span className="ml-1 text-[10px] text-steel">szt.</span>
                  </td>
                  <td className="px-2 py-2.5">
                    <ChannelState active={row.store} onLabel="Sklep" offLabel="Sklep" />
                  </td>
                  <td className="px-2 py-2.5">
                    <ChannelState active={row.allegro} onLabel="Allegro" offLabel="Allegro" />
                    {row.allegro && row.allegroOfferId && (
                      <p className="mt-0.5 font-mono text-[9px] text-steel">{row.allegroOfferId}</p>
                    )}
                  </td>
                  <td className="px-2 py-2.5">
                    <ChannelState active={row.social} onLabel="Social" offLabel="Social" />
                  </td>
                  <td className="px-2 py-2.5">
                    {row.issues.length === 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-moss">
                        <CheckCircle2 className="size-3.5" />
                        spójne
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {row.issues.map((issue) => (
                          <Badge key={issue.label} tone={issue.tone} title={issue.hint}>
                            {issue.label}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-2.5 pr-0 text-right">
                    <Link
                      href={`/panel/zamowienia?q=${encodeURIComponent(row.sku)}`}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-steel hover:text-ink"
                      title="Zamówienia zawierające ten SKU"
                    >
                      Zamówienia
                      <ArrowUpRight className="size-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[10.5px] leading-relaxed text-steel">
        „Do zamknięcia” oznacza kanał aktywny przy zerowym stanie — oferta powinna zostać wycofana przez Commerce AI.
        Macierz czyta realne <span className="font-mono">channels</span>, stan egzemplarzy i identyfikator oferty Allegro.
      </p>
    </div>
  );
}

function ChannelState({ active, onLabel, offLabel }: { active: boolean; onLabel: string; offLabel: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em]",
        active ? "border-ink bg-ink text-paper" : "border-ink/12 text-ink/30",
      )}
    >
      <span className={cn("size-1 rounded-full", active ? "bg-signal" : "bg-ink/20")} />
      {active ? onLabel : offLabel}
    </span>
  );
}

export interface SyncEventRow {
  id: string;
  at: string;
  channel: "store" | "allegro" | "social" | "inventory";
  type: "stock" | "price" | "publish" | "unpublish" | "reservation" | "invoice" | "error";
  sku?: string;
  message: string;
  status: "success" | "pending" | "failed" | "retry";
}

const CHANNEL_LABEL: Record<SyncEventRow["channel"], string> = {
  store: "Sklep",
  allegro: "Allegro",
  social: "Social",
  inventory: "Magazyn",
};

const TYPE_LABEL: Record<SyncEventRow["type"], string> = {
  invoice: "Faktura / KSeF",
  stock: "Stan",
  price: "Cena",
  publish: "Publikacja",
  unpublish: "Wycofanie",
  reservation: "Rezerwacja",
  error: "Błąd",
};

const SYNC_STATUS: Record<SyncEventRow["status"], { label: string; tone: "success" | "warning" | "danger" | "info" }> = {
  success: { label: "Sukces", tone: "success" },
  pending: { label: "Oczekuje", tone: "info" },
  failed: { label: "Błąd", tone: "danger" },
  retry: { label: "Ponawianie", tone: "warning" },
};

const CHANNEL_ICON = {
  store: Store,
  allegro: Boxes,
  social: Boxes,
  inventory: Warehouse,
} as const;

export function SyncLog({ events }: { events: SyncEventRow[] }) {
  const router = useRouter();
  const { show, node } = useToast();
  const [query, setQuery] = useState("");
  const [channel, setChannel] = useState("all");
  const [status, setStatus] = useState("all");
  const [running, setRunning] = useState(false);
  const [lastReconcile, setLastReconcile] = useState<{ summary: string; at: string } | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return events.filter((event) => {
      if (channel !== "all" && event.channel !== channel) return false;
      if (status !== "all" && event.status !== status) return false;
      if (!needle) return true;
      return `${event.message} ${event.sku ?? ""}`.toLowerCase().includes(needle);
    });
  }, [events, query, channel, status]);

  async function reconcile() {
    setRunning(true);
    try {
      const response = await fetch("/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent: "inventory", trigger: "Reconcile z panelu magazynu" }),
      });
      const data = (await response.json()) as { run?: { summary: string }; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Agent nie wystartował.");
      const summary = data.run?.summary ?? "Reconcile zakończony.";
      setLastReconcile({ summary, at: new Date().toISOString() });
      show(summary);
      router.refresh();
    } catch (error) {
      show(error instanceof Error ? error.message : "Nie udało się uruchomić reconcile.", "error");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div>
      {node}
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <div className="relative min-w-[190px] flex-1 sm:max-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Szukaj komunikatu…"
            aria-label="Szukaj w logu synchronizacji"
            className="h-9 w-full rounded-lg border border-ink/12 bg-white pl-9 pr-3 text-[12px] outline-none transition-colors placeholder:text-steel-light focus:border-ink/30"
          />
        </div>
        <div className="w-[132px]">
          <Select
            value={channel}
            onChange={(event) => setChannel(event.target.value)}
            aria-label="Filtr kanału"
            className="h-9 rounded-lg text-[12px]"
          >
            <option value="all">Wszystkie kanały</option>
            {Object.entries(CHANNEL_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-[132px]">
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filtr statusu synchronizacji"
            className="h-9 rounded-lg text-[12px]"
          >
            <option value="all">Wszystkie statusy</option>
            {Object.entries(SYNC_STATUS).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </Select>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={reconcile}
          loading={running}
          className="ml-auto h-9 gap-1.5"
        >
          <RefreshCw className={cn("size-3.5", running && "animate-spin")} />
          Reconcile
        </Button>
      </div>

      <div className="mt-2 divide-y divide-ink/5">
        {filtered.map((event) => {
          const Icon = CHANNEL_ICON[event.channel];
          const tone = SYNC_STATUS[event.status];
          return (
            <div key={event.id} className="flex items-start gap-3 py-2.5">
              <span
                className={cn(
                  "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg",
                  event.status === "failed"
                    ? "bg-rust-soft text-rust"
                    : event.status === "retry" || event.status === "pending"
                      ? "bg-amber-soft text-amber"
                      : "bg-ink/[0.05] text-steel",
                )}
              >
                <Icon className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink">
                    {CHANNEL_LABEL[event.channel]}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-steel">{TYPE_LABEL[event.type]}</span>
                  {event.sku && <span className="font-mono text-[9.5px] text-steel">· {event.sku}</span>}
                  <Badge tone={tone.tone} className="ml-auto sm:ml-0">
                    {tone.label}
                  </Badge>
                  <span className="ml-auto hidden font-mono text-[9.5px] tabular-nums text-steel sm:inline">
                    {formatDateTime(event.at)}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-snug text-ink/80">{event.message}</p>
                <p className="mt-0.5 font-mono text-[9px] tabular-nums text-steel sm:hidden">{formatDateTime(event.at)}</p>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="py-8 text-center text-[12px] text-steel">Brak zdarzeń dla wybranych filtrów.</div>
        )}
      </div>

      {lastReconcile && (
        <div className="mt-3 rounded-lg border border-moss/20 bg-moss-soft/40 px-3 py-2 text-[10.5px] leading-relaxed text-moss">
          <p className="font-semibold">Ostatni reconcile · {formatDateTime(lastReconcile.at)}</p>
          <p className="mt-0.5 opacity-85">{lastReconcile.summary}</p>
        </div>
      )}

      <div className="mt-3 rounded-lg border border-ink/8 bg-paper/60 px-3 py-2.5 text-[10.5px] leading-relaxed text-steel">
        <p className="font-semibold text-ink">Ponawianie zdarzeń — uczciwie</p>
        <p className="mt-1">
          Repozytorium nie ma endpointu retry pojedynczego zdarzenia. Przycisk <strong>Reconcile</strong> uruchamia
          realnie agenta <span className="font-mono">Inventory Sync</span> (POST /api/agents/run) — ten uzgadnia stany
          kanałów i dopisuje nowe zdarzenia. Nie „ponawia” wskazanego webhooka, tylko wykonuje pełne uzgodnienie.
        </p>
      </div>
    </div>
  );
}
