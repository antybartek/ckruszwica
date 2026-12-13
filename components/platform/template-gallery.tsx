"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, SlidersHorizontal, Sparkles } from "lucide-react";
import { PlatformCta } from "@/components/platform/chrome";
import { StorePreview } from "@/components/platform/store-preview";
import { STORE_THEMES, TEMPLATE_FILTERS, themeMatchesFilter } from "@/lib/platform/templates";
import { cn } from "@/lib/utils";

export function TemplateGallery() {
  const [filter, setFilter] = useState<string>("all");
  const themes = STORE_THEMES.filter((theme) => themeMatchesFilter(theme, filter));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filtruj szablony">
          {TEMPLATE_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={cn(
                "h-9 rounded-full border px-3.5 text-[11.5px] font-semibold transition-colors",
                filter === item.id ? "border-ink bg-ink text-paper" : "border-ink/12 bg-white/50 text-steel hover:border-ink/30 hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-steel">
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          {themes.length} z {STORE_THEMES.length} szablonów
        </p>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        {themes.map((theme) => (
          <article key={theme.id} className="group overflow-hidden rounded-2xl border border-ink/10 bg-white/50">
            <div className="border-b border-ink/8 bg-[#E4E7F3] p-3 sm:p-4">
              <div className="overflow-hidden rounded-xl border border-ink/10 shadow-[0_20px_50px_-30px_rgba(11,14,18,.45)] transition-transform duration-500 group-hover:-translate-y-0.5">
                <StorePreview theme={theme} chrome />
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-[20px] font-semibold tracking-[-0.035em]">{theme.name}</h3>
                    <span className={cn("rounded-full px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em]", theme.family === "dark" ? "bg-ink text-paper" : "bg-paper-2 text-ink")}>
                      {theme.family === "dark" ? "ciemny" : "jasny"}
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-lg text-[12px] leading-relaxed text-steel">{theme.description}</p>
                </div>
                <div className="flex shrink-0 gap-1" aria-label="Paleta szablonu">
                  {[theme.tokens.bg, theme.tokens.surface, theme.tokens.accent, theme.tokens.ink].map((color, index) => (
                    <span key={`${theme.id}-${index}`} className="size-4 rounded-full border border-ink/10" style={{ backgroundColor: color }} />
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {theme.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-ink/[0.055] px-2.5 py-1 text-[9.5px] font-medium text-steel">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/platforma/edytor?szablon=${theme.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink/35 hover:bg-ink/[0.04]"
                  >
                    Edytuj
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/platforma/edytor?szablon=${theme.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[11px] font-semibold text-paper transition-colors hover:bg-ink-2"
                  >
                    Użyj szablonu
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-ink/10 bg-paper-2 px-5 py-5 text-ink">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-white">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[13px] font-semibold">Każdy szablon to działający sklep, nie obrazek.</p>
            <p className="mt-0.5 text-[11.5px] text-steel">Zmień kolory, typografię, promień i układ hero. Zmiany widzisz na żywo, bez publikowania.</p>
          </div>
        </div>
        <PlatformCta href="/platforma/edytor" size="sm">
          Otwórz edytor
        </PlatformCta>
      </div>
    </div>
  );
}

export function TemplateTrust() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {["Bez kodu", "Bez migracji na nowy CMS", "Wersjonowanie zmian"].map((item) => (
        <li key={item} className="flex items-center gap-1.5 text-[10.5px] text-steel">
          <Check className="size-3 text-moss" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}
