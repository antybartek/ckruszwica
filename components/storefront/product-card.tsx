import Link from "next/link";
import type { Product } from "@/lib/types";
import { availableCount } from "@/lib/db";
import { CONDITION_LABEL } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { AddToCart } from "./add-to-cart";
import { cn, formatPLN } from "@/lib/utils";

const GRADE_TONE = {
  A: "success",
  B: "warning",
  C: "neutral",
} as const;

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const available = availableCount(product);
  const isLast = available === 1;
  const categoryLabel = product.shortDescription.split("•")[0]?.trim() || product.category;

  return (
    <article
      className={cn(
        "card-lift group relative flex flex-col overflow-hidden rounded-2xl border border-ink/8 bg-white/80",
        className,
      )}
    >
      <div className="studio relative aspect-[4/3] overflow-hidden">
        <Link
          href={`/sklep?q=${encodeURIComponent(product.sku ?? product.slug)}`}
          aria-label={`Zobacz: ${product.title}`}
          className="absolute inset-0 z-[1]"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={`${product.shortTitle} — wizualizacja poglądowa`}
          loading="lazy"
          className="relative z-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
        />
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[2] flex items-start justify-between gap-2">
          <Badge tone={GRADE_TONE[product.conditionGrade]} dot>
            Stan {product.conditionGrade}
          </Badge>
          <span
            className={
              isLast
                ? "rounded-full bg-ink px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-paper"
                : "rounded-full border border-ink/10 bg-paper/80 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink backdrop-blur"
            }
          >
            {available} szt.
          </span>
        </div>
        <span className="pointer-events-none absolute bottom-3 left-3 z-[2] rounded-full border border-ink/8 bg-paper/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-steel backdrop-blur">
          {categoryLabel}
        </span>
      </div>

      <div className="relative z-[2] flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.13em] text-steel">
          <span className="truncate">OEM {product.oem}</span>
          <span className="hidden shrink-0 text-steel-light sm:inline">{CONDITION_LABEL[product.condition] ?? "Używana"}</span>
        </div>

        <h3 className="font-display text-[15px] font-semibold leading-[1.22] tracking-[-0.03em]">
          <Link
            href={`/sklep?q=${encodeURIComponent(product.sku ?? product.slug)}`}
            className="underline-sweep decoration-transparent transition-colors hover:text-accent-dark"
          >
            {product.shortTitle}
          </Link>
        </h3>

        <p className="text-[11.5px] leading-snug text-steel">
          {product.donor ? (
            <>
              Dawca: {product.donor.make} {product.donor.model}
              {product.side ? ` • strona ${product.side}` : ""}
            </>
          ) : (
            <>Część uniwersalna • {product.partBrand}</>
          )}
        </p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 border-t border-ink/6 pt-3">
          <div>
            <p className="font-display text-[19px] font-semibold leading-none tracking-[-0.03em]">
              {formatPLN(product.price)}
            </p>
            {product.compareAtPrice && product.compareAtPrice > product.price ? (
              <p className="mt-1 text-[10.5px] text-steel">
                <span className="line-through">{formatPLN(product.compareAtPrice)}</span>
                <span className="ml-1.5 font-semibold text-accent-dark">
                  −{Math.round((1 - product.price / product.compareAtPrice) * 100)}%
                </span>
              </p>
            ) : (
              <p className="mt-1 text-[10.5px] text-steel">cena brutto</p>
            )}
          </div>
          <AddToCart
            size="sm"
            item={{
              productId: product.id,
              slug: product.slug,
              title: product.shortTitle,
              price: product.price,
              image: product.images[0],
              sku: product.sku,
              oem: product.oem,
            }}
            maxQty={available}
          />
        </div>
      </div>

    </article>
  );
}
