import Link from "next/link";
import { ArrowUpRight, Bot } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AgentConfig, AgentRun } from "@/lib/types";
import { cn, relativeTime } from "@/lib/utils";

const AUTONOMY_LABEL: Record<AgentConfig["autonomy"], string> = {
  manual: "Ręczny",
  assisted: "Asystowany",
  auto: "Automatyczny",
};

export function AgentQueue({ agents, runs }: { agents: AgentConfig[]; runs: AgentRun[] }) {
  const latestByAgent = new Map<string, AgentRun>();
  for (const run of [...runs].sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt))) {
    if (!latestByAgent.has(run.agent)) latestByAgent.set(run.agent, run);
  }

  return (
    <ul className="divide-y divide-ink/5">
      {agents.map((agent) => {
        const latest = latestByAgent.get(agent.key);
        const status = !agent.enabled
          ? "off"
          : !latest
            ? "idle"
            : latest.status === "failed"
              ? "failed"
              : latest.status === "running"
                ? "running"
                : "ok";
        return (
          <li key={agent.key} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-lg",
                status === "failed"
                  ? "bg-rust-soft text-rust"
                  : status === "running"
                    ? "bg-accent-soft text-accent-dark"
                    : status === "off" || status === "idle"
                      ? "bg-ink/[0.05] text-steel-light"
                      : "bg-ink/[0.05] text-ink",
              )}
            >
              <Bot className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-[12.5px] font-semibold">{agent.name}</p>
                <Badge tone={agent.enabled ? "neutral" : "outline"} className="px-1.5 py-0.5 text-[8.5px]">
                  {AUTONOMY_LABEL[agent.autonomy]}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-steel">{agent.role}</p>
              <p className="mt-1 font-mono text-[9.5px] text-steel-light">
                {latest ? `${relativeTime(latest.startedAt)} · ${latest.status === "success" ? "OK" : latest.status === "failed" ? "błąd" : "w toku"}` : "brak uruchomień"}
                {" · "}
                {agent.stats.runs.toLocaleString("pl-PL")} uruchomień
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={cn("size-1.5 rounded-full", status === "ok" ? "bg-moss" : status === "failed" ? "bg-rust" : status === "running" ? "bg-accent" : "bg-ink/20")} />
              <span className="font-mono text-[9px] uppercase tracking-wider text-steel-light">
                {latest ? STATUS_LABEL_SUMMARY[latest.status] : "brak"}
              </span>
            </div>
          </li>
        );
      })}
      <li className="pt-3">
        <Link
          href="/panel/agenci"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-dark hover:underline"
        >
          Otwórz kolejkę agentów
          <ArrowUpRight className="size-3" />
        </Link>
      </li>
    </ul>
  );
}

const STATUS_LABEL_SUMMARY: Record<AgentRun["status"], string> = {
  running: "w toku",
  success: "ok",
  failed: "błąd",
};
