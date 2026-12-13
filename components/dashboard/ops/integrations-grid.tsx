"use client";

import { useMemo, useState } from "react";
import {
  CreditCard,
  FileText,
  Megaphone,
  Plug,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatDateTime } from "./format";

export interface IntegrationCardData {
  key: string;
  name: string;
  category: "marketplace" | "payments" | "shipping" | "ai" | "marketing" | "accounting";
  status: "connected" | "configured" | "disconnected" | "error";
  description: string;
  env?: string;
  lastSync?: string;
}

const CATEGORY_LABEL: Record<IntegrationCardData["category"], string> = {
  marketplace: "Marketplace",
  payments: "Płatności",
  shipping: "Wysyłka",
  ai: "AI",
  marketing: "Marketing",
  accounting: "Księgowość",
};

const CATEGORY_ICON = {
  marketplace: Store,
  payments: CreditCard,
  shipping: Truck,
  ai: Sparkles,
  marketing: Megaphone,
  accounting: FileText,
} as const;

const STATUS_META: Record<
  IntegrationCardData["status"],
  { label: string; tone: "success" | "info" | "neutral" | "danger"; note: string }
> = {
  connected: {
    label: "Połączone",
    tone: "success",
    note: "Połączenie aktywne w danych demo. Nie jest to realne wywołanie API — wymaga kluczy i testu.",
  },
  configured: {
    label: "Skonfigurowane",
    tone: "info",
    note: "Zmienne środowiskowe są ustawione, ale połączenie nie zostało potwierdzone testem.",
  },
  disconnected: {
    label: "Rozłączone",
    tone: "neutral",
    note: "Brak konfiguracji — integracja nie działa.",
  },
  error: {
    label: "Błąd",
    tone: "danger",
    note: "Ostatnia synchronizacja zakończyła się błędem — wymaga interwencji.",
  },
};

export function IntegrationsGrid({ integrations }: { integrations: IntegrationCardData[] }) {
  const [category, setCategory] = useState("all");

  const tabs = useMemo(() => {
    const categories = Array.from(new Set(integrations.map((item) => item.category)));
    return [
      { id: "all", label: "Wszystkie", count: integrations.length },
      ...categories.map((key) => ({
        id: key,
        label: CATEGORY_LABEL[key],
        count: integrations.filter((item) => item.category === key).length,
      })),
    ];
  }, [integrations]);

  const visible = integrations.filter((item) => category === "all" || item.category === category);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <Tabs tabs={tabs} value={category} onChange={setCategory} size="sm" />
        <div className="ml-auto hidden items-center gap-3 text-[9px] text-steel sm:flex">
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-moss" /> połączone
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-ocean" /> skonfigurowane
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-ink/25" /> rozłączone
          </span>
        </div>
      </div>

      <div className="mt-3 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((integration) => {
          const Icon = CATEGORY_ICON[integration.category];
          const status = STATUS_META[integration.status];
          return (
            <article
              key={integration.key}
              className={cn(
                "flex flex-col rounded-xl border bg-white/75 p-3.5",
                integration.status === "error" ? "border-rust/25" : "border-ink/8",
              )}
            >
              <div className="flex items-start gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper text-steel">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-[12.5px] font-semibold">{integration.name}</p>
                    <Badge tone={status.tone} dot>
                      {status.label}
                    </Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">
                    {CATEGORY_LABEL[integration.category]}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-steel">{integration.description}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {integration.env && (
                  <code className="rounded-md border border-ink/8 bg-paper/60 px-1.5 py-0.5 font-mono text-[9px] text-ink/60">
                    {integration.env}
                  </code>
                )}
                {integration.key === "deepseek" && <Badge tone="dark" className="px-1.5 py-0.5 text-[7.5px]">LLM</Badge>}
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-ink/5 pt-2 text-[9px] text-steel">
                <span className="truncate">{integration.lastSync ? `sync ${formatDateTime(integration.lastSync)}` : "brak synchronizacji"}</span>
                <span className="inline-flex shrink-0 items-center gap-1" title={status.note}>
                  <Plug className="size-2.5" />
                  {integration.status === "connected" ? "demo" : "config"}
                </span>
              </div>
              <p className="mt-1 text-[8.5px] leading-snug text-steel/80">{status.note}</p>
            </article>
          );
        })}
        {visible.length === 0 && (
          <p className="col-span-full py-8 text-center text-[12px] text-steel">Brak integracji w tej kategorii.</p>
        )}
      </div>
    </div>
  );
}
