"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Play,
  Terminal,
  X,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { Switch } from "@/components/ui/misc";
import type { AgentKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDateTime, formatTime, number } from "../ops/format";
import { useToast } from "../ops/toast";
import { AGENT_ICON, AGENT_TINT, AUTONOMY_META } from "./agent-meta";

export interface AgentCardAgent {
  key: AgentKey;
  name: string;
  role: string;
  model: string;
  autonomy: "manual" | "assisted" | "auto";
  enabled: boolean;
  tools: string[];
  guardrails: string[];
  lastRunAt?: string;
  stats: { runs: number; successRate: number; savedMinutes: number };
}

interface RunStepView {
  at: string;
  label: string;
  detail?: string;
  status: "ok" | "warn" | "error";
}

interface RunView {
  id: string;
  agent: AgentKey;
  startedAt: string;
  finishedAt?: string;
  status: "running" | "success" | "failed";
  trigger: string;
  summary: string;
  steps: RunStepView[];
}

interface ConsoleState {
  agentKey: AgentKey;
  agentName: string;
  phase: "connecting" | "running" | "done" | "error";
  run?: RunView;
  revealed: number;
  error?: string;
}

export function AgentsCommand({ agents }: { agents: AgentCardAgent[] }) {
  const router = useRouter();
  const { show, node } = useToast();
  const [localAgents, setLocalAgents] = useState(agents);
  const [saving, setSaving] = useState<string | null>(null);
  const [running, setRunning] = useState<AgentKey | null>(null);
  const [consoleState, setConsoleState] = useState<ConsoleState | null>(null);
  const announced = useRef<string | null>(null);
  const consoleRef = useRef<HTMLDivElement>(null);
  const consoleAgent = consoleState?.agentName;

  useEffect(() => {
    if (!consoleAgent) return;
    consoleRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [consoleAgent]);

  useEffect(() => {
    setLocalAgents(agents);
  }, [agents]);

  const runId = consoleState?.run?.id;
  const phase = consoleState?.phase;

  useEffect(() => {
    if (!runId || phase !== "running") return;
    const timer = window.setInterval(() => {
      setConsoleState((current) => {
        if (!current?.run) return current;
        const total = current.run.steps.length;
        if (current.revealed >= total) return { ...current, phase: "done" };
        const next = current.revealed + 1;
        return { ...current, revealed: next, phase: next >= total ? "done" : "running" };
      });
    }, 780);
    return () => window.clearInterval(timer);
  }, [runId, phase]);

  useEffect(() => {
    if (phase !== "done" || !runId || !consoleState?.run) return;
    if (announced.current === runId) return;
    announced.current = runId;
    show(`${consoleState.agentName}: uruchomienie zakończone. Podsumowanie w konsoli.`);
    router.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, runId]);

  async function patchAgent(agent: AgentCardAgent, patch: { enabled?: boolean; autonomy?: AgentCardAgent["autonomy"] }) {
    const field = patch.enabled !== undefined ? "enabled" : "autonomy";
    setSaving(`${agent.key}:${field}`);
    setLocalAgents((current) => current.map((item) => (item.key === agent.key ? { ...item, ...patch } : item)));
    try {
      const response = await fetch(`/api/agents/${agent.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await response.json()) as {
        agent?: { enabled: boolean; autonomy: AgentCardAgent["autonomy"] };
        changes?: string[];
        error?: string;
      };
      if (!response.ok || !data.agent) throw new Error(data.error ?? "Nie udało się zapisać konfiguracji.");
      setLocalAgents((current) =>
        current.map((item) => (item.key === agent.key ? { ...item, ...data.agent } : item)),
      );
      show(
        data.changes && data.changes.length > 0
          ? `${agent.name}: ${data.changes.join(" · ")}.`
          : `${agent.name}: konfiguracja bez zmian.`,
        data.changes && data.changes.length > 0 ? "success" : "info",
      );
      router.refresh();
    } catch (error) {
      setLocalAgents((current) =>
        current.map((item) =>
          item.key === agent.key ? { ...item, enabled: agent.enabled, autonomy: agent.autonomy } : item,
        ),
      );
      show(error instanceof Error ? error.message : "Nie udało się zapisać konfiguracji.", "error");
    } finally {
      setSaving(null);
    }
  }

  async function run(agent: AgentCardAgent) {
    if (!agent.enabled) return;
    setRunning(agent.key);
    setConsoleState({
      agentKey: agent.key,
      agentName: agent.name,
      phase: "connecting",
      revealed: 0,
    });
    try {
      const response = await fetch("/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent: agent.key, trigger: "Ręczne uruchomienie z panelu agentów" }),
      });
      const data = (await response.json()) as { run?: RunView; error?: string };
      if (!response.ok || !data.run) throw new Error(data.error ?? "Agent nie wystartował.");
      setConsoleState({
        agentKey: agent.key,
        agentName: agent.name,
        phase: "running",
        run: data.run,
        revealed: 0,
      });
    } catch (error) {
      setConsoleState({
        agentKey: agent.key,
        agentName: agent.name,
        phase: "error",
        revealed: 0,
        error: error instanceof Error ? error.message : "Nieznany błąd uruchomienia.",
      });
      show(error instanceof Error ? error.message : "Agent nie wystartował.", "error");
    } finally {
      setRunning(null);
    }
  }

  return (
    <div>
      {node}

      {consoleState && (
        <div ref={consoleRef} className="mb-3 scroll-mt-24 overflow-hidden rounded-xl border border-white/10 bg-ink text-paper shadow-lift">
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
            <span className="grid size-6 place-items-center rounded-md bg-white/10">
              <Terminal className="size-3.5 text-signal" />
            </span>
            <p className="text-[11.5px] font-semibold">Konsola uruchomienia · {consoleState.agentName}</p>
            <Badge
              tone={consoleState.phase === "error" ? "danger" : consoleState.phase === "done" ? "success" : "info"}
              className={cn("ml-1", consoleState.phase === "error" ? "" : "bg-white/10 text-paper")}
            >
              {consoleState.phase === "connecting"
                ? "łączenie"
                : consoleState.phase === "running"
                  ? "w toku"
                  : consoleState.phase === "done"
                    ? "zakończono"
                    : "błąd"}
            </Badge>
            <button
              type="button"
              onClick={() => setConsoleState(null)}
              className="ml-auto grid size-6 place-items-center rounded-md text-paper/50 transition-colors hover:bg-white/10 hover:text-paper"
              aria-label="Zamknij konsolę"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="space-y-2 p-3 font-mono text-[10.5px] leading-relaxed" aria-live="polite">
            <p className="text-paper/45">
              <span className="text-signal">$</span> POST /api/agents/run{" "}
              <span className="text-paper/70">{`{"agent":"${consoleState.agentKey}"}`}</span>
            </p>

            {consoleState.phase === "connecting" && (
              <div className="space-y-1.5 py-1">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="size-1.5 animate-pulse rounded-full bg-signal" style={{ animationDelay: `${index * 160}ms` }} />
                    <span className="h-2 w-2/3 max-w-[280px] animate-pulse rounded bg-white/10" />
                  </div>
                ))}
                <p className="text-paper/40">oczekiwanie na odpowiedź agenta…</p>
              </div>
            )}

            {consoleState.run && (
              <>
                <p className="text-paper/40">
                  run {consoleState.run.id} · trigger: <span className="text-paper/70">{consoleState.run.trigger}</span>
                </p>
                <ol className="space-y-1.5">
                  {consoleState.run.steps.slice(0, consoleState.revealed).map((step, index) => (
                    <li key={`${step.at}-${index}`} className="animate-fade-up flex items-start gap-2">
                      <span className="mt-[1px] shrink-0">
                        {step.status === "ok" ? (
                          <CheckCircle2 className="size-3.5 text-signal" />
                        ) : step.status === "warn" ? (
                          <AlertTriangle className="size-3.5 text-amber" />
                        ) : (
                          <XCircle className="size-3.5 text-rust" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="text-paper/90">{step.label}</span>
                        {step.detail && <span className="text-paper/45"> — {step.detail}</span>}
                      </span>
                      <span className="hidden shrink-0 tabular-nums text-paper/30 sm:inline">{formatTime(step.at)}</span>
                    </li>
                  ))}
                  {consoleState.phase === "running" && consoleState.revealed < consoleState.run.steps.length && (
                    <li className="flex items-center gap-2 text-paper/40">
                      <span className="inline-block h-2 w-1 animate-pulse bg-signal" />
                      wykonywanie kroku {consoleState.revealed + 1}/{consoleState.run.steps.length}…
                    </li>
                  )}
                </ol>
                {consoleState.phase === "done" && (
                  <div className="animate-fade-up mt-2 rounded-lg border border-signal/25 bg-signal/[0.07] px-3 py-2">
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.1em] text-signal">Podsumowanie</p>
                    <p className="mt-1 font-sans text-[11.5px] leading-relaxed text-paper/85">{consoleState.run.summary}</p>
                    <p className="mt-1.5 font-mono text-[9px] text-paper/35">
                      zakończono {consoleState.run.finishedAt ? formatDateTime(consoleState.run.finishedAt) : "—"} · wpis w
                      audycie · odświeżono dane panelu
                    </p>
                  </div>
                )}
              </>
            )}

            {consoleState.phase === "error" && (
              <p className="rounded-lg border border-rust/30 bg-rust/10 px-3 py-2 font-sans text-[11.5px] text-rust-soft">
                {consoleState.error}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        {localAgents.map((agent) => {
          const Icon = AGENT_ICON[agent.key];
          const autonomy = AUTONOMY_META[agent.autonomy];
          const isRunning = running === agent.key || consoleState?.agentKey === agent.key;
          return (
            <article
              key={agent.key}
              className={cn(
                "flex flex-col rounded-xl border bg-white/75 p-3.5 transition-colors",
                agent.enabled ? "border-ink/8 hover:border-ink/18" : "border-dashed border-ink/15 bg-white/40",
              )}
            >
              <div className="flex items-start gap-2.5">
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", AGENT_TINT[agent.key])}>
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-display text-[14px] font-semibold tracking-[-0.02em]">{agent.name}</p>
                    {!agent.enabled && <Badge tone="neutral">wyłączony</Badge>}
                  </div>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-steel">{agent.role}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Switch
                    checked={agent.enabled}
                    onChange={(checked) => void patchAgent(agent, { enabled: checked })}
                    label={`${agent.name} aktywny`}
                    size="sm"
                    disabled={saving === `${agent.key}:enabled`}
                  />
                  <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-steel">
                    {agent.enabled ? "on" : "off"}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[9.5px] text-steel">
                <Cpu className="size-3 shrink-0" />
                <span className="truncate font-mono" title={agent.model}>
                  {agent.model}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-[1fr_auto] items-center gap-2 rounded-lg border border-ink/8 bg-paper/40 px-2 py-1.5">
                <div className="min-w-0">
                  <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Autonomia</p>
                  <p className="truncate text-[10px] leading-snug text-ink/70">{autonomy.label}</p>
                </div>
                <Select
                  value={agent.autonomy}
                  onChange={(event) =>
                    void patchAgent(agent, { autonomy: event.target.value as AgentCardAgent["autonomy"] })
                  }
                  aria-label={`Autonomia ${agent.name}`}
                  disabled={saving === `${agent.key}:autonomy`}
                  className="h-7 w-[112px] rounded-md px-2 pr-6 text-[10px]"
                >
                  <option value="manual">manual</option>
                  <option value="assisted">assisted</option>
                  <option value="auto">auto</option>
                </Select>
              </div>
              <p className="mt-1 text-[9.5px] leading-relaxed text-steel">{autonomy.hint}</p>

              <div className="mt-2.5">
                <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-steel">Narzędzia</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {agent.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md border border-ink/8 bg-white px-1.5 py-0.5 font-mono text-[8.5px] text-steel"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-2.5">
                <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-steel">Guardrails</p>
                <ul className="mt-1 space-y-1">
                  {agent.guardrails.map((rule) => (
                    <li key={rule} className="flex items-start gap-1.5 text-[9.5px] leading-snug text-ink/65">
                      <CheckCircle2 className="mt-[1px] size-3 shrink-0 text-moss" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto grid grid-cols-3 gap-2 border-t border-ink/6 pt-2.5">
                <Stat label="Runs" value={number(agent.stats.runs)} />
                <Stat label="Skuteczność" value={`${agent.stats.successRate}%`} />
                <Stat label="Oszczędzono" value={`${number(agent.stats.savedMinutes)} min`} />
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 text-[9px] text-steel">
                <span>ostatnio: {agent.lastRunAt ? formatDateTime(agent.lastRunAt) : "brak"}</span>
                <Badge tone={autonomy.tone} className="px-1.5 py-0.5 text-[7.5px]">
                  {autonomy.short}
                </Badge>
              </div>

              <Button
                type="button"
                variant="dark"
                size="sm"
                onClick={() => void run(agent)}
                loading={isRunning && consoleState?.phase === "connecting"}
                disabled={!agent.enabled || (running !== null && running !== agent.key)}
                className="mt-2.5 h-8 w-full gap-1.5 text-[11px]"
                title={agent.enabled ? "Uruchom agenta (POST /api/agents/run)" : "Agent jest wyłączony — włącz go, aby uruchomić"}
              >
                <Play className="size-3" />
                {running === agent.key ? "Uruchamianie…" : "Uruchom agenta"}
                <ChevronDown className="ml-auto size-3 opacity-40" />
              </Button>
            </article>
          );
        })}
      </div>
      <p className="mt-3 text-[10.5px] leading-relaxed text-steel">
        Zmiany autonomii i statusu zapisują się realnie przez <span className="font-mono">PATCH /api/agents/[key]</span> i
        trafiają do audytu. Uruchomienie tworzy wpis w <span className="font-mono">agentRuns</span> i odświeża dane panelu.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[7.5px] uppercase tracking-[0.08em] text-steel">{label}</p>
      <p className="mt-0.5 font-mono text-[10.5px] font-semibold tabular-nums">{value}</p>
    </div>
  );
}
