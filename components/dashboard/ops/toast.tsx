"use client";

import { useCallback, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "success" | "error" | "info";

interface ToastState {
  tone: ToastTone;
  message: string;
}

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setToast(null);
  }, []);

  const show = useCallback((message: string, tone: ToastTone = "success") => {
    if (timer.current) window.clearTimeout(timer.current);
    setToast({ message, tone });
    timer.current = window.setTimeout(() => {
      setToast(null);
      timer.current = null;
    }, 4600);
  }, []);

  const icons = {
    success: CheckCircle2,
    error: AlertTriangle,
    info: Info,
  } as const;
  const tones = {
    success: "border-moss/25 bg-white text-moss",
    error: "border-rust/25 bg-white text-rust",
    info: "border-ocean/25 bg-white text-ocean",
  } as const;

  const node = toast
    ? (() => {
        const Icon = icons[toast.tone];
        return (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "fixed bottom-5 right-5 z-[110] flex max-w-[min(92vw,380px)] items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12px] font-medium shadow-lift",
              tones[toast.tone],
            )}
          >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 leading-snug text-ink">{toast.message}</span>
            <button
              type="button"
              onClick={dismiss}
              className="grid size-5 shrink-0 place-items-center rounded-full text-steel transition-colors hover:bg-ink/5 hover:text-ink"
              aria-label="Zamknij powiadomienie"
            >
              <X className="size-3" />
            </button>
          </div>
        );
      })()
    : null;

  return { show, dismiss, node };
}
