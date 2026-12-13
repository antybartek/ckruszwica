import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";
import { categoryHref } from "@/lib/shoper/links";
import { countLabel } from "./site";

export function CategoryGrid({ counts, images }: { counts: Record<string, number>; images: Record<string, string[]> }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
      {CATEGORIES.map((category, index) => (
        <Link
          key={category.key}
          href={categoryHref(category.key)}
          className="card-lift group relative overflow-hidden rounded-2xl border border-ink/8 bg-white/70"
        >
          <div className="relative aspect-[5/4] overflow-hidden bg-ink/[0.04]">
            {(images[category.key] ?? []).length > 0 ? (
              <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-[2px] transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                {Array.from({ length: 4 }).map((_, tile) => {
                  const src = images[category.key][tile] ?? images[category.key][tile % images[category.key].length];
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={tile}
                      src={src}
                      alt={`${category.label} — zdjęcie z magazynu`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  );
                })}
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={category.art}
                alt={`${category.label} — wizualizacja kategorii`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />
            )}
            <span className="absolute left-3 top-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel/70">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2 border-t border-ink/6 p-3.5">
            <div>
              <p className="font-display text-[13.5px] font-semibold leading-tight tracking-[-0.025em]">{category.label}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-steel">
                {counts[category.key] ? countLabel(counts[category.key]) : "na zamówienie"}
              </p>
            </div>
            <ArrowUpRight
              className="mt-0.5 size-3.5 shrink-0 text-steel-light transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
              aria-hidden="true"
            />
          </div>
        </Link>
      ))}
    </div>
  );
}
