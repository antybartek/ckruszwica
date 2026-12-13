"use client";

import { Copy, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useToast } from "./toast";

export interface WebhookRow {
  key: string;
  name: string;
  method: "POST";
  path: string;
  description: string;
  status: "active" | "planned";
  note: string;
}

export function WebhooksPanel({ webhooks }: { webhooks: WebhookRow[] }) {
  const { show, node } = useToast();

  async function copy(path: string) {
    const url =
      typeof window === "undefined"
        ? path
        : /^https?:\/\//.test(path)
          ? path
          : `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      show(`Skopiowano ${path}`);
    } catch {
      show(`Nie udało się skopiować ${path} — schowek niedostępny.`, "error");
    }
  }

  return (
    <div>
      {node}
      <div className="space-y-2">
        {webhooks.map((webhook) => (
          <div key={webhook.key} className="rounded-xl border border-ink/8 bg-white/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="rounded-md bg-ink px-1.5 py-0.5 font-mono text-[8.5px] font-bold text-paper">{webhook.method}</span>
                <p className="text-[12px] font-semibold">{webhook.name}</p>
              </div>
              <Badge tone={webhook.status === "active" ? "success" : "warning"} dot>
                {webhook.status === "active" ? "aktywny" : "nieaktywny"}
              </Badge>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <code
                className={cn(
                  "min-w-0 flex-1 truncate rounded-md border px-2 py-1 font-mono text-[10px]",
                  webhook.status === "active"
                    ? "border-ink/10 bg-paper/60 text-ink/75"
                    : "border-ink/8 bg-ink/[0.03] text-steel-light line-through",
                )}
              >
                {webhook.path}
              </code>
              <button
                type="button"
                onClick={() => copy(webhook.path)}
                disabled={webhook.status !== "active"}
                className="grid size-7 shrink-0 place-items-center rounded-md border border-ink/10 bg-white text-steel transition-colors hover:border-ink/25 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={`Kopiuj URL ${webhook.name}`}
                title={webhook.status === "active" ? "Kopiuj pełny URL" : "Endpoint nie istnieje w tym repozytorium — nie ma czego kopiować"}
              >
                <Copy className="size-3.5" />
              </button>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-steel">{webhook.description}</p>
            <p
              className={cn(
                "mt-1 text-[9.5px] leading-relaxed",
                webhook.status === "active" ? "text-steel" : "text-amber",
              )}
            >
              {webhook.note}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-lg border border-ink/8 bg-paper/50 px-2.5 py-2 text-[10px] leading-relaxed text-steel">
        <Lock className="mt-0.5 size-3.5 shrink-0" />
        <span>
          W produkcji każdy webhook wymaga weryfikacji podpisu, kwoty i statusu po stronie operatora. Demo przyjmuje
          wyłącznie żądania z flagą <span className="font-mono">demo: true</span>.
        </span>
      </div>
    </div>
  );
}
