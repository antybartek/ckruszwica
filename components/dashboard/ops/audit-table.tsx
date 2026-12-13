"use client";

import { useMemo, useState } from "react";
import { History, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { formatDateTime } from "./format";

export interface AuditRow {
  id: string;
  at: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
  channel?: string;
}

const CHANNEL_LABEL: Record<string, string> = {
  store: "Sklep",
  allegro: "Allegro",
  social: "Social",
  inventory: "Magazyn",
};

const CHANNEL_TONE: Record<string, "neutral" | "info" | "accent" | "success"> = {
  store: "neutral",
  allegro: "info",
  social: "accent",
  inventory: "success",
};

export function AuditTable({ audit }: { audit: AuditRow[] }) {
  const [query, setQuery] = useState("");
  const [actor, setActor] = useState("all");
  const [channel, setChannel] = useState("all");

  const actors = useMemo(() => Array.from(new Set(audit.map((entry) => entry.actor))).sort((a, b) => a.localeCompare(b, "pl")), [audit]);
  const channels = useMemo(
    () => Array.from(new Set(audit.map((entry) => entry.channel).filter(Boolean))) as string[],
    [audit],
  );

  const filtered = audit.filter((entry) => {
    if (actor !== "all" && entry.actor !== actor) return false;
    if (channel !== "all" && entry.channel !== channel) return false;
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return `${entry.action} ${entry.entity} ${entry.detail} ${entry.actor}`.toLowerCase().includes(needle);
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <div className="relative min-w-[190px] flex-1 sm:max-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Szukaj akcji, encji…"
            aria-label="Szukaj w audycie"
            className="h-9 w-full rounded-lg border border-ink/12 bg-white pl-9 pr-3 text-[12px] outline-none transition-colors placeholder:text-steel-light focus:border-ink/30"
          />
        </div>
        <div className="w-[168px]">
          <Select
            value={actor}
            onChange={(event) => setActor(event.target.value)}
            aria-label="Filtr aktora"
            className="h-9 rounded-lg text-[12px]"
          >
            <option value="all">Wszyscy aktorzy</option>
            {actors.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-[142px]">
          <Select
            value={channel}
            onChange={(event) => setChannel(event.target.value)}
            aria-label="Filtr kanału audytu"
            className="h-9 rounded-lg text-[12px]"
          >
            <option value="all">Wszystkie kanały</option>
            {channels.map((item) => (
              <option key={item} value={item}>
                {CHANNEL_LABEL[item] ?? item}
              </option>
            ))}
          </Select>
        </div>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-steel">
          {filtered.length} z {audit.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<History className="size-5" />}
          title="Brak wpisów dla tych filtrów"
          description="Zmień aktora, kanał lub frazę. Audyt pokazuje ostatnie 10 zdarzeń z bazy demo."
          className="mt-4 border-ink/10 bg-white/40 py-10"
        />
      ) : (
        <>
          <div className="mt-3 hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[860px] border-collapse">
              <thead>
                <tr className="border-b border-ink/8 text-left">
                  {["Czas", "Aktor", "Akcja", "Encja", "Szczegóły", "Kanał"].map((label) => (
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
                {filtered.map((entry) => (
                  <tr key={entry.id} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]">
                    <td className="whitespace-nowrap px-2 py-2.5 pl-0 font-mono text-[10px] tabular-nums text-steel">
                      {formatDateTime(entry.at)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-[11.5px] font-medium">{entry.actor}</td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-[11.5px]">{entry.action}</td>
                    <td className="whitespace-nowrap px-2 py-2.5 font-mono text-[10.5px]">{entry.entity}</td>
                    <td className="max-w-[300px] px-2 py-2.5 text-[11px] text-steel">{entry.detail}</td>
                    <td className="px-2 py-2.5 pr-0">
                      {entry.channel ? (
                        <Badge tone={CHANNEL_TONE[entry.channel] ?? "neutral"}>
                          {CHANNEL_LABEL[entry.channel] ?? entry.channel}
                        </Badge>
                      ) : (
                        <span className="text-[10px] text-steel-light">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 space-y-2 lg:hidden">
            {filtered.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-ink/8 bg-white/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold">{entry.action}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-steel">
                      {entry.actor} · {entry.entity}
                    </p>
                  </div>
                  {entry.channel && (
                    <Badge tone={CHANNEL_TONE[entry.channel] ?? "neutral"}>
                      {CHANNEL_LABEL[entry.channel] ?? entry.channel}
                    </Badge>
                  )}
                </div>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-steel">{entry.detail}</p>
                <p className="mt-1 font-mono text-[9px] tabular-nums text-steel-light">{formatDateTime(entry.at)}</p>
              </div>
            ))}
          </div>
        </>
      )}
      <p className={cn("mt-3 text-[10.5px] leading-relaxed text-steel")}>
        Audyt jest tylko do odczytu. Każda zmiana ceny, statusu, publikacji i konfiguracji agenta trafia tutaj
        automatycznie po stronie backendu.
      </p>
    </div>
  );
}
