"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Copy, MapPin, Search, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { countdownLabel, formatDate, formatTime, money } from "./format";
import { useToast } from "./toast";

export interface WarehouseUnitRow {
  id: string;
  code: string;
  productId: string;
  sku: string;
  productTitle: string;
  location: string;
  status: "available" | "reserved" | "sold" | "quarantine";
  expiredReservation: boolean;
  conditionGrade: "A" | "B" | "C";
  cost: number;
  acquiredAt: string;
  reservedFor?: string;
  reservedForNumber?: string;
  reservedUntil?: string;
}

const STATUS_FILTERS = [
  { id: "all", label: "Wszystkie statusy" },
  { id: "available", label: "Dostępne" },
  { id: "reserved", label: "Zarezerwowane" },
  { id: "sold", label: "Sprzedane" },
  { id: "quarantine", label: "Kwarantanna" },
] as const;

const STATUS_LABEL: Record<WarehouseUnitRow["status"], string> = {
  available: "Dostępny",
  reserved: "Zarezerwowany",
  sold: "Sprzedany",
  quarantine: "Kwarantanna",
};

const STATUS_TONE: Record<WarehouseUnitRow["status"], "success" | "warning" | "neutral" | "danger"> = {
  available: "success",
  reserved: "warning",
  sold: "neutral",
  quarantine: "danger",
};

const ORDER: Record<WarehouseUnitRow["status"], number> = {
  reserved: 0,
  available: 1,
  quarantine: 2,
  sold: 3,
};

export function WarehouseUnits({ units, locations }: { units: WarehouseUnitRow[]; locations: string[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [location, setLocation] = useState<string>("all");
  const { show, node } = useToast();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return units
      .filter((unit) => {
        if (status !== "all" && unit.status !== status) return false;
        if (location !== "all" && unit.location !== location) return false;
        if (!needle) return true;
        return [unit.code, unit.sku, unit.productTitle, unit.location, unit.reservedForNumber ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.code.localeCompare(b.code, "pl"));
  }, [units, query, status, location]);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      show(`Skopiowano kod ${code}.`);
    } catch {
      show(`Nie udało się skopiować kodu ${code} — schowek niedostępny.`, "error");
    }
  }

  return (
    <div>
      {node}
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Szukaj kodu, SKU, produktu…"
            aria-label="Szukaj egzemplarza"
            className="h-9 w-full rounded-lg border border-ink/12 bg-white pl-9 pr-3 text-[12px] outline-none transition-colors placeholder:text-steel-light focus:border-ink/30"
          />
        </div>
        <div className="w-[168px]">
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filtr statusu egzemplarza"
            className="h-9 rounded-lg text-[12px]"
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-[168px]">
          <Select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            aria-label="Filtr lokalizacji"
            className="h-9 rounded-lg text-[12px]"
          >
            <option value="all">Wszystkie lokalizacje</option>
            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
        {(query || status !== "all" || location !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatus("all");
              setLocation("all");
            }}
            className="text-[11.5px] font-semibold text-steel underline-offset-2 hover:text-ink hover:underline"
          >
            Wyczyść filtry
          </button>
        )}
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-steel">
          {filtered.length} z {units.length} egz.
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<MapPin className="size-5" />}
          title="Brak egzemplarzy dla tych filtrów"
          description="Zmień status, lokalizację lub frazę wyszukiwania, aby zobaczyć inne pozycje magazynowe."
          className="mt-4 border-ink/10 bg-white/40 py-10"
        />
      ) : (
        <>
          <div className="mt-3 hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[980px] border-collapse">
              <thead>
                <tr className="border-b border-ink/8 text-left">
                  {["Kod", "Produkt / SKU", "Lokalizacja", "Stan", "Status", "Koszt", "Przyjęcie", "Rezerwacja", ""].map(
                    (label) => (
                      <th
                        key={label}
                        className="whitespace-nowrap px-2 py-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-steel first:pl-0 last:pr-0"
                      >
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((unit) => (
                  <tr key={unit.id} className="group border-b border-ink/5 transition-colors last:border-0 hover:bg-ink/[0.02]">
                    <td className="px-2 py-2.5 pl-0">
                      <span className="font-mono text-[11px] font-semibold text-ink">{unit.code}</span>
                    </td>
                    <td className="max-w-[280px] px-2 py-2.5">
                      <p className="truncate text-[12px] font-medium text-ink" title={unit.productTitle}>
                        {unit.productTitle}
                      </p>
                      <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-steel">{unit.sku}</p>
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-[11.5px] text-steel">{unit.location}</td>
                    <td className="px-2 py-2.5">
                      <span className="inline-grid size-6 place-items-center rounded-md border border-ink/10 bg-paper font-mono text-[10px] font-bold">
                        {unit.conditionGrade}
                      </span>
                    </td>
                    <td className="px-2 py-2.5">
                      <Badge tone={STATUS_TONE[unit.status]} dot>
                        {STATUS_LABEL[unit.status]}
                      </Badge>
                      {unit.expiredReservation && (
                        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-amber">rezerwacja wygasła</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 font-mono text-[11.5px] tabular-nums text-ink">
                      {money(unit.cost)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-[11px] text-steel">{formatDate(unit.acquiredAt)}</td>
                    <td className="min-w-[150px] px-2 py-2.5">
                      {unit.status === "reserved" ? (
                        <div>
                          {unit.reservedFor && unit.reservedForNumber ? (
                            <Link
                              href={`/panel/zamowienia/${unit.reservedFor}`}
                              className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold text-ink underline-offset-2 hover:text-accent hover:underline"
                            >
                              {unit.reservedForNumber}
                              <ArrowUpRight className="size-3" />
                            </Link>
                          ) : (
                            <span className="font-mono text-[10.5px] text-steel">rezerwacja ręczna</span>
                          )}
                          {unit.reservedUntil ? (
                            <ReservationCountdown until={unit.reservedUntil} />
                          ) : (
                            <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-amber">bez terminu</p>
                          )}
                        </div>
                      ) : unit.reservedFor && unit.reservedForNumber ? (
                        <div>
                          <Link
                            href={`/panel/zamowienia/${unit.reservedFor}`}
                            className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold text-ink underline-offset-2 hover:text-accent hover:underline"
                          >
                            {unit.reservedForNumber}
                            <ArrowUpRight className="size-3" />
                          </Link>
                          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-amber">
                            w zamówieniu, brak blokady
                          </p>
                        </div>
                      ) : (
                        <span className="text-[11px] text-steel-light">—</span>
                      )}
                    </td>
                    <td className="px-2 py-2.5 pr-0">
                      <div className="flex items-center justify-end gap-0.5">
                        <Link
                          href={`/panel/produkty/${unit.productId}`}
                          className="grid size-7 place-items-center rounded-md text-steel opacity-0 transition-all hover:bg-ink/5 hover:text-ink group-hover:opacity-100"
                          aria-label={`Otwórz produkt ${unit.sku}`}
                          title="Otwórz kartę produktu"
                        >
                          <ArrowUpRight className="size-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyCode(unit.code)}
                          className="grid size-7 place-items-center rounded-md text-steel opacity-0 transition-all hover:bg-ink/5 hover:text-ink group-hover:opacity-100"
                          aria-label={`Kopiuj kod ${unit.code}`}
                          title="Kopiuj kod egzemplarza"
                        >
                          <Copy className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 grid gap-2.5 lg:hidden">
            {filtered.map((unit) => (
              <div key={unit.id} className="rounded-xl border border-ink/8 bg-white/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold">{unit.code}</p>
                    <p className="mt-0.5 truncate text-[12px] font-medium">{unit.productTitle}</p>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel">{unit.sku}</p>
                  </div>
                  <Badge tone={STATUS_TONE[unit.status]} dot>
                    {STATUS_LABEL[unit.status]}
                  </Badge>
                </div>
                <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-ink/5 pt-2.5 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <dt className="text-steel">Lokalizacja:</dt>
                    <dd className="font-medium">{unit.location}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="text-steel">Stan:</dt>
                    <dd className="font-mono font-semibold">{unit.conditionGrade}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="text-steel">Koszt:</dt>
                    <dd className="font-mono font-semibold">{money(unit.cost)}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="text-steel">Przyjęcie:</dt>
                    <dd>{formatDate(unit.acquiredAt)}</dd>
                  </div>
                </dl>
                {unit.status === "reserved" && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-ink/5 pt-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-steel">
                      <Timer className="size-3" />
                      rezerwacja
                    </span>
                    {unit.reservedFor && unit.reservedForNumber && (
                      <Link
                        href={`/panel/zamowienia/${unit.reservedFor}`}
                        className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold underline-offset-2 hover:text-accent hover:underline"
                      >
                        {unit.reservedForNumber}
                        <ArrowUpRight className="size-3" />
                      </Link>
                    )}
                    {unit.reservedUntil ? (
                      <ReservationCountdown until={unit.reservedUntil} />
                    ) : (
                      <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-amber">bez terminu</span>
                    )}
                  </div>
                )}
                {unit.status !== "reserved" && unit.reservedFor && unit.reservedForNumber && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-ink/5 pt-2 text-[10px]">
                    <Link
                      href={`/panel/zamowienia/${unit.reservedFor}`}
                      className="inline-flex items-center gap-1 font-mono font-semibold underline-offset-2 hover:text-accent hover:underline"
                    >
                      {unit.reservedForNumber}
                      <ArrowUpRight className="size-3" />
                    </Link>
                    <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-amber">brak blokady</span>
                  </div>
                )}
                <div className="mt-2 flex items-center gap-3">
                  <Link
                    href={`/panel/produkty/${unit.productId}`}
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-steel hover:text-ink"
                  >
                    <ArrowUpRight className="size-3" />
                    Karta produktu
                  </Link>
                  <button
                    type="button"
                    onClick={() => copyCode(unit.code)}
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-steel hover:text-ink"
                  >
                    <Copy className="size-3" />
                    Kopiuj kod
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="mt-3 text-[10.5px] leading-relaxed text-steel">
        Status „dostępny” uwzględnia wygasłe rezerwacje — egzemplarz wraca do puli automatycznie po 30 minutach. Sprzedane
        egzemplarze pozostają w rejestrze dla historii i gwarancji.
      </p>
    </div>
  );
}

export function ReservationCountdown({ until }: { until: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null) {
    return <p className="mt-0.5 font-mono text-[9.5px] text-steel">do {formatTime(until)}</p>;
  }

  const left = new Date(until).getTime() - now;
  if (left <= 0) {
    return (
      <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[9.5px] font-semibold text-amber">
        <Timer className="size-2.5" />
        wygasła — do zwolnienia
      </p>
    );
  }

  const urgent = left < 10 * 60_000;
  return (
    <p
      className={cn(
        "mt-0.5 inline-flex items-center gap-1 font-mono text-[9.5px] tabular-nums",
        urgent ? "font-semibold text-accent-dark" : "text-steel",
      )}
    >
      <Timer className="size-2.5" />
      pozostało {countdownLabel(left)}
    </p>
  );
}
