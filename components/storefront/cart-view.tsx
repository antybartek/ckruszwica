"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import { cartCount, cartSubtotal, FREE_SHIPPING_THRESHOLD, useCart } from "@/lib/cart";
import { SHIPPING_OPTIONS } from "@/lib/catalog";
import { cn, formatPLN } from "@/lib/utils";

export function CartView() {
  const lines = useCart((state) => state.lines);
  const remove = useCart((state) => state.remove);
  const setQty = useCart((state) => state.setQty);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const count = cartCount(lines);
  const countWord =
    count === 1
      ? "egzemplarz"
      : count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14)
        ? "egzemplarze"
        : "egzemplarzy";
  const subtotal = cartSubtotal(lines);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const cheapestShipping = Math.min(...SHIPPING_OPTIONS.map((option) => option.price).filter((price) => price > 0));

  if (!mounted) {
    return (
      <div className="container-x py-12 md:py-16">
        <div className="h-10 w-40 animate-pulse rounded-full bg-ink/10" />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-3">
            <div className="h-32 animate-pulse rounded-2xl bg-ink/[0.06]" />
            <div className="h-32 animate-pulse rounded-2xl bg-ink/[0.06]" />
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-ink/[0.06]" />
        </div>
      </div>
    );
  }

  return (
    <div className="container-x pb-20 pt-8 md:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="u-eyebrow text-steel">Krok 1 z 3 — koszyk</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[0.96] tracking-[-0.05em]">
            Twój koszyk
          </h1>
        </div>
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-steel">
          {count} {countWord}
        </p>
      </div>

      {lines.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-ink/15 bg-white/50 px-6 py-20 text-center">
          <span className="grid size-16 place-items-center rounded-2xl border border-ink/10 bg-paper">
            <ShoppingBag className="size-7 text-steel" aria-hidden="true" />
          </span>
          <h2 className="mt-6 font-display text-2xl font-semibold tracking-[-0.035em]">Jeszcze nic tu nie ma</h2>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-steel">
            Wybierz konkretny egzemplarz z katalogu. Każda część jest opisana osobno — z numerem OEM, stanem i
            historią dawcy.
          </p>
          <Link
            href="/czesci"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[13px] font-semibold text-white transition-colors hover:bg-accent-dark"
          >
            Przejdź do katalogu
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
          <div>
            <div className="rounded-2xl border border-ink/10 bg-paper-2/50 px-4 py-3.5">
              <div className="flex items-center gap-2 text-[11.5px]">
                <Truck className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {remaining > 0 ? (
                  <p className="text-steel">
                    Do darmowej dostawy brakuje <strong className="font-semibold text-ink">{formatPLN(remaining)}</strong>
                  </p>
                ) : (
                  <p className="font-semibold text-ink">Próg darmowej dostawy osiągnięty.</p>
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

            <ul className="mt-4 divide-y divide-ink/8 rounded-2xl border border-ink/10 bg-white/75">
              {lines.map((line) => (
                <li key={line.productId} className="flex gap-4 p-4 md:p-5">
                  <Link href={`/czesci/${line.slug}`} className="shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={line.image}
                      alt={line.title}
                      className="studio size-24 rounded-xl border border-ink/8 object-contain p-2 md:size-28"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/czesci/${line.slug}`}
                          className="text-[13.5px] font-semibold leading-snug transition-colors hover:text-accent-dark"
                        >
                          {line.title}
                        </Link>
                        <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-steel">
                          {line.sku} • OEM {line.oem}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.productId)}
                        aria-label={`Usuń ${line.title} z koszyka`}
                        className="grid size-8 shrink-0 place-items-center rounded-full text-steel transition-colors hover:bg-rust-soft hover:text-rust"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                      <div className="inline-flex h-9 items-center rounded-full border border-ink/12 bg-white/70">
                        <button
                          type="button"
                          onClick={() => setQty(line.productId, line.qty - 1)}
                          disabled={line.qty <= 1}
                          aria-label={`Zmniejsz ilość: ${line.title}`}
                          className="grid size-8 place-items-center rounded-full transition-colors hover:bg-ink/[0.05] disabled:opacity-35"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-6 text-center font-mono text-[12px] tabular-nums">{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(line.productId, line.qty + 1)}
                          disabled={line.qty >= line.maxQty}
                          aria-label={`Zwiększ ilość: ${line.title}`}
                          className="grid size-8 place-items-center rounded-full transition-colors hover:bg-ink/[0.05] disabled:opacity-35"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-[17px] font-semibold tracking-[-0.03em] tabular-nums">
                          {formatPLN(line.price * line.qty)}
                        </p>
                        {line.qty > 1 && (
                          <p className="text-[10px] text-steel">{formatPLN(line.price)} / szt.</p>
                        )}
                      </div>
                    </div>
                    {line.maxQty === 1 && (
                      <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-accent-dark">
                        Ostatni dostępny egzemplarz
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Link href="/czesci" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-steel hover:text-ink">
                <ArrowRight className="size-3.5 rotate-180" aria-hidden="true" />
                Kontynuuj zakupy
              </Link>
              <Link href="/dostawa-i-zwroty" className="text-[11.5px] text-steel underline decoration-ink/20 underline-offset-4 hover:text-ink">
                Dostawa, płatności i zwroty
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-[92px]">
            <div className="rounded-2xl border border-ink/10 bg-white/80 p-5">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.025em]">Podsumowanie</h2>
              <div className="mt-4 space-y-2.5 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-steel">Wartość części ({count} szt.)</span>
                  <span className="tabular-nums">{formatPLN(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-steel">Dostawa</span>
                  <span className="text-right text-[11.5px]">
                    {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                      <span className="font-semibold text-moss">gratis</span>
                    ) : (
                      <span>od {formatPLN(cheapestShipping, { decimals: true })}</span>
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-ink/8 pt-3">
                  <span className="font-semibold">Razem</span>
                  <span className="font-display text-[26px] font-semibold tracking-[-0.04em] tabular-nums">
                    {formatPLN(subtotal)}
                  </span>
                </div>
                <p className="text-[10px] leading-snug text-steel">
                  Dostawę doliczamy w następnym kroku. Cena brutto.
                </p>
              </div>
              <Link
                href="/zamowienie"
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-[13.5px] font-semibold text-white transition-colors hover:bg-accent-dark"
              >
                Przejdź do zamówienia
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <div className="mt-4 space-y-2 border-t border-ink/8 pt-4 text-[10.5px] text-steel">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="size-3.5 text-moss" aria-hidden="true" />
                  Gwarancja 12 miesięcy na każdą część
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="size-3.5 text-ink" aria-hidden="true" />
                  Wysyłka 24 h • InPost, DPD, DHL
                </p>
              </div>
            </div>
            <p className="mt-3 px-2 text-[10px] leading-relaxed text-steel">
              Po złożeniu zamówienia egzemplarze zostaną zarezerwowane na 30 minut. Płatność potwierdza operator.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
