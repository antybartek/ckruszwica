"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CreditCard,
  ExternalLink,
  FileText,
  KeyRound,
  Loader2,
  Megaphone,
  Pencil,
  Plug,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  TestTube2,
  Truck,
  Webhook,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Switch } from "@/components/ui/misc";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  INTEGRATION_AUTH_LABEL,
  INTEGRATION_CATEGORY_LABEL,
  type IntegrationPreset,
} from "@/lib/integration-presets";
import type { PublicIntegration } from "@/lib/integrations";
import type { IntegrationCategory, IntegrationStatus } from "@/lib/types";
import { formatDateTime } from "./format";
import { IntegrationDialog } from "./integration-dialog";
import { useToast } from "./toast";

const CATEGORY_ICON: Record<IntegrationCategory, typeof Plug> = {
  marketplace: Store,
  payments: CreditCard,
  shipping: Truck,
  ai: Sparkles,
  marketing: Megaphone,
  accounting: FileText,
  webhook: Webhook,
  custom: KeyRound,
};

const STATUS_META: Record<
  IntegrationStatus,
  { label: string; tone: "success" | "info" | "neutral" | "danger" }
> = {
  connected: { label: "Połączone", tone: "success" },
  configured: { label: "Skonfigurowane", tone: "info" },
  disconnected: { label: "Niepodłączone", tone: "neutral" },
  error: { label: "Błąd testu", tone: "danger" },
};

function plural(count: number, one: string, few: string, many: string) {
  if (count === 1) return one;
  if (count >= 2 && count <= 4) return few;
  return many;
}

export function IntegrationsManager({
  integrations,
  presets,
}: {
  integrations: PublicIntegration[];
  presets: IntegrationPreset[];
}) {
  const router = useRouter();
  const { show, node } = useToast();
  const [items, setItems] = useState(integrations);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [testing, setTesting] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PublicIntegration | null>(null);
  const [initialPreset, setInitialPreset] = useState("custom");

  useEffect(() => setItems(integrations), [integrations]);

  const tabs = useMemo(() => {
    const categories = Array.from(new Set(items.map((item) => item.category)));
    return [
      { id: "all", label: "Wszystkie", count: items.length },
      ...categories.map((key) => ({
        id: key,
        label: INTEGRATION_CATEGORY_LABEL[key],
        count: items.filter((item) => item.category === key).length,
      })),
    ];
  }, [items]);

  const lastUpdated = items.reduce<string | undefined>((latest, item) => {
    if (!item.updatedAt) return latest;
    if (!latest) return item.updatedAt;
    return new Date(item.updatedAt).getTime() > new Date(latest).getTime() ? item.updatedAt : latest;
  }, undefined);

  const visible = items.filter((item) => {
    if (category !== "all" && item.category !== category) return false;
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return [item.name, item.description, item.baseUrl, item.authType, item.category]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle));
  });

  const openCreate = (presetKey = "custom") => {
    setEditing(null);
    setInitialPreset(presetKey);
    setDialogOpen(true);
  };

  const openEdit = (integration: PublicIntegration) => {
    setEditing(integration);
    setInitialPreset(integration.provider || integration.key);
    setDialogOpen(true);
  };

  const runTest = async (integration: PublicIntegration) => {
    setTesting(integration.key);
    try {
      const response = await fetch(`/api/integrations/${encodeURIComponent(integration.key)}/test`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        integration?: PublicIntegration;
        test?: { ok: boolean; message: string; mode: string; latencyMs: number };
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Test nie powiódł się.");
      if (data.integration) {
        setItems((current) =>
          current.map((item) => (item.key === integration.key ? data.integration! : item)),
        );
      }
      show(
        `${data.test?.mode === "live" ? "Test live" : "Test demo"}: ${data.test?.message ?? "zakończony"}`,
        data.test?.ok ? (data.test.mode === "live" ? "success" : "info") : "error",
      );
      router.refresh();
    } catch (error) {
      show(error instanceof Error ? error.message : "Test nie powiódł się.", "error");
    } finally {
      setTesting(null);
    }
  };

  const toggleActive = async (integration: PublicIntegration, active: boolean) => {
    setItems((current) =>
      current.map((item) => (item.key === integration.key ? { ...item, active } : item)),
    );
    try {
      const response = await fetch(`/api/integrations/${encodeURIComponent(integration.key)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      });
      const data = (await response.json()) as { integration?: PublicIntegration; error?: string };
      if (!response.ok || !data.integration) throw new Error(data.error ?? "Nie udało się zmienić statusu.");
      setItems((current) =>
        current.map((item) => (item.key === integration.key ? data.integration! : item)),
      );
      show(active ? "Połączenie aktywne." : "Połączenie wyłączone.", "info");
      router.refresh();
    } catch (error) {
      setItems((current) =>
        current.map((item) => (item.key === integration.key ? { ...item, active: !active } : item)),
      );
      show(error instanceof Error ? error.message : "Nie udało się zmienić statusu.", "error");
    }
  };

  return (
    <section id="integracje" className="overflow-hidden rounded-2xl border border-ink/8 bg-white/80">
      {node}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/6 px-4 py-4 sm:px-5">
        <div>
          <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Połączenia i API</h2>
          <p className="mt-0.5 max-w-2xl text-[11px] leading-relaxed text-steel">
            Dodawaj dowolne API, klucze i webhooki. Sekrety są szyfrowane i nie wracają do przeglądarki. Test DeepSeek
            jest realny; pozostali dostawcy korzystają z adapterów demo, dopóki nie podasz test endpointu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{items.length} połączeń</Badge>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 px-3 text-[11.5px]"
            onClick={() => openCreate("webhook")}
          >
            <Webhook className="size-3.5" />
            Webhook
          </Button>
          <Button type="button" size="sm" className="h-9 gap-1.5 px-3.5 text-[11.5px]" onClick={() => openCreate("custom")}>
            <Plus className="size-3.5" />
            Dodaj połączenie
          </Button>
        </div>
      </div>

      <div className="border-b border-ink/6 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Tabs tabs={tabs} value={category} onChange={setCategory} size="sm" />
          <div className="relative ml-auto min-w-[170px] flex-1 sm:max-w-[260px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Szukaj połączenia…"
              className="h-9 pl-9 text-[12px]"
              aria-label="Szukaj połączenia"
            />
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-[9px] text-steel">
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-moss" /> połączone / test OK</span>
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-ocean" /> skonfigurowane</span>
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-ink/25" /> niepodłączone</span>
          <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-rust" /> błąd testu</span>
          <span className="ml-auto inline-flex items-center gap-1 text-steel-light">
            <ShieldCheck className="size-3" /> sekrety szyfrowane AES-256-GCM
          </span>
        </div>
      </div>

      <div className="grid gap-2.5 p-4 md:grid-cols-2 xl:grid-cols-3 sm:p-5">
        {visible.map((integration) => {
          const Icon = CATEGORY_ICON[integration.category];
          const status = STATUS_META[integration.status];
          const isTesting = testing === integration.key;
          return (
            <article
              key={integration.key}
              className={cn(
                "flex flex-col rounded-xl border bg-white/75 p-3.5 transition-colors",
                integration.status === "error" ? "border-rust/25" : "border-ink/8 hover:border-ink/18",
                !integration.active && "opacity-70",
              )}
            >
              <div className="flex items-start gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper text-steel">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-[12.5px] font-semibold">{integration.name}</p>
                    <Badge tone={status.tone} dot>{status.label}</Badge>
                    {!integration.active && <Badge tone="neutral">wyłączone</Badge>}
                  </div>
                  <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">
                    {INTEGRATION_CATEGORY_LABEL[integration.category]} · {integration.environment === "sandbox" ? "sandbox" : "produkcja"}
                  </p>
                </div>
                <Switch
                  checked={integration.active}
                  onChange={(active) => void toggleActive(integration, active)}
                  label={`${integration.name} aktywne`}
                  size="sm"
                />
              </div>

              <p className="mt-2 line-clamp-2 min-h-[2.4em] text-[11px] leading-relaxed text-steel">
                {integration.description}
              </p>

              <div className="mt-2 flex flex-wrap gap-1">
                <Badge tone="outline" className="px-1.5 py-0.5 text-[7.5px] uppercase tracking-[0.08em]">
                  {INTEGRATION_AUTH_LABEL[integration.authType]}
                </Badge>
                {integration.source === "custom" && (
                  <Badge tone="neutral" className="px-1.5 py-0.5 text-[7.5px] uppercase tracking-[0.08em]">custom</Badge>
                )}
                {integration.envManaged && (
                  <Badge tone="warning" className="px-1.5 py-0.5 text-[7.5px] uppercase tracking-[0.08em]">env</Badge>
                )}
                {integration.webhookUrl && (
                  <Badge tone="info" className="px-1.5 py-0.5 text-[7.5px] uppercase tracking-[0.08em]">webhook</Badge>
                )}
                {!integration.lastTest && (
                  <Badge tone="warning" className="px-1.5 py-0.5 text-[7.5px] uppercase tracking-[0.08em]">przed testem</Badge>
                )}
              </div>

              <dl className="mt-2.5 grid grid-cols-[64px_minmax(0,1fr)] gap-x-2 gap-y-1 text-[9.5px]">
                <dt className="text-steel">Base URL</dt>
                <dd className="truncate font-mono text-ink/70" title={integration.baseUrl || undefined}>
                  {integration.baseUrl || "—"}
                </dd>
                <dt className="text-steel">Test</dt>
                <dd className={cn("truncate", integration.lastTest?.ok ? "text-moss" : integration.lastTest ? "text-rust" : "text-steel-light")}>
                  {integration.lastTest
                    ? `${integration.lastTest.ok ? "OK" : "błąd"} · ${integration.lastTest.mode} · ${integration.lastTest.latencyMs} ms`
                    : integration.testEndpoint
                      ? "gotowy do testu"
                      : "brak testu live"}
                </dd>
                <dt className="text-steel">Sekrety</dt>
                <dd className="text-steel">
                  {integration.credentials.length} {plural(integration.credentials.length, "pole", "pola", "pól")} ·{" "}
                  {integration.secretCount} {plural(integration.secretCount, "zapisany", "zapisane", "zapisanych")}
                </dd>
              </dl>

              {integration.lastTest && (
                <p className={cn("mt-1.5 line-clamp-2 text-[9px] leading-snug", integration.lastTest.ok ? "text-moss/80" : "text-rust/80")}>
                  {integration.lastTest.message}
                </p>
              )}

              <div className="mt-auto flex items-center gap-1.5 border-t border-ink/5 pt-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 flex-1 gap-1 px-2 text-[10px]"
                  onClick={() => void runTest(integration)}
                  disabled={isTesting}
                >
                  {isTesting ? <Loader2 className="size-3 animate-spin" /> : <TestTube2 className="size-3" />}
                  {isTesting ? "Testuję…" : "Testuj"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 flex-1 gap-1 px-2 text-[10px]"
                  onClick={() => openEdit(integration)}
                >
                  <Pencil className="size-3" />
                  Edytuj
                </Button>
                {integration.docsUrl && (
                  <a
                    href={integration.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="grid size-8 shrink-0 place-items-center rounded-lg border border-ink/10 text-steel transition-colors hover:border-ink/25 hover:text-ink"
                    aria-label={`Dokumentacja ${integration.name}`}
                    title="Dokumentacja dostawcy"
                  >
                    <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
        {visible.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 px-6 py-10 text-center">
            <Plug className="size-6 text-steel-light" />
            <p className="mt-2 font-display text-[15px] font-semibold">Brak połączeń w tym filtrze</p>
            <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-steel">
              Dodaj własne API, webhook albo wybierz szablon dostawcy. Możesz też wyczyścić filtr.
            </p>
            <Button type="button" size="sm" className="mt-4 gap-1.5" onClick={() => openCreate("custom")}>
              <Plus className="size-3.5" />
              Dodaj połączenie
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/6 px-4 py-2.5 text-[9.5px] text-steel sm:px-5">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3" />
          Sekrety są szyfrowane; API nigdy ich nie zwraca.
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ArrowUpRight className="size-3" />
          Ostatnia zmiana: {lastUpdated ? formatDateTime(lastUpdated) : "brak w tej sesji"}
        </span>
      </div>

      <IntegrationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        existing={editing}
        presets={presets}
        initialPresetKey={initialPreset}
        notify={show}
        onSaved={() => {
          setDialogOpen(false);
          router.refresh();
        }}
      />
    </section>
  );
}
