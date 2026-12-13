import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABEL, STATUS_LABEL } from "@/lib/catalog";
import type { OrderStatus, ProductStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const PRODUCT_TONES: Record<ProductStatus, "neutral" | "accent" | "success" | "warning" | "danger" | "info"> = {
  draft: "neutral",
  review: "warning",
  active: "success",
  sold: "info",
  archived: "neutral",
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <Badge tone={PRODUCT_TONES[status]} dot>
      {STATUS_LABEL[status]}
    </Badge>
  );
}

const ORDER_TONES: Record<OrderStatus, "neutral" | "accent" | "success" | "warning" | "danger" | "info"> = {
  new: "accent",
  paid: "info",
  packing: "warning",
  shipped: "success",
  delivered: "neutral",
  cancelled: "danger",
  returned: "danger",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={ORDER_TONES[status]} dot>
      {ORDER_STATUS_LABEL[status]}
    </Badge>
  );
}

export function Channels({
  channels,
  compact = false,
}: {
  channels: { store: boolean; allegro: boolean; social: boolean };
  compact?: boolean;
}) {
  const items = [
    { key: "store", label: "S" },
    { key: "allegro", label: "A" },
    { key: "social", label: "M" },
  ] as const;
  return (
    <div className="flex items-center gap-1" aria-label="Kanały publikacji">
      {items.map((item) => (
        <span
          key={item.key}
          title={item.key === "store" ? "Sklep" : item.key === "allegro" ? "Allegro" : "Social media"}
          className={cn(
            "grid size-5 place-items-center rounded-[6px] border font-mono text-[8.5px] font-bold",
            channels[item.key]
              ? "border-ink bg-ink text-paper"
              : "border-ink/12 bg-transparent text-ink/20",
            compact && "size-4 text-[7.5px]",
          )}
        >
          {item.label}
        </span>
      ))}
    </div>
  );
}

export function AiStateBadge({ state, confidence }: { state: "verified" | "to-verify" | "conflict"; confidence?: number }) {
  if (state === "verified") {
    return (
      <Badge tone="success" className="gap-1">
        OEM ✓ {confidence !== undefined && <span className="font-mono normal-case opacity-70">{confidence}%</span>}
      </Badge>
    );
  }
  if (state === "conflict") return <Badge tone="danger">Konflikt danych</Badge>;
  return (
    <Badge tone="warning" className="gap-1">
      Weryfikacja {confidence !== undefined && <span className="font-mono normal-case opacity-70">{confidence}%</span>}
    </Badge>
  );
}

export function StockBadge({ available, reserved = 0 }: { available: number; reserved?: number }) {
  if (available <= 0 && reserved > 0) return <Badge tone="warning">Zarezerwowana</Badge>;
  if (available <= 0) return <Badge tone="danger">Brak</Badge>;
  if (available === 1) return <Badge tone="neutral">1 szt.</Badge>;
  return <Badge tone="success">{available} szt.</Badge>;
}

export function ConfidenceDots({ value }: { value: number }) {
  const filled = Math.round(value / 20);
  return (
    <span className="inline-flex items-center gap-1" title={`Pewność ${value}%`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "size-1.5 rounded-full",
            index < filled ? (value >= 80 ? "bg-moss" : "bg-amber") : "bg-ink/10",
          )}
        />
      ))}
    </span>
  );
}
