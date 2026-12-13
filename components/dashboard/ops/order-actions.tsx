"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  Loader2,
  PackageCheck,
  RotateCcw,
  Send,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlay";
import { Field, Input } from "@/components/ui/form";
import { ORDER_STATUS_LABEL } from "@/lib/catalog";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "./toast";

interface Transition {
  to: OrderStatus;
  label: string;
  icon: typeof Send;
  variant: "primary" | "dark" | "outline" | "danger" | "soft";
  requiresTracking?: boolean;
  confirm?: boolean;
  description?: string;
}

const TRANSITIONS: Record<OrderStatus, Transition[]> = {
  new: [
    {
      to: "cancelled",
      label: "Anuluj zamówienie",
      icon: Ban,
      variant: "outline",
      confirm: true,
      description: "Zamówienie oczekuje na płatność. Anulowanie zwolni przypisane egzemplarze do puli magazynu.",
    },
  ],
  paid: [
    {
      to: "packing",
      label: "Przekaż do pakowania",
      icon: PackageCheck,
      variant: "primary",
      description: "Płatność została potwierdzona webhookiem. Przejdź do kompletacji i pakowania.",
    },
    {
      to: "cancelled",
      label: "Anuluj",
      icon: Ban,
      variant: "outline",
      confirm: true,
      description: "Anulowanie po płatności wymaga zwrotu środków po stronie operatora. Zamówienie demo nie wykonuje refunda automatycznie.",
    },
  ],
  packing: [
    {
      to: "shipped",
      label: "Nadaj przesyłkę",
      icon: Send,
      variant: "primary",
      requiresTracking: true,
      description: "Wymagany numer tracking. Po nadaniu zamówienie przechodzi w status „wysłane”.",
    },
    {
      to: "cancelled",
      label: "Anuluj",
      icon: Ban,
      variant: "outline",
      confirm: true,
      description: "Anulowanie w pakowaniu zwalnia egzemplarze, ale nie cofa pobrania etykiety.",
    },
  ],
  shipped: [
    {
      to: "delivered",
      label: "Potwierdź dostawę",
      icon: CheckCircle2,
      variant: "primary",
      description: "Oznacz po potwierdzeniu dostarczenia przez przewoźnika. Status trafia do timeline i audytu.",
    },
  ],
  delivered: [
    {
      to: "returned",
      label: "Przyjmij zwrot",
      icon: RotateCcw,
      variant: "outline",
      confirm: true,
      description: "Zwrot zamyka zamówienie. API nie przywraca automatycznie egzemplarzy do puli — stan magazynowy wymaga ręcznej korekty.",
    },
  ],
  cancelled: [],
  returned: [],
};

export function OrderActions({
  orderId,
  orderNumber,
  status,
  tracking,
}: {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  tracking?: string;
}) {
  const router = useRouter();
  const { show, node } = useToast();
  const [pending, setPending] = useState<OrderStatus | null>(null);
  const [trackingValue, setTrackingValue] = useState(tracking ?? "");
  const [confirm, setConfirm] = useState<Transition | null>(null);

  const transitions = TRANSITIONS[status] ?? [];
  const canEditTracking = status === "paid" || status === "packing";

  async function patch(nextStatus: OrderStatus, nextTracking?: string) {
    setPending(nextStatus);
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, tracking: nextTracking?.trim() || undefined }),
      });
      const data = (await response.json()) as { order?: { number: string }; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Nie udało się zmienić statusu.");
      show(`${orderNumber}: ${ORDER_STATUS_LABEL[nextStatus]} — zapisano w timeline i audycie.`);
      setConfirm(null);
      router.refresh();
    } catch (error) {
      show(error instanceof Error ? error.message : "Nie udało się zmienić statusu.", "error");
    } finally {
      setPending(null);
    }
  }

  function run(transition: Transition) {
    if (transition.requiresTracking && !trackingValue.trim()) {
      show("Podaj numer tracking przed nadaniem przesyłki.", "error");
      return;
    }
    if (transition.confirm) {
      setConfirm(transition);
      return;
    }
    const trackingToSend = ["packing", "shipped", "delivered"].includes(transition.to)
      ? trackingValue.trim() || undefined
      : undefined;
    void patch(transition.to, trackingToSend);
  }

  return (
    <div>
      {node}

      <div className="rounded-2xl border border-ink/8 bg-white/80 p-4">
        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-steel">Zmiana statusu realizacji</p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-steel">
          Przejścia są ograniczone do realistycznego przepływu. Panel nie potwierdza płatności — to rola webhooka
          operatora.
        </p>

        {canEditTracking && (
          <div className="mt-3 rounded-xl border border-ink/8 bg-paper/50 p-3">
            <Field
              label="Numer tracking (wymagany przy nadaniu)"
              hint="Wpisz numer z etykiety przewoźnika. Etykieta w tym demo nie jest generowana."
              htmlFor="tracking"
            >
              <Input
                id="tracking"
                value={trackingValue}
                onChange={(event) => setTrackingValue(event.target.value)}
                placeholder="np. INP4 120 000 123"
                className="h-10 font-mono text-[12.5px]"
              />
            </Field>
          </div>
        )}

        {status === "shipped" && (
          <div className="mt-3 rounded-xl border border-ink/8 bg-paper/50 p-3">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">Tracking przesyłki</p>
            <p className="mt-1 font-mono text-[12px] font-semibold">{tracking || "brak numeru"}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-steel">
              Korekta numeru po nadaniu nie jest obsługiwana przez API zamówień — każdy PATCH dopisuje wpis do timeline.
              Skontaktuj się z przewoźnikiem albo utwórz nowe zamówienie korygujące.
            </p>
          </div>
        )}

        {transitions.length > 0 ? (
          <div className="mt-3 space-y-1.5">
            {transitions.map((transition) => {
              const Icon = transition.icon;
              return (
                <div key={transition.to}>
                  <Button
                    type="button"
                    variant={transition.variant === "danger" ? "danger" : transition.variant}
                    size="sm"
                    onClick={() => run(transition)}
                    loading={pending === transition.to}
                    disabled={pending !== null}
                    className={cn("w-full justify-between gap-2", transition.to === "cancelled" && "text-steel")}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="size-3.5" />
                      {transition.label}
                    </span>
                    <ArrowRight className="size-3.5 opacity-60" />
                  </Button>
                  <p className="mt-1 px-1 text-[10px] leading-relaxed text-steel">{transition.description}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 rounded-lg bg-ink/[0.04] px-3 py-2 text-[11px] text-steel">
            {status === "cancelled"
              ? "Zamówienie anulowane — brak dalszych przejść. Możesz przywrócić dane demo w ustawieniach."
              : status === "returned"
                ? "Zwrot zamknięty. Sprawdź stan egzemplarzy i skoryguj dostępność — API nie robi tego automatycznie."
                : "Brak dostępnych przejść dla tego statusu."}
          </p>
        )}

        <div className="mt-3 border-t border-ink/6 pt-3">
          <a
            href="#wysylka"
            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-full border border-ink/12 bg-white/60 text-[11.5px] font-semibold text-ink transition-colors hover:border-ink/30"
          >
            <Truck className="size-3.5" />
            Przejdź do panelu wysyłki
          </a>
          <p className="mt-1.5 text-[10px] leading-relaxed text-steel">
            Etykieta i tracking są obsługiwane przez Polkurier, InPost ShipX i DPD w panelu wysyłki powyżej.
          </p>
        </div>

        {status === "new" && (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-amber/20 bg-amber-soft/50 px-2.5 py-2 text-[10.5px] leading-relaxed text-amber">
            <Loader2 className="mt-0.5 size-3 shrink-0" />
            Oczekuje na potwierdzenie płatności. Po webhooku status zmieni się na „opłacone”, a dopiero wtedy dostępne
            będzie pakowanie.
          </p>
        )}

        <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel">
          <Truck className="size-3" />
          {orderNumber} · PATCH /api/orders/{orderId}
        </p>
      </div>

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm?.label ?? "Potwierdź zmianę"}
        className="max-w-md"
      >
        <div className="p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-amber-soft text-amber">
            <Ban className="size-5" />
          </span>
          <h2 className="mt-3 font-display text-lg font-semibold">{confirm?.label}</h2>
          <p className="mt-2 text-[12px] leading-relaxed text-steel">{confirm?.description}</p>
          <p className="mt-3 rounded-lg bg-paper px-3 py-2 font-mono text-[11px] text-steel">
            {orderNumber} → {confirm ? ORDER_STATUS_LABEL[confirm.to] : ""}
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setConfirm(null)}>
              Wróć
            </Button>
            <Button
              variant="dark"
              size="sm"
              loading={confirm !== null && pending === confirm.to}
              onClick={() => confirm && void patch(confirm.to)}
            >
              Potwierdź
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
