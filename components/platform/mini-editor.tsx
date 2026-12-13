"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Paintbrush, SlidersHorizontal } from "lucide-react";
import { StorePreview } from "@/components/platform/store-preview";
import { STORE_THEMES, themeById } from "@/lib/platform/templates";
import { cn } from "@/lib/utils";

const FEATURED = ["torque", "osiedle", "aukcja"] as const;
const ACCENTS = ["#6C4DFF", "#C8FF3D", "#167A55", "#2456A6", "#D7261E", "#070B1A"];

function inkFor(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return "#FFFFFF";
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62 ? "#070B1A" : "#FFFFFF";
}

export function MiniEditor() {
  const [themeId, setThemeId] = useState<string>("torque");
  const theme = themeById(themeId);
  const [accent, setAccent] = useState(theme.tokens.accent);
  const [radius, setRadius] = useState(theme.tokens.radius);

  const choose = (id: string) => {
    const next = themeById(id);
    setThemeId(id);
    setAccent(next.tokens.accent);
    setRadius(next.tokens.radius);
  };

  const tokens = { ...theme.tokens, accent, accentInk: inkFor(accent), radius };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="rounded-2xl border border-ink/10 bg-white/70 p-4">
        <p className="flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
          <Paintbrush className="size-3.5 text-accent" aria-hidden="true" />
          Wygląd
        </p>

        <div className="mt-3 space-y-1.5">
          {FEATURED.map((id) => {
            const item = STORE_THEMES.find((entry) => entry.id === id);
            if (!item) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => choose(id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors",
                  id === themeId ? "border-ink bg-ink text-paper" : "border-ink/10 bg-white/60 hover:border-ink/30",
                )}
              >
                <span className="flex gap-0.5" aria-hidden="true">
                  <span className="size-3 rounded-full border border-black/10" style={{ backgroundColor: item.tokens.bg }} />
                  <span className="size-3 rounded-full border border-black/10" style={{ backgroundColor: item.tokens.accent }} />
                  <span className="size-3 rounded-full border border-black/10" style={{ backgroundColor: item.tokens.ink }} />
                </span>
                <span className="text-[11px] font-semibold">{item.name}</span>
                <span className={cn("ml-auto font-mono text-[7.5px] uppercase tracking-[0.08em]", id === themeId ? "text-paper/40" : "text-steel")}>
                  {item.family}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <span className="text-[10px] font-semibold text-steel">Akcent</span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ACCENTS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setAccent(color)}
                aria-label={`Ustaw akcent ${color}`}
                aria-pressed={accent === color}
                className={cn("size-7 rounded-full border-2 transition-transform hover:scale-110", accent === color ? "border-ink" : "border-white")}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-steel">Zaokrąglenie</span>
            <span className="font-mono text-[9px]">{radius} px</span>
          </div>
          <input
            type="range"
            min={0}
            max={26}
            value={radius}
            onChange={(event) => setRadius(Number(event.target.value))}
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink/15 accent-[var(--color-accent)]"
            aria-label="Zaokrąglenie"
          />
        </div>

        <div className="mt-4 rounded-lg bg-ink/[0.045] px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold">
            <SlidersHorizontal className="size-3 text-accent" aria-hidden="true" />
            To prawdziwy podgląd
          </p>
          <p className="mt-1 text-[9.5px] leading-snug text-steel">Ten sam komponent renderuje galerię, edytor i sklep demo. Zmiana koloru nie wymaga publikacji.</p>
        </div>

        <Link
          href="/platforma/edytor"
          className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-ink text-[11px] font-semibold text-paper transition-colors hover:bg-ink-2"
        >
          Otwórz pełny edytor
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-ink/12 bg-[#E4E7F3] p-3 sm:p-4">
        <div className="overflow-hidden rounded-xl border border-ink/15 bg-white shadow-[0_30px_80px_-40px_rgba(11,14,18,.45)]">
          <StorePreview theme={theme} tokens={tokens} chrome />
        </div>
      </div>
    </div>
  );
}
