"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, Camera, Cpu, ExternalLink, RefreshCw, Sparkles, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AiStatus {
  mode: "live" | "demo";
  configured: boolean;
  provider: string;
  model: string;
  vision: string;
  visionNote: string;
}

export function AiStatusPanel({ initial }: { initial: AiStatus }) {
  const [status, setStatus] = useState<AiStatus>(initial);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/status", { cache: "no-store" });
      if (!response.ok) throw new Error(`API statusu odpowiedziało ${response.status}.`);
      const data = (await response.json()) as AiStatus;
      setStatus(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Nie udało się odświeżyć statusu.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const live = status.mode === "live";

  return (
    <section className="relative overflow-hidden rounded-2xl border border-ink bg-ink p-5 text-paper">
      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-white/10">
              <Bot className="size-4 text-signal" />
            </span>
            <div>
              <p className="u-label text-[8.5px] text-paper/40">Warstwa rozumowania</p>
              <p className="mt-0.5 font-display text-[16px] font-semibold leading-none">DeepSeek API</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge tone={live ? "success" : "warning"} dot className={cn(!live && "bg-amber-soft text-amber")}>
              {live ? "live" : "tryb demo"}
            </Badge>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={refreshing}
              className="grid size-7 place-items-center rounded-md text-paper/45 transition-colors hover:bg-white/10 hover:text-paper disabled:opacity-50"
              aria-label="Odśwież status DeepSeek"
            >
              <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
            </button>
          </div>
        </div>

        <p className="mt-2.5 max-w-md text-[11px] leading-relaxed text-paper/55">
          {live
            ? "Klucz DEEPSEEK_API_KEY jest ustawiony — agenci korzystają z modelu na żywo, a przy błędzie wracają do silnika reguł."
            : "Brak klucza DEEPSEEK_API_KEY. Agenci pracują na lokalnych szablonach i regułach, a panel wyraźnie oznacza źródło „demo”."}
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2">
            <p className="flex items-center gap-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-paper/35">
              <Cpu className="size-2.5" />
              Model
            </p>
            <p className="mt-1 truncate font-mono text-[11px] font-semibold text-paper" title={status.model}>
              {status.model}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2">
            <p className="flex items-center gap-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-paper/35">
              <Sparkles className="size-2.5" />
              Tryb
            </p>
            <p className="mt-1 font-mono text-[11px] font-semibold text-paper">
              {live ? "API live" : "fallback demo"}
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-amber/25 bg-amber/[0.08] px-2.5 py-2">
            <p className="flex items-center gap-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-amber">
              <Camera className="size-2.5" />
              Vision adapter · {status.vision}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-paper/65">{status.visionNote}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
          <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-paper/35">
            <TriangleAlert className="size-3" />
            {error ? error : "Klucz nigdy nie jest zwracany przez API"}
          </p>
          <a
            href="/api/ai/status"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-paper/60 hover:text-paper"
          >
            /api/ai/status
            <ExternalLink className="size-3" />
          </a>
        </div>
      </div>
      <div className="pointer-events-none absolute -right-20 -top-20 size-52 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
    </section>
  );
}
