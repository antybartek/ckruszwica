import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  Bot,
  Camera,
  CheckCircle2,
  CircleAlert,
  Cpu,
  CreditCard,
  Database,
  ExternalLink,
  KeyRound,
  Megaphone,
  Plug,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { InlineAlert, KpiCard, PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Avatar } from "@/components/ui/misc";
import { getDb } from "@/lib/db";
import { getDeepSeekRuntimeConfig } from "@/lib/ai/credentials";
import { formatDateTime } from "@/components/dashboard/ops/format";
import { INTEGRATION_PRESETS } from "@/lib/integration-presets";
import { listPublicIntegrations } from "@/lib/integrations";
import { IntegrationsManager } from "@/components/dashboard/ops/integrations-manager";
import { WebhooksPanel, type WebhookRow } from "@/components/dashboard/ops/webhooks-panel";
import { AuditTable, type AuditRow } from "@/components/dashboard/ops/audit-table";
import { DemoReset } from "@/components/dashboard/ops/demo-reset";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Integracje i ustawienia",
  description: "Integracje, webhooki, zespół, audyt i strefa demo panelu Części Kruszwica.",
};

const TEAM = [
  {
    name: "Ewa Zawadzka",
    role: "Właściciel",
    access: "pełny dostęp",
    permissions: ["Ceny i marże", "Publikacje", "Agenci AI", "Reset demo"],
    hint: "Zatwierdza ceny, publikacje i konfigurację agentów. Widzi audyt i dane demo.",
    avatar: "bg-accent text-white",
  },
  {
    name: "Marcin Sowa",
    role: "Magazyn",
    access: "operacje magazynowe",
    permissions: ["Egzemplarze", "Lokalizacje", "Reconcile", "Zwroty"],
    hint: "Przyjmuje części, pilnuje lokalizacji i uzgadnia stany kanałów. Bez zmian cen i konfiguracji agentów.",
    avatar: "bg-ink text-paper",
  },
  {
    name: "Klaudia Nowicka",
    role: "Obsługa klienta",
    access: "zamówienia i komunikacja",
    permissions: ["Zamówienia", "Zwroty", "Wiadomości", "Tracking"],
    hint: "Prowadzi realizację i kontakt z klientem. Nie zmienia cen ani nie publikuje ofert.",
    avatar: "bg-ocean text-white",
  },
];

const PAYMENT_WEBHOOK: WebhookRow = {
  key: "payments",
  name: "Płatności — webhook demo",
  method: "POST",
  path: "/api/payments/mock",
  description: "Symulowany webhook operatora. Potwierdza płatność i ustawia zamówienie na „opłacone”.",
  status: "active",
  note: "Wymaga {orderId, demo:true}. W produkcji: weryfikacja podpisu, kwoty i statusu u providera.",
};

export default function SettingsPage() {
  const db = getDb();
  const deepseek = getDeepSeekRuntimeConfig();
  const configured = Boolean(deepseek.apiKey);
  const mode = configured ? "live" : "demo";
  const integrations = listPublicIntegrations();
  const deepseekIntegration = integrations.find((item) => item.key === "deepseek");

  const connectedCount = integrations.filter((item) => item.status === "connected").length;
  const configuredCount = integrations.filter((item) => item.status === "configured").length;
  const inactiveCount = integrations.filter((item) => item.status === "disconnected" || item.status === "error").length;

  const integrationWebhooks: WebhookRow[] = integrations
    .filter((item) => Boolean(item.webhookUrl))
    .map((item) => {
      const path = item.webhookUrl as string;
      const incoming = path.startsWith("/api/webhooks/");
      return {
        key: `wh-${item.key}`,
        name: `${item.name} — webhook`,
        method: "POST" as const,
        path,
        description: item.description,
        status: incoming && item.active ? "active" : "planned",
        note: incoming
          ? "Odbiornik demo działa pod tym adresem. W produkcji wymagana weryfikacja podpisu i idempotencji."
          : "Konfiguracja wychodząca — zapisana, ale wysyłka zdarzeń wymaga adaptera po stronie systemu.",
      };
    });

  const webhooks: WebhookRow[] = [
    PAYMENT_WEBHOOK,
    ...integrationWebhooks,
    {
      key: "allegro-planned",
      name: "Allegro — zamówienia i oferty",
      method: "POST",
      path: "/api/webhooks/allegro",
      description: "Docelowy endpoint powiadomień o zamówieniach i zmianach ofert.",
      status: "planned",
      note: "Dodaj integrację Allegro i ustaw webhook, aby zastąpić ten plan.",
    },
  ];

  const audit: AuditRow[] = db.audit.slice(0, 10);
  const agentCount = db.agents.filter((agent) => agent.enabled).length;
  const lastSync = db.syncEvents.reduce<(typeof db.syncEvents)[number] | undefined>(
    (latest, event) => (!latest || new Date(event.at).getTime() > new Date(latest.at).getTime() ? event : latest),
    undefined,
  );

  return (
    <div>
      <PageHeader
        eyebrow="System"
        title="Integracje i ustawienia"
        description="Dodawaj i testuj dowolne API, klucze i webhooki. DeepSeek, płatności, kurierzy, social media, księgowość, audyt i strefa demo w jednym miejscu."
        actions={
          <>
            <Link href="/panel/agenci" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <Bot className="size-3.5" />
              Agenci AI
            </Link>
            <Link href="/panel/magazyn" className={buttonStyles({ variant: "dark", size: "sm", className: "h-9 gap-1.5" })}>
              <Database className="size-3.5" />
              Magazyn i kanały
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="Integracje połączone"
          value={connectedCount}
          icon={<Plug className="size-4" />}
          footnote="po udanym teście live"
          tone="default"
        />
        <KpiCard
          label="Skonfigurowane"
          value={configuredCount}
          icon={<KeyRound className="size-4" />}
          footnote="konfiguracja bez potwierdzonego testu"
        />
        <KpiCard
          label="Rozłączone / błąd"
          value={inactiveCount}
          icon={<CircleAlert className="size-4" />}
          footnote="do konfiguracji lub błąd testu"
          tone={inactiveCount > 0 ? "accent" : "default"}
        />
        <KpiCard
          label="Tryb AI"
          value={mode === "live" ? "live" : "demo"}
          icon={<Sparkles className="size-4" />}
          footnote={`${deepseek.model} · ${agentCount} aktywnych agentów`}
          tone="dark"
        />
      </div>

      <div className="mb-4">
        <InlineAlert tone="info" title="Status wynika z konfiguracji i testu, nie z deklaracji">
          Dodane połączenie otrzymuje status „skonfigurowane”. Dopiero udany test live ustawia „połączone”. Dla części
          dostawców test jest oznaczony jako demo, bo w repozytorium nie ma jeszcze adaptera produkcyjnego. DeepSeek
          testuje się realnym wywołaniem <span className="font-mono text-[11px]">GET /models</span>, a jego klucz może
          pochodzić z panelu albo env.
        </InlineAlert>
      </div>

      <div className="mb-4">
        <IntegrationsManager integrations={integrations} presets={INTEGRATION_PRESETS} />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[1.15fr_1fr]">
        <Panel
          title="DeepSeek"
          subtitle="Warstwa tekstowa i rozumowanie agentów"
          action={
            <Badge tone={configured ? "info" : "warning"} dot>
              {configured ? "klucz wykryty" : "tryb demo"}
            </Badge>
          }
        >
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-ink/8 bg-paper/40 px-2.5 py-2">
              <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Model</p>
              <p className="mt-1 truncate font-mono text-[11px] font-semibold">{deepseek.model}</p>
            </div>
            <div className="rounded-lg border border-ink/8 bg-paper/40 px-2.5 py-2">
              <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Tryb</p>
              <p className="mt-1 font-mono text-[11px] font-semibold">{configured ? "live (klucz obecny)" : "fallback demo"}</p>
            </div>
            <div className="rounded-lg border border-ink/8 bg-paper/40 px-2.5 py-2">
              <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Źródło klucza</p>
              <p className="mt-1 font-mono text-[11px] font-semibold">
                {deepseek.source === "env" ? "ENV" : deepseek.source === "dashboard" ? "panel" : "brak"}
              </p>
            </div>
          </div>

          {deepseekIntegration?.lastTest && (
            <p
              className={
                deepseekIntegration.lastTest.ok
                  ? "mt-2 rounded-lg bg-moss-soft/60 px-2.5 py-2 text-[10px] leading-relaxed text-moss"
                  : "mt-2 rounded-lg bg-rust-soft/60 px-2.5 py-2 text-[10px] leading-relaxed text-rust"
              }
            >
              Ostatni test ({deepseekIntegration.lastTest.mode}, {deepseekIntegration.lastTest.latencyMs} ms):{" "}
              {deepseekIntegration.lastTest.message}
            </p>
          )}

          <div className="mt-3 overflow-hidden rounded-lg border border-ink/10 bg-ink">
            <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-paper/50">
                <KeyRound className="size-3" />
                .env.local
              </span>
              <span className="font-mono text-[7.5px] text-paper/30">wartości nie są ujawniane</span>
            </div>
            <pre className="overflow-x-auto p-2.5 font-mono text-[10px] leading-relaxed text-paper/80">
              <code>{`DEEPSEEK_API_KEY=***
DEEPSEEK_MODEL=${deepseek.model}
# DEEPSEEK_BASE_URL=${deepseek.baseUrl}`}</code>
            </pre>
          </div>

          <ul className="mt-3 space-y-1.5">
            {[
              "Klucz dodasz w sekcji „Połączenia i API” albo przez DEEPSEEK_API_KEY; env ma priorytet.",
              "Panel i /api/ai/status nigdy nie zwracają wartości klucza — tylko informację o źródle.",
              "Bez klucza agenci działają w trybie demo: szablony i reguły, wyraźnie oznaczone źródłem.",
              "„live” oznacza obecność klucza, nie gwarancję odpowiedzi — błąd API wraca do reguł.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-steel">
                <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-moss" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber/20 bg-amber-soft/40 px-2.5 py-2 text-[10px] leading-relaxed text-amber">
            <Camera className="mt-0.5 size-3.5 shrink-0" />
            <span>
              DeepSeek nie obsługuje obrazów. Vision adapter (OCR tabliczki, ocena zdjęć) jest osobną warstwą demo — w
              produkcji podłącz model vision/OCR. Nie udajemy, że DeepSeek widzi zdjęcia.
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-ink/6 pt-2.5">
            <span className="inline-flex items-center gap-1.5 text-[9.5px] text-steel">
              <Cpu className="size-3" />
              {configured ? "agenci używają DeepSeek" : "agenci używają reguł i szablonów"}
            </span>
            <div className="flex items-center gap-3">
              <a href="#integracje" className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink hover:text-accent">
                Zarządzaj połączeniem
                <ArrowUpRight className="size-3" />
              </a>
              <a
                href="/api/ai/status"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink hover:text-accent"
              >
                Status JSON
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </Panel>

        <Panel
          title="Webhooki"
          subtitle="Endpointy przyjmujące zdarzenia zewnętrzne"
          action={
            <Badge tone={webhooks.some((webhook) => webhook.status === "active") ? "success" : "warning"}>
              {webhooks.filter((webhook) => webhook.status === "active").length} z {webhooks.length} aktywnych
            </Badge>
          }
        >
          <WebhooksPanel webhooks={webhooks} />
        </Panel>
      </div>

      <div className="mb-4">
        <Panel
          title="Zespół"
          subtitle="Role i uprawnienia w panelu — podgląd, bez zarządzania użytkownikami"
          action={<Badge tone="neutral">3 osoby</Badge>}
        >
          <div className="grid gap-2.5 md:grid-cols-3">
            {TEAM.map((person) => (
              <article key={person.name} className="rounded-xl border border-ink/8 bg-white/70 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Avatar name={person.name} className={`size-9 ${person.avatar}`} />
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold">{person.name}</p>
                    <p className="text-[10px] text-steel">
                      {person.role} · {person.access}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-[10.5px] leading-relaxed text-steel">{person.hint}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {person.permissions.map((permission) => (
                    <span
                      key={permission}
                      className="rounded-md border border-ink/8 bg-paper/60 px-1.5 py-0.5 font-mono text-[8.5px] text-steel"
                    >
                      {permission}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-paper/50 px-2.5 py-2 text-[10px] leading-relaxed text-steel">
            <Users className="mt-0.5 size-3.5 shrink-0" />
            To podgląd ról w demo. Panel ma jedno konto administratora z hasłem —{" "}
            <Link href="/panel/profil" className="font-semibold text-ink underline-offset-2 hover:underline">
              zmienisz je w profilu
            </Link>
            . Nadal nie ma zarządzania wieloma użytkownikami ani uprawnieniami per rola.
          </p>
        </Panel>
      </div>

      <div className="mb-4">
        <Panel
          title="Audyt"
          subtitle="Ostatnie 10 wpisów — czas, aktor, akcja, encja i kanał"
          action={<Badge tone="neutral">tylko odczyt</Badge>}
        >
          <AuditTable audit={audit} />
        </Panel>
      </div>

      <Panel
        title="Strefa demo"
        subtitle="Reset danych startowych — wspólny dla wszystkich modułów panelu"
        action={<Badge tone="danger">operacja nieodwracalna</Badge>}
      >
        <DemoReset />
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {[
            { icon: <RotateCcw className="size-3.5" />, label: `Przywraca ${db.products.length} produktów i ${db.orders.length} zamówień` },
            { icon: <Users className="size-3.5" />, label: "Resetuje posty, ceny i agentów" },
            { icon: <ShieldCheck className="size-3.5" />, label: "Hasło profilu, konfiguracje połączeń i sekrety pozostają" },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-2 rounded-lg border border-ink/8 bg-paper/40 px-2.5 py-2 text-[10px] leading-relaxed text-steel">
              <span className="mt-0.5 text-steel">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </div>
        <p className="mt-2 text-[9.5px] leading-relaxed text-steel">
          Ostatnia synchronizacja danych: {lastSync ? formatDateTime(lastSync.at) : "brak zdarzeń"}.
        </p>
      </Panel>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link
          href="/panel/zamowienia"
          className="group flex items-center justify-between rounded-xl border border-ink/8 bg-white/60 px-3.5 py-3 transition-colors hover:border-ink/20"
        >
          <span className="flex items-center gap-2.5">
            <CreditCard className="size-4 text-steel" />
            <span>
              <span className="block text-[12px] font-semibold">Zamówienia i płatności</span>
              <span className="block text-[10px] text-steel">Statusy realizacji, tracking, webhook demo</span>
            </span>
          </span>
          <ArrowUpRight className="size-4 text-steel transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
        <Link
          href="/panel/marketing"
          className="group flex items-center justify-between rounded-xl border border-ink/8 bg-white/60 px-3.5 py-3 transition-colors hover:border-ink/20"
        >
          <span className="flex items-center gap-2.5">
            <Megaphone className="size-4 text-steel" />
            <span>
              <span className="block text-[12px] font-semibold">Marketing i integracje social</span>
              <span className="block text-[10px] text-steel">Meta, TikTok, Google — konfiguracja i harmonogram</span>
            </span>
          </span>
          <ArrowUpRight className="size-4 text-steel transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
