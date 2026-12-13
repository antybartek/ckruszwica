"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function PaymentPanel({
  orderId,
  method,
  status,
  provider,
}: {
  orderId: string;
  method: string;
  status: "pending" | "paid" | "refunded";
  provider?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const paid = status === "paid" || state === "done";

  const confirm = async () => {
    setState("loading");
    setError(null);
    try {
      const response = await fetch("/api/payments/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, demo: true, provider: provider ?? "p24" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Nie udało się potwierdzić płatności.");
        setState("idle");
        return;
      }
      setState("done");
      router.refresh();
    } catch {
      setError("Brak połączenia z serwerem. Spróbuj ponownie.");
      setState("idle");
    }
  };

  if (status === "refunded") {
    return (
      <div className="rounded-2xl border border-ink/10 bg-paper-2/70 p-5">
        <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">Płatność zwrócona</p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-steel">
          Zwrot środków za to zamówienie został zarejestrowany. Potwierdzenie zwrotu otrzymasz e-mailem.
        </p>
      </div>
    );
  }

  if (paid) {
    return (
      <div className="rounded-2xl border border-moss/25 bg-moss-soft/60 p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-moss text-white">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-[15px] font-semibold tracking-[-0.02em] text-moss">Płatność potwierdzona</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-moss/85">
              {method} — operator potwierdził transakcję. Egzemplarze są zarezerwowane do pakowania.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-white/75 p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/10 bg-paper">
          <CreditCard className="size-4 text-steel" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">Płatność oczekuje</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-steel">
            {method} — status zostanie potwierdzony przez operatora. Zwykle trwa to chwilę.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-paper-2/70 px-3.5 py-3 text-[10.5px] leading-relaxed text-steel">
        Wersja demonstracyjna: przycisk poniżej symuluje webhook operatora. W produkcji status płatności potwierdza
        wyłącznie podpisane zdarzenie od operatora (P24, PayU, PayPal, BLIK), a nie powrót klienta na stronę potwierdzenia.
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-rust-soft px-3 py-2 text-[11px] font-medium text-rust">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={confirm}
        disabled={state === "loading"}
        className={cn(
          "mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-[12.5px] font-semibold text-paper transition-colors hover:bg-ink-2 disabled:opacity-50",
        )}
      >
        {state === "loading" ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Potwierdzam…
          </>
        ) : (
          <>
            <ShieldCheck className="size-4" aria-hidden="true" />
            Potwierdź płatność (demo)
          </>
        )}
      </button>
    </div>
  );
}
