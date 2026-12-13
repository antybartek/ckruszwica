"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { buttonStyles } from "@/components/ui/button";
import { cn, formatPLN } from "@/lib/utils";

export interface AddToCartItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  sku: string;
  oem: string;
}

export function AddToCart({
  item,
  maxQty,
  withQuantity = false,
  size = "md",
  className,
}: {
  item: AddToCartItem;
  maxQty: number;
  withQuantity?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const add = useCart((state) => state.add);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const available = Math.max(0, maxQty);
  const disabled = available < 1;

  const handleAdd = () => {
    if (disabled) return;
    add({ ...item, maxQty: available }, quantity);
    setAdded(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
  };

  if (disabled) {
    return (
      <span
        className={cn(
          "inline-flex h-10 items-center justify-center rounded-full border border-ink/10 px-4 text-[12px] font-semibold text-steel",
          className,
        )}
      >
        Niedostępna
      </span>
    );
  }

  return (
    <div
      className={cn(
        withQuantity ? "flex w-full flex-col gap-2.5 sm:flex-row sm:items-center" : "flex flex-wrap items-center gap-2",
        className,
      )}
    >
      {withQuantity && (
        <div className="inline-flex h-12 items-center rounded-full border border-ink/15 bg-white/70">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            aria-label="Zmniejsz ilość"
            className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.05] disabled:opacity-35"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span className="min-w-6 text-center font-mono text-[13px] tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(available, value + 1))}
            disabled={quantity >= available}
            aria-label="Zwiększ ilość"
            className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.05] disabled:opacity-35"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          handleAdd();
        }}
        aria-live="polite"
        aria-label={size === "sm" ? (added ? "Dodano do koszyka" : "Dodaj do koszyka") : undefined}
        title={size === "sm" ? "Dodaj do koszyka" : undefined}
        className={buttonStyles({
          variant: added ? "dark" : "primary",
          size: withQuantity ? "lg" : size === "sm" ? "sm" : size === "lg" ? "lg" : "md",
          className: cn("gap-2", withQuantity && "w-full sm:w-auto"),
        })}
      >
        {added ? (
          <>
            <Check className="size-4" aria-hidden="true" />
            Dodano
          </>
        ) : (
          <>
            <ShoppingBag className="size-4" aria-hidden="true" />
            {withQuantity ? (
              `Do koszyka — ${formatPLN(item.price * quantity)}`
            ) : size === "sm" ? (
              <span className="hidden sm:inline">Do koszyka</span>
            ) : (
              "Do koszyka"
            )}
          </>
        )}
      </button>
    </div>
  );
}
