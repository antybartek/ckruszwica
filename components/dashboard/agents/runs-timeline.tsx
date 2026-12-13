"use client";

import { useState } from "react";
import { AlertTriangle, ChevronRight, Clock, FileText, Play, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/overlay";
import type { AgentKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDateTime, formatTime } from "../ops/format";
import { AGENT_ICON, AGENT_TINT } from "./agent-meta";

export interface RunTimelineRow {
  id: string;
  agent: AgentKey;
  agentName: string;
  startedAt: string;
  finishedAt?: string;
  status: "running" | "success" | "failed";
  trigger: string;
  summary: string;
  steps: { at: string; label: string; detail?: string; status: "ok" | "warn" | "error" }[];
}

const STATUS: Record<RunTimelineRow["status"], { label: string; tone: "success" | "danger" | "info" }> = {
  success: { label: "Sukces", tone: "success" },
  failed: { label: "Błąd", tone: "danger" },
  running: { label: "W toku", tone: "info" },
};

function duration(startedAt: string, finishedAt?: string) {
  if (!finishedAt) return "w toku";
  const ms = new Date(finishedAt).getTime() - new Date(startedAt).getTime();
  const seconds = Math.max(1, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

export function RunsTimeline({ runs }: { runs: RunTimelineRow[] }) {
  const [selected, setSelected] = useState<RunTimelineRow | null>(null);

  return (
    <div>
      <div className="divide-y divide-ink/5">
        {runs.map((run) => {
          const Icon = AGENT_ICON[run.agent];
          const status = STATUS[run.status];
          return (
            <button
              key={run.id}
              type="button"
              onClick={() => setSelected(run)}
              className="group flex w-full items-start gap-3 py-2.5 text-left transition-colors hover:bg-ink/[0.02]"
            >
              <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", AGENT_TINT[run.agent])}>
                <Icon className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[11.5px] font-semibold">{run.agentName}</span>
                  <Badge tone={status.tone} dot>
                    {status.label}
                  </Badge>
                  <span className="font-mono text-[9px] text-steel">{run.id}</span>
                  <span className="ml-auto hidden font-mono text-[9.5px] tabular-nums text-steel sm:inline">
                    {formatDateTime(run.startedAt)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink/70">{run.summary}</p>
                <p className="mt-0.5 flex items-center gap-2 text-[9px] text-steel">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-2.5" />
                    {duration(run.startedAt, run.finishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1 truncate">
                    <Terminal className="size-2.5" />
                    {run.trigger}
                  </span>
                </p>
              </div>
              <ChevronRight className="mt-2 size-4 shrink-0 text-steel-light transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
            </button>
          );
        })}
        {runs.length === 0 && <p className="py-8 text-center text-[12px] text-steel">Brak uruchomień agentów.</p>}
      </div>

      <Dialog open={selected !== null} onClose={() => setSelected(null)} wide title={selected ? `Run ${selected.id}` : "Szczegóły uruchomienia"}>
        {selected && (
          <div className="p-5">
            <div className="flex flex-wrap items-start gap-3">
              <span className={cn("grid size-10 place-items-center rounded-xl", AGENT_TINT[selected.agent])}>
                {(() => {
                  const Icon = AGENT_ICON[selected.agent];
                  return <Icon className="size-4" />;
                })()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-semibold">{selected.agentName}</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-steel">
                  {selected.id} · {formatDateTime(selected.startedAt)}
                </p>
              </div>
              <Badge tone={STATUS[selected.status].tone} dot>
                {STATUS[selected.status].label}
              </Badge>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-ink/8 bg-paper/50 px-2.5 py-2">
                <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-steel">Czas trwania</p>
                <p className="mt-0.5 font-mono text-[11.5px] font-semibold">{duration(selected.startedAt, selected.finishedAt)}</p>
              </div>
              <div className="rounded-lg border border-ink/8 bg-paper/50 px-2.5 py-2 sm:col-span-2">
                <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-steel">Wyzwalacz</p>
                <p className="mt-0.5 truncate text-[11px]">{selected.trigger}</p>
              </div>
            </div>

            <div className="mt-4">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-steel">Kroki wykonania</p>
              <ol className="mt-2 space-y-3 border-l border-ink/10 pl-4">
                {selected.steps.map((step, index) => (
                  <li key={`${step.at}-${index}`} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[22px] top-1 grid size-3 place-items-center rounded-full border-2 border-paper",
                        step.status === "ok" ? "bg-moss" : step.status === "warn" ? "bg-amber" : "bg-rust",
                      )}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <p className="text-[12px] font-semibold">{step.label}</p>
                      <span className="font-mono text-[9px] tabular-nums text-steel">{formatTime(step.at)}</span>
                    </div>
                    {step.detail && <p className="mt-0.5 text-[10.5px] leading-relaxed text-steel">{step.detail}</p>}
                    {step.status !== "ok" && (
                      <p className={cn("mt-0.5 inline-flex items-center gap-1 font-mono text-[9px]", step.status === "warn" ? "text-amber" : "text-rust")}>
                        <AlertTriangle className="size-2.5" />
                        {step.status === "warn" ? "wymaga uwagi" : "błąd kroku"}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-4 rounded-xl border border-ink/8 bg-white/70 px-3 py-2.5">
              <p className="flex items-center gap-1.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-steel">
                <FileText className="size-3" />
                Podsumowanie
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed">{selected.summary}</p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[9.5px] text-steel">
              <span>Każde uruchomienie zapisuje wpis w audycie.</span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-1 font-semibold text-ink hover:text-accent"
              >
                <Play className="size-3 rotate-180" />
                Zamknij
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
