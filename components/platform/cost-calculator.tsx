"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Info } from "lucide-react";
import { COST_ITEMS, COST_NOTE, COST_SOURCES, FULL_TOTAL, PLATFORM_MONTHLY, SOFTWARE_TOTAL } from "@/lib/platform/cost";
import { cn, formatPLN } from "@/lib/utils";

export function CostCalculator() {
  const [selected, setSelected] = useState<Record<string, boolean>>(
    Object.fromEntries(COST_ITEMS.map((item) => [item.id, true])),
  );
  const [includeService, setIncludeService] = useState(true);

  const total = useMemo(
    () =>
      COST_ITEMS.filter((item) => selected[item.id] && (includeService || item.kind === "software")).reduce(
        (sum, item) => sum + item.price,
        0,
      ),
    [selected, includeService],
  );

  const saving = total - PLATFORM_MONTHLY;
  const bar = Math.max(total, PLATFORM_MONTHLY);

  const toggle = (id: string) => setSelected((current) => ({ ...current, [id]: !current[id] }));

  return (
    <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white/60 text-ink">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="p-5 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-steel">Twój obecny miks</p>
              <p className="mt-1 font-display text-[20px] font-semibold tracking-[-0.035em]">Zaznacz, co już płacisz</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-2">
              <input
                type="checkbox"
                checked={includeService}
                onChange={(event) => setIncludeService(event.target.checked)}
                className="size-3.5 accent-[var(--color-accent)]"
              />
              <span className="text-[11px] font-semibold text-ink">Dolicz wdrożenie i opiekę</span>
            </label>
          </div>

          <div className="mt-4 divide-y divide-ink/6">
            {COST_ITEMS.map((item) => {
              const disabled = item.kind === "service" && !includeService;
              const active = selected[item.id];
              return (
                <div key={item.id} className={cn("flex items-center gap-3 py-2.5", disabled && "opacity-40")}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    aria-label={`${item.name} — ${formatPLN(item.price)} miesięcznie`}
                    onClick={() => toggle(item.id)}
                    disabled={disabled}
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-[5px] border transition-colors",
                      active ? "border-ink bg-ink text-paper" : "border-ink/25 bg-white text-transparent",
                    )}
                  >
                    <Check className="size-3" aria-hidden="true" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold text-ink">{item.name}</p>
                    <p className="text-[10.5px] text-steel">{item.role}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[12px] font-semibold tabular-nums text-ink">{formatPLN(item.price)}</p>
                    <p className="text-[9px] text-steel">{item.note}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink/[0.045] px-3 py-2.5">
            <span className="flex items-center gap-1.5 text-[10.5px] text-steel">
              <Info className="size-3.5 shrink-0" aria-hidden="true" />
              Same abonamenty: <strong className="text-ink">{formatPLN(SOFTWARE_TOTAL)}</strong> / mies.
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-steel">netto · 12.2026</span>
          </div>
        </div>

        <div className="relative overflow-hidden border-t border-ink/10 bg-ink p-5 text-paper md:p-7 lg:border-l lg:border-t-0">
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-16 top-0 size-52 rounded-full bg-accent/15 blur-[70px]" aria-hidden="true" />

          <div className="relative">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/40">Razem dziś</p>
            <p className="mt-2 font-display text-[clamp(2.4rem,5vw,3.6rem)] font-semibold leading-none tracking-[-0.05em]">
              {formatPLN(total)}
              <span className="ml-1 text-[13px] font-medium tracking-normal text-paper/40">/ mies.</span>
            </p>
            <p className="mt-1 text-[11px] text-paper/45">
              {includeService ? "z wdrożeniem i opieką" : "same abonamenty, bez wdrożenia"} · {formatPLN(total * 12)} / rok
            </p>

            <div className="mt-5 space-y-3">
              <div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-paper/45">Twój stack</span>
                  <span className="font-mono text-paper/70">{formatPLN(total)}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-rust transition-all" style={{ width: `${(total / bar) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-paper/45">PartsFlow</span>
                  <span className="font-mono text-signal">{formatPLN(PLATFORM_MONTHLY)}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-signal transition-all" style={{ width: `${(PLATFORM_MONTHLY / bar) * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-signal/20 bg-signal/[0.08] px-3 py-3">
              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-signal/70">Różnica</p>
              <p className="mt-1 font-display text-[22px] font-semibold text-signal">
                {saving > 0 ? `${formatPLN(saving)} / mies.` : "Sprawdź konfigurację"}
              </p>
              <p className="mt-0.5 text-[10px] text-signal/65">
                {saving > 0 ? `${formatPLN(saving * 12)} mniej w skali roku` : "Odejmij zbędne narzędzia"}
              </p>
            </div>

            <p className="mt-4 text-[9.5px] leading-relaxed text-paper/35">
              {saving > 0
                ? `Nawet jeśli zostawisz część narzędzi, sam abonament PartsFlow to ${formatPLN(PLATFORM_MONTHLY)}. Rocznie ${formatPLN(3000)}.`
                : `Pełny miks to ${formatPLN(FULL_TOTAL)} / mies. PartsFlow zaczyna się od ${formatPLN(PLATFORM_MONTHLY)}.`}
            </p>

            <Link
              href="/platforma/start"
              className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent text-[12px] font-semibold text-white transition-colors hover:bg-accent-dark"
            >
              Zamów wdrożenie
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>

            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1">
              {COST_SOURCES.map((source) => (
                <a
                  key={source.href}
                  href={source.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[9px] text-paper/40 underline-offset-2 hover:text-paper/70 hover:underline"
                >
                  {source.label}
                  <ArrowUpRight className="size-2.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="border-t border-ink/8 bg-white/50 px-5 py-3 text-[9.5px] leading-relaxed text-steel md:px-7">{COST_NOTE}</p>
    </div>
  );
}
