import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { StorePreview } from "@/components/platform/store-preview";
import { STORE_THEMES, type StoreLayout, type StoreTheme } from "@/lib/platform/templates";

const SHOWCASE_IDS = ["magazyn", "osiedle", "aukcja", "neon", "torque", "studio", "warsztat", "polka", "serwis", "oem", "nocna", "bazar"];

const LAYOUT_LABEL: Record<StoreLayout, string> = {
  classic: "Klasyczny",
  editorial: "Edycyjny",
  catalog: "Katalog",
  marketplace: "Marketplace",
  boutique: "Boutique",
};

export function CurrentStores({ limit, columns = 2 }: { limit?: number; columns?: 2 | 3 }) {
  const themes = SHOWCASE_IDS.map((id) => STORE_THEMES.find((theme) => theme.id === id)).filter(Boolean) as StoreTheme[];
  const visible = typeof limit === "number" ? themes.slice(0, limit) : themes;

  return (
    <div className={columns === 3 ? "grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3" : "grid items-start gap-5 lg:grid-cols-2"}>
      {visible.map((theme) => (
        <article key={theme.id} className="group overflow-hidden rounded-2xl border border-ink/10 bg-paper text-ink">
          <div className="border-b border-ink/8 bg-[#E4E7F3] p-3 sm:p-4">
            <div className="overflow-hidden rounded-xl border border-ink/10 shadow-[0_22px_55px_-32px_rgba(7,11,26,.45)]">
              <StorePreview theme={theme} chrome />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-[18px] font-semibold tracking-[-0.035em]">{theme.content.storeName}</h3>
                <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-paper">
                  {LAYOUT_LABEL[theme.tokens.layout]}
                </span>
                <span className="rounded-full border border-ink/12 px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-steel">
                  demo
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-[10.5px] text-steel">
                <Layers className="size-3 text-accent" aria-hidden="true" />
                {theme.name} · {theme.tags.join(" · ")}
              </p>
            </div>
            <Link
              href={`/platforma/edytor?szablon=${theme.id}`}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-ink/15 px-3.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink/35 hover:bg-ink/[0.04]"
            >
              Otwórz w edytorze
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
