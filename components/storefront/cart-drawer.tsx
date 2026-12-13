"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { Sheet } from "@/components/ui/overlay";
import { cartCount, cartSubtotal, FREE_SHIPPING_THRESHOLD, useCart } from "@/lib/cart";
import { cn, formatPLN } from "@/lib/utils";

export function CartDrawer() {
  const lines = useCart((state) => state.lines);
  const isOpen = useCart((state) => state.isOpen);
  const close = useCart((state) => state.close);
  const remove = useCart((state) => state.remove);
  const setQty = useCart((state) => state.setQty);

  const count = cartCount(lines);
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  const unitLabel =
    count === 1
      ? "sztuka"
      : lastDigit >= 2 && lastDigit <= 4 && !(lastTwo >= 12 && lastTwo <= 14)
        ? "sztuki"
        : "sztuk";
  const subtotal = cartSubtotal(lines);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <Sheet
      open={isOpen}
      onClose={close}
      title="Koszyk"
      className="w-full sm:w-[min(94vw,440px)]"
    >
      <div className="flex h-full flex-col">
        <div className="border-b border-ink/8 px-5 pb-5 pr-16 pt-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-[24px] font-semibold tracking-[-0.04em]">Koszyk</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-steel">
              {count} {unitLabel}
            </span>
          </div>
          <p className="mt-1 text-[12px] text-steel">Rezerwacja egzemplarza następuje po złożeniu zamówienia.</p>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid size-14 place-items-center rounded-2xl border border-ink/10 bg-white/60">
              <ShoppingBag className="size-6 text-steel" aria-hidden="true" />
            </span>
            <p className="mt-5 font-display text-xl font-semibold tracking-[-0.03em]">Koszyk jest pusty</p>
            <p className="mt-2 max-w-[260px] text-[12.5px] leading-relaxed text-steel">
              Każda część w katalogu to konkretny egzemplarz. Znajdź swój numer OEM albo wybierz auto.
            </p>
            <Link
              href="/czesci"
              onClick={close}
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 text-[13px] font-semibold text-white transition-colors hover:bg-accent-dark"
            >
              Przejdź do katalogu
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-ink/8 bg-paper-2/60 px-5 py-3.5">
              <div className="flex items-center gap-2 text-[11.5px]">
                <Truck className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {remaining > 0 ? (
                  <p className="text-steel">
                    Do darmowej dostawy brakuje{" "}
                    <strong className="font-semibold text-ink">{formatPLN(remaining)}</strong>
                  </p>
                ) : (
                  <p className="font-semibold text-ink">Darmowa dostawa od {formatPLN(FREE_SHIPPING_THRESHOLD)} — próg osiągnięty.</p>
                )}
              </div>
              <div
                className="mt-2 h-1 w-full overflow-hidden rounded-full bg-ink/10"
                role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Postęp do darmowej dostawy"
              >
                <div
                  className={cn("h-full rounded-full transition-all duration-500", progress >= 100 ? "bg-moss" : "bg-accent")}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-ink/6 overflow-y-auto scrollbar-thin">
              {lines.map((line) => (
                <li key={line.productId} className="flex gap-3.5 px-5 py-4">
                  <Link href={`/czesci/${line.slug}`} onClick={close} className="shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={line.image}
                      alt={line.title}
                      className="studio size-[72px] rounded-xl border border-ink/8 object-contain p-1.5"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/czesci/${line.slug}`}
                        onClick={close}
                        className="text-[12.5px] font-semibold leading-snug text-ink transition-colors hover:text-accent-dark"
                      >
                        {line.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(line.productId)}
                        aria-label={`Usuń ${line.title} z koszyka`}
                        className="grid size-7 shrink-0 place-items-center rounded-full text-steel transition-colors hover:bg-rust-soft hover:text-rust"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-steel">
                      {line.sku} • OEM {line.oem}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex h-8 items-center rounded-full border border-ink/12 bg-white/70">
                        <button
                          type="button"
                          onClick={() => setQty(line.productId, line.qty - 1)}
                          disabled={line.qty <= 1}
                          aria-label={`Zmniejsz ilość: ${line.title}`}
                          className="grid size-7 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.05] disabled:opacity-35"
                        >
                          <Minus className="size-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-5 text-center font-mono text-[11px] tabular-nums">{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(line.productId, line.qty + 1)}
                          disabled={line.qty >= line.maxQty}
                          aria-label={`Zwiększ ilość: ${line.title}`}
                          className="grid size-7 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.05] disabled:opacity-35"
                        >
                          <Plus className="size-3" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="font-display text-[13.5px] font-semibold tabular-nums">{formatPLN(line.price * line.qty)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-ink/10 bg-paper px-5 pb-6 pt-4">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-steel">Suma części</span>
                <span className="font-display text-[20px] font-semibold tracking-[-0.03em]">{formatPLN(subtotal)}</span>
              </div>
              <p className="mt-1 text-[10.5px] text-steel">Cena brutto. Dostawa naliczana w kolejnym kroku.</p>
              <Link
                href="/koszyk"
                onClick={close}
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-[13.5px] font-semibold text-white transition-colors hover:bg-accent-dark"
              >
                Przejdź do koszyka
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={close}
                className="mt-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-[12px] font-semibold text-steel transition-colors hover:bg-ink/[0.04] hover:text-ink"
              >
                <X className="size-3.5" aria-hidden="true" />
                Kontynuuj zakupy
              </button>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
